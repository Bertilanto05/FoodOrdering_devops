const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true, min: 0 },
  category: String,
  image: String,
  available: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model("Food", schema);
