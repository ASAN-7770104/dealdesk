import User from "../models/User.js";
import { wantsJson } from "../utils/wantsJson.js";

// Runs on every request: if the session has a userId, load that user
// and make it available to controllers (req.user) and to every view (currentUser).
export async function loadUser(req, res, next) {
  res.locals.currentUser = null;
  if (!req.session.userId) return next();

  const user = await User.findById(req.session.userId).select("name email role");
  if (!user) {
    // The user was deleted after logging in: forget the old session
    delete req.session.userId;
    return next();
  }
  req.user = user;
  res.locals.currentUser = user;
  next();
}

// Protects pages: a guest is sent to the login page and comes back after logging in
export function requireLogin(req, res, next) {
  if (req.user) return next();
  // fetch() from the board asks for JSON: answer 401 instead of a redirect,
  // otherwise fetch would follow the redirect and think the request worked
  if (wantsJson(req)) {
    return res.status(401).json({ error: "Please log in again" });
  }
  // Only GET pages are remembered; after a POST we cannot repeat the action
  const query = req.method === "GET" ? `?next=${encodeURIComponent(req.originalUrl)}` : "";
  res.redirect(`/login${query}`);
}

// Allows the route only for the listed roles, for example requireRole("admin")
export function requireRole(...roles) {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) return next();
    res.status(403).render("pages/403", { title: "Access denied" });
  };
}
