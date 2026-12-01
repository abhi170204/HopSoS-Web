import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function fetchActiveIncidents() {
  const response = await fetch(`${API_URL}/api/sos`);
  if (!response.ok) {
    throw new Error(`Failed to fetch incidents (${response.status})`);
  }
  return response.json();
}

export function connectToGridStream({ onConnect, onDisconnect, onNewPacket }) {
  const socket = io(API_URL, {
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
  });

  socket.on("connect", onConnect);
  socket.on("disconnect", onDisconnect);
  socket.on("sos:new", onNewPacket);

  return () => {
    socket.off("connect", onConnect);
    socket.off("disconnect", onDisconnect);
    socket.off("sos:new", onNewPacket);
    socket.disconnect();
  };
}