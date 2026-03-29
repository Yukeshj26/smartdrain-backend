const mongoose = require("mongoose");

const drainSchema = new mongoose.Schema(
  {
    drainId: { type: String, required: true, unique: true },
    name:    { type: String, required: true },
    lat:     { type: Number, default: 13.0827 },
    lng:     { type: Number, default: 80.2707 },
    level:   { type: Number, default: 0, min: 0, max: 100 },
    status:  { type: String, enum: ["normal", "warning", "critical"], default: "normal" },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Drain", drainSchema);
