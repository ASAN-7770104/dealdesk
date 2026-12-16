const OWN_ORIGIN = "http://dealdesk.local"; // any fixed address, only used for the comparison

// Only allow redirects to our own pages ("/clients"), never to another site.
// Browsers read both "//evil.com" and "/\evil.com" as another domain, so instead of
// checking characters we parse the address like a browser and compare the origin.
export function safeReturnTo(value, fallback) {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  try {
    return new URL(value, OWN_ORIGIN).origin === OWN_ORIGIN ? value : fallback;
  } catch {
    return fallback; // not a valid address at all
  }
}
