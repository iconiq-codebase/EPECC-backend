const express = require("express");
const router = express.Router();
const {
    createProgram,
    getAllPrograms,
    updateProgram,
    deleteProgram,
    getProgramBySlug
} = require("../controllers/programController");
const upload = require("../middlewares/upload");
const { protectAdmin } = require("../middlewares/authMiddleware");

router.post("/create", protectAdmin, upload.fields([
    { name: "program", maxCount: 1 },            // Program image
    { name: "testimonials", maxCount: 20 },      // Testimonial images
    { name: "universities", maxCount: 20 },      // University logos
]), createProgram);

router.get("/get-all", getAllPrograms);

router.get("/get-by-slug/:slug", getProgramBySlug);

router.put("/update/:id", protectAdmin, upload.fields([
    { name: "program", maxCount: 1 },            // Program image
    { name: "testimonials", maxCount: 20 },      // Testimonial images
    { name: "universities", maxCount: 20 },      // University logos
]), updateProgram);

router.delete("/delete/:id", protectAdmin, deleteProgram);

module.exports = router;
