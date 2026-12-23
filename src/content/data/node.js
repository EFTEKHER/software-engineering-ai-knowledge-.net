const r = String.raw;
export default {
  basic: [
["What is Node.js? · Node.js কী?","Node.js runs JavaScript outside the browser: on servers, in tools, on your computer.","Node.js browser-এর বাইরে JavaScript চালায়: server-এ, tool-এ, আপনার computer-এ।","A cook who worked only in one restaurant now has his own kitchen, with water, gas and a door to the street.","যে রাঁধুনি শুধু এক restaurant-এ কাজ করত, এখন তার নিজের রান্নাঘর, পানি, গ্যাস আর রাস্তার দরজাসহ।",r`import os from "node:os";

const name = process.argv[2] ?? "friend";          // the first word after the file name
console.log(${"`"}Hello ${"$"}{name}, this is Node ${"$"}{process.version.split(".")[0]}${"`"});
console.log("Running on", os.platform());

const prices = { tea: 80, rice: 70, oil: 190 };
const total = Object.values(prices).reduce((sum, p) => sum + p, 0);
console.log("Total", total);

for (const [item, taka] of Object.entries(prices))
  if (taka > 75) console.log(" ", item.padEnd(6), taka);

process.exitCode = total > 1000 ? 1 : 0;            // 0 means: all fine`,"Looking for document or window. They belong to the browser. Node has files, network and processes.","document বা window খোঁজা। ওগুলো browser-এর। Node-এ আছে file, network, process।","Which version do you install?","কোন version install করবেন?","The one marked LTS on nodejs.org. It gets repairs for about three years.","nodejs.org-এ LTS লেখাটা। প্রায় তিন বছর মেরামত পায়।",{"lang": "javascript", "check": "from node_lab import *\nnode(\"app.js Asha\", shown=\"node app.js Asha\")"}],
["Modules and npm · Module ও npm","A module is a file that shares some of its things. npm brings modules from other people into your project.","Module হলো এমন file যা কিছু জিনিস ভাগ করে। npm অন্যদের module আপনার project-এ আনে।","Your kitchen drawer and the supermarket. The first is import from a file, the second is npm install.","নিজের রান্নাঘরের drawer আর supermarket। প্রথমটা file থেকে import, দ্বিতীয়টা npm install।",r`// === prices.js
const vat = 0.15;                                   // stays private, nobody outside sees it

export function withVat(taka) {
  return Math.round(taka * (1 + vat));
}
export default { tea: 80, rice: 70 };
// === .env
SHOP_NAME="Asha Store"
MAX_ITEMS=5
// === app.js
import prices, { withVat } from "./prices.js";      // our own file: starts with ./
import { z } from "zod";                            // from npm: only the name

console.log("Tea with VAT:", withVat(prices.tea));

const settings = z.object({
  SHOP_NAME: z.string().min(1),
  MAX_ITEMS: z.coerce.number().int().max(100),
}).parse(process.env);
console.log(settings);

const { default: other } = await import("./prices.js");   // load only when needed
console.log("Same object:", other === prices);`,"Uploading node_modules to Git. Only package.json and package-lock.json belong there.","node_modules Git-এ দেওয়া। সেখানে শুধু package.json আর package-lock.json যায়।","What is the lock file for?","Lock file কীসের জন্য?","It notes the exact versions. With npm ci everybody gets the same ones.","ঠিক version লেখে। npm ci দিলে সবাই একই পায়।",{"lang": "javascript", "note": ["New project: npm init -y, then set \"type\": \"module\" in package.json, then npm install zod", "নতুন project: npm init -y, তারপর package.json-এ \"type\": \"module\", তারপর npm install zod"], "check": "from node_lab import *\nnode(\"--env-file=.env app.js\")"}],
["Waiting: promises and async/await · অপেক্ষা: promise ও async/await","Node does not stand still while a file or a database is slow. A promise is a ticket for the answer, await waits for it.","File বা database ধীর হলে Node দাঁড়িয়ে থাকে না। Promise হলো উত্তরের token, await তার জন্য অপেক্ষা করে।","In a tea stall one man takes ten orders and does not stare at one kettle.","চায়ের দোকানে একজন দশটা order নেয়, এক কেতলির দিকে তাকিয়ে থাকে না।",r`import { setTimeout as sleep } from "node:timers/promises";

async function price(shop, taka, ms) {
  await sleep(ms);                                   // plays a slow answer
  if (taka === null) throw new Error(shop + " is closed");
  return { shop, taka };
}
const timed = async (name, work) => {
  const start = performance.now();
  await work();
  console.log(${"`"}${"$"}{name}: about ${"$"}{Math.round((performance.now() - start) / 100) * 100} ms${"`"});
};

await timed("one after another", async () => {
  await price("Karim", 72, 100);
  await price("Rahim", 68, 100);
  await price("Salam", 75, 100);
});

await timed("all together", async () => {
  const all = await Promise.all([price("Karim", 72, 100), price("Rahim", 68, 100), price("Salam", 75, 100)]);
  console.log("  best:", all.sort((a, b) => a.taka - b.taka)[0]);
});

const results = await Promise.allSettled([price("Karim", 72, 50), price("Mina", null, 50)]);
for (const r of results) console.log(" ", r.status, r.value ?? r.reason.message);

try {
  await Promise.race([price("Slow", 10, 2000), sleep(300).then(() => { throw new Error("too slow, I go on"); })]);
} catch (e) {
  console.log(" ", e.message);
}
process.exit();`,"Forgetting await. You then print 'Promise { <pending> }' and errors get lost.","await ভোলা। তখন 'Promise { <pending> }' দেখায়, error হারায়।","Three calls of 100 ms each, not depending on each other. How long at best?","100 ms-এর তিন call, একে অন্যের উপর নির্ভর নেই। কম করে কত সময়?","100 ms, with Promise.all.","100 ms, Promise.all দিয়ে।",{"lang": "javascript", "check": "from node_lab import *\nnode()"}],
["Files · File","Read and write files with node:fs/promises. Save in two steps, so a crash never leaves half a file.","node:fs/promises দিয়ে file পড়া-লেখা। দুই ধাপে save করুন, যাতে crash-এ আধা file না থাকে।","You write the new list on a new sheet, and only then throw the old one away.","নতুন তালিকা নতুন কাগজে লেখেন, তারপরই পুরোনোটা ফেলেন।",r`import { readFile, writeFile, rename, readdir } from "node:fs/promises";
import path from "node:path";

const file = path.join(import.meta.dirname, "expenses.json");

async function load() {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return [];               // no file yet: that is fine
    throw e;                                          // broken file: do not hide it
  }
}
async function save(list) {
  await writeFile(file + ".tmp", JSON.stringify(list, null, 2));
  await rename(file + ".tmp", file);                  // one step, never half a file
}

const [item, taka] = process.argv.slice(2);
const list = await load();
list.push({ item, taka: Number(taka) }, { item: "Bus", taka: 40 }, { item: "Tea", taka: 20 });
await save(list);

const groups = Object.groupBy(await load(), (e) => e.item);
for (const [name, rows] of Object.entries(groups))
  console.log(name.padEnd(5), rows.reduce((s, r) => s + r.taka, 0));
console.log(await readdir(import.meta.dirname));`,"Using readFileSync in a server. All users wait until this one file is read.","Server-এ readFileSync। এই এক file পড়া পর্যন্ত সব user অপেক্ষা করে।","How do you find a file beside your program, wherever it is started from?","যেখান থেকেই চালানো হোক, program-এর পাশের file কীভাবে পাবেন?","With import.meta.dirname. It is the folder of this module.","import.meta.dirname দিয়ে। এটা এই module-এর folder।",{"lang": "javascript", "check": "from node_lab import *\nnode(\"app.js Tea 80\", shown=\"node app.js Tea 80\")"}],
["A web server without any library · Library ছাড়াই web server","Node can answer web requests by itself. See once how it works below; then you understand every framework.","Node নিজেই web request-এর উত্তর দিতে পারে। নিচে কীভাবে চলে একবার দেখুন; তাহলে সব framework বুঝবেন।","Driving a car with a manual gearbox first. Later you enjoy the automatic, and know what it does.","আগে হাতে gear বদলানো গাড়ি। পরে automatic-এ আরাম, আর জানেন সে কী করে।",r`import http from "node:http";

const items = [];

async function readJson(req) {
  let text = "";
  for await (const piece of req) {
    text += piece;
    if (text.length > 10_000) throw Object.assign(new Error("Too big"), { status: 413 });
  }
  try { return JSON.parse(text); } catch { throw Object.assign(new Error("Send JSON"), { status: 400 }); }
}
function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/hello") return send(res, 200, { hello: url.searchParams.get("name") });
    if (req.method === "GET" && url.pathname === "/items") return send(res, 200, items);
    if (req.method === "POST" && url.pathname === "/items") {
      items.push(await readJson(req));
      return send(res, 201, items.at(-1));
    }
    send(res, 404, { error: "Not found" });
  } catch (e) {
    send(res, e.status ?? 500, { error: e.status ? e.message : "Something went wrong" });
  }
});
server.listen(3000, () => console.log("Open http://localhost:3000"));`,"Forgetting res.end(). The browser then waits for ever.","res.end() ভোলা। Browser তখন চিরকাল অপেক্ষা করে।","Why must a body be read in pieces?","Body টুকরো টুকরো করে পড়তে হয় কেন?","It arrives in pieces over the network, and it could be huge.","Network দিয়ে টুকরো হয়ে আসে, আর বিশাল হতে পারে।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -s localhost:3000/hello?name=Asha\", \"curl -s -w ' %{http_code}' localhost:3000/items -d '{\\\"name\\\":\\\"Tea\\\"}'\", \"curl -s localhost:3000/items\", \"curl -s -w ' %{http_code}' localhost:3000/items -d 'not json'\", \"curl -s -w ' %{http_code}' localhost:3000/nothing\")"}],
["Express: your first API · Express: প্রথম API","Express gives you routes, JSON and middleware. Version 5 also catches errors in async functions by itself.","Express দেয় route, JSON আর middleware। Version 5 async function-এর error-ও নিজে ধরে।","The automatic gearbox. Same road, less work.","Automatic gear। একই রাস্তা, কম কষ্ট।",r`import express from "express";

const app = express();
app.use(express.json({ limit: "10kb" }));

const items = new Map();
let lastId = 0;

const api = express.Router();
api.get("/", (req, res) => res.json([...items.values()]));
api.get("/:id", (req, res) => {
  const item = items.get(Number(req.params.id));
  item ? res.json(item) : res.status(404).json({ error: "Not found" });
});
api.post("/", (req, res) => {
  const { name, price } = req.body ?? {};
  if (typeof name !== "string" || !name.trim() || !(price > 0)) return res.status(400).json({ error: "Send name and price" });
  const item = { id: ++lastId, name: name.trim(), price };
  items.set(item.id, item);
  res.status(201).location(${"`"}/items/${"$"}{item.id}${"`"}).json(item);
});
api.delete("/:id", (req, res) => res.sendStatus(items.delete(Number(req.params.id)) ? 204 : 404));
app.use("/items", api);

app.get("/crash", async () => { throw new Error("table 'customers' is locked"); });

app.use((err, req, res, next) => {                     // four parameters: this is the error handler
  if (err.status < 500) return res.status(err.status).json({ error: err.message });
  console.error("ERROR", err.message);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(process.env.PORT ?? 3000, () => console.log("ready"));`,"Putting the error handler first. It must be the last app.use, with four parameters.","Error handler আগে রাখা। এটা শেষ app.use হতে হবে, চার parameter-সহ।","How do you restart by itself after each change?","প্রতি বদলের পরে নিজে restart কীভাবে?","node --watch app.js. No extra tool is needed.","node --watch app.js। বাড়তি tool লাগে না।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -s -w ' %{http_code}' localhost:3000/items -H \\\"$J\\\" -d '{\\\"name\\\":\\\"Tea\\\",\\\"price\\\":80}'\", \"curl -s -w ' %{http_code}' localhost:3000/items -H \\\"$J\\\" -d '{\\\"name\\\":\\\"\\\"}'\", \"curl -s localhost:3000/items/1\", \"curl -s -w ' %{http_code}' localhost:3000/items/7\", \"curl -s -w ' %{http_code}' -X DELETE localhost:3000/items/1\", \"curl -s -w ' %{http_code}' localhost:3000/crash\")"}],
