
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import templateRoutes from "./routes/template.routes.js";
import exportRoutes from "./routes/export.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

import errorHandler from "./middlewares/error.middleware.js";
import { doubleCsrfProtection } from "./config/csrf.js";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE","OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-CSRF-Token"
    ]
}));

// Body parsers
app.use(express.json({ limit: "2mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "2mb"
}));

app.use(cookieParser());

// Apply CSRF protection to all unsafe HTTP methods
app.use(doubleCsrfProtection);
// Health check
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AI Resume Builder API is running"
    });
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/resumes", resumeRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/upload", uploadRoutes);
app.use("/api/v1/templates", templateRoutes);
app.use("/api/v1/export", exportRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;
