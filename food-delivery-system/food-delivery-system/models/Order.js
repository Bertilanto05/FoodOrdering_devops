const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ food: { type: mongoose.Schema.Types.ObjectId, ref: "Food" }, name: String, price: Number, quantity: Number }],
  total: Number,
  deliveryAddress: String,
  status: { type: String, enum: ["Placed", "Confirmed", "Preparing", "Out for delivery", "Delivered", "Cancelled"], default: "Placed" }
}, { timestamps: true });
module.exports = mongoose.model("Order", schema);
