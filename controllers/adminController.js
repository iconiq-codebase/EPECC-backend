// controllers/adminController.js
const Admin = require("../models/adminModel");
const jwt = require("jsonwebtoken");

// Generate JWT
const generateToken = (adminId) => {
    return jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
        expiresIn: "1d",
    });
};

const registerAdmin = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            return res.status(400).json({ message: "Admin already exists" });
        }

        const admin = await Admin.create({
            name,
            email,
            password,
            role,
        });

        generateToken(admin._id);

        res.status(201).json({
            message: "Register successfully",
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
            },
        });
    } catch (error) {
        console.log('Register Error: ', error)
        res.status(500).json({ message: error.message });
    }
};

// @desc    Admin login (sets JWT in cookie)
// @route   POST /api/admin/login
// @access  Public
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const admin = await Admin.findOne({ email }).select("+password");
        if (!admin) return res.status(401).json({ message: "Invalid credentials" });

        const isMatch = await admin.matchPassword(password);
        if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

        // Update last login
        admin.lastLogin = new Date();
        await admin.save();

        const token = generateToken(admin._id);

        // Set JWT in HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production", // only HTTPS in prod
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000, // 1 day
        })
            .json({
                message: "Logged in successfully",
                admin: {
                    id: admin._id,
                    name: admin.name,
                    email: admin.email,
                    role: admin.role,
                },
            });
    } catch (error) {
        console.log('Register Error: ', error)
        res.status(500).json({ message: error.message });
    }
};

// @desc    Admin logout (clears cookie)
// @route   POST /api/admin/logout
// @access  Private
const logoutAdmin = (req, res) => {
    try {
        res.cookie("token", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            expires: new Date(0), // better than maxAge: 0
        });

        return res.status(200).json({
            message: "Logged out successfully",
        });

    } catch (error) {
        console.log("logout error : ", error);
        return res.status(500).json({ message: "Server error" });
    }
};

// @desc    Check admin auth
// @route   GET /api/admin/me
// @access  Private
const getCurrentAdmin = async (req, res) => {
    res.json({
        id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
    });
};


module.exports = {
    loginAdmin,
    logoutAdmin,
    registerAdmin,
    getCurrentAdmin
};
