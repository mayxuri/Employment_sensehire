const fs = require("fs");
const path = require("path");

const abilityVectorsPath = path.join(__dirname, "../data/ability-vectors.json");

function readAbilityVectors() {
    try {
        return JSON.parse(fs.readFileSync(abilityVectorsPath, "utf-8"));
    } catch {
        return [];
    }
}

// GET /api/ability-vector/:abilityVectorId - Get specific ability vector
exports.getAbilityVector = (req, res) => {
    try {
        const { abilityVectorId } = req.params;
        const vectors = readAbilityVectors();
        const vector = vectors.find((v) => v.id === abilityVectorId);

        if (!vector) {
            return res.status(404).json({ error: "Ability vector not found" });
        }

        res.json(vector);
    } catch (error) {
        console.error("Error retrieving ability vector:", error);
        res.status(500).json({ error: "Failed to retrieve ability vector" });
    }
};
