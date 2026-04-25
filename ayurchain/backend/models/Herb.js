const mongoose = require("mongoose");

const herbSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    scientificName: { type: String, default: "" },
    category: { type: String, default: "Medicinal" },
    origin: { type: String, default: "India" },
    purityLevel: { type: Number, default: 95 },
    adulterationRisk: { type: Number, default: 20 },
    commonUses: [{ type: String }],
    harvestSeason: { type: String, default: "Year-round" },
    qualityGrade: {
      type: String,
      enum: ["A+", "A", "B", "C"],
      default: "A"
    },
    price: { type: Number, default: 0 },
    unit: { type: String, default: "kg" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Herb", herbSchema);