import { Readable } from "stream";
import cloudinary from "../config/cloudinary.js";
import Resume from "../models/resume.model.js";
import User from "../models/user.model.js";

const uploadToCloudinary = (file, folder, resourceType) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: resourceType
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        Readable.from(file.buffer).pipe(uploadStream);
    });
};

// Upload profile image
export const uploadProfileImage = async (req, res) => {
    try {
        if (!req.file || !req.file.mimetype.startsWith("image/")) {
            return res.status(400).json({
                success: false,
                message: "Please upload a valid image"
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const result = await uploadToCloudinary(
            req.file,
            "ai-resume-builder/profiles",
            "image"
        );

        const oldPublicId = user.avatarPublicId;

        user.avatar = result.secure_url;
        user.avatarPublicId = result.public_id;

        await user.save();

        // Delete old image after successful database update
        if (oldPublicId) {
            try {
                await cloudinary.uploader.destroy(oldPublicId);
            } catch (deleteError) {
                console.error("Old profile image cleanup failed:", deleteError);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Profile image uploaded successfully",
            file: {
                url: result.secure_url,
                publicId: result.public_id
            }
        });

    } catch (error) {
        console.error("Profile Image Upload Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload profile image"
        });
    }
};

// Upload existing resume file
export const uploadResumeFile = async (req, res) => {
    let uploadedFile = null;

    try {
        const { resumeId } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a resume file"
            });
        }

        const allowedTypes = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (!allowedTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                success: false,
                message: "Only PDF and DOCX files are allowed"
            });
        }

        const resume = await Resume.findOne({
            _id: resumeId,
            userId: req.user._id
        });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        const oldPublicId = resume.sourceFile?.publicId;

        const result = await uploadToCloudinary(
            req.file,
            "ai-resume-builder/resumes",
            "raw"
        );

        uploadedFile = result;

        resume.sourceFile = {
            url: result.secure_url,
            publicId: result.public_id,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size
        };

        await resume.save();

        uploadedFile = null;

        // Delete previous file only after successful database update
        if (oldPublicId) {
            try {
                await cloudinary.uploader.destroy(oldPublicId, {
                    resource_type: "raw"
                });
            } catch (deleteError) {
                console.error("Old resume file cleanup failed:", deleteError);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Resume uploaded and saved successfully",
            file: resume.sourceFile
        });

    } catch (error) {
        // Clean up newly uploaded file if database save fails
        if (uploadedFile?.public_id) {
            try {
                await cloudinary.uploader.destroy(uploadedFile.public_id, {
                    resource_type: "raw"
                });
            } catch (cleanupError) {
                console.error("New file cleanup failed:", cleanupError);
            }
        }

        console.error("Resume Upload Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload resume file"
        });
    }
};