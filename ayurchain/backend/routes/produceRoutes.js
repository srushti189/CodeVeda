const express = require("express");
const router = express.Router();
const Produce = require("../models/Produce");
const { protect, farmerOnly, adminOnly } = require("../middleware/auth");

// Farmer: log a new produce entry
router.post("/", protect, farmerOnly, async (req, res) => {
  try {
    const { herbName, quantity, unit, qualityGrade, harvestDate, notes, farmerName, location, lat, lng } = req.body;

    if (!herbName || !quantity) {
      return res.status(400).json({ error: "Herb name and quantity are required" });
    }

    const entry = await Produce.create({
      farmerId: req.user._id,
      farmerName: farmerName || req.user.name,
      herbName,
      quantity: parseFloat(quantity),
      unit: unit || "kg",
      qualityGrade: qualityGrade || "A",
      harvestDate: harvestDate || "",
      notes: notes || "",
      // Location comes from the device GPS, not user-typed input
      location: location || "",
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
    });

    res.json({ success: true, entry });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Farmer: get my produce entries
router.get("/my", protect, farmerOnly, async (req, res) => {
  try {
    const entries = await Produce.find({ farmerId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, entries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: get all produce entries
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const entries = await Produce.find()
      .populate("farmerId", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, entries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
