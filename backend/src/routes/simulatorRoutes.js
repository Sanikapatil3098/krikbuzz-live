
const express = require("express");
const router = express.Router();

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

const {
  startMatchSimulation
} = require("../controllers/simulatorController");

// Admin-only simulation endpoint
router.post(
  "/:id/simulate",
  protect,
  adminOnly,
  startMatchSimulation
);

module.exports = router;
