
import express from "express";

import protect from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";
import validateFileSignature from "../middlewares/fileSignature.middleware.js";

import {
    uploadProfileImage,
    uploadResumeFile
} from "../controllers/upload.controller.js";

const router = express.Router();

router.use(protect);

router.post(
    "/profile-image",
    upload.single("file"),
    validateFileSignature,
    uploadProfileImage
);

router.post(
    "/resume-file",
    upload.single("file"),
    validateFileSignature,
    uploadResumeFile
);

export default router;
