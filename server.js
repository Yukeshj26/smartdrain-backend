require("dotenv").config();  // ← MUST be line 1

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const drainRoutes = require("./routes/drains");
const alertRoutes = require("./routes/alerts");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

app.set("io", io);

app.use(cors());
app.use(express.json());

app.use("/api/drains", drainRoutes);
app.use("/api/alerts", alertRoutes);

app.get("/", (req, res) => {
  res.json({ status: "SmartDrain API running 🌧", time: new Date() });
});

io.on("connection", (socket) => {
  console.log("Dashboard connected:", socket.id);
  socket.on("disconnect", () =>
    console.log("Dashboard disconnected:", socket.id)
  );
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected ✅");
    server.listen(process.env.PORT || 5000, () => {
      console.log(`SmartDrain API on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB failed:", err.message);
    process.exit(1);
  });