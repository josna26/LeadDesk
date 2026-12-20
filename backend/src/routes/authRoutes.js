const express = require("express");
const {
  login,
  logout,
  getSession,
} = require("../controllers/authController");

const { rateLimit } = require("express-rate-limit");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", getSession);

module.exports = router;