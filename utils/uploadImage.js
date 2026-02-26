const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

const uploadImage = async (file, folder) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder },
            (error, result) => (error ? reject(error) : resolve(result))
        );
        streamifier.createReadStream(file.buffer).pipe(stream);
    });
};

module.exports = uploadImage