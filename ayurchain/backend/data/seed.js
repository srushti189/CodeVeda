const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: "../.env" });

const User = require("../models/User");
const Product = require("../models/Product");
const Herb = require("../models/Herb");
const Farmer = require("../models/Farmer");

const MONGO_URI = "mongodb://localhost:27017/ayurchain";

// Realistic herb data (based on WHO/AYUSH data)
const herbs = [
  {
    name: "Ashwagandha",
    scientificName: "Withania somnifera",
    category: "Adaptogen",
    origin: "Rajasthan, India",
    purityLevel: 98,
    adulterationRisk: 78,
    commonUses: ["Stress relief", "Immunity", "Energy"],
    harvestSeason: "Oct-Feb",
    qualityGrade: "A+",
    price: 450,
    unit: "kg"
  },
  {
    name: "Shatavari",
    scientificName: "Asparagus racemosus",
    category: "Rejuvenative",
    origin: "Himachal Pradesh, India",
    purityLevel: 96,
    adulterationRisk: 72,
    commonUses: ["Women health", "Immunity", "Digestion"],
    harvestSeason: "Nov-Jan",
    qualityGrade: "A",
    price: 380,
    unit: "kg"
  },
  {
    name: "Brahmi",
    scientificName: "Bacopa monnieri",
    category: "Nootropic",
    origin: "Uttar Pradesh, India",
    purityLevel: 97,
    adulterationRisk: 65,
    commonUses: ["Memory", "Anxiety", "Brain health"],
    harvestSeason: "Year-round",
    qualityGrade: "A",
    price: 520,
    unit: "kg"
  },
  {
    name: "Triphala",
    scientificName: "Three-fruit combination",
    category: "Digestive",
    origin: "Gujarat, India",
    purityLevel: 95,
    adulterationRisk: 55,
    commonUses: ["Digestion", "Detox", "Eye health"],
    harvestSeason: "Sep-Dec",
    qualityGrade: "A",
    price: 280,
    unit: "kg"
  },
  {
    name: "Neem",
    scientificName: "Azadirachta indica",
    category: "Antibacterial",
    origin: "Maharashtra, India",
    purityLevel: 99,
    adulterationRisk: 20,
    commonUses: ["Skin", "Blood purifier", "Immunity"],
    harvestSeason: "Year-round",
    qualityGrade: "A+",
    price: 150,
    unit: "kg"
  },
  {
    name: "Giloy",
    scientificName: "Tinospora cordifolia",
    category: "Immunomodulator",
    origin: "Madhya Pradesh, India",
    purityLevel: 96,
    adulterationRisk: 45,
    commonUses: ["Immunity", "Fever", "Diabetes"],
    harvestSeason: "Year-round",
    qualityGrade: "A",
    price: 320,
    unit: "kg"
  }
];

