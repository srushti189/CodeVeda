const mongoose = require("mongoose");

const produceSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    farmerName: { type: String, default: "" },
    herbName: { type: String, required: true },
    quantity: { type: Number, required: true },
    unit: { type: String, default: "kg" },
    qualityGrade: { type: String, enum: ["A+", "A", "B", "C"], default: "A" },
    harvestDate: { type: String, default: "" },
    notes: { type: String, default: "" },
    // Auto-tracked location - set by server from GPS data sent by device
    location: { type: String, default: "" },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    status: {
      type: String,
      enum: ["available", "dispatched", "sold"],
      default: "available"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Produce", produceSchema);
