const express = require("express");
const router = express.Router();
const {
  login, register, createUser, getAllUsers, getMe
} = require("../controllers/authController");
const { protect, adminOnly } = require("../middleware/auth");

router.post("/login", login);
router.post("/register", register);
router.get("/me", protect, getMe);
router.get("/users", protect, adminOnly, getAllUsers);
router.post("/create-user", protect, adminOnly, createUser);

module.exports = router;