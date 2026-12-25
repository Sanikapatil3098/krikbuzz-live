
const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      index: true
    },

    seq: {
      type: Number,
      required: true,
      min: 1
    },

    innings: {
      type: Number,
      required: true,
      min: 1
    },

    over: {
      type: Number,
      required: true,
      min: 0
    },

    ballInOver: {
      type: Number,
      required: true,
      min: 1
    },

    battingTeam: {
      type: String,
      required: true
    },

    bowlingTeam: {
      type: String,
      required: true
    },

    batter: {
      type: String,
      required: true
    },

    bowler: {
      type: String,
      required: true
    },

    runs: {
      batter: {
        type: Number,
        default: 0,
        min: 0
      },

      extras: {
        type: Number,
        default: 0,
        min: 0
      },

      total: {
        type: Number,
        required: true,
        min: 0
      }
    },

    extrasType: {
      type: String,
      enum: ["none", "wide", "no-ball", "bye", "leg-bye"],
      default: "none"
    },

    isLegal: {
      type: Boolean,
      default: true
    },

    isWicket: {
      type: Boolean,
      default: false
    },

    wicketType: {
      type: String,
      default: null
    },

    dismissedBatter: {
      type: String,
      default: null
    },

    commentary: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// Each match must have unique delivery sequence numbers.
ballSchema.index(
  { matchId: 1, seq: 1 },
  { unique: true }
);



const Ball = mongoose.model("Ball", ballSchema);

module.exports = Ball;
