
const Match = require("../models/Match");
const { startSimulator } = require("../simulator/simulatorService");

// POST /api/matches/:id/simulate
const startMatchSimulation = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found."
      });
    }

    if (!match.isDemo) {
      return res.status(400).json({
        success: false,
        message: "Simulation is allowed only for demo matches."
      });
    }

    if (match.status !== "live") {
      return res.status(400).json({
        success: false,
        message: "Match must have live status to start simulation."
      });
    }

    const result = startSimulator(id);

    return res.status(200).json({
      success: true,
      message: result.alreadyRunning
        ? "Simulation is already running."
        : "Demo match simulation started successfully.",
      matchId: id,
      simulatorRunning: true,
      alreadyRunning: result.alreadyRunning
    });

  } catch (error) {
    console.error("[Simulator Controller]", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to start match simulation."
    });
  }
};

module.exports = {
  startMatchSimulation
};
