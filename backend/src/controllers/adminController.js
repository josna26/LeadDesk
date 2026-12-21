const mongoose = require("mongoose");
const Lead = require("../models/Lead");
const sendQualifiedLeadWebhook = require("../utils/qualifiedWebhook");

const VALID_STATUSES = ["new", "contacted", "qualified", "lost"];

const buildLeadFilter = (query) => {
  const filter = {};

  if (query.status) {
    if (!VALID_STATUSES.includes(query.status)) {
      const error = new Error("Invalid status filter.");
      error.statusCode = 400;
      throw error;
    }

    filter.status = query.status;
  }

  if (query.budget) {
    filter.budget = query.budget;
  }

  if (query.search) {
    const search = query.search.trim().slice(0, 100);

    // Escape regex special characters.
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { email: { $regex: escaped, $options: "i" } },
      { phone: { $regex: escaped, $options: "i" } },
    ];
  }

  return filter;
};

// GET /api/admin/leads
const getLeads = async (req, res, next) => {
  try {
    const filter = buildLeadFilter(req.query);

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Lead.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: leads,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/leads/:id/status
const updateLeadStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID.",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead status.",
      });
    }

    const lead = await Lead.findById(id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
    }

    if (lead.status === status) {
      return res.status(200).json({
        success: true,
        message: "Lead already has this status.",
        data: lead,
      });
    }

    lead.status = status;

    lead.statusHistory.push({
      status,
      changedAt: new Date(),
    });

    await lead.save();

    if (status === "qualified") {
      sendQualifiedLeadWebhook(lead).catch((error) => {
        console.error("Qualified-lead webhook error:", error.message);
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead status updated successfully.",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/leads/export.csv
const exportLeads = async (req, res, next) => {
  try {
    const filter = buildLeadFilter(req.query);

    const escapeCsv = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const columns = [
      "Name",
      "Email",
      "Phone",
      "Company",
      "Budget",
      "Message",
      "Status",
      "Created At",
    ];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="leaddesk-leads.csv"'
    );

    // UTF-8 BOM helps spreadsheet applications recognize encoding.
    res.write("\uFEFF" + columns.map(escapeCsv).join(",") + "\r\n");

    const cursor = Lead.find(filter)
      .sort({ createdAt: -1 })
      .lean()
      .cursor();

    for await (const lead of cursor) {
      const row = [
        lead.name,
        lead.email,
        lead.phone,
        lead.company,
        lead.budget,
        lead.message,
        lead.status,
        lead.createdAt?.toISOString(),
      ];

      // Prevent spreadsheet formula injection in exported values.
      const safeRow = row.map((value) => {
        const text = String(value ?? "");

        return /^[\s]*[=+\-@]/.test(text)
          ? `'${text}`
          : text;
      });

      res.write(safeRow.map(escapeCsv).join(",") + "\r\n");
    }

    return res.end();
  } catch (error) {
    if (res.headersSent) {
      return res.destroy(error);
    }

    next(error);
  }
};

module.exports = {
  getLeads,
  updateLeadStatus,
  exportLeads,
  buildLeadFilter,
};