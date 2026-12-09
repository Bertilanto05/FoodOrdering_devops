const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: Number,
  method: { type: String, enum: ["Cash on Delivery", "Demo Online Payment"], default: "Demo Online Payment" },
  status: { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
  transactionId: String
}, { timestamps: true });
module.exports = mongoose.model("Payment", schema);
