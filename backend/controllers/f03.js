const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../data/ability-vectors.json");

// Read existing vectors
function readVectors() {
    try {
        const data = fs.readFileSync(filePath, "utf-8");
        return JSON.parse(data);
    } catch {
        return [];
    }
}

// Write vectors
function writeVectors(vectors) {
    fs.writeFileSync(filePath, JSON.stringify(vectors, null, 2), "utf-8");
}

// POST /api/ability - Save ability vector
exports.saveAbilityVector = (req, res) => {
    try {
        const { candidateId, dimensions, vector } = req.body;

        if (!candidateId || !dimensions || !vector) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const vectors = readVectors();
        const newVector = {
            id: `av_${Date.now()}`,
            candidateId,
            vector,
            dimensions,
            generatedAt: new Date().toISOString(),
        };

        vectors.push(newVector);
        writeVectors(vectors);

        res.json({
            success: true,
            message: "Ability vector saved successfully",
            data: newVector,
        });
    } catch (error) {
        console.error("Error saving ability vector:", error);
        res.status(500).json({ error: "Failed to save ability vector" });
    }
};

// GET /api/ability/:candidateId - Retrieve candidate's ability vector
exports.getAbilityVector = (req, res) => {
    try {
        const { candidateId } = req.params;
        const vectors = readVectors();
        const vector = vectors.find((v) => v.candidateId === candidateId);

        if (!vector) {
            return res.status(404).json({ error: "Vector not found" });
        }

        res.json(vector);
    } catch (error) {
        console.error("Error retrieving ability vector:", error);
        res.status(500).json({ error: "Failed to retrieve ability vector" });
    }
};
