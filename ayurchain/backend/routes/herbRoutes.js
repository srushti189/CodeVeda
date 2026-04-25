const express = require("express");
const router = express.Router();
const Herb = require("../models/Herb");
const { protect, adminOnly } = require("../middleware/auth");

// Get all herbs (public)
router.get("/", async (req, res) => {
  try {
    const herbs = await Herb.find().sort({ name: 1 });
    res.json({ success: true, herbs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single herb
router.get("/:id", async (req, res) => {
  try {
    const herb = await Herb.findById(req.params.id);
    if (!herb) return res.status(404).json({ error: "Herb not found" });
    res.json({ success: true, herb });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin adds herb
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const herb = await Herb.create(req.body);
    res.json({ success: true, herb });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;