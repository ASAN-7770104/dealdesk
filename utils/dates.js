const DAY_MS = 24 * 60 * 60 * 1000;

// <input type="date"> is saved as midnight UTC. Comparing it with the current time
// would mark something due today as overdue, so we compare with the start of today.
export function startOfToday() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
}

export function isPast(date) {
  return new Date(date) < startOfToday();
}

export function daysFromToday(days) {
  return new Date(startOfToday().getTime() + days * DAY_MS);
}
