const express = require("express");
const router = express.Router();
const {
  registerProduct, addStage, getMyProducts,
  getAllProducts, getPublicProduct, searchByBatch
} = require("../controllers/productController");
const { protect, adminOnly, manufacturerOnly } = require("../middleware/auth");

// Public routes (no auth needed)
router.get("/public/:productId", getPublicProduct);
router.get("/search", searchByBatch);

// Protected routes
router.get("/my", protect, manufacturerOnly, getMyProducts);
router.get("/", protect, adminOnly, getAllProducts);
router.post("/register", protect, manufacturerOnly, registerProduct);
router.post("/:productId/stage", protect, manufacturerOnly, addStage);

module.exports = router;