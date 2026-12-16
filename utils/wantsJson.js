// True when the answer should be JSON instead of a page: every /api address,
// and fetch() calls from our own scripts, which send "Accept: application/json".
export function wantsJson(req) {
  return req.originalUrl.startsWith("/api/") || req.accepts(["html", "json"]) === "json";
}
