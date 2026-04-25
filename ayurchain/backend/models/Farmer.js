const mongoose = require("mongoose");

const farmerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    farmName: { type: String, default: "" },
    location: { type: String, default: "" },
    lat: { type: Number, default: 22.3039 },
    lng: { type: Number, default: 70.8022 },
    certifiedOrganic: { type: Boolean, default: false },
    herbs: [{ type: String }],
    totalHarvests: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
    verified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Farmer", farmerSchema);