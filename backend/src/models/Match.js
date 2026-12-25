
const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true
    },

    team1: {
      name: { type: String, required: true },
      shortName: { type: String, required: true }
    },

    team2: {
      name: { type: String, required: true },
      shortName: { type: String, required: true }
    },

    format: {
      type: String,
      enum: ["TEST", "ODI", "T20", "T10"],
      required: true
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "upcoming"
    },

    venue: {
      type: String,
      default: "To be announced"
    },

    startTime: {
      type: Date,
      default: null
    },

    isDemo: {
      type: Boolean,
      default: false
    },

    currentInnings: {
      type: Number,
      default: 1
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Match = mongoose.model("Match", matchSchema);

module.exports = Match;
