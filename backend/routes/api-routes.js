const express = require("express");
const router = express.Router();

const f03Controller = require("../controllers/f03");
const f04Controller = require("../controllers/f04");
const f05Controller = require("../controllers/f05");
const f06Controller = require("../controllers/f06");
const f07Controller = require("../controllers/f07");
const f08Controller = require("../controllers/f08");
const f09Controller = require("../controllers/f09");
const f10Controller = require("../controllers/f10");

// F03 - Ability Input
router.post("/ability", f03Controller.saveAbilityVector);
router.get("/ability/:candidateId", f03Controller.getAbilityVector);

// F04 - Job Posting Creator
router.post("/jobs", f04Controller.createJob);
router.get("/jobs", f04Controller.getJobs);
router.get("/jobs/:jobId", f04Controller.getJob);

// F05 - Ability Vector Generator
router.get("/ability-vector/:abilityVectorId", f05Controller.getAbilityVector);

// F06 - Job Vector Generator
router.get("/job-vector/:jobVectorId", f06Controller.getJobVector);

// F07 - Cosine Similarity Engine
router.post("/similarity", f07Controller.calculateSimilarity);

// F08 - Compatibility Score Display
router.get("/match/:abilityVectorId/:jobVectorId", f08Controller.getCompatibilityScore);

// F09 - Gap Identification Engine
router.post("/gaps", f09Controller.identifyGaps);

// F10 - AI Recommendation Engine
router.post("/recommendations", f10Controller.getRecommendations);

// F11 - Candidate Dashboard
router.get("/candidate/:candidateId/dashboard", f08Controller.getCandidateDashboard);

// F12 - Employer Dashboard
router.get("/employer/:employerId/dashboard", f09Controller.getEmployerDashboard);

module.exports = router;
