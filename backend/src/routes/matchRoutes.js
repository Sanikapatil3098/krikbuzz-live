const express = require("express");
const router = express.Router();

const {
  getMatches,
  getMatchBalls
} = require("../controllers/matchController");

// GET /api/matches
router.get("/", getMatches);

// GET /api/matches/:id/balls?since=<seq>
router.get("/:id/balls", getMatchBalls);

module.exports = router;
