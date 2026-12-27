const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    shortName: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    country: {
      type: String,
      default: null
    },
    logo: {
      type: String,
      default: null
    },
    coach: {
      type: String,
      default: null
    },
    homeGround: {
      type: String,
      default: null
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      default: null
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model("Team", teamSchema);
