
import express from "express";

import protect from "../middlewares/auth.middleware.js";

import {
    createResume,
    getAllResumes,
    getResumeById,
    updateResume,
    deleteResume,
    createSampleResume,
    renameResume,
    duplicateResume
} from "../controllers/resume.controller.js";

const router = express.Router();

// All routes are protected
router.use(protect);

// Create sample resume
router.post("/sample", createSampleResume);

// Create new resume
router.post("/", createResume);

// Get all resumes
router.get("/", getAllResumes);

// Get single resume
router.get("/:id", getResumeById);

// Update resume
router.put("/:id", updateResume);

// Delete resume
router.delete("/:id", deleteResume);
router.patch("/:id/rename", renameResume);
router.post("/:id/duplicate", duplicateResume);
export default router;
