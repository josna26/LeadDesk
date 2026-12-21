const express = require("express");
const { getDailyReport } = require("../controllers/cronController");

const router = express.Router();

const verifyCronSecret = (req, res, next) => {
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
        return res.status(500).json({
            success: false,
            message: "Cron authentication is not configured.",
        });
    }

    const providedSecret = req.headers["x-cron-secret"];

    if (!providedSecret || providedSecret !== cronSecret) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized cron request.",
        });
    }

    next();
};

router.get("/daily", verifyCronSecret, getDailyReport);

module.exports = router;