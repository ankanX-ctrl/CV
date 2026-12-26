import "dotenv/config";
import connectDB from "../config/db.js";
import Template from "../models/template.model.js";

const templates = [
    {
        name: "Modern",
        slug: "modern",
        description: "A modern two-column resume design.",
        category: "professional",
        sortOrder: 1
    },
    {
        name: "Professional",
        slug: "professional",
        description: "A clean and formal corporate resume.",
        category: "professional",
        sortOrder: 2
    },
    {
        name: "Minimal",
        slug: "minimal",
        description: "A simple and ATS-friendly resume design.",
        category: "minimal",
        sortOrder: 3
    },
    {
        name: "Creative",
        slug: "creative",
        description: "A colorful and visually appealing resume.",
        category: "creative",
        sortOrder: 4
    },
    {
        name: "Executive",
        slug: "executive",
        description: "An elegant resume for leadership roles.",
        category: "professional",
        sortOrder: 5
    }
];

const seedTemplates = async () => {
    try {
        await connectDB();

        for (const template of templates) {
            await Template.findOneAndUpdate(
                { slug: template.slug },
                { $set: template },
                { upsert: true, returnDocument: "after", runValidators: true }
            );
        }

        console.log("Templates seeded successfully!");

        process.exit(0);
    } catch (error) {
        console.error("Template seeding failed:", error);
        process.exit(1);
    }
};

seedTemplates();