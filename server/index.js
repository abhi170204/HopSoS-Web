require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { Pool } = require("pg");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

app.use(cors());
app.use(express.json());

const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
  : null;

const memoryStore = [
  {
    messageId: "hopsos-seed-01",
    senderName: "Node-Pixel7a",
    emergencyType: "MEDICAL",
    message: "First-aid & insulin needed near College Street crossing.",
    latitude: 22.5726,
    longitude: 88.3639,
    hopCount: 2,
    timestamp: Date.now() - 240000,
  },
];

app.get("/api/sos", async (req, res) => {
  try {
    if (pool) {
      const { rows } = await pool.query(
        `SELECT message_id AS "messageId",
                sender_name AS "senderName",
                emergency_type AS "emergencyType",
                message,
                latitude,
                longitude,
                hop_count AS "hopCount",
                EXTRACT(EPOCH FROM created_at) * 1000 AS timestamp
         FROM sos_packets
         ORDER BY created_at DESC
         LIMIT 150`
      );
      return res.json(rows);
    }
    res.json(memoryStore);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/sos", async (req, res) => {
  const { messageId, senderName, emergencyType, message, latitude, longitude, hopCount, timestamp } = req.body;

  if (!messageId || latitude == null || longitude == null) {
    return res.status(400).json({ error: "Missing required SOS telemetry fields" });
  }

  const packet = {
    messageId,
    senderName: senderName || "HopSOS-Node",
    emergencyType: emergencyType || "MEDICAL",
    message: message || "Emergency assistance requested.",
    latitude: Number(latitude),
    longitude: Number(longitude),
    hopCount: Number(hopCount || 0),
    timestamp: timestamp || Date.now(),
  };

  try {
    if (pool) {
      await pool.query(
        `INSERT INTO sos_packets (message_id, sender_name, emergency_type, message, latitude, longitude, hop_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (message_id) DO NOTHING`,
        [packet.messageId, packet.senderName, packet.emergencyType, packet.message, packet.latitude, packet.longitude, packet.hopCount]
      );
    } else if (!memoryStore.some((p) => p.messageId === packet.messageId)) {
      memoryStore.unshift(packet);
    }

    io.emit("sos:new", packet);
    res.status(201).json({ status: "synced", packet });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

io.on("connection", (socket) => {
  console.log(`Dispatch Console connected: ${socket.id}`);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`HopSOS API & Socket Server running on http://localhost:${PORT}`);
});