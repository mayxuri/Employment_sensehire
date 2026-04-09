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

const dimensionNames = ["visual", "auditory", "fineMotor", "cognitiveLoad", "verbalComm"];

const gapTemplates = {
    auditory: "This job requires frequent audio/phone communication (demand: {jobDemand}/5). Your hearing profile scores {candidateScore}/5.",
    visual: "This role involves significant visual monitoring (demand: {jobDemand}/5). Your visual ability scores {candidateScore}/5.",
    fineMotor: "Heavy keyboard input is required (demand: {jobDemand}/5). Your fine motor score is {candidateScore}/5.",
    cognitiveLoad: "This job demands sustained deep focus (demand: {jobDemand}/5). Your cognitive profile scores {candidateScore}/5.",
    verbalComm: "Frequent verbal communication is required (demand: {jobDemand}/5). Your verbal communication score is {candidateScore}/5.",
};

// Identify gaps in ability vs job demands
function identifyGapsLogic(abilityVector, jobVector) {
    const gaps = dimensionNames
        .map((dim, i) => ({
            dimension: dim,
            candidateScore: abilityVector[i],
            jobDemand: jobVector[i],
            gap: jobVector[i] - abilityVector[i],
        }))
        .filter((g) => g.gap > 1)
        .map((g) => ({
            ...g,
            severity: g.gap >= 3 ? "Significant" : g.gap === 2 ? "Moderate" : "Minor",
            plainLanguageSentence: gapTemplates[g.dimension]
                .replace("{jobDemand}", g.jobDemand)
                .replace("{candidateScore}", g.candidateScore),
        }))
        .sort((a, b) => b.gap - a.gap);

    return gaps;
}

// POST /api/gaps
exports.identifyGaps = (req, res) => {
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
            return res.status(404).json({ error: "Vectors not found" });
        }

        const gaps = identifyGapsLogic(abilityVector.vector, jobVector.vector);

        res.json({
            abilityVectorId,
            jobVectorId,
            gapCount: gaps.length,
            gaps,
        });
    } catch (error) {
        console.error("Error identifying gaps:", error);
        res.status(500).json({ error: "Failed to identify gaps" });
    }
};

// GET /api/employer/:employerId/dashboard - Employer Dashboard
exports.getEmployerDashboard = (req, res) => {
    try {
        const { employerId } = req.params;
        const jobs = readJobs();
        const abilityVectors = readAbilityVectors();
        const jobVectors = readJobVectors();

        const employerJobs = jobs.filter((j) => j.employer === employerId || j.companyId === employerId);

        if (employerJobs.length === 0) {
            return res.status(404).json({ error: "No jobs found for this employer" });
        }

        const jobStats = employerJobs.map((job) => {
            const jobVector = jobVectors.find((v) => v.jobId === job.id);

            // Find all matching candidates
            const candidateMatches = abilityVectors
                .map((av) => {
                    if (!jobVector) return null;
                    const score = Math.round(
                        (av.vector.reduce((sum, a, i) => sum + a * jobVector.vector[i], 0) /
                            (Math.sqrt(av.vector.reduce((s, a) => s + a * a, 0)) *
                                Math.sqrt(jobVector.vector.reduce((s, b) => s + b * b, 0)))) *
                        100
                    );

                    return {
                        candidateId: av.candidateId,
                        score,
                        status: score >= 75 ? "Strong" : score >= 55 ? "Possible" : "Weak",
                    };
                })
                .filter(Boolean);

            return {
                jobId: job.id,
                title: job.title,
                totalCandidates: candidateMatches.length,
                strongMatches: candidateMatches.filter((c) => c.score >= 75).length,
                possibleMatches: candidateMatches.filter((c) => c.score >= 55 && c.score < 75).length,
            };
        });

        res.json({
            employerId,
            totalJobs: employerJobs.length,
            jobs: jobStats,
        });
    } catch (error) {
        console.error("Error getting employer dashboard:", error);
        res.status(500).json({ error: "Failed to get dashboard" });
    }
};
