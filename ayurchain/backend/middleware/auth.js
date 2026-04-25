const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect - verify token
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ error: "User not found" });
    if (!user.isActive) return res.status(401).json({ error: "Account deactivated" });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// Role checkers
const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Admin access only" });
  }
  next();
};

const manufacturerOnly = (req, res, next) => {
  if (req.user?.role !== "manufacturer") {
    return res.status(403).json({ error: "Manufacturer access only" });
  }
  next();
};

const farmerOnly = (req, res, next) => {
  if (req.user?.role !== "farmer") {
    return res.status(403).json({ error: "Farmer access only" });
  }
  next();
};

// Allow multiple roles
const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({
        error: `Access denied. Required roles: ${roles.join(", ")}`
      });
    }
    next();
  };
};

module.exports = { protect, adminOnly, manufacturerOnly, farmerOnly, allowRoles };