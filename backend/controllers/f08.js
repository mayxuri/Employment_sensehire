const fs = require("fs");
const path = require("path");

const abilityVectorsPath = path.join(__dirname, "../data/ability-vectors.json");
const jobVectorsPath = path.join(__dirname, "../data/job-vectors.json");
const jobsPath = path.join(__dirname, "../data/jobs.json");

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

function readJobs() {
    try {
        return JSON.parse(fs.readFileSync(jobsPath, "utf-8"));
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

// Get tier based on score
function getScoreTier(score) {
    const percentage = score * 100;
    if (percentage >= 90) return { tier: "Excellent Match", color: "green", summary: "This job is an excellent fit. You meet or exceed all task demands." };
    if (percentage >= 75) return { tier: "Good Match", color: "blue", summary: "This job is a strong fit. There are minor gaps that can be accommodated." };
    if (percentage >= 55) return { tier: "Possible Match", color: "amber", summary: "There are some gaps. Accommodations may help bridge them." };
    return { tier: "Unlikely Match", color: "red", summary: "There are significant gaps between this job's demands and your profile." };
}

// GET /api/match/:abilityVectorId/:jobVectorId
exports.getCompatibilityScore = (req, res) => {
    try {
        const { abilityVectorId, jobVectorId } = req.params;

        const abilityVectors = readAbilityVectors();
        const jobVectors = readJobVectors();

        const abilityVector = abilityVectors.find((v) => v.id === abilityVectorId);
        const jobVector = jobVectors.find((v) => v.id === jobVectorId);

        if (!abilityVector || !jobVector) {
            return res.status(404).json({ error: "Vectors not found" });
        }

        const score = cosineSimilarity(abilityVector.vector, jobVector.vector);
        const percentage = Math.round(score * 100);
        const tierInfo = getScoreTier(score);

        res.json({
            abilityVectorId,
            jobVectorId,
            score,
            percentage,
            tier: tierInfo.tier,
            color: tierInfo.color,
            summary: tierInfo.summary,
        });
    } catch (error) {
        console.error("Error getting compatibility score:", error);
        res.status(500).json({ error: "Failed to get compatibility score" });
    }
};

// GET /api/candidate/:candidateId/dashboard
exports.getCandidateDashboard = (req, res) => {
    try {
        const { candidateId } = req.params;
        const abilityVectors = readAbilityVectors();
        const jobVectors = readJobVectors();
        const jobs = readJobs();

        const abilityVector = abilityVectors.find((v) => v.candidateId === candidateId);

        if (!abilityVector) {
            return res.status(404).json({ error: "Candidate not found" });
        }

        // Calculate compatibility with all jobs
        const matches = jobs.map((job) => {
            const jobVector = jobVectors.find((v) => v.jobId === job.id);
            if (!jobVector) return null;

            const score = cosineSimilarity(abilityVector.vector, jobVector.vector);
            return {
                jobId: job.id,
                jobTitle: job.title,
                company: job.company,
                score: Math.round(score * 100),
                tier: getScoreTier(score).tier,
            };
        }).filter(Boolean).sort((a, b) => b.score - a.score);

        res.json({
            candidateId,
            abilities: abilityVector.dimensions,
            totalMatches: matches.length,
            topMatches: matches.slice(0, 5),
            allMatches: matches,
        });
    } catch (error) {
        console.error("Error getting candidate dashboard:", error);
        res.status(500).json({ error: "Failed to get dashboard" });
    }
};
