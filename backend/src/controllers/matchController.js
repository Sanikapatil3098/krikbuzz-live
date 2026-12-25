const Match = require("../models/Match");
const Ball = require("../models/Ball");

// =====================================
// GET ALL MATCHES
// =====================================

const getMatches = async (req, res) => {
  try {
    const matches = await Match.find()
      .sort({ startTime: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: matches.length,
      matches
    });

  } catch (error) {
    console.error("Get Matches Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// =====================================
// GET MATCH BALLS AFTER SEQUENCE
// =====================================

const getMatchBalls = async (req, res) => {
  try {
    const { id } = req.params;
    const { since } = req.query;

    if (
      since !== undefined &&
      (!/^\d+$/.test(since) || !Number.isSafeInteger(Number(since)))
    ) {
      return res.status(400).json({
        message: "Invalid since sequence"
      });
    }

    const match = await Match.findById(id).select("_id");

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const filter = {
      matchId: id
    };

    if (since !== undefined) {
      filter.seq = {
        $gt: Number(since)
      };
    }

    const balls = await Ball.find(filter)
      .sort({ seq: 1 })
      .lean();

    return res.status(200).json({
      balls
    });

  } catch (error) {
    console.error("Get Match Balls Error:", error.message);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  getMatches,
  getMatchBalls
};
