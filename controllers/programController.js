const Program = require("../models/programModel");
const uploadImage = require("../utils/uploadImage");
const generateUniqueSlug = require("../utils/generateUniqueSlug");
const deleteFromCloudinary = require("../utils/deleteFromCloudinary");
const validateImage = require("../utils/validateImage");
const parseIfJSON = require("../utils/parseIfJSON");

// ==============================
// CREATE PROGRAM
// ==============================
exports.createProgram = async (req, res) => {
    try {
        let data = { ...req.body };

        const fieldsToParse = [
            "highlights",
            "eligibility",
            "requirements",
            "scholarships",
            "universities",
            "testimonials",
        ];

        fieldsToParse.forEach((field) => {
            if (data[field]) {
                data[field] = parseIfJSON(data[field]);
            }
        });

        // ------------------------------
        // Program Image
        // ------------------------------
        const programFile = req.files?.program?.[0];
        if (!validateImage(programFile)) {
            return res.status(400).json({
                success: false,
                message: "Valid program image is required",
            });
        }

        const programUpload = await uploadImage(programFile, "programs");
        data.imageUrl = {
            url: programUpload.secure_url,
            public_id: programUpload.public_id,
        };

        // ------------------------------
        // Slug
        // ------------------------------
        data.slug = await generateUniqueSlug(data.programName);

        // ------------------------------
        // Universities Logos
        // ------------------------------
        if (data.universities?.length && req.files?.universities?.length) {
            await Promise.all(
                data.universities.map(async (u, i) => {
                    const file = req.files.universities[i];
                    if (validateImage(file)) {
                        const result = await uploadImage(file, "universities");
                        u.logoUrl = {
                            url: result.secure_url,
                            public_id: result.public_id,
                        };
                    }
                })
            );
        }

        // ------------------------------
        // Testimonials Photos
        // ------------------------------
        if (data.testimonials?.length && req.files?.testimonials?.length) {
            await Promise.all(
                data.testimonials.map(async (t, i) => {
                    const file = req.files.testimonials[i];
                    if (validateImage(file)) {
                        const result = await uploadImage(file, "testimonials");
                        t.photoUrl = {
                            url: result.secure_url,
                            public_id: result.public_id,
                        };
                    }
                })
            );
        }

        const program = await Program.create(data);

        res.status(201).json({
            success: true,
            message: "Program created successfully",
            data: program,
        });
    } catch (error) {
        console.error("Error in createProgram:", error);
        res.status(500).json({
            success: false,
            message: "Error creating program",
            error: error.message,
        });
    }
};

// ==============================
// GET ALL PROGRAMS
// ==============================
exports.getAllPrograms = async (req, res) => {
    try {
        const { page = 1, limit = 10, country, tag, search } = req.query;

        const query = {};
        if (country) query.country = country;
        if (tag) query.tag = tag;

        if (search) {
            query.$or = [
                { programName: { $regex: search, $options: "i" } },
                { university: { $regex: search, $options: "i" } },
            ];
        }

        const pageNumber = parseInt(page);
        const limitNumber = parseInt(limit);

        const programs = await Program.find(query)
            .sort({ createdAt: -1 })
            .skip((pageNumber - 1) * limitNumber)
            .limit(limitNumber)
            .lean();

        const total = await Program.countDocuments(query);

        res.status(200).json({
            success: true,
            total,
            page: pageNumber,
            pages: Math.ceil(total / limitNumber),
            data: programs,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching programs",
            error: error.message,
        });
    }
};

// ==============================
// GET SINGLE PROGRAM
// ==============================
exports.getProgramBySlug = async (req, res) => {
    try {
        const program = await Program.findOne({ slug: req.params.slug }).lean();

        if (!program) {
            return res.status(404).json({
                success: false,
                message: "Program not found",
            });
        }

        res.status(200).json({ success: true, data: program });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching program",
            error: error.message,
        });
    }
};

