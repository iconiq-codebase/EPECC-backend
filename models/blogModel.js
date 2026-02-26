const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        author: {
            type: String,
            required: true,
            trim: true,
        },

        image: {
            url: {
                type: String,
            },
            public_id: {
                type: String,
            },
        },

        introduction: {
            type: String,
        },

        sections: [
            {
                title: String,
                content: String
            }
        ], 

        isPublished: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);