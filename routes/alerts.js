const express = require("express");
const router = express.Router();
const Alert = require("../models/Alert");

// GET all alerts (latest 50)
router.get("/", async (req, res) => {
  try {
    const alerts = await Alert.find()
      .sort({ timestamp: -1 })
      .limit(50);
    res.json({ success: true, data: alerts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST — Arduino logs an alert after sending SMS
// Body: { drainId, drainName, level, phone, message, delivered }
router.post("/", async (req, res) => {
  try {
    const { drainId, drainName, level, phone, message, delivered } = req.body;

    if (!drainId || !level || !phone) {
      return res.status(400).json({ success: false, error: "drainId, level, phone required" });
    }

    const alert = await Alert.create({
      drainId,
      drainName: drainName || drainId,
      level,
      phone,
      message: message || `Flood Warning at ${drainName} — Level: ${level}%`,
      delivered: delivered !== undefined ? delivered : true,
      timestamp: new Date(),
    });

    // Push alert to React dashboard live
    req.app.get("io").emit("newAlert", alert);

    res.json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE alert
router.delete("/:id", async (req, res) => {
  try {
    await Alert.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Alert deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