["MongoDB: documents, not tables · MongoDB: table নয়, document","MongoDB keeps documents that look like JavaScript objects. Things that belong together lie together.","MongoDB document রাখে, দেখতে JavaScript object-এর মতো। একসাথে থাকা জিনিস একসাথেই থাকে।","A folder for each customer with everything inside, not ten cupboards with one paper in each.","প্রতি customer-এর এক folder, সব ভেতরে; দশ আলমারিতে এক কাগজ করে নয়।",r`import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL ?? "mongodb://localhost:27017");
const customers = client.db("shop").collection("customers");

const { insertedId } = await customers.insertOne({
  name: "Asha",
  phones: ["01711111111", "01811111111"],              // a list inside
  address: { city: "Dhaka", road: "Mirpur 10" },       // an object inside
  joined: new Date("2026-12-01"),
});
await customers.insertMany([
  { name: "Rohan", phones: [], address: { city: "Khulna" }, joined: new Date("2026-12-05") },
  { name: "Mina", phones: ["01911111111"], address: { city: "Dhaka" }, vip: true, joined: new Date("2026-12-09") },
]);
console.log("Asha got an id with", insertedId.toString().length, "letters, made on",
  insertedId.getTimestamp().toDateString() === new Date().toDateString() ? "this day" : "?");

const asha = await customers.findOne({ phones: "01811111111" });       // looks into the list
console.log(asha.name, "lives in", asha.address.city);

const dhaka = await customers.find({ "address.city": "Dhaka" }).sort({ name: 1 }).toArray();
console.log(dhaka.map((c) => c.name));

console.log("How many:", await customers.countDocuments());
await client.close();                                                  // otherwise the program does not end`,"Thinking that no schema means no plan. You still have to decide on the shape, only later is dearer.","Schema নেই মানে plan নেই ভাবা। গঠন তবু ঠিক করতে হয়, দেরিতে করলে দামি।","Table, row, column: what are they called here?","Table, row, column: এখানে নাম কী?","Collection, document, field.","Collection, document, field।",{"lang": "javascript", "note": ["Start MongoDB: docker run -d -p 27017:27017 mongo:8", "MongoDB চালু: docker run -d -p 27017:27017 mongo:8"], "check": "from node_lab import *\nnode(db=True)"}],
  ],
  mid: [
["Change and find documents · Document বদলানো ও খোঁজা","Updates say what to change: $set, $inc, $push. Filters say which ones: $gt, $in, $or.","Update বলে কী বদলাবে: $set, $inc, $push। Filter বলে কোনগুলো: $gt, $in, $or।","A note on the fridge: 'milk: minus 1'. You do not copy the whole shopping list for that.","Fridge-এর নোট: 'দুধ: 1 কম'। এর জন্য পুরো ফর্দ আবার লেখেন না।",r`import { MongoClient } from "mongodb";
const client = new MongoClient(process.env.MONGO_URL);
const items = client.db("shop").collection("items");

await items.insertMany([
  { name: "Tea", price: 80, stock: 5, tags: ["drink"] },
  { name: "Coffee", price: 150, stock: 0, tags: ["drink", "new"] },
  { name: "Rice", price: 70, stock: 40, tags: [] },
  { name: "Oil", price: 190, stock: 12, tags: ["kitchen"] },
]);

// buy 3 teas, but only if 3 are there
const buy = (name, n) => items.findOneAndUpdate(
  { name, stock: { $gte: n } },
  { $inc: { stock: -n }, $push: { history: { $each: [{ sold: n }], $slice: -10 } }, $set: { changed: new Date() } },
  { returnDocument: "after", projection: { _id: 0, name: 1, stock: 1 } });
console.log(await buy("Tea", 3), await buy("Tea", 3));

const cheap = await items.find({ price: { $lt: 160 }, stock: { $gt: 0 } }, { projection: { _id: 0, name: 1 } }).toArray();
console.log("In stock under 160:", cheap);
console.log("Drinks or dear:", (await items.find({ $or: [{ tags: "drink" }, { price: { $gte: 190 } }] }).toArray()).map((i) => i.name));

const visit = (page) => client.db("shop").collection("visits").updateOne({ page }, { $inc: { count: 1 } }, { upsert: true });
await Promise.all(Array.from({ length: 50 }, () => visit("home").catch(() => visit("home"))));
const counts = await client.db("shop").collection("visits").find().toArray();
console.log("Visits together:", counts.reduce((s, v) => s + v.count, 0));

const page2 = await items.find().sort({ price: 1 }).skip(2).limit(2).toArray();
console.log("Page 2:", page2.map((i) => i.name));
console.log("Deleted:", (await items.deleteMany({ stock: 0 })).deletedCount);
await client.close();`,"Reading a document, changing it in JavaScript and writing it back. Two at once, and one change is lost.","Document পড়ে JavaScript-এ বদলে ফেরত লেখা। দুজন একসাথে করলে একটা বদল হারায়।","What does upsert mean?","upsert মানে কী?","Update it, or insert it if it does not exist yet.","থাকলে update, না থাকলে insert।",{"lang": "javascript", "check": "from node_lab import *\nnode(db=True)"}],
["Indexes: from slow to fast · Index: ধীর থেকে দ্রুত","Without an index MongoDB reads every document. With one it jumps to the right place.","Index না থাকলে MongoDB প্রতি document পড়ে। থাকলে ঠিক জায়গায় লাফ দেয়।","The list of words at the end of a school book. Without it you turn every page.","স্কুলের বইয়ের শেষে শব্দের তালিকা। না থাকলে প্রতি পাতা উল্টান।",r`import { MongoClient } from "mongodb";
const client = new MongoClient(process.env.MONGO_URL);
const orders = client.db("shop").collection("orders");

const cities = ["Dhaka", "Khulna", "Sylhet", "Bogura"];
await orders.insertMany(Array.from({ length: 50_000 }, (_, i) => ({
  no: i, city: cities[i % 4], taka: (i * 37) % 2000, day: new Date(Date.UTC(2026, i % 12, (i % 28) + 1)),
})));

const question = () => orders.find({ city: "Dhaka", taka: { $gt: 1900 } }).sort({ day: -1 }).limit(20);
async function look(name) {
  const { executionStats: s, queryPlanner: q } = await question().explain("executionStats");
  const stages = JSON.stringify(q.winningPlan).match(/"stage":"(\w+)"/g).map((x) => x.slice(9, -1));
  console.log(name.padEnd(22), String(s.totalDocsExamined).padStart(6), "documents read,", s.nReturned, "given,", stages.join(" < "));
}

await look("no index");
await orders.createIndex({ taka: 1 });
await look("index on taka");
await orders.createIndex({ city: 1, day: -1, taka: 1 });       // equal, sort, range
await look("index city, day, taka");

await orders.createIndex({ no: 1 }, { unique: true });
await orders.insertOne({ no: 5 }).catch((e) => console.log("Twice the number 5:", e.code, "duplicate key"));
console.log((await orders.indexes()).map((i) => i.name));
await client.close();`,"An index on everything. Each one makes writing slower and takes memory.","সবকিছুতে index। প্রতিটা লেখা ধীর করে আর memory নেয়।","In which order do the fields go into an index?","Index-এ field-এর ক্রম কী?","Equal first, then sort, then range. ESR.","আগে সমান, তারপর sort, তারপর সীমা। ESR।",{"lang": "javascript", "check": "from node_lab import *\nnode(db=True)"}],
["A full API with MongoDB · MongoDB-সহ পুরো API","Routes speak HTTP, a small repository speaks MongoDB. One client for the whole app.","Route HTTP বোঝে, ছোট repository MongoDB বোঝে। পুরো app-এর এক client।","One phone line to the store room, shared by all waiters. Nobody lays a new cable for each question.","ভাণ্ডারের এক phone লাইন, সব waiter ভাগ করে। প্রতি প্রশ্নে কেউ নতুন তার বসায় না।",r`// === items.js
import { ObjectId } from "mongodb";

export function itemStore(db) {
  const items = db.collection("items");
  const id = (text) => (ObjectId.isValid(text) ? new ObjectId(text) : null);
  const out = ({ _id, ...rest }) => ({ id: _id.toString(), ...rest });       // outside nobody sees _id

  return {
    async page(limit, after) {
      const rows = await items.find(after ? { _id: { $gt: id(after) } } : {}).sort({ _id: 1 }).limit(limit + 1).toArray();
      const more = rows.length > limit;
      return { items: rows.slice(0, limit).map(out), next: more ? rows[limit - 1]._id.toString() : null };
    },
    async get(text) { const x = await items.findOne({ _id: id(text) }); return x && out(x); },
    async add(item) { const r = await items.insertOne(item); return out({ ...item, _id: r.insertedId }); },
    async change(text, changes) {
      const x = await items.findOneAndUpdate({ _id: id(text) }, { $set: changes }, { returnDocument: "after" });
      return x && out(x);
    },
  };
}
// === app.js
import express from "express";
import { MongoClient } from "mongodb";
import { itemStore } from "./items.js";

const client = await new MongoClient(process.env.MONGO_URL, { maxPoolSize: 20 }).connect();     // one for all
const store = itemStore(client.db("shop"));
const app = express().use(express.json());

const found = (res, x) => (x ? res.json(x) : res.status(404).json({ error: "Not found" }));
app.get("/items", async (req, res) => res.json(await store.page(Math.min(Number(req.query.limit) || 20, 100), req.query.after)));
app.get("/items/:id", async (req, res) => found(res, await store.get(req.params.id)));
app.post("/items", async (req, res) => res.status(201).json(await store.add({ name: String(req.body.name), price: Number(req.body.price) })));
app.patch("/items/:id", async (req, res) => found(res, await store.change(req.params.id, { price: Number(req.body.price) })));

app.listen(process.env.PORT, () => console.log("ready"));`,"new MongoClient in every request. After some minutes no connection is left.","প্রতি request-এ new MongoClient। কয়েক মিনিটে আর connection থাকে না।","What happens with /items/abc, which is no ObjectId?","/items/abc হলে কী হয়, যেটা ObjectId নয়?","new ObjectId throws. Check with ObjectId.isValid and answer 404.","new ObjectId error দেয়। ObjectId.isValid দিয়ে দেখে 404 দিন।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -s localhost:3000/items -H \\\"$J\\\" -d '{\\\"name\\\":\\\"Tea\\\",\\\"price\\\":80}'\", \"for i in 1 2 3; do curl -s -o /dev/null localhost:3000/items -H \\\"$J\\\" -d '{\\\"name\\\":\\\"Cup '$i'\\\",\\\"price\\\":'$((i*50))'}'; done; curl -s 'localhost:3000/items?limit=2'\", \"curl -s \\\"localhost:3000/items?limit=2&after=$LAST\\\"   # the next page #! curl -s \\\"localhost:3000/items?limit=2&after=$(curl -s 'localhost:3000/items?limit=2' | grep -oE '\\\"next\\\":\\\"[^\\\"]*' | cut -d'\\\"' -f4)\\\"\", \"curl -s -X PATCH localhost:3000/items/$ID -d '{\\\"price\\\":90}' #! curl -s -X PATCH localhost:3000/items/$(curl -s 'localhost:3000/items?limit=1' | grep -oE '[0-9a-f]{24}' | head -1) -H \\\"$J\\\" -d '{\\\"price\\\":90}'\", \"curl -s -w '%{http_code}' localhost:3000/items/abc\", db=True)"}],
["Middleware in Express · Express-এর middleware","A middleware is a function with (req, res, next). It does something and then calls next, or answers itself.","Middleware হলো (req, res, next) function। কিছু করে next ডাকে, না হয় নিজেই উত্তর দেয়।","Stations on a factory line: wash, check, pack. The order decides.","কারখানার লাইনের station: ধোয়া, যাচাই, প্যাকেট। ক্রমই সব ঠিক করে।",r`import express from "express";
import { randomUUID } from "node:crypto";

// 1. a number and a log line for each request
function requestLog(req, res, next) {
  req.id = randomUUID().slice(0, 8);
  res.set("X-Request-Id", req.id);
  const start = performance.now();
  res.on("finish", () => console.log(${"`"}${"$"}{req.method} ${"$"}{req.originalUrl} -> ${"$"}{res.statusCode}, user ${"$"}{req.user?.name ?? "-"}, ${"$"}{performance.now() - start < 200 ? "quick" : "SLOW"}${"`"}));
  next();
}

// 2. who is it?
const keys = new Map([["asha-key", { name: "asha", role: "user" }], ["boss-key", { name: "boss", role: "admin" }]]);
function login(req, res, next) {
  req.user = keys.get(req.get("X-Key"));
  req.user ? next() : res.status(401).json({ error: "Who are you?" });
}

// 3. a middleware with settings: a function that gives back a function
const only = (role) => (req, res, next) => (req.user.role === role ? next() : res.status(403).json({ error: "Not for you" }));

function limit(max, ms) {
  const calls = new Map();
  setInterval(() => calls.clear(), ms).unref();                  // each window starts at 0 again
  return (req, res, next) => {
    const n = (calls.get(req.user.name) ?? 0) + 1;
    calls.set(req.user.name, n);
    n > max ? res.status(429).set("Retry-After", String(ms / 1000)).json({ error: "Too many" }) : next();
  };
}

const app = express();
app.disable("x-powered-by");
app.use(requestLog);                                             // for all
app.use(login);                                                  // from here on only with a key
app.get("/orders", (req, res) => res.json({ ordersOf: req.user.name }));
app.get("/admin", only("admin"), limit(2, 60_000), (req, res) => res.json({ secret: 42 }));      // only here
app.listen(process.env.PORT, () => console.log("ready"));`,"Neither next() nor an answer. The request hangs for ever.","next()-ও নয়, উত্তরও নয়। Request চিরকাল ঝুলে থাকে।","How does a middleware hand something to the next one?","Middleware পরেরজনকে কিছু দেয় কীভাবে?","On res.locals or req, for example req.user.","res.locals বা req-তে, যেমন req.user।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -s -i localhost:3000/orders | grep -iE 'HTTP|x-request-id|^\\\\{'\", \"curl -s -w ' %{http_code}' -H 'X-Key: asha-key' localhost:3000/orders\", \"curl -s -w ' %{http_code}' -H 'X-Key: asha-key' localhost:3000/admin\", \"for i in 1 2 3 4; do curl -s -o /dev/null -w '%{http_code} ' -H 'X-Key: boss-key' localhost:3000/admin; done\")"}],
["Check the input with Zod · Zod দিয়ে input যাচাই","Zod describes what is allowed. What does not fit is refused with a clear list, before your code sees it.","Zod বলে কী অনুমোদিত। না মিললে আপনার code দেখার আগেই পরিষ্কার তালিকাসহ ফেরায়।","A form with boxes: in the box for the date you cannot draw a cat.","ঘর কাটা form: তারিখের ঘরে বিড়াল আঁকা যায় না।",r`import express from "express";
import { MongoClient } from "mongodb";
import { z } from "zod";

const Order = z.object({
  phone: z.string().regex(/^01[3-9]\d{8}$/, "11 digits, starts with 01"),
  items: z.array(z.object({ name: z.string().trim().min(1, "write a name"), count: z.int().min(1).max(100) })).min(1).max(20),
  day: z.iso.date().refine((d) => d >= new Date().toISOString().slice(0, 10), "not in the past").optional(),
  gift: z.boolean().default(false),
});
const Login = z.object({ name: z.string(), password: z.string().min(1) });

const body = (schema) => (req, res, next) => {                 // a middleware for every form
  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ error: "Please correct the form", fields: Object.fromEntries(r.error.issues.map((i) => [i.path.join("."), i.message])) });
  req.body = r.data;                                           // only what is allowed, cleaned
  next();
};

const db = (await new MongoClient(process.env.MONGO_URL).connect()).db("shop");
await db.collection("users").insertOne({ name: "asha", password: "secret" });      // only to show the attack; use a hash!

const app = express().use(express.json());
app.post("/orders", body(Order), (req, res) => res.status(201).json(req.body));

const find = async (req, res) => {
  const user = await db.collection("users").findOne({ name: req.body.name, password: req.body.password });
  res.status(user ? 200 : 401).json({ in: Boolean(user) });
};
app.post("/login-bad", find);                                  // never do this
app.post("/login", body(Login), find);
app.listen(process.env.PORT, () => console.log("ready"));`,"Passing req.body directly to MongoDB. {\"$ne\": null} as a password then opens the door.","req.body সরাসরি MongoDB-তে দেওয়া। Password হিসেবে {\"$ne\": null} দিলে দরজা খুলে যায়।","What happens to unknown fields?","অচেনা field-এর কী হয়?","z.object leaves them out. z.strictObject refuses them.","z.object বাদ দেয়। z.strictObject ফেরত পাঠায়।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -s localhost:3000/orders -H \\\"$J\\\" -d '{\\\"phone\\\":\\\"01711111111\\\",\\\"items\\\":[{\\\"name\\\":\\\" Tea \\\",\\\"count\\\":2}],\\\"role\\\":\\\"admin\\\"}'\", \"curl -s localhost:3000/orders -H \\\"$J\\\" -d '{\\\"phone\\\":\\\"123\\\",\\\"items\\\":[{\\\"name\\\":\\\"\\\",\\\"count\\\":500}],\\\"day\\\":\\\"2020-01-01\\\"}'\", \"curl -s localhost:3000/login-bad -H \\\"$J\\\" -d '{\\\"name\\\":\\\"asha\\\",\\\"password\\\":{\\\"$ne\\\":null}}'\", \"curl -s localhost:3000/login -H \\\"$J\\\" -d '{\\\"name\\\":\\\"asha\\\",\\\"password\\\":{\\\"$ne\\\":null}}'\", db=True)"}],
["One document or two? · এক document না দুই?","Put things into one document if you read them together. Use references if they grow without end or belong to many.","একসাথে পড়লে এক document-এ রাখুন। অন্তহীন বাড়লে বা অনেকের হলে reference নিন।","Your keys hang on your key ring. The car stands in the garage; on the ring there is only its key.","চাবি থাকে key ring-এ। গাড়ি garage-এ; ring-এ শুধু তার চাবি।",r`import { MongoClient, ObjectId } from "mongodb";
const client = new MongoClient(process.env.MONGO_URL);
const db = client.db("shop");

// the database itself guards the shape
await db.createCollection("orders", { validator: { $jsonSchema: {
  required: ["customerId", "lines", "state"],
  properties: {
    state: { enum: ["new", "paid", "sent"] },
    lines: { bsonType: "array", minItems: 1, items: { required: ["name", "price", "count"], properties: { price: { bsonType: "int", minimum: 1 } } } },
  },
} } });

const asha = new ObjectId();
await db.collection("customers").insertOne({ _id: asha, name: "Asha", addresses: [{ kind: "home", city: "Dhaka" }] });   // few: inside

const { insertedId: order } = await db.collection("orders").insertOne({
  customerId: asha,                                             // many orders for one customer: only a reference
  customerName: "Asha",                                         // a copy, because every list shows it
  lines: [{ name: "Tea", price: 80, count: 2 }, { name: "Rice", price: 70, count: 5 }],    // belongs to the order: inside
  state: "new",
});
// may grow without end: its own collection, one document for each event
await db.collection("events").insertMany(["placed", "packed", "sent"].map((what, i) => ({ order, what, at: new Date(2026, 11, 24, 9 + i) })));

const one = await db.collection("orders").findOne({ _id: order });
console.log("One read:", one.customerName, one.lines.reduce((s, l) => s + l.price * l.count, 0), "taka");

const [full] = await db.collection("orders").aggregate([
  { $match: { _id: order } },
  { $lookup: { from: "customers", localField: "customerId", foreignField: "_id", as: "customer" } },     // the join
  { $lookup: { from: "events", localField: "_id", foreignField: "order", pipeline: [{ $sort: { at: -1 } }, { $limit: 2 }], as: "last" } },
]).toArray();
console.log("With join:", full.customer[0].addresses[0].city, full.last.map((e) => e.what));

await db.collection("orders").insertOne({ customerId: asha, lines: [], state: "payed" })
  .catch((e) => console.log("Refused:", e.message, "-", e.errInfo.details.schemaRulesNotSatisfied.map((r) => r.propertiesNotSatisfied?.map((p) => p.propertyName).join(", ")).join()));
await client.close();`,"All comments of a famous post in one document. At 16 MB it is over, and every read brings all of them.","জনপ্রিয় post-এর সব comment এক document-এ। 16 MB-তে শেষ, আর প্রতিবার পড়লে সব আসে।","Why is the price copied into the order?","Order-এ দাম copy করি কেন?","It must stay the price of that day, even if tea costs more tomorrow.","কাল চায়ের দাম বাড়লেও সেদিনের দাম থাকতে হবে।",{"lang": "javascript", "check": "from node_lab import *\nnode(db=True)"}],
["Reports with aggregation · Aggregation দিয়ে report","An aggregation sends documents through steps: filter, unpack, group, sort. The database does the work.","Aggregation document-গুলোকে ধাপে ধাপে পাঠায়: ছাঁকা, খোলা, দল করা, সাজানো। কাজ database করে।","A sugar mill: cane goes in, is washed, pressed, boiled, and at the end there is a small bag of sugar.","চিনিকল: আখ ঢোকে, ধোয়া, চাপা, জ্বাল, শেষে ছোট এক ব্যাগ চিনি।",r`import { MongoClient } from "mongodb";
const client = new MongoClient(process.env.MONGO_URL);
const orders = client.db("shop").collection("orders");
const o = (day, city, ...lines) => ({ day: new Date(day), city, lines: lines.map(([name, price, count]) => ({ name, price, count })) });
await orders.insertMany([
  o("2026-11-03", "Dhaka", ["Tea", 80, 2], ["Rice", 70, 5]), o("2026-11-20", "Khulna", ["Oil", 190, 1]),
  o("2026-12-02", "Dhaka", ["Tea", 80, 10]), o("2026-12-05", "Khulna", ["Rice", 70, 10], ["Oil", 190, 2]), o("2026-12-09", "Dhaka", ["Oil", 190, 1]),
]);
const taka = { $multiply: ["$lines.price", "$lines.count"] };

console.log("December by product");
console.table(await orders.aggregate([
  { $match: { day: { $gte: new Date("2026-12-01") } } },
  { $unwind: "$lines" },
  { $group: { _id: "$lines.name", pieces: { $sum: "$lines.count" }, taka: { $sum: taka } } },
  { $sort: { taka: -1 } },
  { $project: { _id: 0, product: "$_id", pieces: 1, taka: 1 } },
]).toArray());

console.log("Months, with the change");
console.table(await orders.aggregate([
  { $unwind: "$lines" },
  { $group: { _id: { $dateToString: { date: "$day", format: "%Y-%m", timezone: "Asia/Dhaka" } }, taka: { $sum: taka } } },
  { $setWindowFields: { sortBy: { _id: 1 }, output: { before: { $shift: { output: "$taka", by: -1 } } } } },
  { $project: { _id: 0, month: "$_id", taka: 1, change: { $subtract: ["$taka", "$before"] } } },
]).toArray());

const [both] = await orders.aggregate([{ $facet: {
  cities: [{ $sortByCount: "$city" }],
  orders: [{ $count: "n" }],
} }]).toArray();
console.log(JSON.stringify(both));
await client.close();`,"$match at the end. Put it first, so the other steps have less work and the index helps.","$match শেষে। আগে রাখুন, তাহলে বাকি ধাপের কাজ কম, index-ও লাগে।","What does $unwind do?","$unwind কী করে?","It makes one document for each entry of a list.","তালিকার প্রতি entry-র জন্য একটা document বানায়।",{"lang": "javascript", "check": "from node_lab import *\nnode(db=True)"}],
["Mongoose: models with rules · Mongoose: নিয়মসহ model","Mongoose adds schemas, checks and handy methods to MongoDB. Many companies use it.","Mongoose MongoDB-তে schema, যাচাই আর সুবিধার method যোগ করে। অনেক company ব্যবহার করে।","The driver is a sharp knife, Mongoose a kitchen machine. The machine is comfortable, but you should be able to use the knife.","Driver ধারালো ছুরি, Mongoose রান্নাঘরের machine। Machine আরামের, তবু ছুরি চালাতে জানা চাই।",r`import mongoose from "mongoose";
await mongoose.connect(process.env.MONGO_URL, { dbName: "shop" });

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
  lines: {
    type: [{ _id: false, name: { type: String, required: true, trim: true }, price: { type: Number, min: 1 }, count: { type: Number, min: 1, default: 1 } }],
    validate: { validator: (l) => l.length > 0, message: "an order needs a line" },
  },
  state: { type: String, enum: ["new", "paid", "sent"], default: "new" },
}, { timestamps: true, optimisticConcurrency: true });

orderSchema.virtual("taka").get(function () { return this.lines.reduce((s, l) => s + l.price * l.count, 0); });
orderSchema.methods.pay = function () {
  if (this.state !== "new") throw new Error(${"`"}${"$"}{this.state} cannot be paid${"`"});
  this.state = "paid";
  return this.save();
};
const Customer = mongoose.model("Customer", new mongoose.Schema({ name: String, city: String }));
const Order = mongoose.model("Order", orderSchema);

const asha = await Customer.create({ name: "Asha", city: "Dhaka" });
const order = await Order.create({ customer: asha, lines: [{ name: " Tea ", price: 80, count: 2 }] });
console.log(order.lines[0].name, order.taka, order.state);

await Order.create({ customer: asha, lines: [], state: "payed" }).catch((e) =>
  Object.values(e.errors).forEach((x) => console.log("  refused:", x.path, "-", x.message)));

const [a, b] = await Promise.all([Order.findById(order.id), Order.findById(order.id)]);    // two people open it
await a.pay();
await b.pay().catch((e) => console.log("  second click:", e.name));

const list = await Order.find().populate("customer", "name -_id").select("state customer -_id").lean();
console.log(list);
await mongoose.disconnect();`,"Reading lists without lean(). Each document becomes a heavy object, several times slower.","lean() ছাড়া তালিকা পড়া। প্রতি document ভারী object হয়, কয়েক গুণ ধীর।","Do checks also run with updateOne?","updateOne-এও কি যাচাই চলে?","Only with runValidators: true. With save() always.","শুধু runValidators: true দিলে। save()-এ সবসময়।",{"lang": "javascript", "check": "from node_lab import *\nnode(db=True)"}],
["Register and login · Register ও login","Store only a hash of the password. After the login the user gets a signed token (JWT) for a short time.","Password-এর শুধু hash রাখুন। Login-এর পরে user অল্প সময়ের সই করা token (JWT) পায়।","You keep the lock and not the key. If the lock is stolen, nobody can open the door with it.","তালা রাখেন, চাবি নয়। তালা চুরি হলেও তা দিয়ে দরজা খোলে না।",r`import express from "express";
import { argon2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { SignJWT, jwtVerify } from "jose";
import { MongoClient } from "mongodb";
import { z } from "zod";

if ((process.env.JWT_KEY ?? "").length < 32) throw new Error("Set JWT_KEY, 32 letters or more");
const key = new TextEncoder().encode(process.env.JWT_KEY);
const users = (await new MongoClient(process.env.MONGO_URL).connect()).db("shop").collection("users");
await users.createIndex({ email: 1 }, { unique: true });

const slow = promisify(argon2);
async function hash(password, salt = randomBytes(16)) {
  const h = await slow("argon2id", { message: password, nonce: salt, parallelism: 1, tagLength: 32, memory: 19_456, passes: 2 });
  return ${"`"}${"$"}{salt.toString("base64")}.${"$"}{h.toString("base64")}${"`"};
}
async function matches(password, stored) {
  const again = await hash(password, Buffer.from(stored.split(".")[0], "base64"));
  return timingSafeEqual(Buffer.from(again), Buffer.from(stored));
}
const nobody = await hash("nobody");                            // so an unknown email takes just as long

const Form = z.object({ email: z.email().toLowerCase(), password: z.string().min(8).max(200) });
const app = express().use(express.json());

app.post("/register", async (req, res) => {
  const f = Form.parse(req.body);
  await users.insertOne({ email: f.email, hash: await hash(f.password), role: "user" });
  res.sendStatus(201);
});
app.post("/login", async (req, res) => {
  const f = Form.parse(req.body);
  const user = await users.findOne({ email: f.email });
  if (!(await matches(f.password, user?.hash ?? nobody)) || !user) return res.status(401).json({ error: "Email or password is wrong" });
  const token = await new SignJWT({ role: user.role }).setProtectedHeader({ alg: "HS256" }).setSubject(user._id.toString()).setExpirationTime("15m").sign(key);
  res.json({ token });
});

export async function login(req, res, next) {
  try {
    const { payload } = await jwtVerify((req.get("Authorization") ?? "").replace(/^Bearer /, ""), key, { algorithms: ["HS256"] });
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch { res.status(401).json({ error: "Please log in" }); }
}
app.get("/me", login, (req, res) => res.json({ role: req.user.role, idLetters: req.user.id.length }));

app.use((e, req, res, next) => {
  if (e instanceof z.ZodError) return res.status(400).json({ error: "Please correct the form" });
  if (e.code === 11000) return res.status(409).json({ error: "This email is taken" });
  console.error(e);
  res.status(500).json({ error: "Something went wrong" });
});
app.listen(process.env.PORT, () => console.log("ready"));`,"Hashing with sha256. It is too fast: a graphics card tries billions a second. Use argon2 or scrypt.","sha256 দিয়ে hash। খুব দ্রুত: graphics card সেকেন্ডে শত কোটি চেষ্টা করে। argon2 বা scrypt নিন।","Where does the web page keep the token?","Web page token কোথায় রাখে?","Best in an httpOnly cookie. JavaScript, and so an attacker's script, cannot read it.","সবচেয়ে ভালো httpOnly cookie-তে। JavaScript, তাই আক্রমণকারীর script-ও, পড়তে পারে না।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -s -w '%{http_code}' localhost:3000/register -H \\\"$J\\\" -d '{\\\"email\\\":\\\"asha@mail.test\\\",\\\"password\\\":\\\"green-tea-7\\\"}'\", \"curl -s -w ' %{http_code}' localhost:3000/register -H \\\"$J\\\" -d '{\\\"email\\\":\\\"Asha@mail.test\\\",\\\"password\\\":\\\"green-tea-7\\\"}'\", \"curl -s -w ' %{http_code}' localhost:3000/login -H \\\"$J\\\" -d '{\\\"email\\\":\\\"asha@mail.test\\\",\\\"password\\\":\\\"wrong-one\\\"}'\", \"T=$(curl -s localhost:3000/login ... | jq -r .token); echo ${T:0:20}... #! curl -s localhost:3000/login -H \\\"$J\\\" -d '{\\\"email\\\":\\\"asha@mail.test\\\",\\\"password\\\":\\\"green-tea-7\\\"}' | cut -d'\\\"' -f4 > /tmp/t; head -c 20 /tmp/t; echo ...\", \"curl -s -H \\\"Authorization: Bearer $T\\\" localhost:3000/me #! curl -s -H \\\"Authorization: Bearer $(cat /tmp/t)\\\" localhost:3000/me\", \"curl -s -w ' %{http_code}' -H \\\"Authorization: Bearer ${T}x\\\" localhost:3000/me #! curl -s -w ' %{http_code}' -H \\\"Authorization: Bearer $(cat /tmp/t)x\\\" localhost:3000/me\", db=True, extra={\"JWT_KEY\": \"only-for-this-lesson-32-letters-long\"})"}],
  ],
  adv: [
["Several changes, all or nothing: transactions · কয়েকটা বদল, সব অথবা কিছুই না","One document is always safe. If you must change several together, use a session with withTransaction.","এক document সবসময় নিরাপদ। কয়েকটা একসাথে বদলাতে হলে withTransaction-সহ session নিন।","Two friends swap shirts. Neither lets go before both hold the new one.","দুই বন্ধু জামা বদলায়। দুজনেই নতুনটা ধরার আগে কেউ ছাড়ে না।",r`import { MongoClient } from "mongodb";
const client = new MongoClient(process.env.MONGO_URL);
const db = client.db("shop");
const accounts = db.collection("accounts"), ledger = db.collection("ledger");
await accounts.insertMany([{ _id: "asha", taka: 1000 }, { _id: "rohan", taka: 200 }]);
await ledger.createIndex({ transfer: 1, account: 1 }, { unique: true });

async function transfer(id, from, to, taka) {
  try {
    await client.withSession((session) => session.withTransaction(async () => {
      const take = await accounts.updateOne({ _id: from, taka: { $gte: taka } }, { $inc: { taka: -taka } }, { session });
      if (take.modifiedCount !== 1) throw new Error("not enough money");
      const give = await accounts.updateOne({ _id: to }, { $inc: { taka } }, { session });
      if (give.modifiedCount !== 1) throw new Error("no account " + to);
      await ledger.insertMany([{ transfer: id, account: from, taka: -taka }, { transfer: id, account: to, taka }], { session });
    }, { writeConcern: { w: "majority" } }));
    return "sent";
  } catch (e) {
    return e.code === 11000 ? "was sent before" : "refused: " + e.message;
  }
}
console.log(await transfer("t1", "asha", "rohan", 300));
console.log(await transfer("t1", "asha", "rohan", 300));
console.log(await transfer("t2", "asha", "nobody", 100));
console.log(await transfer("t3", "rohan", "asha", 9000));

const many = await Promise.all(Array.from({ length: 40 }, (_, i) => transfer("m" + i, i % 2 ? "asha" : "rohan", i % 2 ? "rohan" : "asha", 10)));
console.log("40 at once:", new Set(many));

const [sums] = await ledger.aggregate([{ $group: { _id: null, all: { $sum: "$taka" }, lines: { $sum: 1 } } }]).toArray();
console.log(await accounts.find().toArray(), "ledger sum", sums.all, "in", sums.lines, "lines");
await client.close();`,"Forgetting { session } on one call. This change then happens outside and is not taken back.","এক call-এ { session } ভোলা। সেই বদল বাইরে হয়, ফেরত আসে না।","What must MongoDB be for transactions?","Transaction-এর জন্য MongoDB কেমন হতে হবে?","A replica set. Atlas always is one; on your computer start it with --replSet rs0.","Replica set। Atlas সবসময় তা-ই; নিজের computer-এ --replSet rs0 দিয়ে চালান।",{"lang": "javascript", "note": ["For your computer: docker run -d -p 27017:27017 --name mg mongo:8 --replSet rs0, then once: docker exec mg mongosh --eval \"rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})\"", "নিজের computer-এ: docker run -d -p 27017:27017 --name mg mongo:8 --replSet rs0, তারপর একবার: docker exec mg mongosh --eval \"rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})\""], "check": "from node_lab import *\nnode(db=True)"}],
["The event loop, and heavy work beside it · Event loop, আর ভারী কাজ পাশে","Your code runs in one thread. A long calculation stops everybody. Put it into a worker.","আপনার code এক thread-এ চলে। লম্বা হিসাব সবাইকে থামায়। সেটা worker-এ দিন।","One man at the counter. If he begins to count ten thousand coins, the whole queue stands.","কাউন্টারে একজন। সে দশ হাজার মুদ্রা গুনতে বসলে পুরো লাইন দাঁড়িয়ে।",r`// === worker.js
import { parentPort } from "node:worker_threads";
parentPort.on("message", ({ id, to }) => {
  let primes = 0;
  next: for (let n = 2; n < to; n++) {
    for (let d = 2; d * d <= n; d++) if (n % d === 0) continue next;
    primes++;
  }
  parentPort.postMessage({ id, primes });
});
// === app.js
import { Worker } from "node:worker_threads";
import { monitorEventLoopDelay } from "node:perf_hooks";
import { setTimeout as sleep } from "node:timers/promises";

setTimeout(() => console.log("3 timer"), 0);
Promise.resolve().then(() => console.log("2 promise"));
console.log("1 normal code");
await sleep(20);

function primesHere(to) {
  let primes = 0;
  next: for (let n = 2; n < to; n++) {
    for (let d = 2; d * d <= n; d++) if (n % d === 0) continue next;
    primes++;
  }
  return primes;
}
class Pool {                                             // a few workers, each takes the next job
  #free; #waiting = []; #open = new Map(); #id = 0;
  constructor(size) {
    this.#free = Array.from({ length: size }, () => {
      const w = new Worker(new URL("./worker.js", import.meta.url));
      w.on("message", ({ id, primes }) => { this.#open.get(id)(primes); this.#open.delete(id); this.#free.push(w); this.#next(); });
      w.unref();
      return w;
    });
  }
  run(to) { return new Promise((done) => { const id = ++this.#id; this.#open.set(id, done); this.#waiting.push({ id, to }); this.#next(); }); }
  #next() { if (this.#free.length && this.#waiting.length) this.#free.pop().postMessage(this.#waiting.shift()); }
}
async function measure(name, work) {
  const delay = monitorEventLoopDelay({ resolution: 5 });
  delay.enable();
  const alive = setInterval(() => {}, 10);
  await sleep(30);
  const result = await work();
  await sleep(30);
  clearInterval(alive);
  console.log(name, result, "| others had to wait:", delay.max / 1e6 > 150 ? "long" : "hardly");
}
const pool = new Pool(2);
await measure("in the main thread", async () => primesHere(3_000_000));
await measure("in workers        ", async () => (await Promise.all([pool.run(3_000_000), pool.run(1_000_000)])).join(", "));`,"Making it async and believing it is solved. async does not make a calculation go elsewhere.","async লিখে সমাধান ভাবা। async হিসাবকে অন্য কোথাও নেয় না।","Which runs first: setTimeout 0 or a finished promise?","কোনটা আগে চলে: setTimeout 0 না শেষ হওয়া promise?","The promise. Promises come before the next round of timers.","Promise। Timer-এর পরের চক্রের আগে promise।",{"lang": "javascript", "check": "from node_lab import *\nnode()"}],
["Streams: huge files with little memory · Stream: অল্প memory-তে বিশাল file","A stream handles data piece by piece. A file of 5 GB then needs only some MB of memory.","Stream data টুকরো টুকরো সামলায়। 5 GB file-এও কয়েক MB memory লাগে।","Drinking a lake through a straw. You never have to hold the lake.","পাইপ দিয়ে হ্রদের পানি খাওয়া। পুরো হ্রদ ধরতে হয় না।",r`import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable, Transform } from "node:stream";
import { createGzip } from "node:zlib";
import { parse } from "csv-parse";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL);
const sales = client.db("shop").collection("sales");

function* lines() {                                       // makes one line after the other
  yield "no,city,taka\n";
  for (let i = 0; i < 200_000; i++) yield ${"`"}${"$"}{i},${"$"}{i % 2 ? "Dhaka" : "Khulna"},${"$"}{i % 5000 === 7 ? "oops" : i % 900}\n${"`"};
}
await pipeline(Readable.from(lines()), createWriteStream("sales.csv"));

let bad = 0;
const check = new Transform({
  objectMode: true,
  transform(row, _, done) {
    const taka = Number(row.taka);
    if (Number.isNaN(taka)) { bad++; return done(); }     // give nothing on
    done(null, { no: Number(row.no), city: row.city, taka });
  },
});
async function save(rows) {                               // the last station collects groups of 1000
  let group = [];
  for await (const row of rows) {
    if (group.push(row) === 1000) { await sales.insertMany(group, { ordered: false }); group = []; }
  }
  if (group.length) await sales.insertMany(group);
}
await pipeline(createReadStream("sales.csv"), parse({ columns: true }), check, save);
console.log("Saved", await sales.countDocuments(), "bad", bad);

async function* toCsv(docs) { for await (const d of docs) yield ${"`"}${"$"}{d.no},${"$"}{d.taka}\n${"`"}; }
await pipeline(sales.find({ city: "Dhaka" }).batchSize(1000).stream(), toCsv, createGzip(), createWriteStream("dhaka.csv.gz"));
console.log("Memory stayed under 80 MB of objects:", process.memoryUsage().heapUsed / 1e6 < 80);
await client.close();`,"Connecting streams with .pipe() alone. If one fails, the others stay open. Use pipeline.","শুধু .pipe() দিয়ে stream জোড়া। একটা ব্যর্থ হলে বাকিরা খোলা থাকে। pipeline নিন।","What is backpressure?","Backpressure কী?","The slow one says 'wait' to the fast one, so the memory does not fill up.","ধীরজন দ্রুতজনকে বলে 'দাঁড়াও', যাতে memory না ভরে।",{"lang": "javascript", "note": ["Node is allowed only 80 MB for objects here, and the file has 200,000 lines.", "এখানে Node object-এর জন্য মাত্র 80 MB পায়, আর file-এ 200,000 লাইন।"], "check": "from node_lab import *\nnode(\"--max-old-space-size=80 app.js\", db=True)"}],
["Live updates: change streams and SSE · Live update: change stream ও SSE","MongoDB tells you about each change. Server-sent events carry it into the open web page, without asking again and again.","MongoDB প্রতি বদলের খবর দেয়। Server-sent event সেটা খোলা web page-এ নেয়, বারবার জিজ্ঞেস ছাড়াই।","A newspaper boy. You need not walk to the shop every five minutes to see if there is news.","খবরের কাগজের ছেলে। পাঁচ মিনিট পরপর দোকানে গিয়ে খবর দেখতে হয় না।",r`import express from "express";
import { EventEmitter } from "node:events";
import { MongoClient } from "mongodb";

const orders = (await new MongoClient(process.env.MONGO_URL).connect()).db("shop").collection("orders");
await orders.insertMany([{ _id: 7, state: "new" }, { _id: 8, state: "new" }]);

const news = new EventEmitter().setMaxListeners(0);
async function listen(after) {                              // one for the whole app
  const changes = orders.watch([{ $match: { operationType: "update" } }], { fullDocument: "updateLookup", resumeAfter: after });
  try {
    for await (const c of changes) { after = c._id; news.emit(String(c.documentKey._id), { state: c.fullDocument.state, id: c._id._data }); }
  } catch (e) {
    console.error("connection lost, I listen again", e.message);
    setTimeout(() => listen(after), 1000);                  // goes on exactly where it stopped
  }
}
listen();

const app = express();
app.get("/orders/:id/live", async (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  const send = (data) => res.write(${"`"}data: ${"$"}{JSON.stringify(data)}\n\n${"`"});
  const show = ({ state }) => send({ state });
  news.on(req.params.id, show);                             // first listen, then read: nothing gets lost
  send({ state: (await orders.findOne({ _id: Number(req.params.id) }))?.state });
  const beat = setInterval(() => res.write(": still here\n\n"), 20_000);
  res.on("close", () => { news.off(req.params.id, show); clearInterval(beat); });
});
app.post("/orders/:id/:state", async (req, res) => {
  await orders.updateOne({ _id: Number(req.params.id) }, { $set: { state: req.params.state } });
  res.end();
});
app.listen(process.env.PORT, () => console.log("ready"));

/* In the page:
   const live = new EventSource("/orders/7/live");
   live.onmessage = (e) => (box.textContent = JSON.parse(e.data).state);      // connects again by itself */`,"One change stream for each visitor. Open one for the app and hand the news on to all.","প্রতি visitor-এর জন্য এক change stream। App-এর জন্য একটাই খুলে সবাইকে খবর দিন।","When do you need a WebSocket in place of SSE?","SSE-র বদলে WebSocket কখন লাগে?","When the page must talk back all the time: chat, games. For news from the server SSE is simpler.","পাতা সারাক্ষণ উত্তর দিলে: chat, game। Server-এর খবরের জন্য SSE সহজ।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -N localhost:3000/orders/7/live &   # the open page #! (timeout 8 curl -sN localhost:3000/orders/7/live > page.txt 2>/dev/null &) ; sleep 0.7\", \"for s in cooking riding delivered; do curl -s -X POST localhost:3000/orders/7/$s; sleep 0.3; done #! for s in cooking riding delivered; do curl -s -X POST localhost:3000/orders/7/$s; sleep 0.3; done; curl -s -X POST localhost:3000/orders/8/cooking; sleep 0.5\", \"what the page got #! cat page.txt | grep -v '^$'\", db=True)"}],
