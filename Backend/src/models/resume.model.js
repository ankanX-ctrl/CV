
import mongoose from "mongoose";

// Personal Information
const personalInfoSchema = new mongoose.Schema({
    fullName: {
        type: String,
        default: ""
    },
    email: {
        type: String,
        default: ""
    },
    phone: {
        type: String,
        default: ""
    },
    location: {
        type: String,
        default: ""
    },
    profileImage: {
        type: String,
        default: ""
    },
    website: {
        type: String,
        default: ""
    }
}, { _id: false });


// Education
const educationSchema = new mongoose.Schema({
    institution: String,
    degree: String,
    fieldOfStudy: String,
    startDate: String,
    endDate: String,
    grade: String,
    description: String
});


// Experience
const experienceSchema = new mongoose.Schema({
    company: String,
    position: String,
    location: String,
    employmentType: String,
    startDate: String,
    endDate: String,
    currentlyWorking: {
        type: Boolean,
        default: false
    },
    description: String,
    achievements: [String]
});


// Skills
const skillSchema = new mongoose.Schema({
    category: {
        type: String,
        default: "Technical Skills"
    },
    items: [String]
}, { _id: false });


// Projects
const projectSchema = new mongoose.Schema({
    name: String,
    description: String,
    technologies: [String],
    githubLink: String,
    liveLink: String,
    startDate: String,
    endDate: String
});


// Certifications
const certificationSchema = new mongoose.Schema({
    name: String,
    organization: String,
    issueDate: String,
    credentialUrl: String
});


// Social Links
const socialLinkSchema = new mongoose.Schema({
    platform: String,
    url: String
}, { _id: false });


// Custom Sections
const customSectionSchema = new mongoose.Schema({
    title: String,
    content: String
});


// Main Resume Schema
const resumeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            default: "Untitled Resume",
            trim: true
        },

        templateId: {
            type: String,
            enum: [
                "modern",
                "professional",
                "minimal",
                "creative",
                "executive"
            ],
            default: "modern"
        },

        status: {
            type: String,
            enum: ["draft", "completed"],
            default: "draft"
        },

        isSample: {
            type: Boolean,
            default: false
        },

        personalInfo: {
            type: personalInfoSchema,
            default: () => ({})
        },

        summary: {
            type: String,
            default: ""
        },
        sourceFile: {
            url: {
                type: String,
                default: ""
            },
            publicId: {
                type: String,
                default: ""
            },
            originalName: {
                type: String,
                default: ""
            },
            mimeType: {
                type: String,
                default: ""
            },
            size: {
                type: Number,
                default: 0
            }
        },
        education: [educationSchema],

        experience: [experienceSchema],

        skills: [skillSchema],

        projects: [projectSchema],

        certifications: [certificationSchema],

        socialLinks: [socialLinkSchema],

        languages: [String],

        customSections: [customSectionSchema]
    },
    {
        timestamps: true
    }
);
resumeSchema.index(
    { userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            isSample: true
        }
    }
);
resumeSchema.index({
    userId: 1,
    updatedAt: -1
});
const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
