const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getChat, sendChat, askMatch, getCommentary
} = require("../controllers/chatController");

router.get("/:id/chat", protect, getChat);
router.post("/:id/chat", protect, sendChat);
router.post("/:id/ask", protect, askMatch);
router.get("/:id/commentary", protect, getCommentary);

module.exports = router;
