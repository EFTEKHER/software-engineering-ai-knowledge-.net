const r = String.raw;
export default {
  basic: [
["The task and the plan · কাজ ও plan","A delivery service like Pathao: a customer sends a parcel, the nearest rider brings it, and everybody watches live.","Pathao-র মতো delivery: customer parcel পাঠায়, কাছের rider নিয়ে যায়, সবাই live দেখে।","Before the trip you look at the map: where do we go, and where may we get stuck?","যাত্রার আগে মানচিত্র দেখেন: কোথায় যাব, কোথায় আটকাতে পারি?",r`The way of a parcel
  placed --> asked --> assigned --> picked --> delivered
    ^          |           |
    +-- no / no answer     +--> cancelled (only before it is picked)

What must never happen                       How we prevent it
  two riders for one parcel                  state in the filter of each update
  a rider with 10 parcels, one with none     carrying < 3, reserved before asking
  a parcel waits for ever for an answer      60 seconds, then the next rider
  delivered, but the money is wrong          parcel, rider, ledger in one transaction
  the rider says delivered, but it is not    4 digits that only the receiver knows
  a stranger sees where the rider is         only from accept to delivery, only the customer

 page / phone app --> nginx --> 2 x Node (Express) --> MongoDB
        ^                         |  jobs: find a rider, SMS
        +------ live (SSE) -------+  change stream: something has changed

Files (samples/parcel/server)
  config, db, errors, middleware, app, main      the frame
  users, geo                                     login, distance and price
  parcels, jobs, live, admin                     the heart
  public/index.html, test, simulate.js           page, tests, a busy hour`,"Beginning with the map in the page. First decide who may do what, and when.","পাতার মানচিত্র দিয়ে শুরু। আগে ঠিক করুন কে কখন কী পারে।","Why does MongoDB fit this project?","এই project-এ MongoDB কেন মানায়?","It finds what is near, keeps the whole story of a parcel in one document, and tells us about each change.","কাছের জিনিস খোঁজে, parcel-এর পুরো গল্প এক document-এ রাখে, আর প্রতি বদলের খবর দেয়।",{"lang": "text"}],
["The frame: settings, database, start and stop · কাঠামো: setting, database, শুরু ও থামা","main.js puts the pieces together. Settings are checked at the start, indexes are made at the start.","main.js টুকরোগুলো জোড়ে। শুরুতেই setting যাচাই হয়, index তৈরি হয়।","The switch box of a house: all cables meet here, and it is tidy.","বাড়ির switch box: সব তার এখানে মেলে, গোছানো।",r`// === server/src/config.js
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
// === server/src/db.js
import { MongoClient } from "mongodb";

export async function openDb(config) {
  const client = await new MongoClient(config.MONGO_URL, { maxPoolSize: 30 }).connect();
  const db = client.db(config.DB);
  await Promise.all([
    db.collection("users").createIndex({ phone: 1 }, { unique: true }),
    db.collection("riders").createIndex({ place: "2dsphere", online: 1, carrying: 1 }),        // "who is near?"
    db.collection("parcels").createIndex({ customer: 1, _id: -1 }),
    db.collection("parcels").createIndex({ rider: 1, state: 1 }),
    db.collection("parcels").createIndex({ state: 1, askedUntil: 1 }),
    db.collection("ledger").createIndex({ parcel: 1, account: 1 }, { unique: true }),          // money moves once
    db.collection("jobs").createIndex({ state: 1, runAt: 1 }),
    db.collection("jobs").createIndex({ key: 1 }, { unique: true }),
  ]);
  return { client, db };
}
// === server/src/main.js
import { makeApp } from "./app.js";
import { readConfig } from "./config.js";
import { openDb } from "./db.js";
import { startWorker } from "./jobs.js";
import { liveNews } from "./live.js";
import { parcelService } from "./parcels.js";
import { login } from "./users.js";

const config = readConfig();
const { client, db } = await openDb(config);
const auth = login(config), parcels = parcelService({ client, db }, config), live = liveNews(db), stop = new AbortController();

const kinds = {
  findRider: ({ id }) => parcels.findRider(id),
  sms: async ({ to, text }) => { console.log(${"`"}SMS to ${"$"}{to}: ${"$"}{text}${"`"}); return "sent"; },        // real life: call the SMS company
};
const workers = [1, 2].map(() => startWorker(db, kinds, { signal: stop.signal }));
const clock = setInterval(() => parcels.takeBackUnanswered().catch((e) => console.error(e)), 1000);

const app = await makeApp({ db, auth, parcels, news: live.news, config });
const server = app.listen(config.PORT, () => console.log("ready on", config.PORT));

for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, async () => {
  console.log(signal + ": no new guests");
  setTimeout(() => process.exit(1), 9_000).unref();
  clearInterval(clock); stop.abort();
  const closed = new Promise((r) => server.close(r));
  setTimeout(() => server.closeAllConnections(), 2_000).unref();         // open live pages connect again elsewhere
  await Promise.all([...workers, closed]);
  await live.stop(); await client.close();
  console.log("good bye");
});`,"Reading process.env everywhere in the code. A typing mistake is then noticed at night.","code-এর সবখানে process.env পড়া। বানান ভুল তখন রাতে ধরা পড়ে।","Why does makeApp get db, auth and the rest handed in?","makeApp কেন db, auth ইত্যাদি হাতে পায়?","So the test can start the same app with its own database and its own clock.","যাতে test একই app নিজের database আর নিজের ঘড়ি দিয়ে চালায়।",{"lang": "javascript", "note": ["Start: docker run -d -p 27017:27017 --name mg mongo:8 --replSet rs0, once docker exec mg mongosh --eval \"rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})\", copy .env.example to .env, npm ci, npm run dev", "চালু: docker run -d -p 27017:27017 --name mg mongo:8 --replSet rs0, একবার docker exec mg mongosh --eval \"rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})\", .env.example-কে .env নামে copy, npm ci, npm run dev"], "check": "from node_lab import *\nparcel(\"curl -s localhost:3000/ready\", \"curl -s -w ' %{http_code}' localhost:3000/api/nothing\", \"JWT_KEY=short node src/main.js #! JWT_KEY=short node src/main.js 2>&1 | grep Settings\", \"which indexes? #! docker exec mg mongosh --quiet parcel --eval \\\"['riders','parcels','ledger','jobs'].forEach(c=>print(c, db[c].getIndexes().map(i=>i.name).slice(1).join('  ')))\\\"\")"}],
["Who are you? Customers, riders, admins · আপনি কে? Customer, rider, admin","Register and log in by phone number. The token carries id, name and role, and needs(\"rider\") guards a route.","Phone number দিয়ে register আর login। Token-এ থাকে id, নাম, role, আর needs(\"rider\") route পাহারা দেয়।","A badge with a photo and a colour. Blue may enter the store, green the office.","ছবি আর রংসহ badge। নীল গুদামে ঢোকে, সবুজ অফিসে।",r`// === server/src/users.js
import { argon2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Router } from "express";
import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";
import { body, Problem, refused } from "./errors.js";

const slow = promisify(argon2);
async function hash(password, salt = randomBytes(16)) {
  const h = await slow("argon2id", { message: password, nonce: salt, parallelism: 1, tagLength: 32, memory: 19_456, passes: 2 });
  return ${"`"}${"$"}{salt.toString("base64")}.${"$"}{h.toString("base64")}${"`"};
}
async function matches(password, stored) {
  return timingSafeEqual(Buffer.from(await hash(password, Buffer.from(stored.split(".")[0], "base64"))), Buffer.from(stored));
}
const phone = z.string().regex(/^01[3-9]\d{8}$/, "11 digits, starts with 01");

export function login(config) {
  const key = new TextEncoder().encode(config.JWT_KEY);
  return {
    sign: (user) => new SignJWT({ role: user.role, name: user.name }).setProtectedHeader({ alg: "HS256" }).setSubject(user._id).setExpirationTime("12h").sign(key),
    /** needs("rider") lets only riders in, needs() everybody who is logged in */
    needs: (...roles) => async (req, res, next) => {
      // EventSource in a browser cannot send headers, so the live page may use ?token=
      const token = (req.get("Authorization") ?? "").replace(/^Bearer /, "") || req.query.token;
      const ok = await jwtVerify(String(token), key, { algorithms: ["HS256"] }).catch(() => null);
      if (!ok) throw new Problem(401, "Please log in");
      if (roles.length && !roles.includes(ok.payload.role)) throw new Problem(403, "Not for you");
      req.user = { id: ok.payload.sub, role: ok.payload.role, name: ok.payload.name };
      next();
    },
  };
}

export async function userRoutes(db, auth) {
  const users = db.collection("users"), nobody = await hash("nobody");
  const routes = Router();
  routes.post("/register", body(z.object({ phone, name: z.string().trim().min(2).max(60), password: z.string().min(8).max(200), role: z.enum(["customer", "rider"]) })), async (req, res) => {
    const { password, ...rest } = req.body;
    const user = { _id: randomBytes(8).toString("hex"), ...rest, hash: await hash(password) };
    await users.insertOne(user).catch((e) => { throw e.code === 11000 ? refused("This phone is taken") : e; });
    if (user.role === "rider") await db.collection("riders").insertOne({ _id: user._id, name: user.name, online: false, carrying: 0, cash: 0 });
    res.status(201).json({ token: await auth.sign(user) });
  });
  routes.post("/login", body(z.object({ phone, password: z.string() })), async (req, res) => {
    const user = await users.findOne({ phone: req.body.phone });
    if (!(await matches(req.body.password, user?.hash ?? nobody)) || !user) throw new Problem(401, "Phone or password is wrong");
    res.json({ token: await auth.sign(user), role: user.role, name: user.name });
  });
  return routes;
}
// === server/src/errors.js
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
}`,"Letting people choose the role admin when they register. Here the form does not even know this word.","Register-এ admin role বাছতে দেওয়া। এখানে form এই শব্দই চেনে না।","What happens if somebody changes the role inside his token?","কেউ token-এর ভেতরে role বদলালে কী হয়?","The signature does not fit any more: 401.","সই আর মেলে না: 401।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"curl -s -w ' %{http_code}' $A/register -H \\\"$J\\\" -d '{\\\"phone\\\":\\\"01511111111\\\",\\\"name\\\":\\\"Eve\\\",\\\"password\\\":\\\"long-enough\\\",\\\"role\\\":\\\"admin\\\"}'\", \"curl -s $A/login -H \\\"$J\\\" -d '{\\\"phone\\\":\\\"01711111111\\\",\\\"password\\\":\\\"long-enough\\\"}' | cut -c1-50\", \"curl -s -w ' %{http_code}' $A/login -H \\\"$J\\\" -d '{\\\"phone\\\":\\\"01711111111\\\",\\\"password\\\":{\\\"$ne\\\":\\\"\\\"}}'\", \"curl -s -w ' %{http_code}' $A/parcels\", \"curl -s -w ' %{http_code}' $A/admin/report -H \\\"Authorization: Bearer $ASHA\\\"\")"}],
["Send a parcel: distance and price · Parcel পাঠানো: দূরত্ব ও দাম","From two points on the map we calculate the way and the price. Then the parcel is saved with its first history line.","মানচিত্রের দুই বিন্দু থেকে পথ আর দাম হিসাব। তারপর প্রথম history লাইনসহ parcel রাখা।","The taxi meter: a start price and then so much for each kilometre.","Taxi meter: শুরুর ভাড়া, তারপর প্রতি কিলোমিটারে এত।",r`// === server/src/geo.js
/** Air line between two points [longitude, latitude] in km (haversine). */
export function km([lng1, lat1], [lng2, lat2]) {
  const rad = Math.PI / 180, a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}
export const point = (coordinates) => ({ type: "Point", coordinates });

/** 40 taka to start, 12 for each km of road, 15 for each kg above one. Rounded up to 5. */
export function price(from, to, kg) {
  const road = km(from, to) * 1.3;                             // streets are never straight
  return Math.ceil((40 + 12 * road + 15 * Math.max(0, kg - 1)) / 5) * 5;
}
// === server/src/parcels.js   (a part)
async place(user, { from, to, kg, collect }) {
  const parcel = {
    _id: (Date.now().toString(36) + randomBytes(2).toString("hex")).toUpperCase(),      // sorts by time
    customer: user.id, customerName: user.name,
    from: { text: from.text, place: point(from.at) }, to: { text: to.text, place: point(to.at), phone: to.phone },
    kg, collect, price: price(from.at, to.at, kg),
    code: String(randomInt(1000, 10_000)),                 // the receiver tells it to the rider
    state: "placed", rider: null, no: [], history: [step("placed", user.name)],
  };
  await parcels.insertOne(parcel);
  await addJob(db, ${"`"}find:${"$"}{parcel._id}:0${"`"}, "findRider", { id: parcel._id });
  return parcel;
// === server/src/app.js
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
}`,"Taking the price from the request. Somebody sends 1 taka. Always calculate it yourself.","Request থেকে দাম নেওয়া। কেউ 1 টাকা পাঠায়। সবসময় নিজে হিসাব করুন।","In which order does MongoDB want a point?","MongoDB বিন্দু কোন ক্রমে চায়?","Longitude first, then latitude. Google Maps shows it the other way round.","আগে longitude, পরে latitude। Google Maps উল্টো দেখায়।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"curl -s $A/price -H \\\"$J\\\" -d '{\\\"from\\\":[90.366,23.805],\\\"to\\\":[90.415,23.79],\\\"kg\\\":1}'\", \"curl -s $A/price -H \\\"$J\\\" -d '{\\\"from\\\":[23.805,90.366],\\\"to\\\":[90.415,23.79],\\\"kg\\\":1}'\", \"curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":2,\\\"collect\\\":1000,\\\"price\\\":1}' #! curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":2,\\\"collect\\\":1000,\\\"price\\\":1}' | sed 's/\\\"code\\\":\\\"[0-9]*\\\"/\\\"code\\\":\\\"<4 digits>\\\"/'\")"}],
  ],
  mid: [
["Find the nearest rider · কাছের rider খোঁজা","$geoNear sorts riders by distance. We reserve a place with him first, and only then we ask him.","$geoNear rider-দের দূরত্ব ধরে সাজায়। আগে তার কাছে একটা জায়গা ধরি, তারপর জিজ্ঞেস করি।","You call a taxi: the one round the corner, not the one at the other end of the city.","Taxi ডাকেন: মোড়ের পাশেরটা, শহরের ওপারেরটা নয়।",r`// === server/src/parcels.js   (a part)
/** Asks the nearest free rider within 5 km. Two servers can do this at once without a mix-up. */
async findRider(id) {
  const p = await parcels.findOne({ _id: id, state: "placed" });
  if (!p) return "nothing to do";
  const near = await riders.aggregate([
    { $geoNear: { near: p.from.place, key: "place", distanceField: "meters", maxDistance: 5000, query: { online: true, carrying: { $lt: 3 }, _id: { $nin: p.no } } } },
    { $limit: 5 },
  ]).toArray();
  for (const r of near) {
    const reserved = await riders.updateOne({ _id: r._id, online: true, carrying: { $lt: 3 } }, { $inc: { carrying: 1 } });
    if (!reserved.modifiedCount) continue;                 // somebody else was quicker: the next one
    const asked = await parcels.updateOne({ _id: id, state: "placed" },
      { $set: { state: "asked", rider: r._id, riderName: r.name, askedUntil: new Date(now().getTime() + config.ACCEPT_SECONDS * 1000) }, $push: { history: step("asked", r.name) } });
    if (!asked.modifiedCount) { await riders.updateOne({ _id: r._id }, { $inc: { carrying: -1 } }); return "nothing to do"; }
    return ${"`"}asked ${"$"}{r.name}, ${"$"}{Math.round(r.meters)} m away${"`"};
  }
  throw new Error("no rider near");                        // the job comes again later
// === server/src/parcels.js   (a part)
async here(user, at) {
  await riders.updateOne({ _id: user.id }, { $set: { place: point(at), seen: now(), online: true } });
},
offline: (user) => riders.updateOne({ _id: user.id }, { $set: { online: false } }),`,"Loading all riders and calculating the distance in JavaScript. With 5,000 riders this is slow and heavy.","সব rider এনে JavaScript-এ দূরত্ব হিসাব। 5,000 rider-এ ধীর আর ভারী।","Two parcels find the same rider with one free place. Who gets him?","দুই parcel একই rider পায়, এক জায়গা খালি। কে পায়?","The first updateOne with carrying below 3. The other goes on to the next rider.","carrying 3-এর নিচে থাকা প্রথম updateOne। অন্যজন পরের rider-এ যায়।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"the rider is 420 m away: curl -s -w '%{http_code}' $A/rider/here -d '{\\\"at\\\":[90.37,23.806]}' #! curl -s -w '%{http_code}' $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":[90.37,23.806]}'\", \"Asha sends a parcel from Mirpur 10 #! curl -s -o /dev/null -w '%{http_code}' $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1}'; sleep 0.8\", \"what does the rider see? #! curl -s $A/parcels -H \\\"Authorization: Bearer $RIDER\\\" | grep -oE '\\\"(state|riderName|price)\\\":[^,]*'\", \"three more parcels #! for i in 1 2 3; do curl -s -o /dev/null $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1}'; done; sleep 1; curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" | grep -oE '\\\"state\\\":\\\"[a-z]*\\\",\\\"rider' | sort | uniq -c\", log=\"findRider\")"}],
["The states: who may do what · অবস্থা: কে কী পারে","One small table holds all permitted moves. One function carries out all of them.","এক ছোট table-এ সব অনুমোদিত চাল। এক function সব চাল চালায়।","Chess: the bishop goes only diagonally. Nobody discusses this in the middle of the game.","দাবা: হাতি শুধু কোনাকুনি। খেলার মাঝে কেউ তর্ক করে না।",r`// === server/src/parcels.js   (a part)
/** Who may move a parcel from where to where. Everything that is not here is forbidden. */
export const moves = {
  accept: { from: "asked", to: "assigned", role: "rider" },
  reject: { from: "asked", to: "placed", role: "rider" },
  pick: { from: "assigned", to: "picked", role: "rider" },
  deliver: { from: "picked", to: "delivered", role: "rider" },
  cancel: { from: ["placed", "asked", "assigned"], to: "cancelled", role: "customer" },
};
// === server/src/parcels.js   (a part)
/** accept, reject, pick, cancel */
async move(user, id, name) {
  const m = moves[name];
  if (!m || user.role !== m.role) throw new Problem(403, "Not for you");
  const gone = name === "reject" || name === "cancel";
  const before = await parcels.findOneAndUpdate(
    { _id: id, ...mine(user), state: { $in: [m.from].flat() } },
    { $set: { state: m.to, ...(name === "reject" && { rider: null, riderName: null }) }, $push: { history: step(m.to, user.name), ...(name === "reject" && { no: user.id }) } },
    { returnDocument: "before" });
  if (!before) { const p = await service.get(user, id); throw refused(${"`"}The parcel is ${"$"}{p.state}${"`"}); }
  if (gone && before.rider) await riders.updateOne({ _id: before.rider }, { $inc: { carrying: -1 } });
  if (name === "reject") await addJob(db, ${"`"}find:${"$"}{id}:${"$"}{before.no.length + 1}${"`"}, "findRider", { id });
  return service.get(name === "reject" ? { role: "admin" } : user, id);
// === server/src/parcels.js   (a part)
/** What each person may see. Only the customer sees the code for the receiver. */
export function view(p, user) {
  const { _id, customer, no, wrongCodes, askedUntil, code, ...rest } = p;`,"if (state === ...) scattered over ten routes. After a year nobody knows all the rules.","দশ route-এ ছড়ানো if (state === ...)। এক বছর পরে কেউ সব নিয়ম জানে না।","Why is the state in the filter and not checked before?","State আগে যাচাই না করে filter-এ কেন?","Between checking and writing somebody else may be quicker.","যাচাই আর লেখার মাঝে অন্য কেউ দ্রুত হতে পারে।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"a parcel is made and the rider is asked #! curl -s -o /dev/null $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":[90.37,23.806]}'; curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1}' | grep -oE '\\\"id\\\":\\\"[^\\\"]*' | cut -c7- > /tmp/p; sleep 0.8; echo ok\", \"the rider wants to pick it before he said yes #! curl -s -X POST $A/parcels/$(cat /tmp/p)/pick -H \\\"Authorization: Bearer $RIDER\\\"\", \"the customer wants to accept #! curl -s -X POST $A/parcels/$(cat /tmp/p)/accept -H \\\"Authorization: Bearer $ASHA\\\"\", \"accept, 3 clicks at once #! for i in 1 2 3; do curl -s -o /dev/null -w '%{http_code}\\\\n' -X POST $A/parcels/$(cat /tmp/p)/accept -H \\\"Authorization: Bearer $RIDER\\\" & done | sort | uniq -c\", \"pick #! curl -s -X POST $A/parcels/$(cat /tmp/p)/pick -H \\\"Authorization: Bearer $RIDER\\\" | grep -o '\\\"history.*]'\", \"Asha wants to cancel now #! curl -s -X POST $A/parcels/$(cat /tmp/p)/cancel -H \\\"Authorization: Bearer $ASHA\\\"\")"}],
["Jobs that never get lost · কাজ যা কখনো হারায় না","Finding a rider and sending an SMS are jobs in a collection. Workers take them, also on two servers side by side.","Rider খোঁজা আর SMS পাঠানো collection-এর job। Worker নেয়, পাশাপাশি দুই server-এও।","A wall with sticky notes. Whoever is free takes one. A note without an owner is hung up again.","দেয়ালে নোট লাগানো। যে খালি সে একটা নেয়। মালিকহীন নোট আবার ঝোলে।",r`// === server/src/jobs.js
import { setTimeout as sleep } from "node:timers/promises";

export const addJob = (db, key, kind, data, waitMs = 0, session) =>
  db.collection("jobs").updateOne({ key }, { $setOnInsert: { kind, data, state: "waiting", tries: 0, runAt: new Date(Date.now() + waitMs) } }, { upsert: true, session });

/** Works through the jobs until it is stopped. Several servers may run it side by side. */
export async function startWorker(db, kinds, { signal, maxTries = 8, wait = (tries) => 250 * 2 ** tries, log = console.log }) {
  const jobs = db.collection("jobs");
  while (!signal.aborted) {
    const job = await jobs.findOneAndUpdate(
      { $or: [{ state: "waiting", runAt: { $lte: new Date() } }, { state: "working", until: { $lt: new Date() } }] },
      { $set: { state: "working", until: new Date(Date.now() + 30_000) }, $inc: { tries: 1 } },
      { sort: { runAt: 1 }, returnDocument: "after" });
    if (!job) { await sleep(100); continue; }
    try {
      const result = await kinds[job.kind](job.data);
      await jobs.updateOne({ _id: job._id }, { $set: { state: "done", result } });
      log(${"`"}job ${"$"}{job.kind} ${"$"}{job.data.id ?? job.data.to}: ${"$"}{result}${"`"});
    } catch (e) {
      const dead = job.tries >= maxTries;
      await jobs.updateOne({ _id: job._id }, { $set: { state: dead ? "dead" : "waiting", error: e.message, runAt: new Date(Date.now() + wait(job.tries)) } });
      if (dead) log(${"`"}job ${"$"}{job.kind} ${"$"}{job.key} is dead: ${"$"}{e.message}${"`"});
    }
  }
}
// === server/src/parcels.js   (a part)
/** The clock job: whoever has not answered in time loses the parcel to the next one. */
async takeBackUnanswered() {
  let n = 0;
  for (;;) {
    const p = await parcels.findOneAndUpdate({ state: "asked", askedUntil: { $lt: now() } },
      [{ $set: { state: "placed", no: { $concatArrays: ["$no", ["$rider"]] }, rider: null, riderName: null, history: { $concatArrays: ["$history", [step("placed", "no answer")]] } } }],
      { returnDocument: "before" });
    if (!p) return n;
// === server/src/main.js   (a part)
const kinds = {
  findRider: ({ id }) => parcels.findRider(id),
  sms: async ({ to, text }) => { console.log(${"`"}SMS to ${"$"}{to}: ${"$"}{text}${"`"}); return "sent"; },        // real life: call the SMS company
};
const workers = [1, 2].map(() => startWorker(db, kinds, { signal: stop.signal }));
const clock = setInterval(() => parcels.takeBackUnanswered().catch((e) => console.error(e)), 1000);`,"setTimeout for important things. After a restart they are gone.","জরুরি কাজে setTimeout। Restart-এর পরে উধাও।","What if the rider simply does not answer?","Rider উত্তরই না দিলে?","A clock looks each second. After 60 seconds the parcel goes to the next one.","ঘড়ি প্রতি সেকেন্ডে দেখে। 60 সেকেন্ড পরে parcel পরেরজনের কাছে।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"the rider is here, a parcel comes, he does not answer #! curl -s -o /dev/null $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":[90.37,23.806]}'; curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1}' | grep -oE '\\\"id\\\":\\\"[^\\\"]*' | cut -c7- > /tmp/p; sleep 0.8\", \"after 3 seconds (we have set ACCEPT_SECONDS=2) #! sleep 3; curl -s $A/parcels/$(cat /tmp/p) -H \\\"Authorization: Bearer $ASHA\\\" | grep -o '\\\"history.*]'\", \"the jobs #! docker exec mg mongosh --quiet parcel --eval \\\"db.jobs.find().sort({runAt:1}).forEach(j=>print(j.key.replace(/:.*:/,':<parcel>:'), j.state, j.tries > 1 ? 'tried again' : 'first try', j.result ?? j.error))\\\"\", settings={\"ACCEPT_SECONDS\": \"2\"}, log=\"findRider\")"}],
["Watch it live · Live দেখা","One change stream listens to MongoDB. Each open page hears only about its own parcel and its rider.","এক change stream MongoDB শোনে। প্রতি খোলা পাতা শুধু নিজের parcel আর তার rider-এর খবর পায়।","One reporter at the stadium, a thousand radios at home.","Stadium-এ এক reporter, ঘরে ঘরে হাজার radio।",r`// === server/src/live.js
import { EventEmitter } from "node:events";

/** One change stream for the whole server. Each open page listens to its own parcel. */
export function liveNews(db, log = console.error) {
  const news = new EventEmitter().setMaxListeners(0);
  let stream, stopped = false, after;
  (async () => {
    while (!stopped) {
      try {
        stream = db.watch([{ $match: { operationType: { $in: ["update", "insert"] }, "ns.coll": { $in: ["parcels", "riders"] } } }], { fullDocument: "updateLookup", resumeAfter: after });
        for await (const c of stream) {
          after = c._id;
          if (c.fullDocument) news.emit(${"`"}${"$"}{c.ns.coll}:${"$"}{c.documentKey._id}${"`"}, c.fullDocument);
        }
      } catch (e) {
        if (stopped) return;
        log("live: connection lost, I listen again", e.message);
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
  })();
  return { news, stop: async () => { stopped = true; await stream?.close(); } };
}

export async function livePage(req, res, news, parcel, db) {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "X-Accel-Buffering": "no" });
  const send = (kind, data) => res.write(${"`"}event: ${"$"}{kind}\ndata: ${"$"}{JSON.stringify(data)}\n\n${"`"});
  let rider = null;
  const onRider = (r) => r.place && send("rider", { name: r.name, at: r.place.coordinates });
  const follow = async (id) => {
    if (id === rider) return;
    if (rider) news.off("riders:" + rider, onRider);
    rider = id;
    if (!id) return;
    news.on("riders:" + id, onRider);
    onRider(await db.collection("riders").findOne({ _id: id }) ?? {});
  };
  const onParcel = (p) => {
    send("state", { state: p.state, rider: p.riderName ?? null, history: p.history });
    follow(["assigned", "picked"].includes(p.state) ? p.rider : null);        // the way to work is private
  };
  news.on("parcels:" + parcel._id, onParcel);
  onParcel(await db.collection("parcels").findOne({ _id: parcel._id }));       // first listen, then read
  const beat = setInterval(() => res.write(": still here\n\n"), 20_000);
  res.on("close", () => { clearInterval(beat); news.off("parcels:" + parcel._id, onParcel); if (rider) news.off("riders:" + rider, onRider); });
}`,"Showing the rider's place all day. He is a person. Only show it while he carries your parcel.","সারাদিন rider-এর জায়গা দেখানো। তিনি একজন মানুষ। শুধু আপনার parcel বহনের সময় দেখান।","Rider A reports to server 1, the page hangs on server 2. Does it work?","Rider জানায় server 1-কে, পাতা server 2-তে। চলে?","Yes. Both servers listen to the same database.","হ্যাঁ। দুই server একই database শোনে।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"Asha opens the live page of her parcel #! curl -s -o /dev/null $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":[90.37,23.806]}'; curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1}' | grep -oE '\\\"id\\\":\\\"[^\\\"]*' | cut -c7- > /tmp/p; sleep 0.8; (timeout 9 curl -sN \\\"$A/parcels/$(cat /tmp/p)/live?token=$ASHA\\\" > /tmp/live.txt 2>/dev/null &)\", \"the rider moves, says yes, moves again #! for x in 90.372; do curl -s -o /dev/null $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":['$x',23.806]}'; done; sleep 0.3; curl -s -o /dev/null -X POST $A/parcels/$(cat /tmp/p)/accept -H \\\"Authorization: Bearer $RIDER\\\"; sleep 0.3; for x in 90.374 90.376; do curl -s -o /dev/null $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":['$x',23.806]}'; sleep 0.2; done\", \"what the page got #! grep -v '^$' /tmp/live.txt | sed 's/,\\\"history.*/ .../'\", \"a stranger tries it #! curl -s \\\"$A/parcels/$(cat /tmp/p)/live?token=$(curl -s $A/register -H \\\"$J\\\" -d '{\\\"phone\\\":\\\"01611111111\\\",\\\"name\\\":\\\"Eve\\\",\\\"password\\\":\\\"long-enough\\\",\\\"role\\\":\\\"customer\\\"}' | cut -d'\\\"' -f4)\\\"\")"}],
  ],
  adv: [
["Delivered: code, cash and ledger · Delivered: code, টাকা, ledger","At the door the rider types the receiver's code. Then parcel, rider and three ledger lines change in one transaction.","দরজায় rider প্রাপকের code লেখে। তারপর parcel, rider আর তিন ledger লাইন এক transaction-এ বদলায়।","Signing at the notary: all signatures or none.","উকিলের কাছে সই: সব সই, না হয় একটাও না।",r`// === server/src/parcels.js   (a part)
/** Delivered: parcel, rider and money change together, or not at all. */
async deliver(user, id, code) {
  await client.withSession((session) => session.withTransaction(async () => {
    const p = await parcels.findOne({ _id: id, rider: user.id }, { session });
    if (!p) throw notFound("Parcel");
    if (p.state !== "picked") throw refused(${"`"}The parcel is ${"$"}{p.state}${"`"});
    if ((p.wrongCodes ?? 0) >= 5) throw refused("Too many wrong codes, call the office");
    if (p.code !== code) throw Object.assign(refused("Wrong code"), { wrongCode: true });
    await parcels.updateOne({ _id: id, state: "picked" }, { $set: { state: "delivered" }, $push: { history: step("delivered", user.name) } }, { session });
    await riders.updateOne({ _id: user.id }, { $inc: { carrying: -1, cash: p.collect } }, { session });
    const earned = Math.round(p.price * 0.7);              // the rider keeps 70% of the price
    await ledger.insertMany([
      { parcel: id, account: "rider:" + user.id, taka: earned - p.collect, at: now() },      // he holds the cash, so he owes it
      { parcel: id, account: "customer:" + p.customer, taka: p.collect - p.price, at: now() },
      { parcel: id, account: "company", taka: p.price - earned, at: now() },
    ], { session });
    await addJob(db, ${"`"}sms:${"$"}{id}:delivered${"`"}, "sms", { to: p.to.phone, text: ${"`"}Parcel ${"$"}{id} is delivered${"`"} }, 0, session);
  })).catch(async (e) => {
    if (e.wrongCode) await parcels.updateOne({ _id: id }, { $inc: { wrongCodes: 1 } });       // outside: this must stay
    throw e;
  });
  return service.get(user, id);`,"Counting the wrong tries inside the transaction. The rollback also takes back the counting.","Transaction-এর ভেতরে ভুল চেষ্টা গোনা। Rollback গোনাটাও ফেরত নেয়।","Why must the three lines add up to 0?","তিন লাইনের যোগফল 0 কেন হতে হবে?","Money only moves from one to another. If the sum is not 0, a line is wrong.","টাকা শুধু একজন থেকে আরেকজনে যায়। যোগফল 0 না হলে কোনো লাইন ভুল।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"a parcel with 1000 taka to collect is on its way #! curl -s -o /dev/null $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":[90.37,23.806]}'; curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1,\\\"collect\\\":1000}' > /tmp/x; grep -oE '\\\"id\\\":\\\"[^\\\"]*' /tmp/x | cut -c7- > /tmp/p; grep -oE '\\\"code\\\":\\\"[^\\\"]*' /tmp/x | cut -c9- > /tmp/c; sleep 0.8; for m in accept pick; do curl -s -o /dev/null -X POST $A/parcels/$(cat /tmp/p)/$m -H \\\"Authorization: Bearer $RIDER\\\"; done; echo picked\", \"deliver with code 0000 #! curl -s $A/parcels/$(cat /tmp/p)/deliver -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"code\\\":\\\"0000\\\"}'\", \"deliver with the right code, 3 clicks at once #! for i in 1 2 3; do curl -s -o /dev/null -w '%{http_code}\\\\n' $A/parcels/$(cat /tmp/p)/deliver -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"code\\\":\\\"'$(cat /tmp/c)'\\\"}' & done | sort | uniq -c\", \"the ledger #! docker exec mg mongosh --quiet parcel --eval \\\"let s=0; db.ledger.find().forEach(l=>{s+=l.taka; print(l.account.replace(/:.*/,'').padEnd(9), String(l.taka).padStart(6))}); print('sum'.padEnd(9), String(s).padStart(6)); print('cash in the pocket of the rider:', db.riders.findOne().cash)\\\"\", log=\"SMS\")"}],
["Middleware: log, limits, last stop · Middleware: log, সীমা, শেষ থামা","Each request gets a number, a log line and a limit. All errors end in one place.","প্রতি request পায় number, log লাইন, সীমা। সব error এক জায়গায় শেষ।","The entrance hall of a big office: visitor number, guard, information desk.","বড় অফিসের প্রবেশ হল: visitor number, পাহারাদার, information desk।",r`// === server/src/middleware.js
import { randomUUID } from "node:crypto";

export function requestLog(log = console.log) {
  return (req, res, next) => {
    req.id = randomUUID().slice(0, 8);
    res.set({ "X-Request-Id": req.id, "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY" });
    const start = performance.now();
    res.on("close", () => log(${"`"}${"$"}{req.id} ${"$"}{req.method} ${"$"}{req.path} -> ${"$"}{res.statusCode} ${"$"}{Math.round(performance.now() - start)} ms ${"$"}{req.user?.role ?? "-"}${"`"}));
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
// === server/src/errors.js   (a part)
export function lastStop(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof z.ZodError) return res.status(400).json({ error: "Please correct the form" });`,"Writing the whole address into the log. Ours may hold a token. Log the path only.","পুরো ঠিকানা log-এ লেখা। আমাদেরটায় token থাকতে পারে। শুধু path লিখুন।","Why does the log listen to 'close' and not to 'finish'?","Log 'finish' নয়, 'close' শোনে কেন?","A live page never finishes. It closes when the visitor leaves.","Live পাতা কখনো finish হয় না। Visitor গেলে close হয়।",{"lang": "javascript", "note": ["Here the limit is set to 10 a minute. Four were used at the start of the lesson, and one by the broken body.", "এখানে সীমা মিনিটে 10। চারটা পাঠের শুরুতে আর একটা ভাঙা body-তে খরচ হয়েছে।"], "check": "from node_lab import *\nparcel(\"curl -s -i $A/parcels/XYZ -H \\\"Authorization: Bearer $ASHA\\\" | grep -iE '^HTTP|x-|error'\", \"a broken body #! curl -s -w ' %{http_code}' $A/login -H \\\"$J\\\" -d '{broken'\", \"for i in $(seq 9); do ...login with a wrong password...; done #! for i in $(seq 9); do curl -s -o /dev/null -w '%{http_code} ' $A/login -H \\\"$J\\\" -d '{\\\"phone\\\":\\\"01711111111\\\",\\\"password\\\":\\\"guess-'$i'\\\"}'; done\", settings={\"LIMIT_PER_MINUTE\": \"10\"}, log=\"GET|POST\")"}],
["The report for the boss · Boss-এর report","One aggregation with $facet gives states, days, best riders. A second one checks the books.","$facet-সহ এক aggregation দেয় অবস্থা, দিন, সেরা rider। আরেকটা হিসাব মেলায়।","The instrument panel: speed, petrol, temperature, with one look.","গাড়ির dashboard: গতি, তেল, তাপ, এক নজরে।",r`// === server/src/admin.js
import { Router } from "express";

export function adminRoutes(db, auth) {
  const routes = Router().use(auth.needs("admin"));
  routes.get("/report", async (req, res) => {
    const when = (state) => ({ $getField: { field: "at", input: { $first: { $filter: { input: "$history", cond: { $eq: ["$$this.state", state] } } } } } });
    const [r] = await db.collection("parcels").aggregate([{ $facet: {
      states: [{ $sortByCount: "$state" }],
      days: [
        { $match: { state: "delivered" } },
        { $group: {
          _id: { $dateToString: { date: when("delivered"), format: "%Y-%m-%d", timezone: "Asia/Dhaka" } },
          parcels: { $sum: 1 }, taka: { $sum: "$price" },
          minutes: { $median: { input: { $dateDiff: { startDate: when("placed"), endDate: when("delivered"), unit: "minute" } }, method: "approximate" } },
        } },
        { $sort: { _id: -1 } }, { $limit: 7 },
      ],
      riders: [{ $match: { state: "delivered" } }, { $group: { _id: "$rider", name: { $first: "$riderName" }, parcels: { $sum: 1 } } }, { $sort: { parcels: -1, name: 1 } }, { $limit: 5 }, { $unset: "_id" }],
    } }]).toArray();
    const [money] = await db.collection("ledger").aggregate([{ $group: { _id: null, all: { $sum: "$taka" }, company: { $sum: { $cond: [{ $eq: ["$account", "company"] }, "$taka", 0] } } } }]).toArray();
    res.json({ ...r, money: { company: money?.company ?? 0, booksAreRight: (money?.all ?? 0) === 0 } });
  });
  routes.get("/dead-jobs", async (req, res) => res.json(await db.collection("jobs").find({ state: "dead" }).limit(50).toArray()));
  return routes;
}`,"Showing the average time. One lost parcel of three days spoils it. Take the median.","গড় সময় দেখানো। তিন দিনের এক হারানো parcel সব নষ্ট করে। Median নিন।","What do you do when the report gets slow after a year?","এক বছর পরে report ধীর হলে?","Each night write the finished days into a small collection, with $merge.","রোজ রাতে শেষ হওয়া দিনগুলো ছোট collection-এ লিখুন, $merge দিয়ে।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"five parcels are delivered, one is cancelled #! for i in 1 2 3 4 5 6; do curl -s -o /dev/null $A/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":[90.37,23.806]}'; curl -s $A/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":'$i'}' > /tmp/x; P=$(grep -oE '\\\"id\\\":\\\"[^\\\"]*' /tmp/x | cut -c7-); C=$(grep -oE '\\\"code\\\":\\\"[^\\\"]*' /tmp/x | cut -c9-); if [ $i = 6 ]; then curl -s -o /dev/null -X POST $A/parcels/$P/cancel -H \\\"Authorization: Bearer $ASHA\\\"; else sleep 0.7; for m in accept pick; do curl -s -o /dev/null -X POST $A/parcels/$P/$m -H \\\"Authorization: Bearer $RIDER\\\"; done; curl -s -o /dev/null $A/parcels/$P/deliver -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"code\\\":\\\"'$C'\\\"}'; fi; done; echo ok\", \"curl -s $A/admin/report -H \\\"Authorization: Bearer $BOSS\\\" #! curl -s $A/admin/report -H \\\"Authorization: Bearer $BOSS\\\" | sed 's/\\\"_id\\\":\\\"20[0-9-]*\\\"/\\\"_id\\\":\\\"<today>\\\"/' | node -e 'console.log(JSON.stringify(JSON.parse(require(\\\"fs\\\").readFileSync(0)), null, 1).replace(/\\\\n\\\\s{3,}/g, \\\" \\\").replace(/ \\\\]/g,\\\"]\\\"))'\")"}],
["Two servers at the same time · একসাথে দুই server","Nothing important lives in the memory of a server. So you can start a second one, and stop any of them.","জরুরি কিছুই server-এর memory-তে থাকে না। তাই দ্বিতীয়টা চালানো যায়, আর যেকোনোটা থামানো যায়।","Two cashiers with one common book. If one goes to lunch, nobody notices.","এক খাতায় দুই cashier। একজন খেতে গেলে কেউ টের পায় না।",r`# === compose.yaml   (a part)
api:
  build: ./server
  deploy: { replicas: 2 }                  # two servers side by side
  environment:
    MONGO_URL: mongodb://db:27017/?replicaSet=rs0
    JWT_KEY: ${"$"}{JWT_KEY:?set JWT_KEY, 32 letters or more}
    ACCEPT_SECONDS: ${"$"}{ACCEPT_SECONDS:-60}
    LIMIT_PER_MINUTE: ${"$"}{LIMIT_PER_MINUTE:-120}
  depends_on: { db: { condition: service_healthy } }
  init: true
  restart: unless-stopped
// === nginx.conf
server {
    listen 80;
    location / {
        proxy_pass http://api:3000;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_buffering off;              # live news must not wait in a buffer
        proxy_read_timeout 1h;
    }
}
// === server/src/main.js   (a part)
for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, async () => {
  console.log(signal + ": no new guests");
  setTimeout(() => process.exit(1), 9_000).unref();
  clearInterval(clock); stop.abort();
  const closed = new Promise((r) => server.close(r));
  setTimeout(() => server.closeAllConnections(), 2_000).unref();         // open live pages connect again elsewhere
  await Promise.all([...workers, closed]);
  await live.stop(); await client.close();
  console.log("good bye");`,"Keeping sessions or timers in a Map. The second server knows nothing of them.","Session বা timer Map-এ রাখা। দ্বিতীয় server জানে না।","What of ours is still in memory?","আমাদের কী এখনো memory-তে?","Only the counters of the limit and the open live pages. Both may get lost.","শুধু সীমার counter আর খোলা live পাতা। দুটোই হারালে চলে।",{"lang": "javascript", "check": "from node_lab import *\nparcel(\"a second server on port 3001 #! (PORT=3001 timeout 14 node src/main.js > /tmp/second.txt 2>&1 & echo $! > /tmp/second.pid); sleep 1.5; cat /tmp/second.txt\", \"the rider talks to 3000, Asha to 3001 #! curl -s -o /dev/null localhost:3000/api/rider/here -H \\\"Authorization: Bearer $RIDER\\\" -H \\\"$J\\\" -d '{\\\"at\\\":[90.37,23.806]}'; curl -s localhost:3001/api/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Mirpur 10\\\",\\\"at\\\":[90.366,23.805]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1}' | grep -oE '\\\"id\\\":\\\"[^\\\"]*' | cut -c7- > /tmp/p; sleep 0.8; (timeout 5 curl -sN \\\"localhost:3001/api/parcels/$(cat /tmp/p)/live?token=$ASHA\\\" > /tmp/live.txt 2>/dev/null &) ; sleep 0.4; curl -s -o /dev/null -X POST localhost:3000/api/parcels/$(cat /tmp/p)/accept -H \\\"Authorization: Bearer $RIDER\\\"; sleep 0.5; grep -oE '\\\"state\\\":\\\"[a-z]*\\\",\\\"rider\\\":\\\"[A-Za-z]*\\\"' /tmp/live.txt\", \"20 parcels from far away, sent to both: is a job done twice? #! for i in $(seq 20); do curl -s -o /dev/null localhost:300$((i % 2))/api/parcels -H \\\"Authorization: Bearer $ASHA\\\" -H \\\"$J\\\" -d '{\\\"from\\\":{\\\"text\\\":\\\"Far away\\\",\\\"at\\\":[89.5,22.8]},\\\"to\\\":{\\\"text\\\":\\\"Gulshan 1\\\",\\\"at\\\":[90.415,23.79],\\\"phone\\\":\\\"01911111111\\\"},\\\"kg\\\":1}' & done; wait; sleep 1; docker exec mg mongosh --quiet parcel --eval \\\"print('jobs', db.jobs.countDocuments(), 'different parcels', db.jobs.distinct('data.id').length, 'failed and waiting', db.jobs.countDocuments({state:{\\\\$ne:'done'}, error:'no rider near'}))\\\"\", \"stop the second one: kill -TERM #! kill -TERM $(cat /tmp/second.pid); sleep 2.6; tail -2 /tmp/second.txt; curl -s localhost:3000/ready\", settings=None)"}],
  ],
  job: [
["The page: tap the map, watch the rider · পাতা: মানচিত্রে চাপ, rider দেখা","A small page without a framework: two taps on the map, a price, and then a blue point that moves.","Framework ছাড়া ছোট পাতা: মানচিত্রে দুই চাপ, দাম, তারপর নড়তে থাকা নীল বিন্দু।","A puppet theatre: few lines, but the children see a whole world.","পুতুল নাচ: অল্প সুতো, তবু শিশুরা পুরো জগৎ দেখে।",r`<!-- === server/public/index.html -->
<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Parcel</title>
<style>
  body { font: 16px/1.5 system-ui, sans-serif; max-width: 26rem; margin: 1rem auto; padding: 0 1rem; color: #14202b }
  input, button { font: inherit; padding: .5rem .7rem; border: 1px solid #9fb0bb; border-radius: 8px; width: 100%; box-sizing: border-box; margin: .2rem 0 }
  button { background: #8a3b12; color: #fff; border: 0; cursor: pointer }
  svg { width: 100%; background: #eef4f1; border-radius: 12px; touch-action: manipulation }
  text { font-size: 9px; fill: #55656f }
  ol { padding-left: 1.2rem } [hidden] { display: none !important }
</style>
<h1>Parcel</h1>
<form id="login"><input name="phone" placeholder="phone 017..." required><input name="password" type="password" placeholder="password" minlength="8" required><input name="name" placeholder="name (only the first time)"><button>Start</button></form>
<div id="order" hidden>
  <p id="hint">Tap the map: where from?</p>
  <svg id="map" viewBox="0 0 240 300" role="img" aria-label="Map of Dhaka"></svg>
  <form id="send" hidden><input id="phone" placeholder="phone of the receiver" required pattern="01[3-9]\d{8}"><button id="go">Send</button></form>
  <h2 id="state"></h2><ol id="history"></ol>
</div>
<script type="module">
const $ = (id) => document.getElementById(id);
const box = { west: 90.33, east: 90.45, south: 23.70, north: 23.88 };                     // what the map shows
const toXY = ([lng, lat]) => [(lng - box.west) / (box.east - box.west) * 240, (box.north - lat) / (box.north - box.south) * 300];
const toAt = (x, y) => [box.west + x / 240 * (box.east - box.west), box.north - y / 300 * (box.north - box.south)].map((n) => Number(n.toFixed(5)));
let token = "", from, to;

async function api(path, body) {
  const r = await fetch("/api" + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body && JSON.stringify(body) });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Error(data?.error ?? "Error " + r.status);
  return data;
}
function mark(id, at, color, label) {
  let g = document.getElementById(id);
  if (!g) { g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.id = id; g.innerHTML = ${"`"}<circle r="7" fill="${"$"}{color}"/><text x="10" y="4"></text>${"`"}; g.style.transition = "transform 1s linear"; $("map").append(g); }
  const [x, y] = toXY(at);
  g.setAttribute("style", ${"`"}transition: transform 1s linear; transform: translate(${"$"}{x}px, ${"$"}{y}px)${"`"});
  g.lastChild.textContent = label;                                                       // never innerHTML with a name
}
for (const [name, ...at] of [["Uttara", 90.40, 23.865], ["Mirpur", 90.366, 23.805], ["Gulshan", 90.415, 23.79], ["Dhanmondi", 90.375, 23.745], ["Motijheel", 90.417, 23.733]]) {
  const t = document.createElementNS("http://www.w3.org/2000/svg", "text"), [x, y] = toXY(at);
  t.setAttribute("x", x); t.setAttribute("y", y); t.setAttribute("text-anchor", "middle"); t.textContent = name; $("map").append(t);
}
$("login").onsubmit = async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  try { token = (f.name ? await api("/register", { ...f, role: "customer" }) : await api("/login", f)).token; } catch (x) { return alert(x.message); }
  $("login").hidden = true; $("order").hidden = false;
};
$("map").onclick = async (e) => {
  const r = $("map").getBoundingClientRect(), at = toAt((e.clientX - r.left) / r.width * 240, (e.clientY - r.top) / r.height * 300);
  if (!from) { from = at; mark("from", at, "#8a3b12", "from"); $("hint").textContent = "And where to?"; }
  else if (!to) {
    to = at; mark("to", at, "#0b6b53", "to"); $("send").hidden = false;
    const { price } = await api("/price", { from, to, kg: 1 });
    $("hint").textContent = ${"`"}Up to 1 kg: ${"$"}{price} taka${"`"}; $("go").textContent = ${"`"}Send for ${"$"}{price} taka${"`"};
  }
};
$("send").onsubmit = async (e) => {
  e.preventDefault();
  const p = await api("/parcels", { from: { text: "from the map", at: from }, to: { text: "from the map", at: to, phone: $("phone").value }, kg: 1 });
  $("send").hidden = true; $("hint").textContent = ${"`"}Parcel ${"$"}{p.id}. Code for the receiver: ${"$"}{p.code}${"`"};
  const live = new EventSource(${"`"}/api/parcels/${"$"}{p.id}/live?token=${"$"}{encodeURIComponent(token)}${"`"});
  live.addEventListener("state", (m) => {
    const s = JSON.parse(m.data);
    $("state").textContent = s.state + (s.rider ? ${"`"}, ${"$"}{s.rider}${"`"} : "");
    $("history").replaceChildren(...s.history.map((h) => Object.assign(document.createElement("li"), { textContent: ${"`"}${"$"}{h.state} (${"$"}{h.by})${"`"} })));
    if (["delivered", "cancelled"].includes(s.state)) live.close();
  });
  live.addEventListener("rider", (m) => { const r = JSON.parse(m.data); mark("rider", r.at, "#1f4f8f", r.name); });
};
</script>
</html>`,"Putting the rider's name in with innerHTML. A name can hold a script.","innerHTML দিয়ে rider-এর নাম বসানো। নামে script থাকতে পারে।","Why is the map drawn by ourselves?","মানচিত্র নিজে আঁকি কেন?","To keep it small. In a real app take Leaflet with OpenStreetMap; only toXY goes away.","ছোট রাখতে। আসল app-এ OpenStreetMap-সহ Leaflet নিন; শুধু toXY বাদ যায়।",{"lang": "html", "note": ["The picture is a photo of the real page while a rider is on the way.", "ছবিটা আসল পাতার, rider যখন পথে।"], "check": "from node_lab import *\nparcel(photo=parcel_photo)"}],
["Tests that play the whole city · পুরো শহর খেলা test","The tests start the real app with a real MongoDB and play customers and riders against each other.","Test আসল MongoDB-সহ আসল app চালায়, আর customer ও rider সাজে।","A theatre rehearsal with costume and light, not only reading the text.","পোশাক আর আলোসহ নাটকের মহড়া, শুধু সংলাপ পড়া নয়।",r`// === server/test/parcel.test.js
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { makeApp } from "../src/app.js";
import { readConfig } from "../src/config.js";
import { openDb } from "../src/db.js";
import { km, price } from "../src/geo.js";
import { startWorker } from "../src/jobs.js";
import { liveNews } from "../src/live.js";
import { parcelService } from "../src/parcels.js";
import { login } from "../src/users.js";

const mirpur = [90.366, 23.805], gulshan = [90.415, 23.79], nearMirpur = [90.37, 23.806], uttara = [90.4, 23.865];

describe("price", () => {
  it("knows the distance", () => assert.ok(Math.abs(km(mirpur, gulshan) - 5.25) < 0.1));
  it("heavier is dearer, always in steps of 5", () => {
    assert.equal(price(mirpur, gulshan, 1) % 5, 0);
    assert.equal(price(mirpur, gulshan, 3) - price(mirpur, gulshan, 1), 30);
  });
});

describe("the whole way of a parcel", () => {
  let base, client, db, server, live, parcels, stop, worker, clock = 0;
  const now = () => new Date(Date.now() + clock);
  before(async () => {
    const config = readConfig({ MONGO_URL: process.env.MONGO_URL, DB: "parcel_test_" + process.pid, JWT_KEY: "only-for-the-tests-32-letters-long", LIMIT_PER_MINUTE: "10000" });
    ({ client, db } = await openDb(config));
    parcels = parcelService({ client, db }, config, now); live = liveNews(db); stop = new AbortController();
    worker = startWorker(db, { findRider: ({ id }) => parcels.findRider(id), sms: async () => "sent" }, { signal: stop.signal, wait: () => 50, maxTries: 200, log: () => {} });
    server = (await makeApp({ db, auth: login(config), parcels, news: live.news, config, log: () => {} })).listen(0);
    base = ${"`"}http://localhost:${"$"}{server.address().port}/api${"`"};
  });
  after(async () => { stop.abort(); await worker; await live.stop(); server.closeAllConnections(); server.close(); await db.dropDatabase(); await client.close(); });
  let n = 0;
  beforeEach(async () => { clock = 0; await db.collection("riders").updateMany({}, { $set: { online: false } }); await db.collection("jobs").deleteMany({}); });

  const call = async (token, path, body) => {
    const r = await fetch(base + path, { method: body === undefined ? "GET" : "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body && JSON.stringify(body) });
    return { status: r.status, data: await r.json().catch(() => null) };
  };
  const join = async (role, name) => (await call("", "/register", { phone: "017" + String(10000000 + ++n), name, password: "long-enough", role })).data.token;
  const rider = async (name, at) => { const t = await join("rider", name); await call(t, "/rider/here", { at }); return t; };
  const place = async (token, collect = 0) => (await call(token, "/parcels", { from: { text: "Mirpur 10", at: mirpur }, to: { text: "Gulshan 1", at: gulshan, phone: "01811111111" }, kg: 1, collect })).data;
  const until = async (token, id, state) => { for (let i = 0; i < 100; i++) { const p = (await call(token, "/parcels/" + id)).data; if (p.state === state) return p; await sleep(30); } assert.fail("never " + state); };

  it("asks the nearest rider, and the money is right at the end", async () => {
    const asha = await join("customer", "Asha"), far = await rider("Far", uttara), near = await rider("Near", nearMirpur);
    const p = await place(asha, 1000);
    assert.equal((await until(asha, p.id, "asked")).riderName, "Near");
    assert.equal((await call(far, ${"`"}/parcels/${"$"}{p.id}/accept${"`"}, {})).status, 404);            // not his parcel
    for (const move of ["accept", "pick"]) assert.equal((await call(near, ${"`"}/parcels/${"$"}{p.id}/${"$"}{move}${"`"}, {})).status, 200);
    assert.equal((await call(near, "/parcels/" + p.id)).data.code, undefined);             // the rider never sees the code
    assert.equal((await call(near, ${"`"}/parcels/${"$"}{p.id}/deliver${"`"}, { code: "0000" })).status, 409);
    const all = await Promise.all([1, 2, 3].map(() => call(near, ${"`"}/parcels/${"$"}{p.id}/deliver${"`"}, { code: p.code })));
    assert.equal(all.filter((r) => r.status === 200).length, 1);                           // three clicks, one delivery
    const rows = await db.collection("ledger").find({ parcel: p.id }).toArray();
    assert.equal(rows.length, 3);
    assert.equal(rows.reduce((s, r) => s + r.taka, 0), 0);
    const r = await db.collection("riders").findOne({ name: "Near" });
    assert.deepEqual([r.carrying, r.cash], [0, 1000]);
  });
  it("goes to the next rider after a no, and after no answer", async () => {
    const asha = await join("customer", "Asha"), one = await rider("One", nearMirpur), two = await rider("Two", [90.375, 23.81]);
    await rider("Three", [90.38, 23.815]);
    const p = await place(asha);
    assert.equal((await until(asha, p.id, "asked")).riderName, "One");
    await call(one, ${"`"}/parcels/${"$"}{p.id}/reject${"`"}, {});
    while ((await until(asha, p.id, "asked")).riderName !== "Two") await sleep(30);
    clock = 61_000;                                                                        // Two does not answer
    assert.equal(await parcels.takeBackUnanswered(), 1);
    while ((await until(asha, p.id, "asked")).riderName !== "Three") await sleep(30);
    assert.equal((await call(two, ${"`"}/parcels/${"$"}{p.id}/accept${"`"}, {})).status, 404);
  });
  it("20 parcels at once: no rider carries more than 3", async () => {
    const asha = await join("customer", "Asha");
    for (let i = 0; i < 4; i++) await rider("R" + i, [90.366 + i / 1000, 23.805]);
    const ids = (await Promise.all(Array.from({ length: 20 }, () => place(asha)))).map((p) => p.id);
    await Promise.all(ids.map((id) => parcels.findRider(id).catch(() => {})));
    await sleep(300);
    const riders = await db.collection("riders").find({ online: true }).toArray();
    assert.deepEqual(riders.map((r) => r.carrying), [3, 3, 3, 3]);
    assert.equal(await db.collection("parcels").countDocuments({ _id: { $in: ids }, state: "asked" }), 12);
  });
  it("cancel is possible until the rider has it", async () => {
    const asha = await join("customer", "Asha"), rohan = await join("customer", "Rohan"), r = await rider("Rider", nearMirpur);
    const p = await place(asha);
    await until(asha, p.id, "asked");
    assert.equal((await call(rohan, ${"`"}/parcels/${"$"}{p.id}/cancel${"`"}, {})).status, 404);          // somebody else's
    await call(r, ${"`"}/parcels/${"$"}{p.id}/accept${"`"}, {}); await call(r, ${"`"}/parcels/${"$"}{p.id}/pick${"`"}, {});
    const no = await call(asha, ${"`"}/parcels/${"$"}{p.id}/cancel${"`"}, {});
    assert.deepEqual([no.status, no.data.error], [409, "The parcel is picked"]);
  });
  it("the open page sees the rider move", async () => {
    const asha = await join("customer", "Asha"), r = await rider("Rider", nearMirpur), p = await place(asha);
    await until(asha, p.id, "asked");
    const page = await fetch(${"`"}${"$"}{base}/parcels/${"$"}{p.id}/live?token=${"$"}{asha}${"`"}), seen = [];
    (async () => { for await (const piece of page.body.pipeThrough(new TextDecoderStream())) seen.push(piece); })().catch(() => {});
    await call(r, ${"`"}/parcels/${"$"}{p.id}/accept${"`"}, {});
    await sleep(200);
    await call(r, "/rider/here", { at: [90.39, 23.8] });
    await sleep(300);
    const text = seen.join("");
    assert.match(text, /"state":"assigned"/);
    assert.match(text, /event: rider\ndata: \{"name":"Rider","at":\[90.39,23.8\]\}/);
  });
});`,"sleep(5000) in a test and hoping. Ask again every 30 ms until it is there.","Test-এ sleep(5000) দিয়ে আশা। 30 ms পরপর জিজ্ঞেস করুন, আসা পর্যন্ত।","How is 'the rider does not answer for 60 seconds' tested?","'Rider 60 সেকেন্ড উত্তর দেয় না' কীভাবে test?","now() is handed in. The test adds 61,000 ms to it.","now() বাইরে থেকে দেওয়া। Test তাতে 61,000 ms যোগ করে।",{"lang": "javascript", "check": "from node_lab import *\nparcel_tests()"}],
["A busy hour in half a minute · আধা মিনিটে ব্যস্ত এক ঘণ্টা","Everything starts with one command, two servers behind Nginx. Then 12 riders and 60 parcels storm the system.","এক command-এ সব চালু, Nginx-এর পেছনে দুই server। তারপর 12 rider আর 60 parcel ঝাঁপিয়ে পড়ে।","A test drive on a bad road, before the family gets in.","পরিবার ওঠার আগে খারাপ রাস্তায় test drive।",r`// === server/simulate.js
// A busy hour in half a minute: 12 riders, 60 parcels. Some riders say no, some do not answer.
//   node simulate.js http://localhost:3000
import { setTimeout as sleep } from "node:timers/promises";
const base = process.argv[2] + "/api", run = String(Date.now()).slice(-5);
const rnd = (a, b) => a + Math.random() * (b - a), somewhere = () => [rnd(90.36, 90.42), rnd(23.74, 23.82)];
let requests = 0, slowest = 0, phone = 0;
async function call(token, path, body) {
  const start = performance.now();
  const r = await fetch(base + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body && JSON.stringify(body) });
  requests++; slowest = Math.max(slowest, performance.now() - start);
  if (r.status >= 500) throw new Error(path + " " + r.status);
  return { status: r.status, data: await r.json().catch(() => null) };
}
const join = async (role, name) => (await call("", "/register", { phone: "018" + run + String(++phone).padStart(3, "0"), name, password: "long-enough", role })).data.token;

const customers = await Promise.all(Array.from({ length: 6 }, (_, i) => join("customer", "Customer " + i)));
const codes = new Map();
let open = 60;
async function rider(i) {
  const token = await join("rider", "Rider " + i);
  let at = somewhere();
  while (open > 0) {
    await call(token, "/rider/here", { at });
    for (const p of (await call(token, "/parcels")).data) {
      if (p.state === "asked") { const mood = Math.random(); if (mood > 0.1) await call(token, ${"`"}/parcels/${"$"}{p.id}/${"$"}{mood > 0.2 ? "accept" : "reject"}${"`"}, {}); }      // 10% simply do not answer
      if (p.state === "assigned") { at = p.from.at; await call(token, "/rider/here", { at }); await call(token, ${"`"}/parcels/${"$"}{p.id}/pick${"`"}, {}); }
      if (p.state === "picked") {
        at = p.to.at; await call(token, "/rider/here", { at });
        if ((await call(token, ${"`"}/parcels/${"$"}{p.id}/deliver${"`"}, { code: codes.get(p.id) })).status === 200) open--;
      }
    }
    await sleep(rnd(100, 300));
  }
}
const riders = Array.from({ length: 12 }, (_, i) => rider(i));
const start = Date.now();
for (let i = 0; i < 60; i++) {
  const p = (await call(customers[i % 6], "/parcels", { from: { text: "Shop " + i, at: somewhere() }, to: { text: "House " + i, at: somewhere(), phone: "01911111111" }, kg: 1, collect: 500 })).data;
  codes.set(p.id, p.code);
  await sleep(50);
}
await Promise.all(riders);
console.log(${"`"}60 parcels delivered in ${"$"}{Math.round((Date.now() - start) / 1000)} seconds, ${"$"}{requests} requests, no 5xx, slowest ${"$"}{Math.round(slowest)} ms${"`"});
# === compose.yaml
services:
  api:
    build: ./server
    deploy: { replicas: 2 }                  # two servers side by side
    environment:
      MONGO_URL: mongodb://db:27017/?replicaSet=rs0
      JWT_KEY: ${"$"}{JWT_KEY:?set JWT_KEY, 32 letters or more}
      ACCEPT_SECONDS: ${"$"}{ACCEPT_SECONDS:-60}
      LIMIT_PER_MINUTE: ${"$"}{LIMIT_PER_MINUTE:-120}
    depends_on: { db: { condition: service_healthy } }
    init: true
    restart: unless-stopped
  web:
    image: nginx:alpine
    ports: ["8091:80"]
    volumes: ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: { api: { condition: service_healthy } }
  db:
    image: mongo:8
    command: ["--replSet", "rs0", "--bind_ip_all"]
    volumes: ["data:/data/db"]
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "try { rs.status().ok } catch { rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'db:27017' }] }).ok }; if (!db.hello().isWritablePrimary) quit(1)"]
      interval: 3s
      retries: 30
volumes: { data: {} }
# === server/Dockerfile
FROM node:26-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY package.json ./
COPY src src
COPY public public
USER node
HEALTHCHECK --interval=5s --retries=10 CMD wget -qO- http://127.0.0.1:3000/ready || exit 1
CMD ["node", "src/main.js"]`,"Looking only at the speed. Afterwards ask the database if everything is right.","শুধু গতি দেখা। শেষে database-কে জিজ্ঞেস করুন সব ঠিক আছে কি।","Why do some riders not answer in this test?","এই test-এ কিছু rider উত্তর দেয় না কেন?","Real people do that. A test with only perfect users proves nothing.","আসল মানুষ তা-ই করে। শুধু নিখুঁত user-এর test কিছু প্রমাণ করে না।",{"lang": "javascript", "note": ["For the test a rider has only 2 seconds to answer, so the hour fits into some seconds.", "Test-এ rider-এর উত্তর দেওয়ার সময় মাত্র 2 সেকেন্ড, তাই এক ঘণ্টা কয়েক সেকেন্ডে আঁটে।"], "check": "from node_lab import *\nparcel_simulation()"}],
["Show it: CV and interview · দেখান: CV ও interview","Tell the story of one problem, how you solved it and how you proved it.","এক সমস্যার গল্প বলুন: কীভাবে মেটালেন, কীভাবে প্রমাণ করলেন।","A good photo needs one subject. Not the whole market.","ভালো ছবিতে এক বিষয় থাকে। পুরো বাজার নয়।",r`CV, two lines
  Parcel delivery with live tracking (Node 26, Express, MongoDB, Docker)
  Finds the nearest rider, 60 parcels with 12 riders in a simulation, books always sum to 0

One minute in the interview
  Problem    Many parcels find the same rider in the same moment
  Decision   Reserve a place with one update (carrying < 3), then ask him
  Proof      Test with 20 parcels at once and 4 riders: exactly 12 taken
  Surprise   One wrong code was counted inside the transaction and vanished with the rollback

They will ask
  Why MongoDB?              $geoNear, the history inside the parcel, change streams for the live page
  Why SSE, not WebSocket?   The page only listens. SSE goes through each proxy and reconnects by itself
  What if a server dies?    Jobs and states lie in the database. The other one goes on
  What would break first?   One change stream sees all riders. With 10,000 riders: send places
                            through Redis and write them only every 10 seconds
  What about privacy?       The rider's place is only visible from accept to delivery

Build next
  1 a real map (Leaflet) and the real way (a routing service)
  2 the cash of the riders is handed in each evening, with a report
  3 photos at the delivery, in object storage
  4 the phone app: next section`,"Saying 'we' all the time. They want to know what you have done.","সারাক্ষণ 'আমরা' বলা। তারা জানতে চায় আপনি কী করেছেন।","What if you have no users yet?","এখনো user না থাকলে?","Say so, and show the simulation instead.","সেটা বলুন, আর simulation দেখান।",{"lang": "text"}],
  ],
};
