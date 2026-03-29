const express = require("express");
const router = express.Router();
const Drain = require("../models/Drain");

// GET all drains
router.get("/", async (req, res) => {
  try {
    const drains = await Drain.find().sort({ name: 1 });
    res.json({ success: true, data: drains });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET single drain
router.get("/:drainId", async (req, res) => {
  try {
    const drain = await Drain.findOne({ drainId: req.params.drainId });
    if (!drain) return res.status(404).json({ success: false, error: "Drain not found" });
    res.json({ success: true, data: drain });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST — Arduino + SIM800L pushes sensor data here via GPRS
// Body: { drainId, name, level, status, lat, lng }
router.post("/update", async (req, res) => {
  try {
    const { drainId, name, level, lat, lng } = req.body;

    if (!drainId || level === undefined) {
      return res.status(400).json({ success: false, error: "drainId and level required" });
    }

    const status =
      level >= 80 ? "critical" : level >= 55 ? "warning" : "normal";

    const drain = await Drain.findOneAndUpdate(
      { drainId },
      { drainId, name: name || drainId, level, status, lat, lng, lastUpdated: new Date() },
      { upsert: true, new: true }
    );

    // Push live update to React dashboard via WebSocket
    req.app.get("io").emit("drainUpdate", drain);

    res.json({ success: true, data: drain });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE drain
router.delete("/:drainId", async (req, res) => {
  try {
    await Drain.findOneAndDelete({ drainId: req.params.drainId });
    res.json({ success: true, message: "Drain deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
