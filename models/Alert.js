const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    drainId:   { type: String, required: true },
    drainName: { type: String, required: true },
    level:     { type: Number, required: true },
    phone:     { type: String, required: true },
    message:   { type: String, required: true },
    delivered: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);
