// Only allow redirects to our own pages ("/clients"), never to another site.
// "//evil.com" starts with "/" too, but browsers read it as another domain.
export function safeReturnTo(value, fallback) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : fallback;
}
