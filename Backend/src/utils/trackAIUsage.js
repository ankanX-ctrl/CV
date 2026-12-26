
import User from "../models/user.model.js";

const trackAIUsage = async (userId, feature) => {
    const featureFields = {
        summary: "aiUsage.summaryRequests",
        experience: "aiUsage.experienceRequests",
        skills: "aiUsage.skillsRequests",
        project: "aiUsage.projectRequests",
        improveContent: "aiUsage.improveContentRequests"
    };

    const featureField = featureFields[feature];

    if (!featureField) {
        console.error("Invalid AI feature:", feature);
        return;
    }

    try {
        await User.updateOne(
            { _id: userId },
            {
                $inc: {
                    "aiUsage.totalRequests": 1,
                    [featureField]: 1
                },
                $set: {
                    "aiUsage.lastUsedAt": new Date()
                }
            }
        );
    } catch (error) {
        // Tracking failure should not break AI generation
        console.error("AI Usage Tracking Error:", error.message);
    }
};

export default trackAIUsage;
