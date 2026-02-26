const Country = require("../models/countryModel");
const uploadImage = require("../utils/uploadImage");
const generateUniqueSlug = require("../utils/generateUniqueSlug");
const deleteFromCloudinary = require("../utils/deleteFromCloudinary");
const validateImage = require("../utils/validateImage");
const parseIfJSON = require("../utils/parseIfJSON");

// ==============================
// CREATE COUNTRY
// ==============================
exports.createCountry = async (req, res) => {
    try {
        let data = { ...req.body };

        // ------------------------------
        // Parse JSON fields
        // ------------------------------
        const fieldsToParse = [
            "universitiesList",
            "scholarships",
            "testimonials",
            "faqs",
        ];

        fieldsToParse.forEach((field) => {
            if (data[field]) {
                data[field] = parseIfJSON(data[field]);
            }
        });

        // ------------------------------
        // Country Main Image
        // ------------------------------
        const countryFile = req.files?.country?.[0];
        if (!validateImage(countryFile)) {
            return res.status(400).json({
                success: false,
                message: "Valid country image is required",
            });
        }

        const countryUpload = await uploadImage(countryFile, "countries");
        data.image = {
            url: countryUpload.secure_url,
            public_id: countryUpload.public_id,
        };

        // ------------------------------
        // Slug
        // ------------------------------
        data.slug = await generateUniqueSlug(data.name);

        // ------------------------------
        // Testimonials Images
        // ------------------------------
        if (data.testimonials?.length && req.files?.testimonials?.length) {
            await Promise.all(
                data.testimonials.map(async (t, i) => {
                    const file = req.files.testimonials[i];
                    if (validateImage(file)) {
                        const result = await uploadImage(file, "country-testimonials");
                        t.image = {
                            url: result.secure_url,
                            public_id: result.public_id,
                        };
                    }
                })
            );
        }

        const country = await Country.create(data);

        res.status(201).json({
            success: true,
            message: "Country created successfully",
            data: country,
        });

    } catch (error) {
        console.error("Create Country Error:", error);
        res.status(500).json({
            success: false,
            message: "Error creating country",
            error: error.message,
        });
    }
};



// ==============================
// GET ALL COUNTRIES
// ==============================
exports.getAllCountries = async (req, res) => {
    try {
        const countries = await Country.find()
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json({
            success: true,
            total: countries.length,
            data: countries,
        });
    } catch (error) {
        console.error("Get All Countries Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching countries",
            error: error.message,
        });
    }
};



// ==============================
// GET SINGLE COUNTRY (BY SLUG)
// ==============================
exports.getCountryBySlug = async (req, res) => {
    try {
        const country = await Country.findOne({ slug: req.params.slug }).lean();

        if (!country) {
            return res.status(404).json({
                success: false,
                message: "Country not found",
            });
        }

        res.status(200).json({
            success: true,
            data: country,
        });
    } catch (error) {
        console.error("Get Country By Slug Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching country",
            error: error.message,
        });
    }
};



// ==============================
// UPDATE COUNTRY
// ==============================
exports.updateCountry = async (req, res) => {
    try {
        const country = await Country.findById(req.params.id);

        if (!country) {
            return res.status(404).json({
                success: false,
                message: "Country not found",
            });
        }

        let data = { ...req.body };

        // ------------------------------
        // Parse JSON fields
        // ------------------------------
        const fieldsToParse = [
            "universitiesList",
            "scholarships",
            "testimonials",
            "faqs",
        ];

        fieldsToParse.forEach((field) => {
            if (data[field]) {
                data[field] = parseIfJSON(data[field]);
            }
        });

        // ------------------------------
        // Regenerate Slug
        // ------------------------------
        if (data.name && data.name !== country.name) {
            data.slug = await generateUniqueSlug(data.name, country._id);
        }

        // ------------------------------
        // Update Country Main Image
        // ------------------------------
        if (req.files?.country?.length) {
            const file = req.files.country[0];

            if (validateImage(file)) {

                if (country.image?.public_id) {
                    await deleteFromCloudinary(country.image.public_id);
                }

                const result = await uploadImage(file, "countries");

                data.image = {
                    url: result.secure_url,
                    public_id: result.public_id,
                };
            }
        } else {
            data.image = country.image;
        }

        // ------------------------------
        // Update Testimonials Images
        // ------------------------------
        if (req.files?.testimonials && data.testimonials) {
            await Promise.all(
                req.files.testimonials.map(async (file, index) => {

                    if (data.testimonials[index]) {

                        if (country.testimonials[index]?.image?.public_id) {
                            await deleteFromCloudinary(
                                country.testimonials[index].image.public_id
                            );
                        }

                        const result = await uploadImage(file, "country-testimonials");

                        data.testimonials[index].image = {
                            url: result.secure_url,
                            public_id: result.public_id,
                        };
                    }else {
                        // If there's an uploaded file but no corresponding testimonial data, we can choose to ignore it or handle it as needed.
                        console.warn(`No testimonial data for uploaded file at index ${index}`);
                    }
                })
            );
        } else {
            data.testimonials = country.testimonials;
        }

        const updatedCountry = await Country.findByIdAndUpdate(
            req.params.id,
            { $set: data },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Country updated successfully",
            data: updatedCountry,
        });

    } catch (error) {
        console.error("Update Country Error:", error);
        res.status(500).json({
            success: false,
            message: "Server Error while updating country",
            error: error.message,
        });
    }
};



// ==============================
// DELETE COUNTRY
// ==============================
exports.deleteCountry = async (req, res) => {
    try {
        const country = await Country.findById(req.params.id);

        if (!country) {
            return res.status(404).json({
                success: false,
                message: "Country not found",
            });
        }

        // Delete main image
        await deleteFromCloudinary(country.image?.public_id);

        // Delete testimonial images
        for (const t of country.testimonials || []) {
            await deleteFromCloudinary(t.image?.public_id);
        }

        await country.deleteOne();

        res.status(200).json({
            success: true,
            message: "Country and associated images deleted successfully",
        });

    } catch (error) {
        console.error("Delete Country Error:", error);
        res.status(500).json({
            success: false,
            message: "Error deleting country",
            error: error.message,
        });
    }
};