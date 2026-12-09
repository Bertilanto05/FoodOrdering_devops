const router = require("express").Router();
const Payment = require("../models/Payment");
const Order = require("../models/Order");
const { protect } = require("../middleware/auth");

router.use(protect);
// Demo-only payment simulation. Do not collect or store real card details here.
router.post("/", async (req, res) => {
  try {
    const { orderId, method = "Demo Online Payment" } = req.body;
    const order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (!["Cash on Delivery", "Demo Online Payment"].includes(method)) return res.status(400).json({ message: "Unsupported payment method" });
    const payment = await Payment.create({
      order: order._id, user: req.user._id, amount: order.total, method,
      status: method === "Cash on Delivery" ? "Pending" : "Paid",
      transactionId: method === "Demo Online Payment" ? "DEMO-" + Date.now() : undefined
    });
    res.status(201).json({ message: method === "Cash on Delivery" ? "Cash on delivery selected" : "Demo payment successful", payment });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.get("/my", async (req, res) => {
  res.json(await Payment.find({ user: req.user._id }).populate("order", "status total").sort({ createdAt: -1 }));
});
module.exports = router;
