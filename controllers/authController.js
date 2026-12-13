import User from "../models/User.js";
import { safeReturnTo } from "../utils/safeRedirect.js";

const MIN_PASSWORD_LENGTH = 8;

// Starts a fresh session for the user. regenerate() gives a new session id,
// so an id that someone knew before login cannot be used after it (session fixation).
function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user._id.toString();
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });
}

// GET /login
export function showLogin(req, res) {
  if (req.user) return res.redirect("/");
  res.render("pages/auth/login", {
    title: "Log in",
    email: "",
    error: "",
    next: safeReturnTo(req.query.next, "/"),
  });
}

// POST /login
export async function login(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const next = safeReturnTo(req.body.next, "/");

  const user = email ? await User.findOne({ email }) : null;
  const passwordOk = user ? await user.checkPassword(password) : false;

  if (!passwordOk) {
    // Same message for "no such email" and "wrong password",
    // so nobody can find out which emails are registered.
    return res.status(401).render("pages/auth/login", {
      title: "Log in",
      email,
      error: "Invalid email or password",
      next,
    });
  }

  await startSession(req, user);
  res.redirect(next);
}

// GET /register
export function showRegister(req, res) {
  if (req.user) return res.redirect("/");
  res.render("pages/auth/register", { title: "Create account", values: {}, errors: {} });
}

// POST /register
export async function register(req, res) {
  const values = {
    name: String(req.body.name || "").trim(),
    email: String(req.body.email || "").trim().toLowerCase(),
  };
  const password = String(req.body.password || "");
  const confirmPassword = String(req.body.confirmPassword || "");

  // The password is checked here, not in the schema, because the schema only sees the hash
  const errors = {};
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must have at least ${MIN_PASSWORD_LENGTH} characters`;
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  // The role is never taken from the form: everyone who registers is a manager.
  // Admins are created by seed.js (or by another admin in the database).
  const user = new User({ ...values, passwordHash: "pending", role: "manager" });
  const validationError = await user.validate().catch((err) => err);
  if (validationError) {
    if (validationError.name !== "ValidationError") throw validationError;
    for (const [field, detail] of Object.entries(validationError.errors)) {
      errors[field] = detail.message;
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).render("pages/auth/register", { title: "Create account", values, errors });
  }

  try {
    user.passwordHash = await User.hashPassword(password);
    await user.save();
  } catch (err) {
    if (err.code !== 11000) throw err; // 11000 = duplicate email (unique index)
    return res.status(400).render("pages/auth/register", {
      title: "Create account",
      values,
      errors: { email: "An account with this email already exists" },
    });
  }

  await startSession(req, user);
  res.redirect("/");
}

// POST /logout
export function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("dealdesk.sid");
    res.redirect("/login");
  });
}
