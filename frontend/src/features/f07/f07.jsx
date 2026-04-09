import { useState } from "react";
import "./f07.css";

// ✅ COSINE SIMILARITY FUNCTION (no libraries)
export function cosineSimilarity(vecA, vecB) {
  if (!vecA.length || vecA.length !== vecB.length) return 0;
  const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  if (magA === 0 || magB === 0) return 0;
  return dot / (magA * magB);
}

export default function F07() {
  const [abilityVectorId, setAbilityVectorId] = useState("");
  const [jobVectorId, setJobVectorId] = useState("");
  const [similarity, setSimilarity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCalculate = async () => {
    if (!abilityVectorId || !jobVectorId) {
      setError("Please enter both vector IDs");
      return;
    }
    setLoading(true);
    setError(null);
    setSimilarity(null);

    try {
      const response = await fetch("http://localhost:5000/api/similarity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ abilityVectorId, jobVectorId }),
      });
      if (!response.ok) throw new Error("Failed to calculate similarity");
      const data = await response.json();
      setSimilarity(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="f07-container">
      <div className="f07-header">
        <h1>Cosine Similarity Engine</h1>
        <p>Calculate match score between candidate ability and job demands</p>
      </div>
      <div className="f07-inputs">
        <input
          type="text"
          placeholder="Ability Vector ID (e.g., av001)"
          value={abilityVectorId}
          onChange={(e) => setAbilityVectorId(e.target.value)}
        />
        <input
          type="text"
          placeholder="Job Vector ID (e.g., jv001)"
          value={jobVectorId}
          onChange={(e) => setJobVectorId(e.target.value)}
        />
        <button onClick={handleCalculate} disabled={loading}>
          {loading ? "Calculating..." : "Calculate Similarity"}
        </button>
      </div>
      {error && <div className="error-message">{error}</div>}
      {similarity && (
        <div className="f07-result">
          <div className="score-display">{similarity.percentage}</div>
          <p className="score-label">Compatibility Score</p>
          <p className="match-quality">{similarity.matchQuality}</p>
        </div>
      )}
    </div>
  );
}