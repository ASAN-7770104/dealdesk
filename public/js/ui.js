// Small things used on every page: messages and filters.
const TOAST_MS = 3500;
const LEAVE_MS = 250;
const toasts = document.querySelector("#toasts");

function hideLater(toast) {
  setTimeout(() => {
    toast.classList.add("is-leaving"); // fades out, then the element is removed
    setTimeout(() => toast.remove(), LEAVE_MS);
  }, TOAST_MS);
}

// Also called from board.js and activities.js
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message; // textContent, not innerHTML: the text is never read as HTML
  toasts.append(toast);
  hideLater(toast);
}

// Messages that came from the server after a redirect
toasts.querySelectorAll(".toast").forEach(hideLater);

// Lists are filtered as soon as a select changes. The Apply button stays
// for the search text and for browsers without JavaScript.
document.querySelectorAll(".toolbar select").forEach((select) => {
  select.addEventListener("change", () => select.form.requestSubmit());
});
