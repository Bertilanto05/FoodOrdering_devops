const router = require("express").Router();
const Cart = require("../models/Cart");
const Food = require("../models/Food");
const { protect } = require("../middleware/auth");

router.use(protect);
router.get("/", async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.food");
    res.json(cart || { items: [] });
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.post("/items", async (req, res) => {
  try {
    const { foodId, quantity = 1 } = req.body;
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) return res.status(400).json({ message: "Quantity must be at least 1" });
    const food = await Food.findById(foodId);
    if (!food || !food.available) return res.status(404).json({ message: "Food item unavailable" });
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    const item = cart.items.find(i => i.food.toString() === foodId);
    if (item) item.quantity += Number(quantity);
    else cart.items.push({ food: foodId, quantity: Number(quantity) });
    await cart.save();
    res.json(await cart.populate("items.food"));
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.put("/items/:foodId", async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: "Quantity must be at least 1" });
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    const item = cart.items.find(i => i.food.toString() === req.params.foodId);
    if (!item) return res.status(404).json({ message: "Item not in cart" });
    item.quantity = quantity; await cart.save();
    res.json(await cart.populate("items.food"));
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/items/:foodId", async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    cart.items = cart.items.filter(i => i.food.toString() !== req.params.foodId);
    await cart.save(); res.json(await cart.populate("items.food"));
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/", async (req, res) => {
  await Cart.findOneAndDelete({ user: req.user._id });
  res.json({ message: "Cart cleared" });
});
module.exports = router;
