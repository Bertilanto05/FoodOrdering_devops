const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
  deliveryPerson: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  status: { type: String, enum: ["Waiting for assignment", "Assigned", "Picked up", "On the way", "Delivered"], default: "Waiting for assignment" },
  estimatedMinutes: { type: Number, default: 35 },
  notes: String
}, { timestamps: true });
module.exports = mongoose.model("Delivery", schema);
