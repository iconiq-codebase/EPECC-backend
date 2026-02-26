const mongoose = require("mongoose");

const universitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
}, { _id: false });

const scholarshipSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
  eligibility: String,
  link: String,
}, { _id: false });

const testimonialSchema = new mongoose.Schema({
  name: String,
  university: String,
  program: String,
  country: String,
  image: {
    url: String,
    public_id: String,
  },
  quote: String,
}, { _id: false });

const faqSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  answer: {
    type: String,
    required: true,
  },
}, { _id: false });

const countrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    tag: String,

    description: String,

    image: {
      url: String,
      public_id: String,
    },

    universities: String,

    courses: String,

    visa: String,

    visaDescription: String,

    workStudy: String,

    workStudyDescription: String,

    universitiesList: [universitySchema],

    scholarships: [scholarshipSchema],

    testimonials: [testimonialSchema],

    faqs: [faqSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Country", countrySchema);