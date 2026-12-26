
import express from "express";

import  protect  from "../middlewares/auth.middleware.js";

import {
    exportResumePDF,
    exportResumeDOCX
} from "../controllers/export.controller.js";

const router = express.Router();

router.use(protect);

router.get("/:id/pdf", exportResumePDF);
router.get("/:id/docx", exportResumeDOCX);

export default router;
