import { wantsJson } from "../utils/wantsJson.js";

// Runs when no route matched the request
export function notFound(req, res) {
  if (wantsJson(req)) return res.status(404).json({ error: "Not found" });
  res.status(404).render("pages/404", { title: "Page not found" });
}

// Central error handler. Express 5 sends errors thrown in async controllers
// here automatically, so controllers do not need try/catch for unexpected errors.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // A wrong id in the URL (for example /clients/abc) is a CastError:
  // for the user it means "this record does not exist", so we show 404.
  // Controllers throw an error with status 404 when a record is not found.
  if (err.name === "CastError" || err.status === 404) {
    if (wantsJson(req)) return res.status(404).json({ error: "Not found" });
    return res.status(404).render("pages/404", { title: "Page not found" });
  }

  // The request itself is broken (bad JSON, too much data): not a server error
  if (err.status >= 400 && err.status < 500) {
    const message = "We could not read this request. Please go back and try again.";
    if (wantsJson(req)) return res.status(err.status).json({ error: message });
    return res.status(err.status).render("pages/error", { title: "Bad request", message });
  }

  // Full details go to the server console only, never to the browser
  console.error(err);

  const message = "Something went wrong on our side. Please try again later.";
  if (wantsJson(req)) return res.status(500).json({ error: message });
  res.status(500).render("pages/error", { title: "Something went wrong", message });
}
