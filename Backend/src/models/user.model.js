import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: function () {
                return this.authProvider === "local";
            },
            select: false
        },

        googleId: {
            type: String,
            unique: true,
            sparse: true
        },

        avatar: {
            type: String,
            default: ""
        },
        avatarPublicId: {
            type: String,
            default: null
        },
        authProvider: {
            type: String,
            enum: ["local", "google"],
            default: "local"
        },
        tokenVersion: {
            type: Number,
            default: 0
        },
        aiUsage: {
            totalRequests: {
                type: Number,
                default: 0
            },

            summaryRequests: {
                type: Number,
                default: 0
            },

            experienceRequests: {
                type: Number,
                default: 0
            },

            skillsRequests: {
                type: Number,
                default: 0
            },

            projectRequests: {
                type: Number,
                default: 0
            },

            improveContentRequests: {
                type: Number,
                default: 0
            },

            lastUsedAt: {
                type: Date,
                default: null
            }
        },
        resetPasswordToken: {
            type: String,
            default: null
        },

        resetPasswordExpires: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);
userSchema.pre("save", async function () {
    if (!this.isModified("password") || !this.password) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});
userSchema.index({
    resetPasswordToken: 1,
    resetPasswordExpires: 1
});
const User = mongoose.model("User", userSchema);

export default User;