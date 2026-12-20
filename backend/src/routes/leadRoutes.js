const express = require("express");
const { createLead } = require("../controllers/leadController");
const leadRateLimiter = require("../middleware/leadRateLimiter");

const router = express.Router();

// POST /api/leads
router.post("/", leadRateLimiter, createLead);

module.exports = router;
