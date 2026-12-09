const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  phone: String,
  address: String,
  role: { type: String, enum: ["customer", "admin", "delivery"], default: "customer" }
}, { timestamps: true });
module.exports = mongoose.model("User", userSchema);
