const cloudinary = require("../config/cloudinary");

const deleteFromCloudinary = async (public_id) => {
    if (!public_id) return;

    const result = await cloudinary.uploader.destroy(public_id);

    if (result.result !== "ok" && result.result !== "not found") {
        throw new Error("Cloudinary deletion failed");
    }
};

module.exports = deleteFromCloudinary;