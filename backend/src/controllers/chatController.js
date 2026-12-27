
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const ChatMessage = require("../models/ChatMessage");

const {
  generateAI,
  moderateMessage
} = require("../services/aiService");

const {
  broadcastChat
} = require("../websocket/websocketService");

// Store recent chat timestamps per user
const recentMessages = new Map();

// GET /api/matches/:id/chat
const getChat = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id).select("_id");

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const messages = await ChatMessage.find({
      matchId: req.params.id
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      messages: messages.reverse()
    });

  } catch (error) {
    console.error("Get Chat Error:", error.message);

    return res.status(500).json({
      message: "Unable to load chat"
    });
  }
};

// POST /api/matches/:id/chat
const sendChat = async (req, res) => {
  try {
    // Validate request body
    if (!req.body || typeof req.body.text !== "string") {
      return res.status(400).json({
        message: "Please provide message text in JSON body."
      });
    }

    const message = req.body.text.trim();

    if (!message || message.length > 500) {
      return res.status(400).json({
        message: "Message must contain 1-500 characters"
      });
    }

    // Verify match
    const match = await Match.findById(req.params.id).select("_id");

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    // Verify authenticated user
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    // Rate limit: 5 messages per 10 seconds per user
    const now = Date.now();
    const userId = String(req.user._id);

    const timestamps = (recentMessages.get(userId) || [])
      .filter(timestamp => now - timestamp < 10000);

    if (timestamps.length >= 5) {
      return res.status(429).json({
        message: "Chat limit reached. Try again shortly."
      });
    }

    // AI moderation
    let isSafe;

    try {
      isSafe = await moderateMessage(message);

    } catch (error) {
      console.error("Moderation Error:", error.message);

      return res.status(503).json({
        message: "Message moderation unavailable. Please try again."
      });
    }

    if (isSafe !== true) {
      return res.status(422).json({
        message: "Message rejected by chat moderation."
      });
    }

    // Save message
    const savedMessage = await ChatMessage.create({
      matchId: req.params.id,
      userId: req.user._id,
      userName: req.user.name,
      message
    });

    // Update rate limit only after successful save
    timestamps.push(now);
    recentMessages.set(userId, timestamps);

    // Broadcast to WebSocket clients
    broadcastChat(savedMessage.toObject());

    return res.status(201).json({
      message: savedMessage
    });

  } catch (error) {
    console.error("Send Chat Error:", error.message);

    return res.status(500).json({
      message: "Unable to send message"
    });
  }
};

// POST /api/matches/:id/ask
const askMatch = async (req, res) => {
  try {
    const question =
      typeof req.body?.question === "string"
        ? req.body.question.trim()
        : "";

    if (!question || question.length > 300) {
      return res.status(400).json({
        message: "Question must contain 1-300 characters"
      });
    }

    const match = await Match.findById(req.params.id).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const balls = await Ball.find({
      matchId: req.params.id
    })
      .sort({ seq: -1 })
      .limit(30)
      .lean();

    const context = JSON.stringify({
      match: {
        team1: match.team1,
        team2: match.team2,
        format: match.format,
        status: match.status,
        venue: match.venue,
        currentInnings: match.currentInnings
      },

      recentBalls: balls.reverse().map(ball => ({
        seq: ball.seq,
        over: ball.over,
        ballInOver: ball.ballInOver,
        battingTeam: ball.battingTeam,
        batter: ball.batter,
        bowler: ball.bowler,
        runs: ball.runs,
        isWicket: ball.isWicket,
        commentary: ball.commentary
      }))
    });

    const answer = await generateAI(
      `You are a cricket match assistant.
Answer using ONLY the supplied match data.
Never invent scores, players, events or statistics.
If the data does not contain the answer, clearly say:
"I don't have enough match data to answer that yet."

MATCH DATA:
${context}

QUESTION:
${question}`
    );

    if (!answer) {
      return res.status(503).json({
        message: "AI is not configured. Check GEMINI_API_KEY."
      });
    }

    return res.status(200).json({
      answer
    });

  } catch (error) {
    console.error("Ask Match Error:", error.message);

    return res.status(503).json({
      message: "AI answer service is unavailable"
    });
  }
};

// GET /api/matches/:id/commentary
const getCommentary = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const balls = await Ball.find({
      matchId: req.params.id
    })
      .sort({ seq: -1 })
      .limit(6)
      .lean();

    if (!balls.length) {
      return res.status(200).json({
        commentary: "Waiting for match deliveries. Commentary will appear when ball data is available."
      });
    }

    const data = balls.reverse().map(ball => ({
      over: `${ball.over}.${ball.ballInOver}`,
      batter: ball.batter,
      bowler: ball.bowler,
      runs: ball.runs,
      wicket: ball.isWicket,
      details: ball.commentary
    }));

    const commentary = await generateAI(
      `Write brief, exciting cricket commentary using ONLY these deliveries.
Do not invent events or statistics.

Match: ${match.team1.name} vs ${match.team2.name}

Deliveries:
${JSON.stringify(data)}`
    );

    if (!commentary) {
      return res.status(503).json({
        message: "AI commentary unavailable. Check GEMINI_API_KEY."
      });
    }

    return res.status(200).json({
      commentary,
      basedOnDeliveries: data.length
    });

  } catch (error) {
    console.error("Commentary Error:", error.message);

    return res.status(503).json({
      message: "AI commentary unavailable"
    });
  }
};

module.exports = {
  getChat,
  sendChat,
  askMatch,
  getCommentary
};
