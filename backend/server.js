require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");

const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const matchRoutes = require("./src/routes/matchRoutes");
const chatRoutes = require("./src/routes/chatRoutes");
const teamRoutes = require("./src/routes/teamRoutes");
const playerRoutes = require("./src/routes/playerRoutes");

const simulatorRoutes = require("./src/routes/simulatorRoutes");


const {
  startSimulator,
  stopSimulator,
} = require("./src/simulator/simulatorService");

const {
  attachWebSocket,
} = require("./src/websocket/websocketService");

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/matches", chatRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/players", playerRoutes);

app.use("/api/matches", simulatorRoutes);


app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

const startServer = async () => {
  try {
    await connectDB();

    attachWebSocket(server);

    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
      console.log(`Krikbuzz Live Backend running on port ${PORT}`);
      console.log("MongoDB connected successfully.");

    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

const shutdown = () => {
  console.log("Shutting down Krikbuzz Live...");

  stopSimulator();

  server.close(() => {
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();
