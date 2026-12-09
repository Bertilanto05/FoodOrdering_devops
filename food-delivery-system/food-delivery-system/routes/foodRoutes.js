const router = require("express").Router();
const Food = require("../models/Food");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", async (req, res) => {
  try {
    const filter = { available: true };
    if (req.query.restaurant) filter.restaurant = req.query.restaurant;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: "i" };
    res.json(await Food.find(filter).populate("restaurant", "name"));
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.post("/", protect, adminOnly, async (req, res) => {
  try { res.status(201).json(await Food.create(req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!food) return res.status(404).json({ message: "Food item not found" });
    res.json(food);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) return res.status(404).json({ message: "Food item not found" });
    res.json({ message: "Food item deleted" });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
module.exports = router;
