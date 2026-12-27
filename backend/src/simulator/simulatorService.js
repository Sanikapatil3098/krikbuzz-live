
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { broadcastBall } = require("../websocket/websocketService");

const INTERVAL_MS = 2500;
const MAX_T20_OVERS = 20;
const MAX_WICKETS = 10;

const battingPlayers = [
  "Rohit Sharma",
  "Virat Kohli",
  "Shubman Gill",
  "Suryakumar Yadav",
  "Hardik Pandya",
  "Rishabh Pant",
  "Ravindra Jadeja",
  "Axar Patel",
  "Kuldeep Yadav",
  "Jasprit Bumrah",
  "Arshdeep Singh",
];

const bowlingPlayers = [
  "Pat Cummins",
  "Mitchell Starc",
  "Josh Hazlewood",
  "Adam Zampa",
  "Glenn Maxwell",
];

let simulatorInterval = null;
let simulatorMatchId = null;
let isProcessing = false;

const randomInt = (max) => Math.floor(Math.random() * max);

function getDelivery() {
  const roll = Math.random();

  if (roll < 0.07) {
    return {
      batterRuns: 0,
      extras: 1,
      total: 1,
      extrasType: "wide",
      isLegal: false,
      isWicket: false,
      wicketType: null,
      description: "Wide delivery. One extra run.",
    };
  }

  if (roll < 0.11) {
    const runs = [0, 0, 1, 2, 4][randomInt(5)];

    return {
      batterRuns: runs,
      extras: 1,
      total: runs + 1,
      extrasType: "no-ball",
      isLegal: false,
      isWicket: false,
      wicketType: null,
      description: `No-ball! ${runs} runs off the bat and one extra.`,
    };
  }

  if (roll < 0.15) {
    const extras = randomInt(3) + 1;

    return {
      batterRuns: 0,
      extras,
      total: extras,
      extrasType: "bye",
      isLegal: true,
      isWicket: false,
      wicketType: null,
      description: `${extras} bye run(s).`,
    };
  }

  if (roll < 0.19) {
    const extras = randomInt(3) + 1;

    return {
      batterRuns: 0,
      extras,
      total: extras,
      extrasType: "leg-bye",
      isLegal: true,
      isWicket: false,
      wicketType: null,
      description: `${extras} leg-bye run(s).`,
    };
  }

  if (roll < 0.24) {
    const types = ["bowled", "caught", "lbw", "run out"];
    const wicketType = types[randomInt(types.length)];

    return {
      batterRuns: 0,
      extras: 0,
      total: 0,
      extrasType: "none",
      isLegal: true,
      isWicket: true,
      wicketType,
      description: `WICKET! ${wicketType.toUpperCase()}.`,
    };
  }

  const outcomes = [0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 6];
  const batterRuns = outcomes[randomInt(outcomes.length)];

  return {
    batterRuns,
    extras: 0,
    total: batterRuns,
    extrasType: "none",
    isLegal: true,
    isWicket: false,
    wicketType: null,
    description:
      batterRuns === 0
        ? "Dot ball."
        : `${batterRuns} run(s) scored.`,
  };
}

async function simulateDelivery() {
  if (isProcessing || !simulatorMatchId) return;

  isProcessing = true;

  try {
    const matchId = simulatorMatchId;

    const match = await Match.findOne({
      _id: matchId,
      isDemo: true,
      status: "live",
    }).lean();

    if (!match) {
      console.log("[Simulator] Demo match is not live.");
      stopSimulator();
      return;
    }

    const innings = match.currentInnings || 1;

    const [lastBall, inningsLastBall, inningsStats] =
      await Promise.all([
        Ball.findOne({ matchId })
          .sort({ seq: -1 })
          .lean(),

        Ball.findOne({ matchId, innings })
          .sort({ seq: -1 })
          .lean(),

        Ball.aggregate([
          {
            $match: {
              matchId,
              innings,
            },
          },
          {
            $group: {
              _id: null,
              totalBalls: { $sum: 1 },
              legalBalls: {
                $sum: {
                  $cond: ["$isLegal", 1, 0],
                },
              },
              wickets: {
                $sum: {
                  $cond: ["$isWicket", 1, 0],
                },
              },
              runs: { $sum: "$runs.total" },
            },
          },
        ]),
      ]);

    const stats = inningsStats[0] || {
      totalBalls: 0,
      legalBalls: 0,
      wickets: 0,
      runs: 0,
    };

    // End innings and start next innings.
    if (
      stats.legalBalls >= MAX_T20_OVERS * 6 ||
      stats.wickets >= MAX_WICKETS
    ) {
      console.log(
        `[Simulator] Innings ${innings} completed: ${stats.runs}/${stats.wickets}`
      );

      const updated = await Match.updateOne(
        {
          _id: matchId,
          currentInnings: innings,
          isDemo: true,
          status: "live",
        },
        {
          $inc: { currentInnings: 1 },
        }
      );

      if (updated.modifiedCount === 1) {
        console.log(`[Simulator] Innings ${innings + 1} started.`);
      }

      return;
    }

    const legalBalls = stats.legalBalls;
    const currentOver = Math.floor(legalBalls / 6);
    const ballInOver = (legalBalls % 6) + 1;

    const seq = lastBall ? lastBall.seq + 1 : 1;

    const delivery = getDelivery();

    const batterIndex = Math.min(
      stats.wickets,
      battingPlayers.length - 1
    );

    const batter =
      inningsLastBall && !inningsLastBall.isWicket
        ? inningsLastBall.batter
        : battingPlayers[batterIndex];

    const bowler =
      inningsLastBall &&
      inningsLastBall.over === currentOver
        ? inningsLastBall.bowler
        : bowlingPlayers[currentOver % bowlingPlayers.length];

    const isFirstInnings = innings % 2 === 1;

    const battingTeam = isFirstInnings
      ? match.team1
      : match.team2;

    const bowlingTeam = isFirstInnings
      ? match.team2
      : match.team1;

    const ball = new Ball({
      matchId,
      seq,
      innings,
      over: currentOver,
      ballInOver,
      battingTeam: battingTeam.name,
      bowlingTeam: bowlingTeam.name,
      batter,
      bowler,
      runs: {
        batter: delivery.batterRuns,
        extras: delivery.extras,
        total: delivery.total,
      },
      extrasType: delivery.extrasType,
      isLegal: delivery.isLegal,
      isWicket: delivery.isWicket,
      wicketType: delivery.wicketType,
      dismissedBatter: delivery.isWicket ? batter : null,
      commentary: delivery.description,
    });

    await ball.save();

    broadcastBall(ball.toObject());

    console.log(
      `[Simulator] Innings ${innings} | Seq ${seq} | ` +
      `${battingTeam.shortName} | ${delivery.description}`
    );
  } catch (error) {
    console.error("[Simulator] Error:", error.message);
  } finally {
    isProcessing = false;
  }
}

function startSimulator(matchId = "demo") {
  if (simulatorInterval) {
    return {
      alreadyRunning: true,
      matchId: simulatorMatchId,
    };
  }

  simulatorMatchId = matchId;

  console.log(`[Simulator] Started for ${matchId}`);

  simulatorInterval = setInterval(() => {
    simulateDelivery();
  }, INTERVAL_MS);

  simulateDelivery();

  return {
    alreadyRunning: false,
    matchId,
  };
}

function stopSimulator() {
  if (simulatorInterval) {
    clearInterval(simulatorInterval);
    simulatorInterval = null;
  }

  simulatorMatchId = null;

  console.log("[Simulator] Stopped.");
}

module.exports = {
  startSimulator,
  stopSimulator,
};
