// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const { loginAdmin, logoutAdmin, registerAdmin, getCurrentAdmin } = require("../controllers/adminController");
const { protectAdmin } = require("../middlewares/authMiddleware");

// Register admin
router.post("/register", registerAdmin);

// Login admin
router.post("/login", loginAdmin);

// Logout admin
router.post("/logout", logoutAdmin);

// get current admin 
router.get("/me", protectAdmin, getCurrentAdmin);

module.exports = router;
