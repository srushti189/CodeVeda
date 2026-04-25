const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema({
  name: String,
  source: String,
  purity: String,
  farmId: String,
  herbId: { type: mongoose.Schema.Types.ObjectId, ref: "Herb" }
});

const stageSchema = new mongoose.Schema({
  stageName: {
    type: String,
    enum: [
      "Herb Collection",
      "Collector",
      "Processor",
      "Manufacturer",
      "Quality Testing",
      "Distributor",
      "Retailer"
    ]
  },
  location: String,
  handlerName: String,
  handlerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  timestamp: { type: Date, default: Date.now },
  blockchainTxHash: { type: String, default: "" },
  blockId: { type: String, default: "" },
  verified: { type: Boolean, default: true },
  notes: { type: String, default: "" }
});

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true, trim: true },
    productName: { type: String, required: true },
    batch: { type: String, default: "" },
    expiry: { type: String, default: "" },
    manufacturerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    manufacturerName: { type: String, default: "" },
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    farmerName: { type: String, default: "" },
    farmerLocation: { type: String, default: "" },
    farmerLat: { type: Number, default: 22.3039 },
    farmerLng: { type: Number, default: 70.8022 },
    ingredients: [ingredientSchema],
    stages: [stageSchema],
    certifications: {
      ayush: { type: String, default: "AYUSH-VERIFIED" },
      gmp: { type: String, default: "GMP-CERTIFIED" },
      fssai: { type: String, default: "FSSAI-APPROVED" },
      labReport: { type: String, default: "LAB-GRADE-A" }
    },
    trustScore: { type: Number, default: 92 },
    authenticityScore: { type: Number, default: 97 },
    purityScore: { type: Number, default: 95 },
    carbonScore: { type: Number, default: 82 },
    status: {
      type: String,
      enum: ["active", "recalled", "expired"],
      default: "active"
    },
    blockchainTxHash: { type: String, default: "" },
    isVerified: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);