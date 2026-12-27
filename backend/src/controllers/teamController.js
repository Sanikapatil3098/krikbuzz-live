
const Match = require("../models/Match");
const Team = require("../models/Team");
const Player = require("../models/Player");

// GET /api/teams
const getTeams = async (req, res) => {
  try {
    const teams = await Match.aggregate([
      {
        $project: {
          teams: [
            {
              name: "$team1.name",
              shortName: "$team1.shortName"
            },
            {
              name: "$team2.name",
              shortName: "$team2.shortName"
            }
          ]
        }
      },
      { $unwind: "$teams" },
      {
        $group: {
          _id: "$teams.shortName",
          name: { $first: "$teams.name" },
          shortName: { $first: "$teams.shortName" },
          matchIds: { $addToSet: "$_id" }
        }
      },
      {
        $project: {
          _id: 0,
          name: 1,
          shortName: 1,
          matchCount: { $size: "$matchIds" }
        }
      },
      { $sort: { name: 1 } }
    ]);

    return res.status(200).json({
      success: true,
      count: teams.length,
      teams
    });
  } catch (error) {
    console.error("Get Teams Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// GET /api/teams/:shortName
const getTeamDetails = async (req, res) => {
  try {
    const shortName = req.params.shortName.trim();

    if (!shortName) {
      return res.status(400).json({
        success: false,
        message: "Team short name is required"
      });
    }

    const escapedName = shortName.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const teamRegex = new RegExp(`^${escapedName}$`, "i");

    // Find existing matches
    const matches = await Match.find({
      $or: [
        { "team1.shortName": teamRegex },
        { "team2.shortName": teamRegex }
      ]
    })
      .sort({ startTime: -1, createdAt: -1 })
      .lean();

    if (matches.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Team not found"
      });
    }

    const firstMatch = matches[0];

    const matchTeam = teamRegex.test(firstMatch.team1.shortName)
      ? firstMatch.team1
      : firstMatch.team2;

    // Find team profile from Team collection
    const teamRecord = await Team.findOne({
      shortName: teamRegex
    }).populate("captain", "name image role");

    // Fetch squad using Team ObjectId
    const players = teamRecord
      ? await Player.find({ team: teamRecord._id })
          .sort({ name: 1 })
          .lean()
      : [];

    // Identify captain and wicketkeeper
    const squadPlayers = players.map((player) => ({
      ...player,
      isCaptain:
        player.isCaptain ||
        (
          teamRecord?.captain &&
          teamRecord.captain._id.toString() === player._id.toString()
        ),
      isWicketkeeper:
        player.isWicketkeeper ||
        player.role === "Wicketkeeper"
    }));

    // Group players by role
    const squad = {
      batters: squadPlayers.filter(
        (player) => player.role === "Batter"
      ),
      bowlers: squadPlayers.filter(
        (player) => player.role === "Bowler"
      ),
      allRounders: squadPlayers.filter(
        (player) => player.role === "All-Rounder"
      ),
      wicketkeepers: squadPlayers.filter(
        (player) => player.isWicketkeeper
      ),
      captain: squadPlayers.find(
        (player) => player.isCaptain
      ) || null,
      totalPlayers: squadPlayers.length
    };

    return res.status(200).json({
      success: true,

      team: {
        ...(teamRecord?.toObject() || {}),
        name: teamRecord?.name || matchTeam.name,
        shortName: teamRecord?.shortName || matchTeam.shortName,
        matchCount: matches.length
      },

      squad,
      matches
    });

  } catch (error) {
    console.error("Get Team Details Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  getTeams,
  getTeamDetails
};
