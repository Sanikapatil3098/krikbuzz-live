const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema({
  matchId: { type: String, required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userName: { type: String, required: true },
  message: { type: String, required: true, maxlength: 500 }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model("ChatMessage", chatMessageSchema);
