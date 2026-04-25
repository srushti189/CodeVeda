const Product = require("../models/Product");

// Register product - manufacturer
const registerProduct = async (req, res) => {
  try {
    const {
      productId, productName, batch, expiry,
      ingredients, farmerName, farmerLocation,
      farmerLat, farmerLng
    } = req.body;

    if (!productId || !productName)
      return res.status(400).json({ error: "Product ID and name required" });

    const existing = await Product.findOne({ productId });
    if (existing)
      return res.status(400).json({ error: "Product ID already exists" });

    const product = await Product.create({
      productId, productName, batch, expiry,
      manufacturerId: req.user._id,
      manufacturerName: req.user.companyName || req.user.name,
      ingredients: ingredients || [],
      farmerName: farmerName || "",
      farmerLocation: farmerLocation || "",
      farmerLat: parseFloat(farmerLat) || 22.3039,
      farmerLng: parseFloat(farmerLng) || 70.8022,
      blockchainTxHash: "0xBLOCKCHAIN_" + Date.now()
    });

    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add stage - manufacturer
const addStage = async (req, res) => {
  try {
    const { stageName, location, handlerName, notes } = req.body;

    if (!stageName || !location || !handlerName)
      return res.status(400).json({ error: "All stage fields required" });

    const product = await Product.findOne({
      productId: req.params.productId,
      manufacturerId: req.user._id
    });

    if (!product)
      return res.status(404).json({ error: "Product not found or not yours" });

    const newStage = {
      stageName, location, handlerName,
      notes: notes || "",
      timestamp: new Date(),
      blockchainTxHash: "0xSTAGE_" + Date.now(),
      blockId: "#" + Math.floor(Math.random() * 9000000 + 1000000),
      verified: true
    };

    product.stages.push(newStage);
    await product.save();

    res.json({ success: true, stage: newStage });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get my products - manufacturer
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ manufacturerId: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all products - admin
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("manufacturerId", "name email companyName")
      .sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single product - public (consumer)
const getPublicProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.productId });
    if (!product)
      return res.status(404).json({ error: "Product not found" });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Search product by batch ID - consumer
const searchByBatch = async (req, res) => {
  try {
    const { batch } = req.query;
    const products = await Product.find({
      $or: [
        { batch: { $regex: batch, $options: "i" } },
        { productId: { $regex: batch, $options: "i" } },
        { productName: { $regex: batch, $options: "i" } }
      ]
    }).limit(10);
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  registerProduct,
  addStage,
  getMyProducts,
  getAllProducts,
  getPublicProduct,
  searchByBatch
};