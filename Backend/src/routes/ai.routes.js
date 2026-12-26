
import express from "express";

import protect from "../middlewares/auth.middleware.js";
import validateAIInput from "../middlewares/aiValidation.middleware.js";
import { aiLimiter } from "../middlewares/rateLimit.middleware.js";

import {
    generateSummary,
    generateExperience,
    generateSkills,
    generateProject,
    improveContent
} from "../controllers/ai.controller.js";

const router = express.Router();

// All AI routes are protected
router.use(protect);

// Apply AI security middlewares

router.use(validateAIInput);
router.use(aiLimiter);

// AI generation routes
router.post("/generate-summary", generateSummary);

router.post("/generate-experience", generateExperience);

router.post("/generate-skills", generateSkills);

router.post("/generate-project", generateProject);

router.post("/improve-content", improveContent);

export default router;
