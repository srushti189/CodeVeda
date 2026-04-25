const express = require("express");
const router = express.Router();
const Farmer = require("../models/Farmer");
const { protect, farmerOnly } = require("../middleware/auth");

// Get my farmer profile
router.get("/profile", protect, farmerOnly, async (req, res) => {
  try {
    const farmer = await Farmer.findOne({ userId: req.user._id });
    res.json({ success: true, farmer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update farmer profile
router.put("/profile", protect, farmerOnly, async (req, res) => {
  try {
    const farmer = await Farmer.findOneAndUpdate(
      { userId: req.user._id },
      req.body,
      { new: true }
    );
    res.json({ success: true, farmer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all farmers (public)
router.get("/", async (req, res) => {
  try {
    const farmers = await Farmer.find({ verified: true })
      .populate("userId", "name location");
    res.json({ success: true, farmers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;