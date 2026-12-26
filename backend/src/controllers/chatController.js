const Match = require("../models/Match");
const Ball = require("../models/Ball");
const ChatMessage = require("../models/ChatMessage");
const { generateAI, moderateMessage } = require("../services/aiService");

const recentMessages = new Map();

const getChat = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id).select("_id");
    if (!match) return res.status(404).json({ message: "Match not found" });

    const messages = await ChatMessage.find({ matchId: req.params.id })
      .sort({ createdAt: -1 }).limit(50).lean();

    return res.json({ messages: messages.reverse() });
  } catch (error) {
    return res.status(500).json({ message: "Unable to load chat" });
  }
};

const sendChat = async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();

    if (!message || message.length > 500) {
      return res.status(400).json({ message: "Message must contain 1-500 characters" });
    }

    const match = await Match.findById(req.params.id).select("_id");
    if (!match) return res.status(404).json({ message: "Match not found" });

    const now = Date.now();
    const key = String(req.user._id);
    const timestamps = (recentMessages.get(key) || []).filter(t => now - t < 10000);

    if (timestamps.length >= 5) {
      return res.status(429).json({ message: "Chat limit reached. Try again shortly." });
    }

    let safe;
    try {
      safe = await moderateMessage(message);
    } catch (error) {
      console.error("Moderation error:", error.message);
      return res.status(503).json({ message: "Message moderation unavailable. Please try again." });
    }

    if (!safe) return res.status(422).json({ message: "Message rejected by chat moderation." });

    timestamps.push(now);
    recentMessages.set(key, timestamps);

    const saved = await ChatMessage.create({
      matchId: req.params.id,
      userId: req.user._id,
      userName: req.user.name,
      message
    });

    return res.status(201).json({ message: saved });
  } catch (error) {
    console.error("Send Chat Error:", error.message);
    return res.status(500).json({ message: "Unable to send message" });
  }
};

const askMatch = async (req, res) => {
  try {
    const question = String(req.body.question || "").trim();
    if (!question || question.length > 300) {
      return res.status(400).json({ message: "Question must contain 1-300 characters" });
    }

    const match = await Match.findById(req.params.id).lean();
    if (!match) return res.status(404).json({ message: "Match not found" });

    const balls = await Ball.find({ matchId: req.params.id })
      .sort({ seq: -1 }).limit(30).lean();

    const context = JSON.stringify({
      match: {
        team1: match.team1,
        team2: match.team2,
        format: match.format,
        status: match.status,
        venue: match.venue,
        currentInnings: match.currentInnings
      },
      recentBalls: balls.reverse().map(b => ({
        seq: b.seq, over: b.over, ballInOver: b.ballInOver,
        battingTeam: b.battingTeam, batter: b.batter,
        bowler: b.bowler, runs: b.runs,
        isWicket: b.isWicket, commentary: b.commentary
      }))
    });

    const answer = await generateAI(
      `You are a cricket match assistant. Answer using ONLY the supplied match data. Never invent scores, players, events or statistics. If the data does not contain the answer, clearly say: "I don't have enough match data to answer that yet."\nMATCH DATA: ${context}\nQUESTION: ${question}`
    );

    if (!answer) {
      return res.status(503).json({ message: "AI is not configured. Add GEMINI_API_KEY to backend .env." });
    }

    return res.json({ question, answer });
  } catch (error) {
    console.error("Ask Match Error:", error.message);
    return res.status(503).json({ message: "AI answer service is unavailable" });
  }
};

const getCommentary = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id).lean();
    if (!match) return res.status(404).json({ message: "Match not found" });

    const balls = await Ball.find({ matchId: req.params.id })
      .sort({ seq: -1 }).limit(6).lean();

    if (!balls.length) {
      return res.json({ commentary: "Waiting for match deliveries. Commentary will appear when ball data is available." });
    }

    const data = balls.reverse().map(b => ({
      over: `${b.over}.${b.ballInOver}`,
      batter: b.batter,
      bowler: b.bowler,
      runs: b.runs,
      wicket: b.isWicket,
      details: b.commentary
    }));

    const commentary = await generateAI(
      `Write brief, exciting cricket commentary using ONLY these deliveries. Do not invent events or statistics. Match: ${match.team1.name} vs ${match.team2.name}. Deliveries: ${JSON.stringify(data)}`
    );

    if (!commentary) {
      return res.status(503).json({ message: "AI is not configured. Add GEMINI_API_KEY to backend .env." });
    }

    return res.json({ commentary, basedOnDeliveries: data.length });
  } catch (error) {
    console.error("Commentary Error:", error.message);
    return res.status(503).json({ message: "AI commentary unavailable" });
  }
};

module.exports = { getChat, sendChat, askMatch, getCommentary };
