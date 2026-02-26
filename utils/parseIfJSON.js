const parseIfJSON = (field) => {
    if (!field) return field;

    if (typeof field === "string") {
        try {
            return JSON.parse(field);
        } catch (err) {
            return field;
        }
    }

    return field;
};

module.exports = parseIfJSON;