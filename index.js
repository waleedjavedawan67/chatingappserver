import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
  maxHttpBufferSize: 1e8 // 10 MB
});

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  // Listen to all incoming events
  const listener = (eventName, ...args) => {
    console.log(eventName, args);
  };

  socket.onAny(listener);

  // Join a room
  socket.on("join", (roomID) => {
    socket.join(roomID);
  });

  // Leave a room
  socket.on("leave", (roomID) => {
    socket.leave(roomID);
  });
    // Send a message to a room
  socket.on("send", (packet) => {
    io.to(packet.room).emit("message", packet);
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);

    // Remove the given catch-all listener
    socket.offAny(listener);

    // To remove all catch-all listeners:
    // socket.offAny();
  });
});

app.get("/", (req, res) => {
  res.send("Server is running");
});

server.listen(5050, () => {
  console.log("Server is running on port 5050");
});