import { useState, useEffect } from "react";
import "./f08.css";

export default function F08() {
  const [abilityVectorId, setAbilityVectorId] = useState("av001");
  const [jobVectorId, setJobVectorId] = useState("jv001");
  const [score, setScore] = useState(null);
  const [gaps, setGaps] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (abilityVectorId && jobVectorId) {
      fetchCompatibilityScore();
    }
  }, []);

  const fetchCompatibilityScore = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/match/${abilityVectorId}/${jobVectorId}`
      );
      const data = await response.json();
      setScore(data);

      // Fetch gaps
      const gapsRes = await fetch("http://localhost:5000/api/gaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ abilityVectorId, jobVectorId }),
      });
      const gapsData = await gapsRes.json();
      setGaps(gapsData.gaps || []);

      // Fetch recommendations
      if (gapsData.gaps && gapsData.gaps.length > 0) {
        const recRes = await fetch("http://localhost:5000/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gaps: gapsData.gaps }),
        });
        const recData = await recRes.json();
        setRecommendations(recData.recommendations || []);
      }
    } catch (error) {
      console.error("Error fetching score:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !score) {
    return <div className="f08-loading">Loading compatibility score...</div>;
  }

  return (
    <div className="f08-container">
      <div className="f08-header">
        <h1>Compatibility Score</h1>
      </div>

      <div className="score-card">
        <svg className="score-ring" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" className="ring-bg" />
          <circle
            cx="60"
            cy="60"
            r="54"
            className={`ring-fill ${score.color}`}
            style={{ strokeDashoffset: 339 - (score.percentage / 100) * 339 }}
          />
        </svg>
        <div className="score-text">{score.percentage}</div>
        <p className="score-tier">{score.tier}</p>
        <p className="score-summary">{score.summary}</p>
      </div>

      {gaps.length > 0 && (
        <div className="gaps-section">
          <h2>Identified Gaps</h2>
          {gaps.map((gap, idx) => (
            <div key={idx} className={`gap-card ${gap.severity.toLowerCase()}`}>
              <div className="gap-header">
                <h3>{gap.dimension.toUpperCase()}</h3>
                <span className="severity-badge">{gap.severity}</span>
              </div>
              <p>{gap.plainLanguageSentence}</p>
            </div>
          ))}
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="recommendations-section">
          <h2>Fix It - Accommodation Suggestions</h2>
          {recommendations.map((rec, idx) => (
            <div key={idx} className="recommendation-card">
              <div className="rec-tool">{rec.tool}</div>
              <p>{rec.suggestion}</p>
              <a href={rec.link} target="_blank" rel="noreferrer" className="rec-link">
                Learn More →
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}