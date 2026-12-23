import { z } from "zod";

export class Problem extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const notFound = (what) => new Problem(404, what + " was not found");
export const refused = (why) => new Problem(409, why);

export const body = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ error: "Please correct the form", fields: Object.fromEntries(r.error.issues.map((i) => [i.path.join("."), i.message])) });
  req.body = r.data;
  next();
};

export function lastStop(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof z.ZodError) return res.status(400).json({ error: "Please correct the form" });
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message });
  console.error(req.id, err);
  res.status(500).json({ error: "Something went wrong", number: req.id });
}
