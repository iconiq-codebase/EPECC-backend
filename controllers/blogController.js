const Blog = require("../models/blogModel");
const generateUniqueSlug = require("../utils/generateUniqueSlug");
const deleteFromCloudinary = require("../utils/deleteFromCloudinary");
const uploadImage = require("../utils/uploadImage");

// ============================
// CREATE BLOG
// ============================
exports.createBlog = async (req, res) => {
    try {
        const {
            title,
            category,
            author,
            introduction,
            sections,
            isPublished,
        } = req.body;

        // Generate slug
        const slug = await generateUniqueSlug(title);

        // Check duplicate slug
        const existing = await Blog.findOne({ slug });
        if (existing) {
            return res.status(400).json({ message: "Blog with this title already exists." });
        }

        let imageData = {};

        // Upload image if provided
        if (req.file) {
            const result = await uploadImage(req.file, "blogs");

            imageData = {
                url: result.secure_url,
                public_id: result.public_id,
            };
        }

        const blog = await Blog.create({
            title,
            slug,
            category,
            author,
            introduction,
            sections: sections ? JSON.parse(sections) : [],
            isPublished,
            image: imageData,
        });

        res.status(201).json({
            success: true,
            message: "Blog created successfully",
            blog,
        });
    } catch (error) {
        console.log('Create Blogs Error :', error)
        res.status(500).json({ message: error.message });
    }
};



// ============================
// GET ALL BLOGS
// ============================
exports.getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



// ============================
// GET SINGLE BLOG BY SLUG
// ============================
exports.getBlogBySlug = async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug });

        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        res.status(200).json({
            success: true,
            blog,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



// ============================
// UPDATE BLOG
// ============================
exports.updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        const {
            title,
            category,
            author,
            introduction,
            sections,
            isPublished,
        } = req.body;

        // If title changes → regenerate slug
        if (title && title !== blog.title) {
            blog.slug = generateUniqueSlug(title, blog._id);
        }

        blog.title = title || blog.title;
        blog.category = category || blog.category;
        blog.author = author || blog.author;
        blog.introduction = introduction || blog.introduction;
        blog.isPublished = isPublished ?? blog.isPublished;

        if (sections) {
            blog.sections = JSON.parse(sections);
        }

        // Update image
        if (req.file) {
            // delete old image
            if (blog.image?.public_id) {
                deleteFromCloudinary(blog.image.public_id);
            }

            const result = uploadImage(req.file, "blogs");

            blog.image = {
                url: result.secure_url,
                public_id: result.public_id,
            };
        }

        await blog.save();

        res.status(200).json({
            success: true,
            message: "Blog updated successfully",
            blog,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



// ============================
// DELETE BLOG
// ============================
exports.deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: "Blog not found" });
        }

        // Delete image from cloudinary
        if (blog.image?.public_id) {
            deleteFromCloudinary(blog.image.public_id);
        }

        await blog.deleteOne();

        res.status(200).json({
            success: true,
            message: "Blog deleted successfully",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};