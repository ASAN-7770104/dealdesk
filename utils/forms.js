// Small helpers shared by the controllers.

// Search text is used inside a RegExp. Special characters such as "(" or "*"
// are escaped so the user cannot break the query or build a slow pattern.
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Date object -> "YYYY-MM-DD", the format <input type="date"> expects.
// A string (what the user typed) is returned unchanged so the form keeps it.
export function toDateInput(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return value || "";
}

// Turns a Mongoose ValidationError into { fieldName: "message" } for the form.
// Cast errors (for example "abc" in a number field) have technical messages,
// so they get a short one instead. Returns null for any other kind of error.
export function getValidationErrors(err) {
  if (err.name !== "ValidationError") return null;
  const errors = {};
  for (const [field, detail] of Object.entries(err.errors)) {
    errors[field] = detail.name === "CastError" ? `Invalid ${field}` : detail.message;
  }
  return errors;
}

// Error that the central error handler shows as the 404 page
export function notFoundError(what) {
  const err = new Error(`${what} not found`);
  err.status = 404;
  return err;
}
