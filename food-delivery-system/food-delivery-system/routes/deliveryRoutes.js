const router = require("express").Router();
const Delivery = require("../models/Delivery");
const Order = require("../models/Order");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect, adminOnly);
router.get("/", async (req, res) => {
  res.json(await Delivery.find().populate("order").populate("deliveryPerson", "name phone").sort({ createdAt: -1 }));
});
router.put("/:id/assign", async (req, res) => {
  try {
    const delivery = await Delivery.findByIdAndUpdate(req.params.id,
      { deliveryPerson: req.body.deliveryPersonId, status: "Assigned" }, { new: true, runValidators: true });
    if (!delivery) return res.status(404).json({ message: "Delivery not found" });
    res.json(delivery);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.put("/:id/status", async (req, res) => {
  try {
    const allowed = ["Assigned", "Picked up", "On the way", "Delivered"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid delivery status" });
    const delivery = await Delivery.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!delivery) return res.status(404).json({ message: "Delivery not found" });
    if (req.body.status === "Delivered") await Order.findByIdAndUpdate(delivery.order, { status: "Delivered" });
    res.json(delivery);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
module.exports = router;
