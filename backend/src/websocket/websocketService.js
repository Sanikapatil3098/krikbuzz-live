
const { WebSocketServer, WebSocket } = require("ws");
const Ball = require("../models/Ball");

let wss = null;

const clients = new Map();

// Send data to a connected WebSocket client.
function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

// Broadcast a new ball to all clients connected to that match.
function broadcastBall(ball) {
  if (!wss || !ball?.matchId) return;

  const matchClients = clients.get(String(ball.matchId));

  if (!matchClients) return;

  const message = {
    type: "ball",
    seq: ball.seq,
    ball,
  };

  for (const client of matchClients) {
    if (client.ws.readyState !== WebSocket.OPEN) continue;

    if (client.replaying) {
      client.pending.push(message);
    } else if (client.lastSentSeq < ball.seq) {
      send(client.ws, message);
      client.lastSentSeq = ball.seq;
    }
  }
}

// Broadcast a saved chat message to clients of the same match.
function broadcastChat(chatMessage) {
  if (!wss || !chatMessage?.matchId) return;

  const matchClients = clients.get(String(chatMessage.matchId));

  if (!matchClients) return;

  const payload = {
    type: "chat",
    message: chatMessage,
  };

  for (const client of matchClients) {
    send(client.ws, payload);
  }
}

// Initialize WebSocket server.
function attachWebSocket(server) {
  if (wss) return wss;

  wss = new WebSocketServer({
    server,
    path: "/ws",
  });

  wss.on("connection", async (ws, req) => {
    const params = new URL(
      req.url,
      "http://localhost"
    ).searchParams;

    const matchId = params.get("matchId");
    const sinceValue = Number(params.get("since") || 0);

    if (
      !matchId ||
      !Number.isSafeInteger(sinceValue) ||
      sinceValue < 0
    ) {
      send(ws, {
        type: "error",
        message: "Invalid matchId or since parameter.",
      });

      ws.close(1008, "Invalid parameters");
      return;
    }

    const client = {
      ws,
      lastSentSeq: sinceValue,
      replaying: true,
      pending: [],
    };

    if (!clients.has(matchId)) {
      clients.set(matchId, new Set());
    }

    clients.get(matchId).add(client);

    console.log(
      `[WebSocket] Client connected: ${matchId}, since=${sinceValue}`
    );

    try {
      // Replay historical balls missed by this client.
      const missedBalls = await Ball.find({
        matchId,
        seq: { $gt: sinceValue },
      })
        .sort({ seq: 1 })
        .lean();

      for (const ball of missedBalls) {
        if (ws.readyState !== WebSocket.OPEN) break;

        if (ball.seq > client.lastSentSeq) {
          send(ws, {
            type: "ball",
            seq: ball.seq,
            ball,
          });

          client.lastSentSeq = ball.seq;
        }
      }

      // Deliver balls received while historical replay was running.
      client.pending.sort((a, b) => a.seq - b.seq);

      for (const message of client.pending) {
        if (ws.readyState !== WebSocket.OPEN) break;

        if (message.seq > client.lastSentSeq) {
          send(ws, message);
          client.lastSentSeq = message.seq;
        }
      }

      client.pending = [];
      client.replaying = false;

      send(ws, {
        type: "connected",
        matchId,
        lastSeq: client.lastSentSeq,
      });

    } catch (error) {
      console.error(
        "[WebSocket] Replay failed:",
        error.message
      );

      send(ws, {
        type: "error",
        message: "Unable to replay match deliveries.",
      });

      ws.close(1011, "Replay failed");
    }

    ws.on("close", () => {
      const matchClients = clients.get(matchId);

      if (matchClients) {
        matchClients.delete(client);

        if (matchClients.size === 0) {
          clients.delete(matchId);
        }
      }

      console.log(
        `[WebSocket] Client disconnected: ${matchId}`
      );
    });

    ws.on("error", (error) => {
      console.error(
        "[WebSocket] Client error:",
        error.message
      );
    });
  });

  wss.on("error", (error) => {
    console.error(
      "[WebSocket] Server error:",
      error.message
    );
  });

  console.log("[WebSocket] Server initialized at /ws");

  return wss;
}

module.exports = {
  attachWebSocket,
  broadcastBall,
  broadcastChat,
};
