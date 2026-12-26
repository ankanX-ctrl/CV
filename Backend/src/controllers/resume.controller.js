
import Resume from "../models/resume.model.js";
import { createDefaultResume } from "../services/resume.service.js";
// CREATE RESUME
export const createResume = async (req, res) => {
    try {
        const {
            title,
            templateId
        } = req.body;

        const resume = await Resume.create({
            userId: req.user._id,
            title: title || "Untitled Resume",
            templateId: templateId || "modern"
        });

        return res.status(201).json({
            success: true,
            message: "Resume created successfully",
            resume
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL USER RESUMES
export const getAllResumes = async (req, res) => {
    try {
        const resumes = await Resume.find({
            userId: req.user._id
        }).sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            count: resumes.length,
            resumes
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getResumeById = async (req, res) => {
    try {
        const { id } = req.params;

        const resume = await Resume.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        return res.status(200).json({
            success: true,
            resume
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateResume = async (req, res) => {
    try {
        const { id } = req.params;

        // Only allow these fields to be updated
        const allowedFields = [
            "title",
            "templateId",
            "status",
            "personalInfo",
            "summary",
            "education",
            "experience",
            "skills",
            "projects",
            "certifications",
            "socialLinks",
            "languages",
            "customSections"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        const resume = await Resume.findOneAndUpdate(
            {
                _id: id,
                userId: req.user._id
            },
            {
                $set: updateData
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume updated successfully",
            resume
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteResume = async (req, res) => {
    try {
        const { id } = req.params;

        const resume = await Resume.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const createSampleResume = async (req, res) => {
    try {
        const resume = await createDefaultResume(req.user._id);

        return res.status(200).json({
            success: true,
            message: "Sample resume is ready",
            resume
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
export const renameResume = async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Resume title is required"
            });
        }

        const resume = await Resume.findOneAndUpdate(
            {
                _id: id,
                userId: req.user._id
            },
            {
                $set: { title: title.trim() }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Resume renamed successfully",
            resume
        });

    } catch (error) {
        console.error("Rename Resume Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to rename resume"
        });
    }
};
export const duplicateResume = async (req, res) => {
    try {
        const { id } = req.params;

        const originalResume = await Resume.findOne({
            _id: id,
            userId: req.user._id
        }).lean();

        if (!originalResume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        // Remove original MongoDB identifiers
        const {
            _id,
            __v,
            createdAt,
            updatedAt,
            ...resumeData
        } = originalResume;

        const duplicatedResume = await Resume.create({
            ...resumeData,
            userId: req.user._id,
            title: `${originalResume.title} (Copy)`,
            status: "draft",
            isSample: false
        });
        return res.status(201).json({
            success: true,
            message: "Resume duplicated successfully",
            resume: duplicatedResume
        });

    } catch (error) {
        console.error("Duplicate Resume Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to duplicate resume"
        });
    }
};