// ==============================
// UPDATE PROGRAM
// ==============================
exports.updateProgram = async (req, res) => {
    try {
        const program = await Program.findById(req.params.id);

        if (!program) {
            return res.status(404).json({
                success: false,
                message: "Program not found",
            });
        }

        let data = { ...req.body };

        // =========================
        // 1️⃣ Parse JSON fields (Fix CastError)
        // =========================
        const fieldsToParse = [
            "highlights",
            "eligibility",
            "requirements",
            "scholarships",
            "universities",
            "testimonials",
        ];

        fieldsToParse.forEach((field) => {
            if (data[field]) {
                data[field] = parseIfJSON(data[field]);
            }
        });

        // =========================
        // 2️⃣ Regenerate slug if program name changes
        // =========================
        if (data.programName && data.programName !== program.programName) {
            data.slug = await generateUniqueSlug(data.programName, program._id);
        }

        // =========================
        // 3️⃣ Handle File Uploads
        // =========================

        // Program main image
        if (req.files?.program?.length) {
            const programFile = req.files.program[0];
            if (!validateImage(programFile)) {
                data.imageUrl = program.imageUrl; // Keep old image if new one is invalid
            }

            // Delete old image from Cloudinary
            await deleteFromCloudinary(program.imageUrl?.public_id);

            // Upload new image
            const programUpload = await uploadImage(programFile, "programs");
            data.imageUrl = {
                url: programUpload.secure_url,
                public_id: programUpload.public_id,
            };
        } else {
            data.imageUrl = program.imageUrl; // Keep old image if no new image is uploaded
        }

        // Universities logos
        if (req.files?.universities && data.universities) {
            await Promise.all(
                req.files.universities.map(async (file, index) => {
                    if (data.universities[index]) {

                        if (program.universities[index]?.logoUrl?.public_id) {
                            await deleteFromCloudinary(
                                program.universities[index].logoUrl.public_id
                            );
                        }

                        const result = await uploadImage(file, "universities");

                        data.universities[index].logoUrl = {
                            url: result.secure_url,
                            public_id: result.public_id,
                        };
                    }
                })
            );
        } else {
            data.universities = program.universities; // Keep old universities if no new logos are uploaded
        }

        // Testimonials photos
        if (req.files?.testimonials && data.testimonials) {
            await Promise.all(
                req.files.testimonials.map(async (file, index) => {
                    if (data.testimonials[index]) {

                        if (program.testimonials[index]?.photoUrl?.public_id) {
                            await deleteFromCloudinary(
                                program.testimonials[index].photoUrl.public_id
                            );
                        }

                        const result = await uploadImage(file, "testimonials");

                        data.testimonials[index].photoUrl = {
                            url: result.secure_url,
                            public_id: result.public_id,
                        };
                    }
                })
            );
        } else {
            data.testimonials = program.testimonials; // Keep old testimonials if no new photos are uploaded
        }

        // =========================
        // 4️⃣ Update Program
        // =========================
        const updatedProgram = await Program.findByIdAndUpdate(
            req.params.id,
            { $set: data },
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            success: true,
            message: "Program updated successfully",
            program: updatedProgram,
        });
    } catch (error) {
        console.error("Update Program Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server Error while updating program",
            error: error.message,
        });
    }
};

// ==============================
// DELETE PROGRAM
// ==============================
exports.deleteProgram = async (req, res) => {
    try {
        const program = await Program.findById(req.params.id);
        if (!program)
            return res.status(404).json({ success: false, message: "Program not found" });

        await deleteFromCloudinary(program.imageUrl?.public_id);

        for (const u of program.universities || []) {
            await deleteFromCloudinary(u.logoUrl?.public_id);
        }

        for (const t of program.testimonials || []) {
            await deleteFromCloudinary(t.photoUrl?.public_id);
        }

        await program.deleteOne();

        res.status(200).json({
            success: true,
            message: "Program and associated images deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error deleting program",
            error: error.message,
        });
    }
};