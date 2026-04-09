const fs = require("fs");
const path = require("path");

const jobVectorsPath = path.join(__dirname, "../data/job-vectors.json");

function readJobVectors() {
    try {
        return JSON.parse(fs.readFileSync(jobVectorsPath, "utf-8"));
    } catch {
        return [];
    }
}

// GET /api/job-vector/:jobVectorId - Get specific job vector
exports.getJobVector = (req, res) => {
    try {
        const { jobVectorId } = req.params;
        const vectors = readJobVectors();
        const vector = vectors.find((v) => v.id === jobVectorId);

        if (!vector) {
            return res.status(404).json({ error: "Job vector not found" });
        }

        res.json(vector);
    } catch (error) {
        console.error("Error retrieving job vector:", error);
        res.status(500).json({ error: "Failed to retrieve job vector" });
    }
};
