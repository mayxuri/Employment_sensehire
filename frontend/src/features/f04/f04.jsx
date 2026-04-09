import { useState } from "react";
import "./f04.css";

export default function F04() {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    description: "",
    experienceLevel: "Mid",
    location: "",
    remote: false,
    skills: [],
    skillInput: "",
    visualMonitoring: 3,
    phoneCalls: 3,
    fineMotorInput: 3,
    sustainedFocus: 3,
    verbalCommunication: 3,
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const taskDescriptions = {
    visualMonitoring: [
      "No visual requirements",
      "Occasional visual checks",
      "Moderate visual monitoring",
      "Frequent visual monitoring",
      "Constant visual focus (e.g., design work)",
    ],
    phoneCalls: [
      "No phone communication",
      "Occasional phone calls",
      "Regular phone meetings",
      "Frequent audio calls",
      "Primary communication is verbal",
    ],
    fineMotorInput: [
      "No keyboard/mouse required",
      "Minimal typing",
      "Moderate typing",
      "Heavy keyboard usage",
      "Intensive computer work",
    ],
    sustainedFocus: [
      "Task-switching allowed",
      "Frequent breaks acceptable",
      "Normal focus periods",
      "Extended focus periods",
      "Deep concentration required",
    ],
    verbalCommunication: [
      "Async written only",
      "Occasional presentations",
      "Regular team discussions",
      "Frequent public speaking",
      "Primary role is communication",
    ],
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddSkill = () => {
    if (formData.skillInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, prev.skillInput.trim()],
        skillInput: "",
      }));
    }
  };

  const handleRemoveSkill = (index) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async () => {
    setError("");

    if (!formData.title || !formData.company || !formData.description) {
      setError("Please fill in all required fields");
      return;
    }

    if (formData.skills.length < 2) {
      setError("Please add at least 2 required skills");
      return;
    }

    if (formData.description.length < 100) {
      setError("Job description must be at least 100 characters");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          company: formData.company,
          description: formData.description,
          experienceLevel: formData.experienceLevel,
          location: formData.location,
          remote: formData.remote,
          skills: formData.skills,
          taskRequirements: {
            visualMonitoring: parseInt(formData.visualMonitoring),
            phoneCalls: parseInt(formData.phoneCalls),
            fineMotorInput: parseInt(formData.fineMotorInput),
            sustainedFocus: parseInt(formData.sustainedFocus),
            verbalCommunication: parseInt(formData.verbalCommunication),
          },
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        setTimeout(() => {
          setFormData({
            title: "",
            company: "",
            description: "",
            experienceLevel: "Mid",
            location: "",
            remote: false,
            skills: [],
            skillInput: "",
            visualMonitoring: 3,
            phoneCalls: 3,
            fineMotorInput: 3,
            sustainedFocus: 3,
            verbalCommunication: 3,
          });
          setSubmitted(false);
        }, 3000);
      }
    } catch (err) {
      setError("Failed to post job. Please try again.");
      console.error(err);
    }
  };

  if (submitted) {
    return (
      <div className="f04-success">
        <h2>✓ Job Posted Successfully!</h2>
        <p>Your job posting is now live.</p>
      </div>
    );
  }

  return (
    <div className="f04-container">
      <div className="f04-header">
        <h1>Post a New Job</h1>
        <p>Create an accessible job posting with task requirements</p>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {/* Section 1: Basic Info */}
      <div className="form-section">
        <h2>Basic Information</h2>
        <div className="form-group">
          <label>Job Title *</label>
          <input
            type="text"
            name="title"
            placeholder="e.g., Senior Software Engineer"
            value={formData.title}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Company Name *</label>
          <input
            type="text"
            name="company"
            placeholder="Your company"
            value={formData.company}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Job Description *</label>
          <textarea
            name="description"
            placeholder="Describe the role (min 100 characters)"
            value={formData.description}
            onChange={handleChange}
            rows="5"
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Experience Level</label>
            <select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange}>
              <option>Junior</option>
              <option>Mid</option>
              <option>Senior</option>
            </select>
          </div>
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              placeholder="City, Country"
              value={formData.location}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="form-group checkbox">
          <input
            type="checkbox"
            id="remote"
            name="remote"
            checked={formData.remote}
            onChange={handleChange}
          />
          <label htmlFor="remote">This is a remote position</label>
        </div>
      </div>

      {/* Section 2: Required Skills */}
      <div className="form-section">
        <h2>Required Skills</h2>
        <div className="skill-input">
          <input
            type="text"
            placeholder="Add a skill and press button"
            value={formData.skillInput}
            onChange={(e) => setFormData((prev) => ({ ...prev, skillInput: e.target.value }))}
            onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
          />
          <button type="button" onClick={handleAddSkill} className="btn-add-skill">
            Add
          </button>
        </div>
        <div className="skills-list">
          {formData.skills.map((skill, idx) => (
            <div key={idx} className="skill-chip">
              {skill}
              <button type="button" onClick={() => handleRemoveSkill(idx)}>
                ×
              </button>
            </div>
          ))}
        </div>
        <p className="hint">{formData.skills.length} / 2+ skills added</p>
      </div>

      {/* Section 3: Task Requirements */}
      <div className="form-section">
        <h2>Task Requirements (1-5 scale)</h2>
        {Object.entries(taskDescriptions).map(([key, descriptions]) => (
          <div key={key} className="task-requirement">
            <div className="requirement-header">
              <label>{key.replace(/([A-Z])/g, " $1").trim()}</label>
              <span className="value-badge">{formData[key]}</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              name={key}
              value={formData[key]}
              onChange={handleChange}
              className="slider"
            />
            <p className="requirement-description">{descriptions[formData[key] - 1]}</p>
          </div>
        ))}
      </div>

      <button onClick={handleSubmit} className="btn-submit">
        Post Job
      </button>
    </div>
  );
}