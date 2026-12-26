
import { doubleCsrf } from "csrf-csrf";

const isProduction = process.env.NODE_ENV === "production";

const {
    generateCsrfToken,
    doubleCsrfProtection,
    invalidCsrfTokenError
} = doubleCsrf({
    getSecret: () => process.env.CSRF_SECRET,

    // Bind CSRF token to the current login session
    getSessionIdentifier: (req) =>
        req.cookies?.token || "anonymous",

    cookieName: isProduction
        ? "__Host-csrf-token"
        : "csrf-token",

    cookieOptions: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000
    },

    ignoredMethods: ["GET", "HEAD", "OPTIONS"],

    getCsrfTokenFromRequest: (req) =>
        req.headers["x-csrf-token"]
});

export {
    generateCsrfToken,
    doubleCsrfProtection,
    invalidCsrfTokenError
};
