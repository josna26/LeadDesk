const { rateLimit } = require("express-rate-limit");

const leadRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many submissions. Please try again later.",
  },
});

module.exports = leadRateLimiter;