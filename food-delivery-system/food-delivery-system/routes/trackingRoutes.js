const router = require("express").Router();
const Order = require("../models/Order");
const Delivery = require("../models/Delivery");
const { protect } = require("../middleware/auth");

router.get("/:orderId", protect, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found" });
    const delivery = await Delivery.findOne({ order: order._id }).populate("deliveryPerson", "name phone");
    res.json({ orderId: order._id, orderStatus: order.status, delivery: delivery || null });
  } catch { res.status(400).json({ message: "Invalid order ID" }); }
});
module.exports = router;
