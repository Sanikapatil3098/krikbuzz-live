
const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    fullName: {
      type: String,
      default: null,
      trim: true
    },

    country: {
      type: String,
      required: true,
      trim: true
    },

    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null
    },

    image: {
      type: String,
      default: null
    },

    role: {
      type: String,
      enum: [
        "Batter",
        "Bowler",
        "All-Rounder",
        "Wicketkeeper"
      ],
      required: true
    },

    battingStyle: {
      type: String,
      default: null
    },

    bowlingStyle: {
      type: String,
      default: null
    },

    isCaptain: {
      type: Boolean,
      default: false
    },

    isWicketkeeper: {
      type: Boolean,
      default: false
    },

    dateOfBirth: {
      type: Date,
      default: null
    },

    statistics: {
      matches: { type: Number, default: null },
      runs: { type: Number, default: null },
      highestScore: { type: String, default: null },
      battingAverage: { type: Number, default: null },
      strikeRate: { type: Number, default: null },
      centuries: { type: Number, default: null },
      halfCenturies: { type: Number, default: null },
      wickets: { type: Number, default: null },
      bowlingAverage: { type: Number, default: null },
      economy: { type: Number, default: null },
      bestBowling: { type: String, default: null }
    },

    statisticsSource: {
      type: String,
      default: null
    },

    statisticsVerifiedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model("Player", playerSchema);
