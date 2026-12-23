import path from "node:path";
import express, { Router } from "express";
import { z } from "zod";
import { adminRoutes } from "./admin.js";
import { body, lastStop, Problem } from "./errors.js";
import { price } from "./geo.js";
import { livePage } from "./live.js";
import { limit, requestLog } from "./middleware.js";
import { view } from "./parcels.js";
import { userRoutes } from "./users.js";

const at = z.tuple([z.number().min(88).max(93), z.number().min(20).max(27)]);          // Bangladesh, [longitude, latitude]
const Way = z.object({ from: z.object({ text: z.string().min(3).max(120), at }), to: z.object({ text: z.string().min(3).max(120), at, phone: z.string().regex(/^01[3-9]\d{8}$/) }), kg: z.number().positive().max(20) });

export async function makeApp({ db, auth, parcels, news, config, log }) {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestLog(log), limit(config.LIMIT_PER_MINUTE), express.json({ limit: "10kb" }));
  app.use(express.static(path.join(import.meta.dirname, "../public")));

  const api = Router();
  api.use(await userRoutes(db, auth));
  api.post("/price", body(Way.pick({ kg: true }).extend({ from: at, to: at })), (req, res) => res.json({ price: price(req.body.from, req.body.to, req.body.kg) }));

  const all = auth.needs(), customer = auth.needs("customer"), rider = auth.needs("rider");
  api.post("/parcels", customer, body(Way.extend({ collect: z.int().min(0).max(100_000).default(0) })), async (req, res) => {
    const p = await parcels.place(req.user, req.body);
    res.status(201).location("/api/parcels/" + p._id).json(view(p, req.user));
  });
  api.get("/parcels", all, async (req, res) => res.json((await parcels.list(req.user, req.query.before && String(req.query.before))).map((p) => view(p, req.user))));
  api.get("/parcels/:id", all, async (req, res) => res.json(view(await parcels.get(req.user, req.params.id), req.user)));
  api.get("/parcels/:id/live", all, async (req, res) => livePage(req, res, news, await parcels.get(req.user, req.params.id), db));
  api.post("/parcels/:id/deliver", rider, body(z.object({ code: z.string().length(4) })), async (req, res) => res.json(view(await parcels.deliver(req.user, req.params.id, req.body.code), req.user)));
  api.post("/parcels/:id/:move", all, async (req, res) => res.json(view(await parcels.move(req.user, req.params.id, req.params.move), req.user)));

  api.post("/rider/here", rider, body(z.object({ at })), async (req, res) => { await parcels.here(req.user, req.body.at); res.sendStatus(204); });
  api.post("/rider/offline", rider, async (req, res) => { await parcels.offline(req.user); res.sendStatus(204); });
  api.use("/admin", adminRoutes(db, auth));
  api.use(() => { throw new Problem(404, "No such page"); });

  app.use("/api", api);
  app.get("/live", (req, res) => res.send("ok"));
  app.get("/ready", async (req, res) => { await db.command({ ping: 1 }); res.send("ok"); });
  app.use(lastStop);
  return app;
}
