const router = require("express").Router();
const Restaurant = require("../models/Restaurant");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", async (req, res) => {
  try {
    const filter = req.query.search ? { name: { $regex: req.query.search, $options: "i" } } : {};
    res.json(await Restaurant.find(filter).sort({ name: 1 }));
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.get("/:id", async (req, res) => {
  try {
    const item = await Restaurant.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Restaurant not found" });
    res.json(item);
  } catch (e) { res.status(400).json({ message: "Invalid restaurant ID" }); }
});
router.post("/", protect, adminOnly, async (req, res) => {
  try { res.status(201).json(await Restaurant.create(req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const item = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Restaurant not found" });
    res.json(item);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const item = await Restaurant.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Restaurant not found" });
    res.json({ message: "Restaurant deleted" });
  } catch (e) { res.status(400).json({ message: e.message }); }
});
module.exports = router;
