import express from "express";
import { rateLimit } from "express-rate-limit";
import { showLogin, login, showRegister, register, logout } from "../controllers/authController.js";

const router = express.Router();

// Slows down password guessing: at most 10 failed login/register attempts
// per 15 minutes from one IP address. Successful logins are not counted.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true, // responses with status < 400 (a redirect after login) do not count
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).render("pages/error", {
      title: "Too many attempts",
      message: "Too many attempts. Please wait 15 minutes and try again.",
    });
  },
});

router.get("/login", showLogin);
router.post("/login", authLimiter, login);
router.get("/register", showRegister);
router.post("/register", authLimiter, register);
router.post("/logout", logout);

export default router;
