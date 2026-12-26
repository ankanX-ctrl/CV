
import express from "express";

import protect from "../middlewares/auth.middleware.js";

import {
    getCurrentUser,
    getAIUsage
} from "../controllers/user.controller.js";

const router = express.Router();

// All user routes are protected
router.use(protect);

router.get("/me", getCurrentUser);

router.get("/ai-usage", getAIUsage);

export default router;
