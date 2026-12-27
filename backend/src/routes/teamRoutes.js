
const express = require("express");
const router = express.Router();

const {
  getTeams,
  getTeamDetails
} = require("../controllers/teamController");

// GET /api/teams
router.get("/", getTeams);

// GET /api/teams/:shortName
router.get("/:shortName", getTeamDetails);

module.exports = router;
