// Runs when no route matched the request
export function notFound(req, res) {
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
    return res.status(404).render("pages/404", { title: "Page not found" });
  }

  // Full details go to the server console only, never to the browser
  console.error(err);

  res.status(err.status || 500).render("pages/error", {
    title: "Something went wrong",
    message: "Something went wrong on our side. Please try again later.",
  });
}
