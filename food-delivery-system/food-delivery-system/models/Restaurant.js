const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  address: String,
  cuisine: String,
  image: String,
  isOpen: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model("Restaurant", schema);
