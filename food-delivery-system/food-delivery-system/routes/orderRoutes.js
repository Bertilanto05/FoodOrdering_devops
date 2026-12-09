const router = require("express").Router();
const Cart = require("../models/Cart");
const Food = require("../models/Food");
const Order = require("../models/Order");
const Delivery = require("../models/Delivery");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);
router.post("/", async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.food");
    if (!cart || !cart.items.length) return res.status(400).json({ message: "Your cart is empty" });
    const items = [];
    let total = 0;
    for (const item of cart.items) {
      if (!item.food || !item.food.available) return res.status(400).json({ message: "A food item is no longer available" });
      items.push({ food: item.food._id, name: item.food.name, price: item.food.price, quantity: item.quantity });
      total += item.food.price * item.quantity;
    }
    const order = await Order.create({ user: req.user._id, items, total, deliveryAddress: req.body.deliveryAddress || req.user.address });
    await Delivery.create({ order: order._id });
    await Cart.findOneAndDelete({ user: req.user._id });
    res.status(201).json({ message: "Order placed", order });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.get("/my", async (req, res) => {
  try { res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 })); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch { res.status(400).json({ message: "Invalid order ID" }); }
});
router.put("/:id/status", adminOnly, async (req, res) => {
  const allowed = ["Confirmed", "Preparing", "Out for delivery", "Delivered", "Cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid status" });
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});
module.exports = router;
