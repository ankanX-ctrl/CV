
import mongoose from "mongoose";

const templateSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            enum: [
                "modern",
                "professional",
                "minimal",
                "creative",
                "executive"
            ]
        },

        description: {
            type: String,
            required: true
        },

        category: {
            type: String,
            default: "professional"
        },

        previewImage: {
            type: String,
            default: ""
        },

        isActive: {
            type: Boolean,
            default: true
        },

        sortOrder: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);
templateSchema.index({
    isActive: 1,
    sortOrder: 1
});

const Template = mongoose.model("Template", templateSchema);

export default Template;
