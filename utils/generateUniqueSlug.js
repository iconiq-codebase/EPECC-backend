const Program = require("../models/programModel");
const slugify = require("slugify");

const generateUniqueSlug = async (programName, excludeId = null) => {
    let baseSlug = slugify(programName, { lower: true, strict: true });
    let slug = baseSlug;
    let count = 1;

    let exists = await Program.findOne({
        slug,
        ...(excludeId && { _id: { $ne: excludeId } }),
    });

    while (exists) {
        slug = `${baseSlug}-${count++}`;
        exists = await Program.findOne({
            slug,
            ...(excludeId && { _id: { $ne: excludeId } }),
        });
    }

    return slug;
};

module.exports = generateUniqueSlug;