
export const getCurrentUser = async (req, res) => {
    try {
        const user = req.user;

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                authProvider: user.authProvider
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAIUsage = async (req, res) => {
    try {
        const user = req.user;

        const usage = user.aiUsage || {};

        return res.status(200).json({
            success: true,
            aiUsage: {
                totalRequests: usage.totalRequests || 0,
                summaryRequests: usage.summaryRequests || 0,
                experienceRequests: usage.experienceRequests || 0,
                skillsRequests: usage.skillsRequests || 0,
                projectRequests: usage.projectRequests || 0,
                improveContentRequests:
                    usage.improveContentRequests || 0,
                lastUsedAt: usage.lastUsedAt || null
            }
        });

    } catch (error) {
        console.error("Get AI Usage Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch AI usage"
        });
    }
};
