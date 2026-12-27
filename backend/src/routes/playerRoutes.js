
const express = require("express");
const router = express.Router();

const {
  getPlayers,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer
} = require("../controllers/playerController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// Public routes
router.get("/", getPlayers);
router.get("/:id", getPlayerById);

// Admin-only routes
router.post("/", protect, adminOnly, createPlayer);
router.put("/:id", protect, adminOnly, updatePlayer);
router.delete("/:id", protect, adminOnly, deletePlayer);

module.exports = router;
