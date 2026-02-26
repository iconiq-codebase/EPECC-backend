const mongoose = require("mongoose");

const HighlightSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
});

const ScholarshipSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
});

const UniversitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    logoUrl: {
        url: {
            type: String,
            required: true,
        },
        public_id: {
            type: String,
            required: true,
        }
    },
    location: {
        type: String,
        required: true,
    },
});

const TestimonialSchema = new mongoose.Schema({
    photoUrl: {
        url: {
            type: String,
            required: true,
        },
        public_id: {
            type: String,
            required: true,
        }
    },
    name: {
        type: String,
        required: true,
    },
    batch: {
        type: String,
        required: true,
    },
    quote: {
        type: String,
        required: true,
    },
});

const ProgramSchema = new mongoose.Schema(
    {
        programName: {
            type: String,
            required: true,
            trim: true,
        },

        slug: {
            type: String,
            unique: true,
        },

        shortdescription: {
            type: String,
            required: true,
        },
        fees: {
            type: String,
            required: true,
        },
        tag: {
            type: String,
            required: true,
        },
        university: {
            type: String,
            required: true,
        },
        location: {
            type: String,
            required: true,
        },
        country: {
            type: String,
            required: true,
        },
        duration: {
            type: String,
            required: true,
        },
        imageUrl: {
            url: {
                type: String,
                required: true,
            },
            public_id: {
                type: String,
                required: true,
            }
        },

        highlights: [HighlightSchema],

        eligibility: [
            {
                type: String,
                required: true,
            },
        ],

        requirements: [
            {
                type: String,
                required: true,
            },
        ],

        scholarships: [ScholarshipSchema],

        universities: [UniversitySchema],

        testimonials: [TestimonialSchema],
    },
    { timestamps: true }
);

module.exports = mongoose.model("Program", ProgramSchema);
