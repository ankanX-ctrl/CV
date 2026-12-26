
const requiredEnv = [
    "PORT",
    "MONGODB_URI",
    "JWT_SECRET",
    "GEMINI_API_KEY",
    "GEMINI_MODEL",
    "CORS_ORIGIN",
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "CSRF_SECRET"
];

const validateEnv = () => {
    const missingEnv = requiredEnv.filter((key) => {
        return !process.env[key] || !process.env[key].trim();
    });

    if (missingEnv.length > 0) {
        throw new Error(
            `Missing or empty environment variables: ${missingEnv.join(", ")}`
        );
    }

    if (process.env.JWT_SECRET.length < 32) {
        throw new Error("JWT_SECRET must be at least 32 characters long");
    }

    if (process.env.CSRF_SECRET.length < 32) {
        throw new Error("CSRF_SECRET must be at least 32 characters long");
    }

    const port = Number(process.env.PORT);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("PORT must be a valid port number");
    }
};

export default validateEnv;
