import "./f03.css";
import { useState } from "react";

export default function F03() {
  const [values, setValues] = useState({
    visual: 3,
    auditory: 3,
    fineMotor: 3,
    cognitiveLoad: 3,
    verbalComm: 3,
  });

  const [submitted, setSubmitted] = useState(false);

  const dimensions = {
    visual: {
      label: "Visual Processing",
      descriptions: [
        "I use a screen reader exclusively",
        "I need magnification tools most of the time",
        "I can read standard text with some difficulty",
        "I can read standard text comfortably",
        "Full visual capability",
      ],
    },
    auditory: {
      label: "Hearing",
      descriptions: [
        "I am Deaf — I need captions or text",
        "I need hearing aids for most conversations",
        "I hear in quiet environments",
        "I hear most conversations",
        "Full hearing capability",
      ],
    },
    fineMotor: {
      label: "Hand & Typing",
      descriptions: [
        "I use voice input only",
        "I use speech-to-text with occasional keyboard",
        "I can type with adapted keyboard",
        "I can type comfortably",
        "Full keyboard and mouse use",
      ],
    },
    cognitiveLoad: {
      label: "Focus & Concentration",
      descriptions: [
        "I need frequent breaks and reminders",
        "I need regular breaks to maintain focus",
        "I can focus with some adjustments",
        "I have good sustained focus",
        "Excellent sustained focus",
      ],
    },
    verbalComm: {
      label: "Verbal Communication",
      descriptions: [
        "I prefer text-only communication",
        "I prefer written communication with occasional speaking",
        "I'm comfortable speaking in small groups",
        "I'm comfortable presenting casually",
        "Comfortable presenting to large groups",
      ],
    },
  };

  const handleChange = (key, value) => {
    setValues((prev) => ({
      ...prev,
      [key]: parseInt(value),
    }));
  };

  const getDescription = (key) => {
    const idx = values[key] - 1;
    return dimensions[key].descriptions[idx];
  };

  const handleSave = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/ability", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          candidateId: "c_" + Date.now(),
          dimensions: values,
          vector: [values.visual, values.auditory, values.fineMotor, values.cognitiveLoad, values.verbalComm],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Ability profile saved:", data);
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
      }
    } catch (error) {
      console.error("Error saving ability profile:", error);
    }
  };

  return (
    <div className="f03-container">
      <div className="f03-header">
        <h1>Your Ability Profile</h1>
        <p>Rate your functional abilities across these 5 dimensions (1–5 scale)</p>
      </div>

      <div className="f03-sliders">
        {Object.entries(dimensions).map(([key, dim]) => (
          <div key={key} className="slider-group">
            <div className="slider-header">
              <label htmlFor={key}>{dim.label}</label>
              <span className="slider-value">{values[key]}</span>
            </div>
            <input
              id={key}
              type="range"
              min="1"
              max="5"
              value={values[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              className="slider-input"
              style={{
                background: `linear-gradient(to right, #f87171 0%, #f87171 ${(values[key] - 1) * 25}%, #e5e7eb ${(values[key] - 1) * 25}%, #e5e7eb 100%)`,
              }}
            />
            <div className="slider-labels">
              <span className="label-start">1</span>
              <span className="label-mid">3</span>
              <span className="label-end">5</span>
            </div>
            <p className="slider-description">{getDescription(key)}</p>
          </div>
        ))}
      </div>

      <div className="f03-actions">
        <button onClick={handleSave} className="btn-save">
          Save Ability Profile
        </button>
        {submitted && <p className="success-message">✓ Profile saved successfully!</p>}
      </div>
    </div>
  );
}