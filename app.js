import "dotenv/config";
import express from "express";
import bodyParser from "body-parser";
import methodOverride from "method-override";
import session from "express-session";
import MongoStore from "connect-mongo";
import { connectDB } from "./config/db.js";
import { loadUser, requireLogin } from "./middleware/auth.js";
import authRoutes from "./routes/authRoutes.js";
import indexRoutes from "./routes/index.js";
import clientRoutes from "./routes/clientRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import * as viewHelpers from "./utils/viewHelpers.js";

// The session secret signs the session cookie. Without it anyone could fake a login.
if (!process.env.SESSION_SECRET) {
  console.error("SESSION_SECRET is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const app = express();
const port = process.env.PORT || 3000;
const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

app.set("view engine", "ejs");
// money(), initials(), dueClass(), shortDate() can be used in every view
Object.assign(app.locals, viewHelpers);

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
// In Express 5 req.body is undefined when a request has no form fields
// (for example a delete button with no inputs). An empty object is safer to read.
app.use((req, res, next) => {
  req.body ??= {};
  next();
});
// HTML forms only send GET and POST. A hidden field "_method" lets a form
// send PUT or DELETE, so routes can follow REST naming.
app.use(methodOverride("_method"));

// Sessions are stored in MongoDB, so users stay logged in after a server restart.
// The browser only gets a signed cookie with the session id.
app.use(
  session({
    name: "dealdesk.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false, // no session (and no cookie) until the user logs in
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    cookie: {
      httpOnly: true, // JavaScript in the page cannot read the cookie
      sameSite: "lax", // the cookie is not sent with POST forms from other sites (CSRF protection)
      secure: process.env.NODE_ENV === "production", // HTTPS only when deployed
      maxAge: EIGHT_HOURS_MS,
    },
  })
);

// Values every view can use (current path is used to highlight the nav link)
app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});
app.use(loadUser);

// Public pages: login, register, logout
app.use("/", authRoutes);

// Everything below needs a logged-in user
app.use(requireLogin);
app.use("/", indexRoutes);
app.use("/clients", clientRoutes);
app.use("/activities", activityRoutes);
// TODO (Student 2): app.use("/deals", dealRoutes);

// These two must stay last: 404 for unknown routes, then the central error handler
app.use(notFound);
app.use(errorHandler);

await connectDB();
app.listen(port, () => {
  console.log(`DealDesk running on http://localhost:${port}`);
});
