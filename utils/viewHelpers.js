import { startOfToday, isPast } from "./dates.js";
export { isPast }; // views use it to mark overdue activities

// Small formatting helpers for the EJS views (registered in app.locals,
// so every template can call them). They only format data, no business logic.

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

// 1234567.8 -> "1,234,568"
export function money(value) {
  return Math.round(value).toLocaleString("en-US");
}

// "Manager User" -> "MU" (shown in the round avatar on cards)
export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

// Colour of the date pill on a deal card: green when won, red when overdue,
// yellow when it closes within three days
export function dueClass(closeDate, stage) {
  if (stage === "won") return "due-done";
  if (stage === "lost") return "due-muted";
  if (isPast(closeDate)) return "due-overdue";
  if (new Date(closeDate) - startOfToday() <= THREE_DAYS_MS) return "due-soon";
  return "";
}

// Date -> "13 Dec"
export function shortDate(date) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
