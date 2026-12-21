const Lead = require("../models/Lead");

// GET /api/cron/daily
const getDailyReport = async (req, res, next) => {
    try {
        const now = new Date();

        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);

        const startOfYesterday = new Date(startOfToday);
        startOfYesterday.setDate(startOfYesterday.getDate() - 1);

        const report = await Lead.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startOfYesterday,
                        $lt: startOfToday,
                    },
                },
            },
            {
                $facet: {
                    byStatus: [
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 },
                            },
                        },
                    ],
                    byBudget: [
                        {
                            $group: {
                                _id: "$budget",
                                count: { $sum: 1 },
                            },
                        },
                    ],
                    total: [
                        {
                            $count: "count",
                        },
                    ],
                },
            },
        ]);

        const result = report[0];

        return res.status(200).json({
            success: true,
            date: startOfYesterday.toISOString().slice(0, 10),
            totalEnquiries: result.total[0]?.count || 0,
            byStatus: result.byStatus,
            byBudget: result.byBudget,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getDailyReport };