["Talking both ways: WebSocket · দুই দিকে কথা: WebSocket","A WebSocket stays open, and both sides may speak at any time. Good for chat, games and live maps.","WebSocket খোলা থাকে, দুই পাশই যখন খুশি বলতে পারে। Chat, game, live map-এ ভালো।","HTTP is a letter, a WebSocket is a phone call.","HTTP চিঠি, WebSocket phone call।",r`import http from "node:http";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
import { WebSocketServer } from "ws";

// ---- the server ----
const server = http.createServer((req, res) => res.end("hello"));
const wss = new WebSocketServer({ noServer: true, maxPayload: 1_000 });
const users = new Map([["t-asha", "asha"], ["t-rohan", "rohan"], ["t-mina", "mina"]]);

server.on("upgrade", (req, socket, head) => {
  const url = new URL(req.url, "http://x");
  const user = users.get(url.searchParams.get("ticket"));             // real life: a short ticket from your API
  if (!user) return socket.end("HTTP/1.1 401 Unauthorized\r\n\r\n");
  wss.handleUpgrade(req, socket, head, (ws) => { ws.user = user; ws.room = url.pathname; ws.alive = true; wss.emit("connection", ws); });
});
const tell = (room, data) => { for (const c of wss.clients) if (c.room === room && c.readyState === 1) c.send(JSON.stringify(data)); };

wss.on("connection", (ws) => {
  tell(ws.room, { info: ws.user + " is here" });
  ws.on("pong", () => (ws.alive = true));
  ws.on("message", (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return ws.close(1003, "send JSON"); }
    if (typeof m.text === "string" && m.text.trim()) tell(ws.room, { from: ws.user, text: m.text.slice(0, 200) });
  });
  ws.on("close", () => tell(ws.room, { info: ws.user + " left" }));
});
const beat = setInterval(() => { for (const c of wss.clients) { if (!c.alive) { c.terminate(); continue; } c.alive = false; c.ping(); } }, 15_000);
await once(server.listen(3000), "listening");

// ---- three phones ---- (WebSocket is built into Node and into every browser)
async function phone(ticket, room) {
  const ws = new WebSocket(${"`"}ws://localhost:3000/${"$"}{room}?ticket=${"$"}{ticket}${"`"});
  ws.onmessage = (e) => ticket === "t-asha" && console.log("asha sees", e.data);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error("refused")); });
  return ws;
}
const asha = await phone("t-asha", "order-7"), rohan = await phone("t-rohan", "order-7"), mina = await phone("t-mina", "order-8");
await phone("stolen", "order-7").catch((e) => console.log("wrong ticket:", e.message));
rohan.send(JSON.stringify({ text: "I am at your door" }));
mina.send(JSON.stringify({ text: "asha must not see this" }));
await sleep(50);
rohan.close();
await sleep(50);
clearInterval(beat); server.close(); for (const c of wss.clients) c.terminate();`,"No login at the connection. Check the token before you accept it, and the size of each message.","Connection-এ login নেই। নেওয়ার আগে token দেখুন, আর প্রতি message-এর মাপ।","How do you notice that a phone has gone into a tunnel?","Phone সুড়ঙ্গে ঢুকলে কীভাবে বুঝবেন?","Send a ping now and then. Who does not answer is closed.","মাঝে মাঝে ping পাঠান। উত্তর না দিলে বন্ধ।",{"lang": "javascript", "check": "from node_lab import *\nnode()"}],
["Jobs in the background · পেছনের কাজ","Slow work goes into a queue. A worker takes one job after the other and tries again if it fails.","ধীর কাজ queue-তে যায়। Worker একটার পর একটা নেয়, ব্যর্থ হলে আবার চেষ্টা করে।","In a tailor's shop you get a slip at once. The sewing happens in the back room.","দর্জির দোকানে সাথে সাথে slip পান। সেলাই হয় পেছনের ঘরে।",r`import { MongoClient } from "mongodb";
import { setTimeout as sleep } from "node:timers/promises";
const client = new MongoClient(process.env.MONGO_URL);
const jobs = client.db("shop").collection("jobs");
await jobs.createIndex({ state: 1, runAt: 1 });
await jobs.createIndex({ key: 1 }, { unique: true });

const add = (key, kind, data, waitMs = 0) =>
  jobs.updateOne({ key }, { $setOnInsert: { kind, data, state: "waiting", tries: 0, runAt: new Date(Date.now() + waitMs) } }, { upsert: true });

const take = () => jobs.findOneAndUpdate(                        // take one, nobody else can get it
  { $or: [{ state: "waiting", runAt: { $lte: new Date() } }, { state: "working", until: { $lt: new Date() } }] },
  { $set: { state: "working", until: new Date(Date.now() + 1_000) }, $inc: { tries: 1 } },
  { sort: { runAt: 1 }, returnDocument: "after" });

const sent = [];
const kinds = {
  async mail({ to }) {
    if (to === "bad@mail.test") throw new Error("no such address");
    await sleep(20);
    sent.push(to);
  },
};
async function worker(stop) {
  while (!stop.aborted) {
    const job = await take();
    if (!job) { await sleep(30); continue; }
    try {
      await kinds[job.kind](job.data);
      await jobs.updateOne({ _id: job._id, tries: job.tries }, { $set: { state: "done" } });
    } catch (e) {
      const last = job.tries >= 3;
      await jobs.updateOne({ _id: job._id }, { $set: { state: last ? "dead" : "waiting", error: e.message, runAt: new Date(Date.now() + 50 * 2 ** job.tries) } });
      console.log(${"`"}${"$"}{job.key} failed (try ${"$"}{job.tries})${"$"}{last ? ", a person must look" : ""}${"`"});
    }
  }
}
await Promise.all(Array.from({ length: 30 }, (_, i) => add("mail-" + i, "mail", { to: ${"`"}user${"$"}{i}@mail.test${"`"} })));
await add("mail-3", "mail", { to: "user3@mail.test" });                  // the same once more
await add("mail-bad", "mail", { to: "bad@mail.test" });
await jobs.insertOne({ key: "lost", kind: "mail", data: { to: "lost@mail.test" }, state: "working", tries: 1, until: new Date(0) });   // its worker died

const stop = new AbortController();
const team = [1, 2, 3].map(() => worker(stop.signal));
while (await jobs.countDocuments({ state: { $in: ["waiting", "working"] } })) await sleep(50);
stop.abort();
await Promise.all(team);
console.log("Sent", sent.length, "different", new Set(sent).size, "lost one found again:", sent.includes("lost@mail.test"));
console.log(await jobs.aggregate([{ $sortByCount: "$state" }]).toArray());
await client.close();`,"A job without a time limit. If the worker dies, the job stays 'in work' for ever.","সময়সীমা ছাড়া job। Worker মরলে job চিরকাল 'চলছে' থাকে।","Do you need a special product for this?","এর জন্য আলাদা product লাগে?","Not at first. One collection is enough. Later BullMQ with Redis, or RabbitMQ.","শুরুতে না। এক collection যথেষ্ট। পরে Redis-সহ BullMQ বা RabbitMQ।",{"lang": "javascript", "check": "from node_lab import *\nnode(db=True)"}],
["Fast answers and limits with Redis · Redis দিয়ে দ্রুত উত্তর ও সীমা","Redis keeps small things in memory, shared by all your servers: cached answers, counters, locks.","Redis ছোট জিনিস memory-তে রাখে, সব server ভাগ করে: cache করা উত্তর, counter, lock।","The board in the kitchen. All cooks see the same, and it is wiped now and then.","রান্নাঘরের board। সব রাঁধুনি একই দেখে, মাঝে মাঝে মোছা হয়।",r`import express from "express";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { createClient } from "redis";

const redis = await createClient({ url: process.env.REDIS_URL ?? "redis://localhost:6379" }).on("error", (e) => console.error(e.message)).connect();

let reads = 0, sold = 100;
async function heavyReport() { reads++; await sleep(300); return { sold }; }      // plays a slow query

async function cached(key, seconds, make) {
  for (let i = 0; i < 40; i++) {
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit);
    const me = randomUUID();
    if (await redis.set(key + ":lock", me, { NX: true, PX: 5_000 })) {               // NX: only if nobody has it
      try {
        const fresh = await make();
        await redis.set(key, JSON.stringify(fresh), { EX: seconds + Math.floor(Math.random() * 5) });
        return fresh;
      } finally {
        await redis.eval("if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) end", { keys: [key + ":lock"], arguments: [me] });
      }
    }
    await sleep(50);                                                                // another one is fetching it
  }
  return make();
}
const limit = (max, seconds) => async (req, res, next) => {
  const key = ${"`"}limit:${"$"}{req.path}:${"$"}{req.get("X-User") ?? req.ip}:${"$"}{Math.floor(Date.now() / 1000 / seconds)}${"`"};
  const [n] = await redis.multi().incr(key).expire(key, seconds).exec();
  n > max ? res.sendStatus(429) : next();
};
const app = express();
app.get("/report", async (req, res) => res.json(await cached("report", 60, heavyReport)));
app.post("/sale", async (req, res) => { sold++; await redis.del("report"); res.end(); });
app.get("/reads", (req, res) => res.send(${"`"}The slow query ran ${"$"}{reads} time${"`"}));
app.get("/search", limit(5, 60), (req, res) => res.json([]));
app.listen(process.env.PORT, () => console.log("ready"));`,"A cache without an end time. Yesterday's price lives for ever.","শেষ সময় ছাড়া cache। গতকালের দাম চিরকাল থাকে।","1000 people ask in the moment when the cache runs out. What happens?","Cache শেষ হওয়ার মুহূর্তে 1000 জন চায়। কী হয়?","All go to the database. Let one fetch, the others wait: see the lock.","সবাই database-এ যায়। একজন আনুক, বাকিরা অপেক্ষা: lock দেখুন।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"for i in $(seq 50); do curl -s localhost:3000/report & done   # all at once #! for i in $(seq 50); do curl -s -o r$i.txt localhost:3000/report & done; wait; for i in $(seq 50); do cat r$i.txt; echo; done | sort | uniq -c\", \"curl -s localhost:3000/reads\", \"curl -s -X POST localhost:3000/sale; curl -s localhost:3000/report\", \"for i in $(seq 7); do curl -s -o /dev/null -w '%{http_code} ' -H 'X-User: asha' localhost:3000/search; done; curl -s -o /dev/null -w '%{http_code}' -H 'X-User: rohan' localhost:3000/search\", redis=True)"}],
["AI in Node: answers with tools · Node-এ AI: tool-সহ উত্তর","Send the question and a list of your functions to a model. If it asks for one, you run it and send the result back.","Model-কে প্রশ্ন আর আপনার function-এর তালিকা পাঠান। সে একটা চাইলে চালিয়ে ফল ফেরত দেন।","A clever trainee on the phone who may ask you to look things up in the files.","Phone-এ চালাক শিক্ষানবিশ, যে আপনাকে file দেখে বলতে বলে।",r`import { MongoClient } from "mongodb";
import { z } from "zod";
const client = new MongoClient(process.env.MONGO_URL);
const orders = client.db("shop").collection("orders");
await orders.insertMany([{ no: 7, owner: "asha", item: "tea", state: "on the way" }, { no: 8, owner: "rohan", item: "phone", state: "packed" }]);

const tools = {
  order_state: {
    description: "Where is an order now? Gives item and state.",
    input: z.object({ no: z.int().describe("number of the order") }),
    async run({ no }, user) {
      const o = await orders.findOne({ no, owner: user });                    // the user comes from the login
      return o ? ${"`"}${"$"}{o.item} is ${"$"}{o.state}${"`"} : "no such order";
    },
  },
};
const list = Object.entries(tools).map(([name, t]) => ({ type: "function", function: { name, description: t.description, parameters: z.toJSONSchema(t.input) } }));

async function ask(question, user, maxRounds = 4) {
  const messages = [{ role: "system", content: "You help customers of a shop. Use the tools. Never guess." }, { role: "user", content: question }];
  for (let round = 0; round < maxRounds; round++) {
    const r = await fetch("http://localhost:11434/api/chat", {
      method: "POST", signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({ model: "qwen3:4b", messages, tools: list, stream: false }),
    });
    if (!r.ok) throw new Error("model says " + r.status);
    const { message } = await r.json();
    messages.push(message);
    if (!message.tool_calls?.length) return message.content;
    for (const { function: f } of message.tool_calls) {
      const tool = tools[f.name], input = tool?.input.safeParse(f.arguments);
      const result = !tool ? "unknown tool" : !input.success ? "wrong input" : await tool.run(input.data, user);
      console.log(${"`"}  tool ${"$"}{f.name}(${"$"}{JSON.stringify(f.arguments)}) -> ${"$"}{result}${"`"});
      messages.push({ role: "tool", tool_name: f.name, content: result });
    }
  }
  return "Please ask a person.";
}
console.log(await ask("Where is my order 7?", "asha"));
console.log(await ask("Where is my order 8?", "asha"));
await client.close();`,"A loop without an end. Always limit the number of rounds, and the money.","শেষহীন loop। চক্রের সংখ্যা আর টাকা সবসময় সীমিত রাখুন।","Where do you check that the user may see this order?","User এই order দেখতে পারে কি না কোথায় দেখবেন?","Inside the tool, with the logged-in user. Never in the prompt.","Tool-এর ভেতরে, login করা user দিয়ে। Prompt-এ কখনো নয়।",{"lang": "javascript", "note": ["A small stand-in plays the model, so the words are always the same. With Ollama (ollama pull qwen3:4b) the same code talks to a real one.", "ছোট বদলি model সাজে, তাই লেখা সবসময় একই। Ollama (ollama pull qwen3:4b) থাকলে একই code আসল model-এর সাথে কথা বলে।"], "check": "from node_lab import *\ns = __import__(\"fake_ollama\").start()\nnode(db=True)\ns.shutdown()"}],
  ],
  job: [
["Tests with node:test and a real MongoDB · node:test ও আসল MongoDB দিয়ে test","Node has its own test runner. Start the app on a free port and talk to it with fetch, against a real database.","Node-এর নিজের test runner আছে। খালি port-এ app চালিয়ে fetch দিয়ে কথা বলুন, আসল database-সহ।","Trying the shoes on before you buy them, not only looking at the box.","কেনার আগে জুতা পরে দেখা, শুধু বাক্স দেখা নয়।",r`// === app.js
import express from "express";

export function makeApp(db, { pay }) {                           // everything from outside comes in here
  const orders = db.collection("orders"), stock = db.collection("stock");
  const app = express().use(express.json());
  app.post("/orders", async (req, res) => {
    const { item, count } = req.body;
    const got = await stock.updateOne({ _id: item, left: { $gte: count } }, { $inc: { left: -count } });
    if (!got.modifiedCount) return res.status(409).json({ error: "sold out" });
    try {
      const receipt = await pay(count * 80);
      const { insertedId } = await orders.insertOne({ item, count, receipt, at: new Date() });
      res.status(201).json({ id: insertedId, receipt });
    } catch {
      await stock.updateOne({ _id: item }, { $inc: { left: count } });      // give it back
      res.status(502).json({ error: "payment does not work" });
    }
  });
  return app;
}
export const isLate = (order, now = Date.now()) => now - order.at.getTime() > 45 * 60_000;
// === app.test.js
import { after, before, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";
import { isLate, makeApp } from "./app.js";

describe("orders", () => {
  let client, db, server, base;
  const pay = mock.fn(async () => "R-1");
  before(async () => {
    client = await new MongoClient(process.env.MONGO_URL).connect();
    db = client.db("test_" + process.pid);
    server = makeApp(db, { pay }).listen(0);
    base = ${"`"}http://localhost:${"$"}{server.address().port}${"`"};
  });
  after(async () => { await db.dropDatabase(); await client.close(); server.close(); });
  beforeEach(async () => {
    await db.collection("orders").deleteMany({});
    await db.collection("stock").replaceOne({ _id: "tea" }, { left: 5 }, { upsert: true });
    pay.mock.resetCalls();
  });
  const order = (count) => fetch(base + "/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item: "tea", count }) });
  const left = async () => (await db.collection("stock").findOne({ _id: "tea" })).left;

  it("takes the stock and the money", async () => {
    const r = await order(2);
    assert.equal(r.status, 201);
    assert.equal((await r.json()).receipt, "R-1");
    assert.deepEqual(pay.mock.calls[0].arguments, [160]);
    assert.equal(await left(), 3);
  });
  it("20 people at once, 5 teas: exactly 5 are sold", async () => {
    const all = await Promise.all(Array.from({ length: 20 }, () => order(1)));
    assert.equal(all.filter((r) => r.status === 201).length, 5);
    assert.equal(await left(), 0);
  });
  it("gives the tea back if the payment fails", async () => {
    pay.mock.mockImplementationOnce(async () => { throw new Error("down"); });
    assert.equal((await order(2)).status, 502);
    assert.equal(await left(), 5);
  });
});

it("an order is late after 45 minutes", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-24T10:00:00Z") });
  const o = { at: new Date() };
  t.mock.timers.tick(45 * 60_000);
  assert.equal(isLate(o), false);
  t.mock.timers.tick(1);
  assert.equal(isLate(o), true);
});`,"All tests share one database without cleaning. Then they are green alone and red together.","পরিষ্কার ছাড়া সব test-এর এক database। তখন একা সবুজ, একসাথে লাল।","How do you test the time?","সময় কীভাবে test করবেন?","mock.timers moves the clock forward in the test.","mock.timers test-এ ঘড়ি এগিয়ে দেয়।",{"lang": "javascript", "check": "from node_lab import *\nnode(\"--test --test-reporter=spec\", shown=\"node --test\", db=True)"}],
["Ready for live: Docker, health, clean stop · Live-এর জন্য: Docker, health, ভদ্র থামা","A small image, a normal user, a health page, and an app that finishes its work before it goes.","ছোট image, সাধারণ user, health পাতা, আর যাওয়ার আগে কাজ শেষ করা app।","A good waiter does not leave in the middle of serving when his shift ends.","শিফট শেষ হলে ভালো waiter পরিবেশনের মাঝে চলে যায় না।",r`// === app.js
import express from "express";
import { MongoClient } from "mongodb";
import { setTimeout as sleep } from "node:timers/promises";

const client = new MongoClient(process.env.MONGO_URL, { serverSelectionTimeoutMS: 2000 });
const app = express();
let stopping = false;

app.get("/live", (req, res) => res.send("ok"));                       // am I alive?
app.get("/ready", async (req, res) => {                               // may you send customers?
  if (stopping) return res.status(503).send("stopping");
  await client.db().command({ ping: 1 }).then(() => res.send("ok"), () => res.status(503).send("no database"));
});
app.get("/slow", async (req, res) => { await sleep(1000); console.log("slow work is finished"); res.send("done"); });

const server = app.listen(process.env.PORT, () => console.log("ready"));

async function stop(why) {
  if (stopping) return;
  stopping = true;
  console.log(why + ": no new guests");
  setTimeout(() => process.exit(1), 9_000).unref();                   // emergency brake
  await new Promise((done) => server.close(done));                    // waits for open requests
  await client.close();
  console.log("all done, good bye");
}
process.on("SIGTERM", () => stop("SIGTERM"));
process.on("SIGINT", () => stop("SIGINT"));
process.on("unhandledRejection", (e) => { console.error(e); process.exitCode = 1; stop("unknown error"); });
# === Dockerfile
FROM node:26-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules node_modules
COPY . .
USER node
HEALTHCHECK --interval=10s CMD wget -qO- http://127.0.0.1:3000/live || exit 1
CMD ["node", "app.js"]
# === compose.yaml
services:
  api:
    build: .
    environment: { PORT: 3000, MONGO_URL: "mongodb://db:27017/?replicaSet=rs0" }
    ports: ["3000:3000"]
    depends_on: { db: { condition: service_healthy } }
    init: true
  db:
    image: mongo:8
    command: ["--replSet", "rs0", "--bind_ip_all"]
    volumes: ["data:/data/db"]
    healthcheck:                          # also starts the replica set the first time
      test: ["CMD", "mongosh", "--quiet", "--eval", "try { rs.status().ok } catch { rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'db:27017' }] }).ok }"]
      interval: 5s
      retries: 20
volumes: { data: {} }`,"Starting with npm start in the container. npm does not pass the stop signal on. Use node directly.","Container-এ npm start দিয়ে চালানো। npm থামার সংকেত এগিয়ে দেয় না। সরাসরি node দিন।","What does SIGTERM say?","SIGTERM কী বলে?","Please finish. After about 10 seconds Docker pulls the plug.","দয়া করে শেষ করো। প্রায় 10 সেকেন্ড পরে Docker তার টেনে নেয়।",{"lang": "javascript", "check": "from node_lab import *\nweb(\"curl -s -w ' %{http_code}' localhost:3000/ready\", \"curl -s localhost:3000/slow &   # takes one second, then we stop the app #! (curl -s localhost:3000/slow > slow.txt 2>/dev/null &); sleep 0.2\", stop=\"kill -TERM $APP\", db=True)"}],
["TypeScript without a build step · Build ছাড়াই TypeScript","Node runs .ts files directly: it simply leaves out the types. The checking is done by tsc and your editor.","Node সরাসরি .ts file চালায়: type-গুলো শুধু বাদ দেয়। যাচাই করে tsc আর আপনার editor।","Pencil notes on a plan. The builder reads them, the finished house does not need them.","নকশায় পেন্সিলের নোট। মিস্ত্রি পড়ে, তৈরি বাড়ির লাগে না।",r`// === types.ts
import { z } from "zod";

export const Order = z.object({
  no: z.int(),
  state: z.enum(["new", "paid", "sent"]),
  lines: z.array(z.object({ name: z.string(), price: z.number(), count: z.int() })),
});
export type Order = z.infer<typeof Order>;                 // one source for check and type

export type Result<T> = { ok: true; value: T } | { ok: false; why: string };
// === app.ts
import { MongoClient, type Collection } from "mongodb";
import { Order, type Result } from "./types.ts";

const client = new MongoClient(process.env.MONGO_URL!);
const orders: Collection<Order> = client.db("shop").collection<Order>("orders");

async function add(input: unknown): Promise<Result<Order>> {
  const r = Order.safeParse(input);
  if (!r.success) return { ok: false, why: r.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ") };
  await orders.insertOne({ ...r.data });
  return { ok: true, value: r.data };
}
const total = (o: Order): number => o.lines.reduce((sum, l) => sum + l.price * l.count, 0);

const next = { new: ["paid"], paid: ["sent"], sent: [] } as const satisfies Record<Order["state"], readonly Order["state"][]>;

for (const input of [{ no: 1, state: "new", lines: [{ name: "Tea", price: 80, count: 2 }] }, { no: "2", state: "payed", lines: [] }]) {
  const r = await add(input);
  if (r.ok) console.log(${"`"}Order ${"$"}{r.value.no}: ${"$"}{total(r.value)} taka, next: ${"$"}{next[r.value.state]}${"`"});
  else console.log("Refused:", r.why);                     // here TypeScript knows that there is a 'why'
}
await client.close();`,"Believing that Node checks the types. It ignores them. Run tsc --noEmit in CI.","Node type যাচাই করে ভাবা। সে এড়িয়ে যায়। CI-তে tsc --noEmit চালান।","Is a type enough to trust req.body?","req.body বিশ্বাস করতে type যথেষ্ট?","No. Types are gone when it runs. For data from outside you need Zod.","না। চলার সময় type থাকে না। বাইরের data-র জন্য Zod লাগে।",{"lang": "typescript", "check": "from node_lab import *\nnode(\"app.ts\", db=True)"}],
["Security check of your API · API-র নিরাপত্তা পরীক্ষা","Go through this list before each release. Most break-ins use one of these simple holes.","প্রতি release-এর আগে এই তালিকা দেখুন। বেশির ভাগ চুরি এই সহজ ফুটোর একটা দিয়েই হয়।","Before a holiday you walk once through the house: windows, gas, door.","ছুটিতে যাওয়ার আগে একবার পুরো বাড়ি হাঁটেন: জানালা, গ্যাস, দরজা।",r`import express from "express";
import { MongoClient } from "mongodb";
import { z } from "zod";
const db = (await new MongoClient(process.env.MONGO_URL).connect()).db("shop");
const orders = db.collection("orders"), items = db.collection("items"), users = db.collection("users");
await orders.insertMany([{ _id: 7, owner: "asha" }, { _id: 8, owner: "rohan", address: "Khulna, road 5" }]);
await items.insertMany([{ name: "Tea" }, { name: "Rice" }, { name: "secret prototype" }]);
await users.insertOne({ _id: "asha", city: "Sylhet", role: "user" });

const app = express().use(express.json({ limit: "10kb" }));              // 5. no giant bodies
app.disable("x-powered-by");
app.use((req, res, next) => {                                            // 6. what helmet does, in short
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Content-Security-Policy": "default-src 'self'", "Strict-Transport-Security": "max-age=31536000" });
  next();
});
const me = (req) => String(req.query.user);                              // real life: from the token

// 1. Is it yours?
app.get("/bad/orders/:id", async (req, res) => res.json(await orders.findOne({ _id: Number(req.params.id) })));
app.get("/orders/:id", async (req, res) => {
  const o = await orders.findOne({ _id: Number(req.params.id), owner: me(req) });
  o ? res.json(o) : res.sendStatus(404);
});
// 2. user text inside a pattern
app.get("/bad/search", async (req, res) => res.json((await items.find({ name: { $regex: req.query.q } }).toArray()).map((i) => i.name)));
app.get("/search", async (req, res) => {
  const q = z.string().min(2).max(50).parse(req.query.q);
  res.json((await items.find({ name: { $regex: RegExp.escape(q), $options: "i" } }).limit(20).toArray()).map((i) => i.name));
});
// 3. saving everything that comes
const show = async (res) => { res.json(await users.findOneAndUpdate({ _id: "asha" }, { $set: { role: "user" } }, { projection: { _id: 0 } })); };
app.post("/bad/merge", async (req, res) => { await users.updateOne({ _id: "asha" }, { $set: req.body }); await show(res); });
app.post("/merge", async (req, res) => { await users.updateOne({ _id: "asha" }, { $set: z.object({ city: z.string().max(50) }).parse(req.body) }); await show(res); });

app.use((e, req, res, next) => res.status(e instanceof z.ZodError ? 400 : e.status ?? 500).json({ error: "Not possible" }));      // 4. no details outside
app.listen(process.env.PORT, () => console.log("ready"));

/* And outside the code
   npm audit in CI, few packages, look at who makes them     secrets only in the environment
   MongoDB never open to the internet, with user and password  a user with few rights for the app
   https only, cookies httpOnly + secure + sameSite            limits for login, backup tested */`,"Trusting the id in the address. /orders/8 may belong to somebody else.","ঠিকানার id বিশ্বাস করা। /orders/8 অন্যের হতে পারে।","How often do you check your packages?","Package কত ঘন ঘন দেখবেন?","On each push: npm audit in CI, and Dependabot for the updates.","প্রতি push-এ: CI-তে npm audit, আর update-এর জন্য Dependabot।",{"lang": "javascript", "note": ["For each hole there is first the bad way (/bad/...) and then the good one.", "প্রতি ফুটোর আগে খারাপ পথ (/bad/...), তারপর ভালোটা।"], "check": "from node_lab import *\nweb(\"curl -s -w ' %{http_code}' 'localhost:3000/bad/orders/8?user=asha'\", \"curl -s -w ' %{http_code}' 'localhost:3000/orders/8?user=asha'\", \"curl -s 'localhost:3000/bad/search?q=.*'\", \"curl -s 'localhost:3000/search?q=.*'\", \"curl -s localhost:3000/bad/merge -H \\\"$J\\\" -d '{\\\"city\\\":\\\"Dhaka\\\",\\\"role\\\":\\\"admin\\\"}'\", \"curl -s localhost:3000/merge -H \\\"$J\\\" -d '{\\\"city\\\":\\\"Dhaka\\\",\\\"role\\\":\\\"admin\\\"}'\", \"curl -s -o /dev/null -w '%{http_code}' localhost:3000/merge -H \\\"$J\\\" -d \\\"$(head -c 20000 /dev/zero | tr '\\\\0' 'a')\\\"\", db=True)"}],
["Interview practice · Interview অনুশীলন","They ask about the event loop, about indexes, and about what you do when it breaks at night.","Event loop, index, আর রাতে ভাঙলে কী করেন, এসব জিজ্ঞেস করে।","A driving examiner does not ask how the motor is built. He asks what you do on ice.","Driving পরীক্ষক motor-এর গঠন জিজ্ঞেস করেন না। বরফে কী করবেন জিজ্ঞেস করেন।",r`Node has one thread. How can it serve 10,000 people?
   They mostly wait for database and network. The system does the waiting, my thread only the short work.
When is Node the wrong choice?
   Long calculations: pictures, video, big maths. Then workers, or another language for this part.
Promise.all or one after another?
   All together if they do not need each other. With 10,000 jobs in groups, or the database suffers.
MongoDB or PostgreSQL?
   Documents that are read together, changing shapes: MongoDB.
   Many relations, reports, strict money rules: PostgreSQL. Both can do the other as well, only worse.
How do you find a slow query?
   The profiler or Atlas shows it, explain("executionStats") tells why: documents read against given.
ESR rule?
   Order of the fields in an index: Equal, Sort, Range.
Embed or reference?
   Read together and limited: embed. Grows without end or shared: reference.
Two people buy the last piece?
   updateOne with the condition in the filter. modifiedCount tells who has won.
The memory grows and grows?
   Heap snapshot twice, compare. Usual reasons: a Map without an end, listeners never taken off.
What happens at SIGTERM?
   No new requests, finish the open ones, close the database, exit.`,"Naming ten packages. Explain one decision instead, with a number.","দশটা package-এর নাম বলা। বরং একটা সিদ্ধান্ত বোঝান, সংখ্যাসহ।","What do you draw for 'how does Node work'?","'Node কীভাবে চলে' জিজ্ঞেস করলে কী আঁকবেন?","One thread with a queue, and beside it the system that does the waiting.","লাইনসহ এক thread, আর পাশে system যে অপেক্ষার কাজ করে।",{"lang": "text"}],
  ],
};
