const fs = require("fs");
const path = require("path");

// Mock AI response generator (fallback when API key is not available)
function generateMockRecommendations(gaps) {
    const suggestions = {
        visual: {
            gap: "visual",
            suggestion: "Enable screen reader support and high contrast mode for all digital interfaces",
            tool: "NVDA Screen Reader",
            link: "https://www.nvaccess.org/",
        },
        auditory: {
            gap: "auditory",
            suggestion: "Provide real-time captioning during all meetings using live transcription services",
            tool: "Microsoft Live Captions",
            link: "https://support.microsoft.com/en-us/office/use-live-captions-in-microsoft-teams-4be2d304-1cbf-4962-9a9e-eab9dc9588e9",
        },
        fineMotor: {
            gap: "fineMotor",
            suggestion: "Implement voice command integration and keyboard shortcuts for all primary tasks",
            tool: "Dragon NaturallySpeaking",
            link: "https://www.nuance.com/en-us/dragon.html",
        },
        cognitiveLoad: {
            gap: "cognitiveLoad",
            suggestion: "Provide task management tools and automated reminders to maintain focus",
            tool: "Todoist with Reminders",
            link: "https://todoist.com/",
        },
        verbalComm: {
            gap: "verbalComm",
            suggestion: "Support text-based communication alternatives and async meeting formats",
            tool: "Slack for Async Communication",
            link: "https://slack.com/",
        },
    };

    return gaps.map((g) => suggestions[g.dimension] || { gap: g.dimension, suggestion: "Contact HR for customized accommodations", tool: "HR Portal", link: "" });
}

// POST /api/recommendations
exports.getRecommendations = (req, res) => {
    try {
        const { gaps } = req.body;

        if (!gaps || !Array.isArray(gaps)) {
            return res.status(400).json({ error: "Missing or invalid gaps array" });
        }

        // For now, use mock recommendations (would call actual AI API with key)
        const recommendations = generateMockRecommendations(gaps);

        res.json({
            success: true,
            recommendations,
            message: "Recommendations generated successfully",
        });
    } catch (error) {
        console.error("Error generating recommendations:", error);
        res.json({
            success: false,
            recommendations: [],
            message: "Recommendations currently unavailable",
        });
    }
};
