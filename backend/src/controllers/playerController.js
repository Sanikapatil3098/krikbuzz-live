
const mongoose = require("mongoose");
const Player = require("../models/Player");
const Team = require("../models/Team");

const ALLOWED_ROLES = [
  "Batter",
  "Bowler",
  "All-Rounder",
  "Wicketkeeper"
];

const ALLOWED_FIELDS = [
  "name",
  "fullName",
  "country",
  "team",
  "image",
  "role",
  "battingStyle",
  "bowlingStyle",
  "isCaptain",
  "isWicketkeeper",
  "dateOfBirth",
  "statistics",
  "statisticsSource",
  "statisticsVerifiedAt"
];

const STAT_FIELDS = [
  "matches",
  "runs",
  "highestScore",
  "battingAverage",
  "strikeRate",
  "centuries",
  "halfCenturies",
  "wickets",
  "bowlingAverage",
  "economy",
  "bestBowling"
];

const sendError = (res, status, message) => {
  return res.status(status).json({
    success: false,
    message
  });
};

// Validate player input
const validatePlayerData = async (data, existingPlayer = null) => {
  const merged = {
    ...(
      existingPlayer
        ? existingPlayer.toObject()
        : {}
    ),
    ...data
  };

  if (merged.name !== undefined &&
      (!merged.name || !merged.name.trim())) {
    return "Player name is required";
  }

  if (merged.country !== undefined &&
      (!merged.country || !merged.country.trim())) {
    return "Player country is required";
  }

  if (merged.role !== undefined &&
      !ALLOWED_ROLES.includes(merged.role)) {
    return "Invalid player role";
  }

  if (merged.team) {
    if (!mongoose.Types.ObjectId.isValid(merged.team)) {
      return "Invalid team ID";
    }

    const teamExists = await Team.exists({
      _id: merged.team
    });

    if (!teamExists) {
      return "Team not found";
    }
  }

  if (merged.statistics) {
    for (const key of Object.keys(merged.statistics)) {
      if (!STAT_FIELDS.includes(key)) {
        return `Invalid statistics field: ${key}`;
      }
    }

    const hasStatistics = Object.values(
      merged.statistics
    ).some(value => value !== null && value !== undefined && value !== "");

    const hasSource = Boolean(
      merged.statisticsSource &&
      String(merged.statisticsSource).trim()
    );

    const hasVerifiedDate = Boolean(
      merged.statisticsVerifiedAt
    );

    if (hasStatistics && (!hasSource || !hasVerifiedDate)) {
      return "Statistics require both source and verification date";
    }

    if (hasSource !== hasVerifiedDate) {
      return "Statistics source and verification date must be provided together";
    }

    if (hasVerifiedDate) {
      const verifiedDate = new Date(
        merged.statisticsVerifiedAt
      );

      if (Number.isNaN(verifiedDate.getTime())) {
        return "Invalid statistics verification date";
      }

      if (verifiedDate > new Date()) {
        return "Statistics verification date cannot be in the future";
      }
    }
  }

  return null;
};

// GET /api/players
const getPlayers = async (req, res) => {
  try {
    const { team, role, country } = req.query;

    const filter = {};

    if (team) {
      if (!mongoose.Types.ObjectId.isValid(team)) {
        return sendError(res, 400, "Invalid team ID");
      }

      filter.team = team;
    }

    if (role) {
      if (!ALLOWED_ROLES.includes(role)) {
        return sendError(res, 400, "Invalid player role");
      }

      filter.role = role;
    }

    if (country) {
      filter.country = country;
    }

    const players = await Player.find(filter)
      .populate("team", "name shortName logo")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: players.length,
      players
    });

  } catch (error) {
    console.error("Get players error:", error);

    return sendError(res, 500, "Failed to fetch players");
  }
};

// GET /api/players/:id
const getPlayerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid player ID");
    }

    const player = await Player.findById(id)
      .populate("team", "name shortName logo")
      .lean();

    if (!player) {
      return sendError(res, 404, "Player not found");
    }

    return res.status(200).json({
      success: true,
      player
    });

  } catch (error) {
    console.error("Get player error:", error);

    return sendError(res, 500, "Failed to fetch player");
  }
};

// POST /api/players
const createPlayer = async (req, res) => {
  try {
    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return sendError(res, 400, "Invalid player data");
    }

    const invalidFields = Object.keys(data).filter(
      key => !ALLOWED_FIELDS.includes(key)
    );

    if (invalidFields.length) {
      return sendError(
        res,
        400,
        `Unsupported fields: ${invalidFields.join(", ")}`
      );
    }

    const validationError = await validatePlayerData(data);

    if (validationError) {
      return sendError(res, 400, validationError);
    }

    if (!data.name || !data.country || !data.role) {
      return sendError(
        res,
        400,
        "Name, country and role are required"
      );
    }

    const player = await Player.create(data);

    const populatedPlayer = await Player.findById(player._id)
      .populate("team", "name shortName logo")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Player created successfully",
      player: populatedPlayer
    });

  } catch (error) {
    console.error("Create player error:", error);

    if (error.name === "ValidationError") {
      return sendError(res, 400, error.message);
    }

    return sendError(res, 500, "Failed to create player");
  }
};

// PUT /api/players/:id
const updatePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid player ID");
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return sendError(res, 400, "Invalid player data");
    }

    const invalidFields = Object.keys(data).filter(
      key => !ALLOWED_FIELDS.includes(key)
    );

    if (invalidFields.length) {
      return sendError(
        res,
        400,
        `Unsupported fields: ${invalidFields.join(", ")}`
      );
    }

    const player = await Player.findById(id);

    if (!player) {
      return sendError(res, 404, "Player not found");
    }

    const validationError = await validatePlayerData(data, player);

    if (validationError) {
      return sendError(res, 400, validationError);
    }

    if (data.statistics) {
      data.statistics = {
        ...player.statistics,
        ...data.statistics
      };
    }

    Object.assign(player, data);

    await player.save();

    const updatedPlayer = await Player.findById(id)
      .populate("team", "name shortName logo")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Player updated successfully",
      player: updatedPlayer
    });

  } catch (error) {
    console.error("Update player error:", error);

    if (error.name === "ValidationError") {
      return sendError(res, 400, error.message);
    }

    return sendError(res, 500, "Failed to update player");
  }
};

// DELETE /api/players/:id
const deletePlayer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 400, "Invalid player ID");
    }

    const player = await Player.findByIdAndDelete(id);

    if (!player) {
      return sendError(res, 404, "Player not found");
    }

    // Clear team captain reference if necessary.
    await Team.updateMany(
      { captain: player._id },
      { $set: { captain: null } }
    );

    return res.status(200).json({
      success: true,
      message: "Player deleted successfully"
    });

  } catch (error) {
    console.error("Delete player error:", error);

    return sendError(res, 500, "Failed to delete player");
  }
};

module.exports = {
  getPlayers,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer
};
