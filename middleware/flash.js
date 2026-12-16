import { wantsJson } from "../utils/wantsJson.js";

// One-time messages such as "Deal created". A controller calls req.flash(...) before
// a redirect, the message waits in the session and the next page shows it once.
export function flash(req, res, next) {
  req.flash = (type, message) => {
    req.session.flash = { type, message };
  };

  if (req.method === "GET" && !wantsJson(req) && req.session.flash) {
    res.locals.flash = req.session.flash;
    delete req.session.flash;
  }
  next();
}