// Realistic products
const makeProducts = (mfrId) => [
  {
    productId: "AYUR-001",
    productName: "Ashwagandha Gold Capsules",
    batch: "BT-2024-089",
    expiry: "2026-12",
    manufacturerId: mfrId,
    manufacturerName: "HerboVeda Pvt Ltd",
    farmerName: "Rajan Patel",
    farmerLocation: "Rajkot, Gujarat",
    farmerLat: 22.3039,
    farmerLng: 70.8022,
    ingredients: [
      { name: "Ashwagandha Root", source: "Rajkot, Gujarat", purity: "98.5%", farmId: "FARM-GJ-021" },
      { name: "Brahmi Extract", source: "Nashik, Maharashtra", purity: "96.2%", farmId: "FARM-MH-034" }
    ],
    stages: [
      {
        stageName: "Herb Collection",
        location: "Rajkot, Gujarat",
        handlerName: "Rajan Patel",
        timestamp: new Date("2024-01-15"),
        blockchainTxHash: "0xabc123def456",
        blockId: "#2847291",
        verified: true
      },
      {
        stageName: "Collector",
        location: "Ahmedabad, Gujarat",
        handlerName: "AgriCollect Pvt Ltd",
        timestamp: new Date("2024-01-20"),
        blockchainTxHash: "0xdef456ghi789",
        blockId: "#2847456",
        verified: true
      },
      {
        stageName: "Processor",
        location: "Pune, Maharashtra",
        handlerName: "HerboProcess Labs",
        timestamp: new Date("2024-02-01"),
        blockchainTxHash: "0xghi789jkl012",
        blockId: "#2847892",
        verified: true
      },
      {
        stageName: "Manufacturer",
        location: "Bangalore, Karnataka",
        handlerName: "HerboVeda Manufacturing",
        timestamp: new Date("2024-02-15"),
        blockchainTxHash: "0xjkl012mno345",
        blockId: "#2848234",
        verified: true
      },
      {
        stageName: "Quality Testing",
        location: "Hyderabad, Telangana",
        handlerName: "NaturaLab Testing",
        timestamp: new Date("2024-02-20"),
        blockchainTxHash: "0xmno345pqr678",
        blockId: "#2848400",
        verified: true
      },
      {
        stageName: "Distributor",
        location: "Chennai, Tamil Nadu",
        handlerName: "NaturaDistrib Co.",
        timestamp: new Date("2024-03-01"),
        blockchainTxHash: "0xpqr678stu901",
        blockId: "#2848567",
        verified: true
      }
    ],
    certifications: {
      ayush: "AYUSH-MFG-2024-GJ-0892",
      gmp: "GMP-WHO-2024-0234",
      fssai: "FSSAI-2024-KA-78901",
      labReport: "LAB-A+-NL-2024-0123"
    },
    trustScore: 95,
    authenticityScore: 97,
    purityScore: 98,
    carbonScore: 84,
    blockchainTxHash: "0xPRODUCT_MAIN_HASH",
    isVerified: true
  },
  {
    productId: "AYUR-002",
    productName: "Brahmi Memory Boost",
    batch: "BT-2024-102",
    expiry: "2026-10",
    manufacturerId: mfrId,
    manufacturerName: "HerboVeda Pvt Ltd",
    farmerName: "Suresh Kumar",
    farmerLocation: "Nashik, Maharashtra",
    farmerLat: 20.0059,
    farmerLng: 73.7897,
    ingredients: [
      { name: "Brahmi Leaves", source: "Nashik, Maharashtra", purity: "97%", farmId: "FARM-MH-045" },
      { name: "Shankhpushpi", source: "Pune, Maharashtra", purity: "95%", farmId: "FARM-MH-067" }
    ],
    stages: [
      {
        stageName: "Herb Collection",
        location: "Nashik, Maharashtra",
        handlerName: "Suresh Kumar",
        timestamp: new Date("2024-02-10"),
        blockchainTxHash: "0xBRAHMI001",
        blockId: "#2848890",
        verified: true
      },
      {
        stageName: "Manufacturer",
        location: "Pune, Maharashtra",
        handlerName: "HerboVeda Manufacturing",
        timestamp: new Date("2024-03-01"),
        blockchainTxHash: "0xBRAHMI002",
        blockId: "#2849100",
        verified: true
      }
    ],
    certifications: {
      ayush: "AYUSH-MFG-2024-MH-0445",
      gmp: "GMP-WHO-2024-0289",
      fssai: "FSSAI-2024-MH-45678",
      labReport: "LAB-A-NL-2024-0456"
    },
    trustScore: 91,
    authenticityScore: 93,
    purityScore: 95,
    carbonScore: 79,
    blockchainTxHash: "0xPRODUCT_BRAHMI_HASH",
    isVerified: true
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB Connected");

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Herb.deleteMany({});
    await Farmer.deleteMany({});
    console.log("Cleared existing data");

    // Create herbs
    const createdHerbs = await Herb.insertMany(herbs);
    console.log(`Created ${createdHerbs.length} herbs`);

    // Create users
    const adminUser = await User.create({
      name: "Admin",
      email: "admin@ayurchain.com",
      password: "admin123",
      role: "admin",
      companyName: "AyurChain HQ"
    });

    const mfrUser = await User.create({
      name: "Rajesh Sharma",
      email: "mfr@ayurchain.com",
      password: "mfr123",
      role: "manufacturer",
      companyName: "HerboVeda Pvt Ltd"
    });

    const farmerUser = await User.create({
      name: "Rajan Patel",
      email: "farmer@ayurchain.com",
      password: "farmer123",
      role: "farmer",
      location: "Rajkot, Gujarat"
    });

    const consumerUser = await User.create({
      name: "Priya Nair",
      email: "consumer@ayurchain.com",
      password: "consumer123",
      role: "consumer"
    });

    console.log("Created 4 users");

    // Create farmer profile
    await Farmer.create({
      userId: farmerUser._id,
      farmName: "Patel Organic Farm",
      location: "Rajkot, Gujarat",
      lat: 22.3039,
      lng: 70.8022,
      certifiedOrganic: true,
      herbs: ["Ashwagandha", "Brahmi", "Shatavari"],
      totalHarvests: 12,
      rating: 4.8,
      verified: true
    });

    console.log("Created farmer profile");

    // Create products
    const products = makeProducts(mfrUser._id);
    await Product.insertMany(products);
    console.log(`Created ${products.length} products`);

    console.log("\n========================================");
    console.log("  Database seeded successfully!");
    console.log("========================================");
    console.log("  Admin:        admin@ayurchain.com / admin123");
    console.log("  Manufacturer: mfr@ayurchain.com / mfr123");
    console.log("  Farmer:       farmer@ayurchain.com / farmer123");
    console.log("  Consumer:     consumer@ayurchain.com / consumer123");
    console.log("========================================");
    console.log("  Test Products: AYUR-001, AYUR-002");
    console.log("========================================");

    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

seed();
