const express = require("express");

const requireAdmin = require("../middleware/requireAdmin");

const {
  getLeads,
  updateLeadStatus,
  exportLeads,
} = require("../controllers/adminController");

const router = express.Router();

// Every route below requires admin authentication.
router.use(requireAdmin);

router.get("/leads", getLeads);
router.get("/leads/export.csv", exportLeads);
router.patch("/leads/:id/status", updateLeadStatus);

module.exports = router;