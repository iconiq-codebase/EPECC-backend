const express = require('express');
const router = express.Router();
const { getAllCountries, createCountry, getCountryBySlug, updateCountry, deleteCountry } = require('../controllers/countryController');
const upload = require('../middlewares/upload');
const { protectAdmin } = require('../middlewares/authMiddleware');

// Create Country
router.post(
    '/create',
    protectAdmin,
    upload.fields([
        { name: 'country', maxCount: 1 },
        { name: 'testimonials', maxCount: 10 },
    ]),
    createCountry
);

// Get All Countries
router.get('/get-all', getAllCountries);

// Get Country by Slug
router.get('/get-by-slug/:slug', getCountryBySlug);

// Update Country
router.put(
    '/update/:id',
    protectAdmin,
    upload.fields([
        { name: 'country', maxCount: 1 },
        { name: 'testimonials', maxCount: 10 },
    ]),
    updateCountry
);

// Delete Country
router.delete('/delete/:id', protectAdmin, deleteCountry);

module.exports = router;