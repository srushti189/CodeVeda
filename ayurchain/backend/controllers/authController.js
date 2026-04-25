const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Farmer = require("../models/Farmer");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(400).json({ error: "Invalid email or password" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(400).json({ error: "Invalid email or password" });

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Register (public - for consumer/farmer self signup)
const register = async (req, res) => {
  try {
    const { name, email, password, role, companyName, phone, location } = req.body;

    // Only allow consumer and farmer to self-register
    if (!["consumer", "farmer"].includes(role)) {
      return res.status(403).json({
        error: "Only consumers and farmers can self-register"
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(400).json({ error: "Email already exists" });

    const user = await User.create({
      name, email, password,
      role: role || "consumer",
      companyName: companyName || "",
      phone: phone || "",
      location: location || ""
    });

    // If farmer, create farmer profile
    if (role === "farmer") {
      await Farmer.create({
        userId: user._id,
        farmName: companyName || name + "'s Farm",
        location: location || "",
        herbs: []
      });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin creates manufacturer account
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, companyName, phone } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(400).json({ error: "Email already exists" });

    const user = await User.create({
      name, email, password,
      role: role || "manufacturer",
      companyName: companyName || "",
      phone: phone || ""
    });

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all users (admin)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get current user
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

module.exports = { login, register, createUser, getAllUsers, getMe };