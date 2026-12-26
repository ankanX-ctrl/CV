
const validateAIInput = (req, res, next) => {
    const body = req.body;

    const stringFields = [
        "targetRole",
        "jobTitle",
        "company",
        "experienceLevel",
        "education",
        "experience",
        "projectName",
        "projectDetails",
        "content",
        "section"
    ];

    // Validate string fields
    for (const field of stringFields) {
        if (body[field] !== undefined) {
            if (
                typeof body[field] !== "string" ||
                !body[field].trim() ||
                body[field].length > 5000
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid ${field}. Maximum length is 5000 characters.`
                });
            }
        }
    }

    const arrayFields = [
        "skills",
        "existingSkills",
        "technologies"
    ];

    // Validate array fields
    for (const field of arrayFields) {
        if (body[field] !== undefined) {
            if (
                !Array.isArray(body[field]) ||
                body[field].length > 30 ||
                !body[field].every(
                    item =>
                        typeof item === "string" &&
                        item.trim().length > 0 &&
                        item.length <= 200
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid ${field}`
                });
            }
        }
    }

    // Responsibilities can be a string or an array
    if (body.responsibilities !== undefined) {
        const value = body.responsibilities;

        const isValidString =
            typeof value === "string" &&
            value.trim().length > 0 &&
            value.length <= 5000;

        const isValidArray =
            Array.isArray(value) &&
            value.length > 0 &&
            value.length <= 30 &&
            value.every(
                item =>
                    typeof item === "string" &&
                    item.trim().length > 0 &&
                    item.length <= 200
            );

        if (!isValidString && !isValidArray) {
            return res.status(400).json({
                success: false,
                message: "Invalid responsibilities"
            });
        }
    }


    next();
};

export default validateAIInput;
