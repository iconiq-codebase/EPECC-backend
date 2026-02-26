const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const {
    createBlog,
    getAllBlogs,
    getBlogBySlug,
    updateBlog,
    deleteBlog
} = require("../controllers/blogController");
const { protectAdmin } = require('../middlewares/authMiddleware')

// Create blog with image upload
router.post("/create", protectAdmin, upload.single("image"), createBlog);

// Get all blogs
router.get("/get-all", getAllBlogs);

// Get single blog by slug
router.get("/get-by-slug/:slug", getBlogBySlug);

// Update blog by ID with optional image upload
router.put("/update/:id", protectAdmin, upload.single("image"), updateBlog);

// Delete blog by ID
router.delete("/delete/:id", protectAdmin, deleteBlog);

module.exports = router;