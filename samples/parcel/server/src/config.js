import { z } from "zod";

const Settings = z.object({
  PORT: z.coerce.number().default(3000),
  MONGO_URL: z.string().startsWith("mongodb"),
  DB: z.string().default("parcel"),
  JWT_KEY: z.string().min(32, "32 letters or more"),
  ACCEPT_SECONDS: z.coerce.number().default(60),        // so long a rider has time to say yes
  LIMIT_PER_MINUTE: z.coerce.number().default(120),
});
export function readConfig(env = process.env) {
  const r = Settings.safeParse(env);
  if (!r.success) throw new Error("Settings: " + r.error.issues.map((i) => i.path + " " + i.message).join("; "));
  return Object.freeze(r.data);
}
