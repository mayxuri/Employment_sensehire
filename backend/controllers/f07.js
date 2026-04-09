const fs = require("fs");
const path = require("path");

const abilityVectorsPath = path.join(__dirname, "../data/ability-vectors.json");
const jobVectorsPath = path.join(__dirname, "../data/job-vectors.json");

function readAbilityVectors() {
    try {
        return JSON.parse(fs.readFileSync(abilityVectorsPath, "utf-8"));
    } catch {
        return [];
    }
}

function readJobVectors() {
    try {
        return JSON.parse(fs.readFileSync(jobVectorsPath, "utf-8"));
    } catch {
        return [];
    }
}

// Cosine similarity calculation
function cosineSimilarity(vecA, vecB) {
    if (!vecA.length || vecA.length !== vecB.length) return 0;
    const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    if (magA === 0 || magB === 0) return 0;
    return dot / (magA * magB);
}

// GET match quality description
function getMatchQuality(score) {
    if (score >= 0.9) return "Excellent Match";
    if (score >= 0.75) return "Good Match";
    if (score >= 0.55) return "Possible Match";
    return "Unlikely Match";
}

// POST /api/similarity - Calculate similarity
exports.calculateSimilarity = (req, res) => {
    try {
        const { abilityVectorId, jobVectorId } = req.body;

        if (!abilityVectorId || !jobVectorId) {
            return res.status(400).json({ error: "Missing vector IDs" });
        }

        const abilityVectors = readAbilityVectors();
        const jobVectors = readJobVectors();

        const abilityVector = abilityVectors.find((v) => v.id === abilityVectorId);
        const jobVector = jobVectors.find((v) => v.id === jobVectorId);

        if (!abilityVector || !jobVector) {
            return res.status(404).json({ error: "Vector not found" });
        }

        const score = cosineSimilarity(abilityVector.vector, jobVector.vector);
        const percentage = `${Math.round(score * 100)}%`;
        const matchQuality = getMatchQuality(score);

        res.json({
            score,
            percentage,
            matchQuality,
            abilityVectorId,
            jobVectorId,
        });
    } catch (error) {
        console.error("Error calculating similarity:", error);
        res.status(500).json({ error: "Failed to calculate similarity" });
    }
};
