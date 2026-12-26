
import express from "express";

import {
    registerUser,
    loginUser,
    logoutUser,
    googleLogin,
    forgotPassword,
    resetPassword
} from "../controllers/auth.controller.js";

import { authLimiter } from "../middlewares/rateLimit.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
    registerValidator,
    loginValidator,
    forgotPasswordValidator,
    resetPasswordValidator
} from "../validators/auth.validator.js";

import {
    generateCsrfToken,
    doubleCsrfProtection
} from "../config/csrf.js";

const router = express.Router();

// Generate CSRF token
router.get("/csrf-token", (req, res) => {
    const csrfToken = generateCsrfToken(req, res);

    return res.status(200).json({
        success: true,
        csrfToken
    });
});

// Register
router.post(
    "/register",
    authLimiter,
    registerValidator,
    validate,
    registerUser
);

// Login
router.post(
    "/login",
    authLimiter,
    loginValidator,
    validate,
    loginUser
);

// Google Login
router.post(
    "/google",
    authLimiter,
    googleLogin
);

// Forgot Password
router.post(
    "/forgot-password",
    authLimiter,
    forgotPasswordValidator,
    validate,
    forgotPassword
);

// Reset Password
router.post(
    "/reset-password/:token",
    authLimiter,
    resetPasswordValidator,
    validate,
    resetPassword
);

// Logout
router.post(
    "/logout",
    logoutUser
);

export default router;
