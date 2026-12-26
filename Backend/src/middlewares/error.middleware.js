import { invalidCsrfTokenError } from "../config/csrf.js";
const errorHandler = (err, req, res, next) => {
    let statusCode =
        Number.isInteger(err.statusCode) &&
            err.statusCode >= 400 &&
            err.statusCode <= 599
            ? err.statusCode
            : 500;
    let message = err.message || "Internal Server Error";

    // CSRF validation error
    if (err === invalidCsrfTokenError) {
        statusCode = 403;
        message = "Invalid or missing CSRF token";
    }
    // Mongoose duplicate key error
    if (err.code === 11000) {
        statusCode = 409;
        message = "This record already exists";
    }

    // Mongoose validation error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((error) => error.message)
            .join(", ");
    }

    // Invalid MongoDB ObjectId
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Multer errors
    if (err.name === "MulterError") {
        statusCode = 400;

        const multerMessages = {
            LIMIT_FILE_SIZE: "File size exceeds the 5MB limit",
            LIMIT_FILE_COUNT: "Only one file can be uploaded",
            LIMIT_FIELD_COUNT: "Too many form fields",
            LIMIT_PART_COUNT: "Too many multipart fields",
            LIMIT_UNEXPECTED_FILE: "Unexpected file field"
        };

        message = multerMessages[err.code] || "File upload failed";
    }

    // Unsupported file type
    if (err.message === "Unsupported file type") {
        statusCode = 400;
        message = err.message;
    }

    // CORS error
    if (err.message === "Not allowed by CORS") {
        statusCode = 403;
        message = "Cross-origin request not allowed";
    }

    // JWT errors
    if (
        err.name === "JsonWebTokenError" ||
        err.name === "TokenExpiredError"
    ) {
        statusCode = 401;
        message = "Invalid or expired token";
    }

    console.error("API Error:", err);

    // Hide internal error details in production
    if (statusCode === 500 && process.env.NODE_ENV === "production") {
        message = "Internal Server Error";
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === "development" && {
            stack: err.stack
        })
    });
};

export default errorHandler;
