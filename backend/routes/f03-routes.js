const express = require("express");
const f03Controller = require("../controllers/f03");

const router = express.Router();

// POST /api/ability - Save ability vector
router.post("/ability", f03Controller.saveAbilityVector);

// GET /api/ability/:candidateId - Get ability vector
router.get("/ability/:candidateId", f03Controller.getAbilityVector);

module.exports = router;
