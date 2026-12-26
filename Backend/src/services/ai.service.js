
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const generateAIContent = async (prompt, options = {}) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("Gemini API key is not configured");
        }

        if (typeof prompt !== "string" || !prompt.trim()) {
            throw new Error("Invalid AI prompt");
        }

        if (prompt.length > 20000) {
            throw new Error("Prompt is too long");
        }

        const config = {
            maxOutputTokens: options.maxOutputTokens || 2048,
            ...(options.jsonMode && {
                responseMimeType: "application/json"
            })
        };

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
            contents: prompt,
            config
        });

        const text = response.text;

        if (!text || !text.trim()) {
            throw new Error("AI returned an empty response");
        }

        const output = text.trim();

        // Validate JSON response
        if (options.jsonMode) {
            try {
                JSON.parse(output);
            } catch {
                throw new Error("AI returned invalid JSON");
            }
        }

        return output;

    } catch (error) {
        console.error("Gemini API Error:", error.message);

        throw new Error("Failed to generate AI content");
    }
};

export default generateAIContent;
