import { randomUUID } from "node:crypto";

export function requestLog(log = console.log) {
  return (req, res, next) => {
    req.id = randomUUID().slice(0, 8);
    res.set({ "X-Request-Id": req.id, "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY" });
    const start = performance.now();
    res.on("close", () => log(`${req.id} ${req.method} ${req.path} -> ${res.statusCode} ${Math.round(performance.now() - start)} ms ${req.user?.role ?? "-"}`));
    next();
  };
}

export function limit(max) {                                   // changes for each person and minute
  const calls = new Map();
  setInterval(() => calls.clear(), 60_000).unref();
  return (req, res, next) => {
    if (req.method === "GET") return next();
    const who = req.get("Authorization") ?? req.ip, n = (calls.get(who) ?? 0) + 1;
    calls.set(who, n);
    n > max ? res.status(429).set("Retry-After", "60").json({ error: "Please wait a minute" }) : next();
  };
}
