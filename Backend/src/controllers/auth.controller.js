import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import { OAuth2Client } from "google-auth-library";
import { createDefaultResume } from "../services/resume.service.js";
import setCookie from "../utils/setCookie.js";
import crypto from "crypto";
import { sendPasswordResetEmail } from "../services/email.service.js";
import { generateCsrfToken } from "../config/csrf.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// REGISTER USER
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        // Create user
        // Password will be hashed by the User model pre-save hook
        const user = await User.create({
            name,
            email,
            password
        });
        await createDefaultResume(user._id);

        // Generate token
        const token = generateToken(user);

        setCookie(res, token);

        // Update request cookie for CSRF session binding
        req.cookies.token = token;

        const csrfToken = generateCsrfToken(req, res, {
            overwrite: true
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            csrfToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// LOGIN USER
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user
        const user = await User.findOne({ email }).select("+password");

        if (!user || !user.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = generateToken(user);
        setCookie(res, token);

        // Update request cookie for CSRF session binding
        req.cookies.token = token;

        const csrfToken = generateCsrfToken(req, res, {
            overwrite: true
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            csrfToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// LOGOUT USER
export const logoutUser = async (req, res) => {
    const isProduction = process.env.NODE_ENV === "production";

    const cookieOptions = {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    };

    // Clear JWT cookie
    res.clearCookie("token", cookieOptions);

    // Clear CSRF cookie
    res.clearCookie(
        isProduction ? "__Host-csrf-token" : "csrf-token",
        cookieOptions
    );

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};
export const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required"
            });
        }

        // Verify Google ID Token
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.email || !payload.email_verified) {
            return res.status(401).json({
                success: false,
                message: "Invalid Google account"
            });
        }

        const {
            sub: googleId,
            name,
            email,
            picture
        } = payload;

        // Check existing Google account
        let user = await User.findOne({ googleId });

        if (!user) {
            // Check if email already exists
            user = await User.findOne({ email: email.toLowerCase() });

            if (user) {
                // Link Google account with existing account
                user.googleId = googleId;
                user.avatar = user.avatar || picture || "";
                await user.save();
            } else {
                // Create new Google user
                user = await User.create({
                    name,
                    email: email.toLowerCase(),
                    googleId,
                    avatar: picture || "",
                    authProvider: "google"
                });
            }
        }

        // Generate JWT
        const token = generateToken(user);
        setCookie(res, token);

        // Update request cookie for CSRF session binding
        req.cookies.token = token;

        const csrfToken = generateCsrfToken(req, res, {
            overwrite: true
        });

        return res.status(200).json({
            success: true,
            message: "Google login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar
            },
            csrfToken
        });

    } catch (error) {
        console.error("Google Login Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Google authentication failed"
        });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        // Always return the same response to avoid revealing
        // whether an account exists.
        const successMessage =
            "If an account exists with this email, a password reset link has been sent.";

        if (!user || !user.password) {
            return res.status(200).json({
                success: true,
                message: successMessage
            });
        }

        // Generate a secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing it in database
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;

        // Token expires after 15 minutes
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        const resetURL =
            `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        try {
            await sendPasswordResetEmail(
                user.email,
                resetURL
            );
        } catch (emailError) {
            user.resetPasswordToken = null;
            user.resetPasswordExpires = null;

            await user.save();

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: successMessage
        });

    } catch (error) {
        console.error("Forgot Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request"
        });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Hash the token received from the user
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find user with valid and unexpired token
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token"
            });
        }

        // Update password
        user.password = password;

        // Clear reset token
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        user.tokenVersion += 1;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password."
        });

    } catch (error) {
        console.error("Reset Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reset password"
        });
    }
};
