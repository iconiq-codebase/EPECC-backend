// ==============================
// CONSTANTS
// ==============================
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/jpg"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

// ==============================
// HELPERS
// ==============================
const validateImage = (file) => {
    return (
        file &&
        ALLOWED_TYPES.includes(file.mimetype) &&
        file.size <= MAX_SIZE
    );
};

module.exports = validateImage;