import Resume from "../models/resume.model.js";

export const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user._id;

        const totalResumes = await Resume.countDocuments({ userId });

        const draftResumes = await Resume.countDocuments({
            userId,
            status: "draft"
        });

        const completedResumes = await Resume.countDocuments({
            userId,
            status: "completed"
        });

        const recentResumes = await Resume.find({ userId })
            .sort({ updatedAt: -1 })
            .limit(5)
            .select("title templateId status updatedAt");

        return res.status(200).json({
            success: true,
            stats: {
                totalResumes,
                draftResumes,
                completedResumes
            },
            recentResumes
        });

    } catch (error) {
        console.error("Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard data"
        });
    }
};