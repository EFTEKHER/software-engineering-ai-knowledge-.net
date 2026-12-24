const r = String.raw;
export default {
  basic: [
["Values, types and comparing · মান, type ও তুলনা","const for what stays, let for what changes. Compare with ===. Seven simple types, everything else is an object.","যা থাকে তার জন্য const, যা বদলায় let। তুলনা === দিয়ে। সাতটা সহজ type, বাকি সব object।","Labelled jars. const glues the label on for good.","Label লাগানো বয়াম। const label চিরকালের জন্য আঠা দিয়ে লাগায়।",r`const name = "Asha";
let cups = 3;
cups += 1;
console.log(${"`"}${"$"}{name} drinks ${"$"}{cups} cups${"`"}, typeof name, typeof cups, typeof undefined);

console.log("0" == false, "0" === false, null == undefined, NaN === NaN, Number.isNaN(NaN));
console.log(0.1 + 0.2, (0.1 + 0.2).toFixed(2), 7 % 3, 2 ** 10, Math.trunc(-3.7));
console.log(Number("12.5"), Number("12 taka"), parseInt("12 taka"), Number(""), "5" * "2", "5" + 2);

for (const v of [0, "", null, undefined, NaN, [], {}, "0"]) console.log(JSON.stringify(v) ?? "undefined", "->", v ? "counts as true" : "counts as false");

const user = { address: null };
console.log(user.address?.city ?? "no city", 0 || 10, 0 ?? 10);
console.log(9007199254740993, 9007199254740993n, 1_000_000);`,"Using == . It changes types secretly: \"0\" == false is true.","== ব্যবহার। এটা গোপনে type বদলায়: \"0\" == false সত্যি।","What is the difference between null and undefined?","null আর undefined-এ পার্থক্য কী?","undefined: nobody has given a value yet. null: somebody deliberately said \"nothing\".","undefined: কেউ এখনো মান দেয়নি। null: কেউ ইচ্ছা করে বলেছে \"কিছু নেই\"।",{"lang": "javascript"}],
["Functions and what they remember · Function ও তাদের স্মৃতি","A function is a value like a number: you can store it, hand it over, and give it back. It remembers the variables around it.","Function সংখ্যার মতোই মান: রাখা যায়, দেওয়া যায়, ফেরত দেওয়া যায়। চারপাশের variable মনে রাখে।","A money box with a slot. You can put in and ask, but not reach inside.","ফুটোওয়ালা মাটির bank। টাকা ঢোকানো যায়, জিজ্ঞেস করা যায়, হাত ঢোকানো যায় না।",r`function bill(taka, { vat = 0.15, tip = 0 } = {}) { return Math.round(taka * (1 + vat) + tip); }
const double = (n) => n * 2;
console.log(bill(100), bill(100, { tip: 20 }), double(21));

function moneyBox(start = 0) {
  let inside = start;                                   // nobody outside can reach this
  return { put: (n) => (inside += n), look: () => inside };
}
const asha = moneyBox(50), babul = moneyBox();
asha.put(25); babul.put(5);
console.log(asha.look(), babul.look(), asha.inside);

const compose = (...steps) => (x) => steps.reduce((v, f) => f(v), x);
const slug = compose((s) => s.trim(), (s) => s.toLowerCase(), (s) => s.replaceAll(" ", "-"));
console.log(slug("  My First Blog Post "));

const remember = (f) => { const seen = new Map(); return (n) => seen.has(n) ? seen.get(n) : (seen.set(n, f(n)), seen.get(n)); };
let calls = 0;
const slow = remember((n) => { calls++; return n * n; });
console.log(slow(9), slow(9), slow(9), "calculated", calls, "time");

console.log(typeof later, later()); function later() { return "functions with a name may stand below"; }`,"Calling instead of handing over: setTimeout(save(), 1000) runs at once. Write setTimeout(save, 1000).","দেওয়ার বদলে ডেকে ফেলা: setTimeout(save(), 1000) সাথে সাথে চলে। লিখুন setTimeout(save, 1000)।","What is a closure?","Closure কী?","A function together with the variables that it still sees, even when the outer function has long finished.","Function আর তার দেখা variable একসাথে, বাইরের function শেষ হয়ে গেলেও।",{"lang": "javascript"}],
["Lists and objects · তালিকা ও object","map changes each one, filter picks, reduce makes one out of all. Objects.groupBy sorts into boxes.","map প্রতিটা বদলায়, filter বাছে, reduce সব থেকে এক বানায়। Object.groupBy বাক্সে ভাগ করে।","A conveyor belt with stations: wash, sort out, pack.","Station-ওয়ালা conveyor belt: ধোয়া, বাছা, প্যাক।",r`const orders = [
  { id: 1, who: "Asha", city: "Dhaka", taka: 900, paid: true },
  { id: 2, who: "Babul", city: "Sylhet", taka: 120, paid: false },
  { id: 3, who: "Chan", city: "Dhaka", taka: 450, paid: true },
  { id: 4, who: "Asha", city: "Dhaka", taka: 60, paid: true },
];

console.log(orders.filter((o) => o.paid).map((o) => o.taka).reduce((a, b) => a + b, 0));
console.log(orders.toSorted((a, b) => b.taka - a.taka).map((o) => o.who).join(" > "));
console.log([10, 9, 1].sort(), [10, 9, 1].toSorted((a, b) => a - b));
console.log(orders.find((o) => o.taka > 400).who, orders.some((o) => !o.paid), orders.every((o) => o.taka > 0), orders.at(-1).id);

const perCity = Object.groupBy(orders, (o) => o.city);
for (const [city, list] of Object.entries(perCity)) console.log(city, list.length, "orders");

const { who, taka: price, note = "no note" } = orders[1];
console.log(who, price, note);
const changed = orders.map((o) => (o.id === 2 ? { ...o, paid: true } : o));       // the old list stays as it was
console.log(orders[1].paid, changed[1].paid);

const names = new Set(orders.map((o) => o.who)), stock = new Map([["rice", 5]]);
stock.set("tea", 2);
console.log([...names], names.has("Chan"), stock.get("tea"), names.union(new Set(["Dina"])).size);
const deep = structuredClone(orders); deep[0].who = "X"; console.log(orders[0].who);`,"sort() on numbers without a function. It sorts like words: 10 comes before 9.","Function ছাড়া সংখ্যায় sort()। শব্দের মতো সাজায়: 10 আসে 9-এর আগে।","sort or toSorted?","sort, না toSorted?","sort changes the list itself, toSorted gives a new one. In React and with shared data take the new one.","sort তালিকাটাই বদলায়, toSorted নতুন দেয়। React আর ভাগ করা data-য় নতুনটা নিন।",{"lang": "javascript"}],
["Text, dates and Bangla numbers · লেখা, তারিখ ও বাংলা সংখ্যা","Intl writes money, dates and lists the way people in that country read them. You need no library for it.","Intl টাকা, তারিখ আর তালিকা সেই দেশের মানুষের মতো করে লেখে। কোনো library লাগে না।","A translator who also knows how one writes prices there.","অনুবাদক, যে সেখানে দাম কীভাবে লেখে তাও জানে।",r`const text = "  Rice 5kg, Tea 250g, Oil 2l ";
console.log(text.trim().split(", ").map((x) => x.split(" ")[0]));
console.log("ID-7".padStart(8, "."), "ha".repeat(3), "Dhaka".at(-1), "a,b".includes(","));
console.log([..."চাঁদ"].length, [...new Intl.Segmenter("bn").segment("চাঁদ")].map((s) => s.segment));

const taka = new Intl.NumberFormat("bn-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 });
console.log(taka.format(1234567), "|", new Intl.NumberFormat("en-IN").format(1234567));

const day = new Date("2026-12-24T18:30:00Z");
const show = (lang, options) => new Intl.DateTimeFormat(lang, { timeZone: "Asia/Dhaka", ...options }).format(day);
console.log(show("en-GB", { dateStyle: "full" }), "|", show("bn-BD", { dateStyle: "long", timeStyle: "short" }));

const ago = new Intl.RelativeTimeFormat("bn", { numeric: "auto" });
console.log(ago.format(-1, "day"), "|", ago.format(3, "week"));
console.log(new Intl.ListFormat("en").format(["rice", "tea", "oil"]), "|", ["ঢাকা", "আম", "কলা"].toSorted(new Intl.Collator("bn").compare).join(" "));

const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 86_400_000);
console.log(days("2026-12-24", "2027-01-01"), "days until the new year");

console.log("01711-111111 or 01822222222".match(/01\d{3}-?\d{6}/g), "2026-12-24".replace(/(\d+)-(\d+)-(\d+)/, "$3.$2.$1"));`,"Counting months from 1. In Date January is 0. Write dates as text: \"2026-12-24\".","মাস 1 থেকে গোনা। Date-এ জানুয়ারি 0। তারিখ লেখা দিয়ে দিন: \"2026-12-24\"।","Why does a date sometimes jump by a day?","তারিখ মাঝে মাঝে একদিন সরে কেন?","\"2026-12-24\" means midnight in London. Always say the time zone when you print.","\"2026-12-24\" মানে London-এর মধ্যরাত। Print-এর সময় time zone বলে দিন।",{"lang": "javascript"}],
["Mistakes: throw and catch · ভুল: throw ও catch","throw says \"I cannot do that\". catch decides what happens next. finally tidies up in any case.","throw বলে \"আমি পারছি না\"। catch ঠিক করে এরপর কী হবে। finally সব অবস্থায় গোছায়।","A circuit breaker. Better a dark room than a fire.","Circuit breaker। আগুনের চেয়ে অন্ধকার ঘর ভালো।",r`class ShopError extends Error {
  constructor(message, { field, cause } = {}) {
    super(message, { cause });
    this.name = "ShopError";
    this.field = field;
  }
}

function readOrder(text) {
  let data;
  try { data = JSON.parse(text); } catch (cause) { throw new ShopError("This is no JSON", { cause }); }
  if (!Number.isInteger(data.count) || data.count < 1) throw new ShopError("Count must be 1 or more", { field: "count" });
  return data;
}

for (const text of ['{"count": 3}', '{"count": -1}', "{oops", '{"count": "3"}']) {
  try {
    console.log("ok", readOrder(text).count);
  } catch (e) {
    if (!(e instanceof ShopError)) throw e;                       // foreign mistakes go on upwards
    console.log(${"`"}${"$"}{e.name}: ${"$"}{e.message}${"`"}, e.field ?? "", e.cause ? ${"`"}(because: ${"$"}{e.cause.name})${"`"} : "");
  }
}

function withFile(work) {
  console.log("open");
  try { return work(); } finally { console.log("close, always"); }
}
console.log(withFile(() => "done"));
try { withFile(() => null.x); } catch (e) { console.log(e.name); }

const attempt = (f) => { try { return [f(), null]; } catch (e) { return [null, e.message]; } };
console.log(attempt(() => readOrder('{"count": 0}')));`,"An empty catch {}. The mistake disappears, and you search for two days.","খালি catch {}। ভুল হারিয়ে যায়, আর আপনি দুই দিন খোঁজেন।","When do I throw, when do I return null?","কখন throw, কখন null?","Null if \"not found\" is normal. Throw if the caller must not go on.","\"পাওয়া যায়নি\" স্বাভাবিক হলে null। ডাকা function-এর এগোনো চলবে না হলে throw।",{"lang": "javascript"}],
  ],
  mid: [
["Classes and this · Class ও this","this is the object in front of the dot. If you hand over a method alone, this is lost. # makes fields truly private.","this হলো dot-এর আগের object। Method একা দিলে this হারায়। # দিলে ঘর সত্যি private।","\"My house\": the words mean something else, depending on who says them.","\"আমার বাড়ি\": কে বলছে তার উপর মানে বদলায়।",r`class Account {
  #taka = 0;                                             // outside nobody can touch this
  static count = 0;
  constructor(owner) { this.owner = owner; Account.count++; }
  get balance() { return this.#taka; }
  pay(taka) {
    if (!(taka > 0)) throw new RangeError("only positive sums");
    this.#taka += taka;
    return this;                                          // so calls can be chained
  }
  toJSON() { return { owner: this.owner, taka: this.#taka }; }
}
class Savings extends Account {
  constructor(owner, rate) { super(owner); this.rate = rate; }
  year() { return this.pay(Math.round(this.balance * this.rate)); }
}

const a = new Savings("Asha", 0.08).pay(1000);
a.year().year();
console.log(a.balance, JSON.stringify(a), Account.count, a instanceof Account);
console.log("may I write the balance?", Reflect.set(a, "balance", 1_000_000), "| still", a.balance);

const lost = a.pay;
try { lost(5); } catch (e) { console.log("this is lost:", e.name); }
const bound = a.pay.bind(a), arrow = (n) => a.pay(n);
bound(1); arrow(1); console.log(a.balance);

const cart = { items: ["tea"], names() { return this.items.map((x) => ${"`"}${"$"}{x} of ${"$"}{this.items.length}${"`"}); } };   // the arrow keeps this
console.log(cart.names());
console.log(Object.getPrototypeOf(a) === Savings.prototype, Object.hasOwn(a, "rate"), Object.hasOwn(a, "year"));`,"button.onclick = cart.add. The cart is lost. Write () => cart.add().","button.onclick = cart.add। cart হারায়। লিখুন () => cart.add()।","Do I need classes at all?","Class কি আদৌ লাগে?","Often functions and simple objects are enough. A class pays when data and rules belong firmly together.","প্রায়ই function আর সাধারণ object-ই যথেষ্ট। Data আর নিয়ম শক্তভাবে একসাথে থাকলে class কাজে আসে।",{"lang": "javascript"}],
["Waiting well: promises · ভালোভাবে অপেক্ষা: promise","A promise is a receipt for something that comes later. await waits for it without freezing the page.","Promise হলো পরে আসা জিনিসের রসিদ। await পাতা না জমিয়ে অপেক্ষা করে।","A buzzer in the restaurant. You sit down and talk until it buzzes.","Restaurant-এর buzzer। না বাজা পর্যন্ত বসে গল্প করেন।",r`const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
async function ask(shop, ms, price) { await sleep(ms); if (price == null) throw new Error(${"`"}${"$"}{shop} is closed${"`"}); return { shop, price }; }
const about = (t) => Math.round((Date.now() - t) / 50) * 50;

let t = Date.now();
await ask("A", 50, 90); await ask("B", 50, 80);
console.log("one after the other:", about(t), "ms");

t = Date.now();
const [a, b] = await Promise.all([ask("A", 50, 90), ask("B", 50, 80)]);
console.log("together:", about(t), "ms, cheapest", Math.min(a.price, b.price));

const all = await Promise.allSettled([ask("A", 5, 90), ask("C", 5), ask("B", 5, 80)]);
console.log(all.map((r) => r.value?.price ?? r.reason.message));
console.log("first good one:", (await Promise.any([ask("C", 1), ask("B", 10, 80), ask("A", 30, 90)])).shop);

async function limited(jobs, n) {                          // at most n at the same time
  const results = [], queue = jobs.entries();
  let busy = 0, most = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    for (const [i, job] of queue) { most = Math.max(most, ++busy); results[i] = await job(); busy--; }
  }));
  return { results, most };
}
console.log(await limited([1, 2, 3, 4, 5].map((n) => () => sleep(5).then(() => n * n)), 2));

async function retry(work, times = 3, wait = 5) {
  for (let i = 1; ; i++) try { return await work(i); } catch (e) { if (i >= times) throw e; await sleep(wait * 2 ** i); }
}
console.log(await retry((i) => { if (i < 3) throw new Error("busy"); return ${"`"}worked at try ${"$"}{i}${"`"}; }));

const stop = new AbortController();
setTimeout(() => stop.abort(new Error("the user has left")), 10);
await new Promise((_, no) => stop.signal.addEventListener("abort", () => no(stop.signal.reason))).catch((e) => console.log(e.message));`,"await in a loop although the steps do not depend on each other. Ten times 1 second instead of once.","ধাপ একে অন্যের উপর নির্ভর না করলেও loop-এ await। একবার 1 সেকেন্ডের বদলে দশবার।","all, allSettled, any, race?","all, allSettled, any, race?","All or nothing / all with their result / the first success / the first finished one.","সব অথবা কিছু না / সবার ফলসহ / প্রথম সফল / প্রথম শেষ হওয়া।",{"lang": "javascript"}],
["What runs when: the event loop · কখন কী চলে: event loop","JavaScript does one thing at a time. First the running code, then all promises, then one timer, then the page is drawn.","JavaScript একবারে এক কাজ করে। আগে চলমান code, তারপর সব promise, তারপর এক timer, তারপর পাতা আঁকা।","One cook. He finishes the dish in hand, then does the notes on his board, then he takes the next order.","এক বাবুর্চি। হাতের রান্না শেষ করে, তারপর board-এর note, তারপর পরের order।",r`const order = [];
setTimeout(() => order.push("5 timer"), 0);
Promise.resolve().then(() => order.push("3 promise")).then(() => order.push("4 promise after it"));
order.push("1 normal code");
queueMicrotask(() => order.push("3b microtask"));
order.push("2 still normal code");
await new Promise((r) => setTimeout(r, 5));
console.log(order.join("\n"));

for (var i = 0, old = []; i < 3; i++) old.push(() => i);
for (let j = 0, good = []; j < 3; j++) { good.push(() => j); if (j === 2) console.log("var:", old.map((f) => f()), "let:", good.map((f) => f())); }

const pause = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));
let clicks = 0; const click = setInterval(() => clicks++, 1);
const busy = (ms) => { const end = performance.now() + ms; while (performance.now() < end); };
busy(40); console.log("one long block, clicks served:", clicks);
for (let k = 0; k < 8; k++) { busy(5); await pause(); await new Promise((r) => setTimeout(r)); }
clearInterval(click); console.log("cut into pieces, clicks served:", clicks > 0 ? "yes" : "no");`,"A long loop. For three seconds no click works. Cut it up or give it to a worker.","লম্বা loop। তিন সেকেন্ড কোনো click কাজ করে না। ভাগ করুন বা worker-কে দিন।","Is setTimeout(f, 0) immediately?","setTimeout(f, 0) কি সাথে সাথে?","No. As soon as everything before it is done, promises included.","না। আগের সব শেষ হলে, promise-সহ।",{"lang": "javascript"}],
["Generators and lazy lists · Generator ও অলস তালিকা","function* gives one value and pauses. So lists may be endless, and nothing is calculated that nobody wants.","function* এক মান দিয়ে থামে। তাই তালিকা অসীম হতে পারে, আর কেউ না চাইলে কিছু হিসাব হয় না।","A ticket machine. It prints the next number only when somebody presses.","টিকিট machine। কেউ চাপলে তবেই পরের number ছাপে।",r`function* numbers(from = 1) { while (true) yield from++; }
console.log(numbers().filter((n) => n % 7 === 0).map((n) => n * n).take(4).toArray());

function* tree(folder, depth = 0) {
  yield "  ".repeat(depth) + folder.name;
  for (const f of folder.inside ?? []) yield* tree(f, depth + 1);
}
console.log([...tree({ name: "shop", inside: [{ name: "src", inside: [{ name: "app.js" }] }, { name: "README.md" }] })].join("\n"));

const page = async (n) => ({ items: n > 3 ? [] : [n * 10, n * 10 + 1], more: n < 3 });      // stands for fetch(${"`"}/api?page=${"$"}{n}${"`"})
let asked = 0;
async function* allItems() { for (let n = 1, more = true; more; n++) { asked++; const p = await page(n); more = p.more; yield* p.items; } }
for await (const item of allItems()) { if (item > 20) { console.log("found", item, "after", asked, "pages"); break; } }

class Week { *[Symbol.iterator]() { yield* ["Sat", "Sun", "Mon"]; } }
console.log([...new Week()], Math.max(...new Set([3, 9, 4])));

function* shopTill() { let sum = 0; while (true) { const n = yield sum; if (n === undefined) return ${"`"}receipt: ${"$"}{sum}${"`"}; sum += n; } }
const till = shopTill(); till.next(); till.next(50); till.next(30); console.log(till.next().value);`,"Turning an endless generator into an array with [...x]. It never ends. Use take first.","অসীম generator-কে [...x] দিয়ে array বানানো। কখনো শেষ হয় না। আগে take দিন।","Where do I meet this in real life?","আসল জীবনে কোথায় পাই?","Reading an API page by page, or a huge file line by line, with for await.","API পাতা ধরে বা বিশাল file লাইন ধরে পড়া, for await দিয়ে।",{"lang": "javascript"}],
["Clicks: one listener for many · Click: অনেকের জন্য এক listener","Events bubble upwards. So one listener on the list is enough, also for entries that come later.","Event উপরের দিকে ওঠে। তাই তালিকায় এক listener-ই যথেষ্ট, পরে আসা জিনিসের জন্যও।","The doorman of a house. He receives all letters, nobody needs his own postman.","বাড়ির দারোয়ান। সব চিঠি তিনি নেন, সবার আলাদা ডাকপিয়ন লাগে না।",r`<style>
  li { display: flex; gap: 8px; align-items: center; padding: 6px 0; list-style: none } ul { padding: 0 }
  .done span { text-decoration: line-through; opacity: .5 } li span { flex: 1 }
</style>
<form id="form"><input name="text" placeholder="What to buy?" required aria-label="New item"> <button>Add</button></form>
<ul id="list"></ul>
<p id="sum" role="status"></p>
<template id="row"><li><span></span><button data-do="done">✓</button><button data-do="remove">✕</button></li></template>

<script>
  const $ = (s) => document.querySelector(s);
  let items = [{ id: 1, text: "Rice", done: false }, { id: 2, text: "<b>Tea</b>", done: true }];

  function draw() {
    $("#list").replaceChildren(...items.map((item) => {
      const li = $("#row").content.cloneNode(true).firstElementChild;
      li.dataset.id = item.id;
      li.classList.toggle("done", item.done);
      li.querySelector("span").textContent = item.text;
      return li;
    }));
    $("#sum").textContent = ${"`"}${"$"}{items.filter((i) => !i.done).length} of ${"$"}{items.length} still to buy${"`"};
  }

  $("#list").addEventListener("click", (event) => {            // the only listener, for all rows
    const button = event.target.closest("[data-do]");
    if (!button) return;
    const id = +button.closest("li").dataset.id;
    items = button.dataset.do === "remove" ? items.filter((i) => i.id !== id) : items.map((i) => (i.id === id ? { ...i, done: !i.done } : i));
    draw();
  });

  $("#form").addEventListener("submit", (event) => {
    event.preventDefault();
    items = [...items, { id: Date.now(), text: new FormData(event.target).get("text").trim(), done: false }];
    event.target.reset();
    draw();
  });
  draw();
</script>`,"Building HTML with text from users: innerHTML += name. Use textContent or a template.","User-এর লেখা দিয়ে HTML বানানো: innerHTML += name। textContent বা template নিন।","What does closest do?","closest কী করে?","Goes from the clicked thing upwards until something fits. So the click may also hit the icon inside the button.","Click করা জিনিস থেকে উপরে যায় যতক্ষণ না মেলে। তাই button-এর ভেতরের icon-এ click হলেও চলে।",{"lang": "html", "live": "html", "h": 330}],
  ],
  adv: [
["A page that talks to a server · Server-এর সাথে কথা বলা পাতা","Four states: waiting, data, empty, error. Whoever draws all four has a page that never looks broken.","চার অবস্থা: অপেক্ষা, data, খালি, error। চারটাই আঁকলে পাতা কখনো ভাঙা দেখায় না।","A waiter who also comes when the kitchen has nothing: \"sorry, sold out\".","রান্নাঘরে কিছু না থাকলেও আসে এমন waiter: \"দুঃখিত, শেষ\"।",r`<style>input { width: 100% } .gray { color: #667 } .bad { color: #b3261e } li { padding: 3px 0 }</style>
<label>Search <input id="q" placeholder="try: tea, x, error"></label>
<div id="result" aria-live="polite"></div>

<script>
  // Stands for a real server: slow, and sometimes broken
  const goods = ["Tea", "Green tea", "Rice", "Oil", "Steak", "Soap"];
  const fetchFake = (url, { signal }) => new Promise((done, no) => {
    const q = new URL(url, "https://shop.example").searchParams.get("q");
    const t = setTimeout(() => done({ ok: q !== "error", status: q === "error" ? 500 : 200, json: async () => goods.filter((g) => g.toLowerCase().includes(q)) }), 150 + Math.random() * 400);
    signal.addEventListener("abort", () => { clearTimeout(t); no(signal.reason); });
  });

  const box = document.querySelector("#result");
  const say = (text, kind = "") => box.replaceChildren(Object.assign(document.createElement("p"), { textContent: text, className: kind }));
  let running;

  async function search(q) {
    running?.abort();                                          // the old question is no longer interesting
    if (!q) return say("Type something.", "gray");
    running = new AbortController();
    say("One moment ...", "gray");
    try {
      const signal = AbortSignal.any([running.signal, AbortSignal.timeout(5000)]);
      const r = await fetchFake("/api/goods?" + new URLSearchParams({ q }), { signal });
      if (!r.ok) throw new Error(${"`"}Server says ${"$"}{r.status}${"`"});
      const list = await r.json();
      if (!list.length) return say(${"`"}Nothing found for "${"$"}{q}".${"`"});
      const ul = document.createElement("ul");
      ul.append(...list.map((x) => Object.assign(document.createElement("li"), { textContent: x })));
      box.replaceChildren(ul);
    } catch (e) {
      if (e.name !== "AbortError") say(e.message + ". Please try again.", "bad");
    }
  }

  const later = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(f, ms, ...a); }; };
  document.querySelector("#q").addEventListener("input", later((e) => search(e.target.value.trim().toLowerCase()), 250));
  search("tea");
</script>`,"fetch does not throw on 404 or 500. Always check response.ok.","404 বা 500-এ fetch error দেয় না। সব সময় response.ok দেখুন।","Why cancel old searches?","পুরোনো খোঁজ বাতিল কেন?","The answer for \"te\" may arrive after the one for \"tea\" and overwrite it.","\"te\"-র উত্তর \"tea\"-র পরে এসে তার উপর লিখতে পারে।",{"lang": "html", "live": "html", "h": 330}],
["Storage in the browser · Browser-এ রাখা","localStorage for small settings, IndexedDB for real data, the address for what one wants to share.","ছোট setting-এ localStorage, আসল data-য় IndexedDB, আর ভাগ করার জিনিস ঠিকানায়।","A notepad, a filing cabinet, and a postcard.","Notepad, ফাইল আলমারি, আর postcard।",r`<style>button { margin: 4px 4px 4px 0 } pre { background: #f2f5f8; padding: 10px; border-radius: 8px; white-space: pre-wrap }</style>
<button id="sell">Sell a tea</button> <button id="forget">Forget all</button>
<pre id="out">Opening ...</pre>

<script type="module">
  // A small helper: IndexedDB speaks in events, we want promises
  const wait = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

  async function openDb() {
    const r = indexedDB.open("shop", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("sales", { keyPath: "id", autoIncrement: true }).createIndex("day", "day");
    return wait(r);
  }
  // In a closed frame there is no IndexedDB. Then we remember in memory
  const memory = (() => { let rows = []; return { add: async (x) => void rows.push(x), day: async (d) => rows.filter((r) => r.day === d), clear: async () => void (rows = []), where: "memory" }; })();
  const store = await openDb().then((db) => {
    const table = (mode) => db.transaction("sales", mode).objectStore("sales");
    return { add: (x) => wait(table("readwrite").add(x)), day: (d) => wait(table("readonly").index("day").getAll(d)), clear: () => wait(table("readwrite").clear()), where: "IndexedDB" };
  }).catch(() => memory);

  const today = new Date().toISOString().slice(0, 10), out = document.querySelector("#out");
  async function show() {
    const rows = await store.day(today);
    out.textContent = ${"`"}Stored in: ${"$"}{store.where}\nSales today: ${"$"}{rows.length}\nTogether: ${"$"}{rows.reduce((s, r) => s + r.taka, 0)} taka${"`"};
  }
  document.querySelector("#sell").onclick = async () => { await store.add({ day: today, what: "tea", taka: 15 }); show(); };
  document.querySelector("#forget").onclick = async () => { await store.clear(); show(); };
  show();
</script>`,"Keeping tokens or secrets in localStorage. Each script on the page can read them.","localStorage-এ token বা গোপন কিছু। পাতার প্রতি script তা পড়তে পারে।","How much fits in?","কতটা ধরে?","localStorage about 5 MB of text. IndexedDB often some gigabytes, but the browser may clear it up.","localStorage-এ প্রায় 5 MB লেখা। IndexedDB-তে প্রায়ই কয়েক GB, কিন্তু browser মুছে দিতে পারে।",{"lang": "html", "live": "html", "h": 300}],
["Fast and without leaks · দ্রুত ও ফুটো ছাড়া","Measure first. Avoid work in loops, forget what is no longer needed, and give heavy work to another thread.","আগে মাপুন। Loop-এ কাজ কমান, দরকার ফুরালে ভুলে যান, ভারী কাজ অন্য thread-কে দিন।","A kitchen in which one looks for the salt anew for each dish. Better put it on the table.","যে রান্নাঘরে প্রতি পদে নতুন করে লবণ খোঁজে। টেবিলে রাখাই ভালো।",r`const n = 20_000, ids = Array.from({ length: n }, (_, i) => i * 7 % n), wanted = ids.slice(0, 4000).map((x) => x + 1);
const time = (f) => { const t = performance.now(); const r = f(); return [r, performance.now() - t]; };
const [r1, t1] = time(() => wanted.filter((x) => ids.includes(x)).length);
const [r2, t2] = time(() => { const s = new Set(ids); return wanted.filter((x) => s.has(x)).length; });
console.log("same result:", r1 === r2, "| Set is faster:", t2 < t1);

class Cache {                                              // forgets the entry not used for longest
  #m = new Map(); constructor(max) { this.max = max; }
  get(k) { if (!this.#m.has(k)) return; const v = this.#m.get(k); this.#m.delete(k); this.#m.set(k, v); return v; }
  set(k, v) { this.#m.delete(k); this.#m.set(k, v); if (this.#m.size > this.max) this.#m.delete(this.#m.keys().next().value); }
  get keys() { return [...this.#m.keys()]; }
}
const c = new Cache(3); for (const k of ["a", "b", "c"]) c.set(k, 1); c.get("a"); c.set("d", 1);
console.log("b was not used for longest:", c.keys);

const notes = new WeakMap(); let person = { name: "Asha" };
notes.set(person, "likes tea"); console.log(notes.get(person), "| disappears together with the person");

function every(ms, f) { const stop = new AbortController(); const t = setInterval(f, ms); stop.signal.addEventListener("abort", () => clearInterval(t)); return stop; }
let ticks = 0; const clock = every(2, () => ticks++);
await new Promise((r) => setTimeout(r, 30)); clock.abort(); const at = ticks;
await new Promise((r) => setTimeout(r, 20)); console.log("clock really stopped:", ticks === at);

const work = ${"`"}onmessage = (e) => { let s = 0; for (let i = 0; i < e.data; i++) s += i; postMessage(s); }${"`"};
console.log(typeof Worker === "undefined" ? "no Worker here" : "page stays free, the worker says " + await new Promise((ok) => { const w = new Worker(URL.createObjectURL(new Blob([work]))); w.onmessage = (e) => { ok(e.data); w.terminate(); }; w.postMessage(1e6); }));`,"includes in a loop over a large list: 10,000 times 10,000. A Set makes it 10,000.","বড় তালিকায় loop-এর ভেতরে includes: 10,000 গুণ 10,000। Set দিলে 10,000।","What is a memory leak in JavaScript?","JavaScript-এ memory leak কী?","Something that nobody needs but that still hangs on something: listeners, timers, a Map that only grows.","কারও লাগে না, তবু কোথাও ঝুলে আছে: listener, timer, শুধু বাড়তে থাকা Map।",{"lang": "javascript"}],
["Security in the browser · Browser-এ নিরাপত্তা","Text from users is never HTML. A strict policy (CSP) stops scripts that slipped in anyway.","User-এর লেখা কখনো HTML নয়। কড়া নিয়ম (CSP) তবু ঢুকে পড়া script থামায়।","Letters are read out in the office, but nobody carries out orders that stand in them.","অফিসে চিঠি পড়া হয়, কিন্তু চিঠির ভেতরের আদেশ কেউ পালন করে না।",r`<style>.box { border: 1px solid #cbd6dd; padding: 8px; border-radius: 8px; margin: 6px 0 }</style>
<meta http-equiv="Content-Security-Policy" content="img-src 'none'; connect-src 'none'">
<div class="box" id="safe"></div>
<div class="box" id="links"></div>
<div class="box" id="messages"></div>

<script>
  const comment = 'Nice shop! <img src=x onerror="document.title=1">';
  const $ = (id) => document.getElementById(id);

  $("safe").textContent = comment;                            // stays text

  function safeLink(text, url) {
    const a = document.createElement("a");
    a.textContent = text;
    const ok = URL.canParse(url) && ["https:", "http:", "mailto:"].includes(new URL(url).protocol);
    if (ok) { a.href = url; a.rel = "noopener noreferrer"; a.target = "_blank"; }
    a.append(ok ? " (allowed)" : " (refused)");
    return a;
  }
  $("links").append(safeLink("My site", "https://asha.example"), document.createElement("br"), safeLink("Click me", "javascript:alert(1)"));

  // Messages from other windows: first look who is speaking
  const FRIENDS = new Set(["https://pay.example"]);
  function receive(event) {
    const text = !FRIENDS.has(event.origin) ? "ignored, comes from " + event.origin
      : typeof event.data?.taka !== "number" ? "ignored, wrong form" : ${"`"}paid: ${"$"}{event.data.taka}${"`"};
    $("messages").append(text, document.createElement("br"));
  }
  receive({ origin: "https://evil.example", data: { taka: 1 } });
  receive({ origin: "https://pay.example", data: "hello" });
  receive({ origin: "https://pay.example", data: { taka: 120 } });
</script>`,"Checking only in the browser. Anybody can send a request without your page. The server checks again.","শুধু browser-এ যাচাই। আপনার পাতা ছাড়াই যে কেউ request পাঠাতে পারে। Server আবার যাচাই করে।","What about links from users?","User-এর দেওয়া link?","Allow only http and https. \"javascript:\" in a link would run as code.","শুধু http আর https ছাড়ুন। Link-এ \"javascript:\" code হয়ে চলত।",{"lang": "html", "live": "html", "h": 300}],
["Modules and tidy projects · Module ও গোছানো project","One file, one task. export shows, import fetches. Rules live apart from the page, so they can be tested.","এক file, এক কাজ। export দেখায়, import আনে। নিয়ম পাতা থেকে আলাদা, তাই test করা যায়।","A toolbox with compartments instead of one big bag.","এক বড় থলের বদলে খোপওয়ালা toolbox।",r`// === money.js
export const VAT = 0.15;
export const withVat = (taka) => Math.round(taka * (1 + VAT));
export default function format(taka, lang = "en-BD") { return new Intl.NumberFormat(lang).format(taka) + " taka"; }

// === cart.js
import { withVat } from "./money.js";

let created = 0;                                            // belongs to the module: exists only once
export function createCart() {
  created++;
  const items = [];
  return Object.freeze({
    add(name, taka) { items.push({ name, taka }); return this; },
    get total() { return withVat(items.reduce((s, i) => s + i.taka, 0)); },
    [Symbol.dispose]() { console.log("cart closed with", items.length, "items"); },
  });
}
export { created };

// === app.js
import format, { VAT } from "./money.js";
import * as cart from "./cart.js";
import settings from "./settings.json" with { type: "json" };

{
  using c = cart.createCart().add("Rice", 400).add("Tea", 120);        // at the closing brace it is tidied up by itself
  console.log(settings.shop, format(c.total), "VAT", VAT * 100, "%");
}
console.log("carts so far:", cart.created);

const { heavy } = await import("./report.js");                          // fetched only when needed
console.log(heavy());
console.log(import.meta.url.endsWith("app.js"), typeof require);

// === report.js
console.log("(report is loaded now)");
export const heavy = () => "big report";

// === settings.json
{ "shop": "Asha Store" }`,"Two files that import each other. Move the common part into a third one.","দুই file একে অন্যকে import করে। সাধারণ অংশ তৃতীয়টায় নিন।","Do I need Vite or webpack?","Vite বা webpack লাগে?","For small things no, browsers know modules. For React, TypeScript and many packages take Vite.","ছোট কাজে না, browser module চেনে। React, TypeScript আর অনেক package-এ Vite নিন।",{"lang": "javascript", "noTry": 1, "check": "from node_lab import *\nnode(\"app.js\")"}],
  ],
  job: [
["Project: a cash desk, the rules · Project: ক্যাশ কাউন্টার, নিয়ম","A till for a small shop, without any framework. First the rules: a state, an action, a new state.","ছোট দোকানের till, কোনো framework ছাড়া। আগে নিয়ম: এক অবস্থা, এক কাজ, নতুন অবস্থা।","A chess book. Position, move, new position. You can play through each game again.","দাবার বই। অবস্থান, চাল, নতুন অবস্থান। প্রতি খেলা আবার খেলা যায়।",r`// === cash.js
// The rules of the till. No page, no browser: easy to test, easy to read.
export const PRODUCTS = [
  { id: "rice", name: "Rice 1 kg", bn: "চাল ১ কেজি", taka: 80 },
  { id: "oil", name: "Oil 1 l", bn: "তেল ১ লিটার", taka: 190 },
  { id: "tea", name: "Tea", bn: "চা", taka: 120 },
  { id: "egg", name: "Eggs, 12", bn: "ডিম ১২টা", taka: 150 },
  { id: "soap", name: "Soap", bn: "সাবান", taka: 55 },
  { id: "milk", name: "Milk 1 l", bn: "দুধ ১ লিটার", taka: 95 },
];

export const empty = { lines: {}, sales: [] };

export function change(state, action) {
  switch (action.type) {
    case "add": {
      if (!PRODUCTS.some((p) => p.id === action.id)) return state;
      return { ...state, lines: { ...state.lines, [action.id]: (state.lines[action.id] ?? 0) + 1 } };
    }
    case "less": {
      const { [action.id]: n = 0, ...rest } = state.lines;
      return { ...state, lines: n > 1 ? { ...rest, [action.id]: n - 1 } : rest };
    }
    case "pay": {
      const { total, items } = bill(state);
      if (!items.length || !(action.given >= total)) return state;
      const sale = { id: action.id, at: action.at, items: items.map(({ id, count, taka }) => ({ id, count, taka })), total, given: action.given };
      return { lines: {}, sales: [...state.sales, sale] };
    }
    default:
      return state;
  }
}

export function bill(state) {
  const items = PRODUCTS.filter((p) => state.lines[p.id]).map((p) => ({ ...p, count: state.lines[p.id], sum: p.taka * state.lines[p.id] }));
  const sum = items.reduce((s, i) => s + i.sum, 0);
  const discount = sum >= 1000 ? Math.floor(sum * 0.05) : 0; // 5 percent from 1000 taka
  return { items, sum, discount, total: sum - discount };
}

export const dayOf = (at, zone = "Asia/Dhaka") => new Date(at).toLocaleDateString("en-CA", { timeZone: zone });

export function report(state, day) {
  const sales = state.sales.filter((s) => dayOf(s.at) === day);
  const pieces = {};
  for (const s of sales) for (const i of s.items) pieces[i.id] = (pieces[i.id] ?? 0) + i.count;
  return { count: sales.length, taka: sales.reduce((s, x) => s + x.total, 0), best: Object.entries(pieces).toSorted((a, b) => b[1] - a[1])[0]?.[0] ?? null };
}
// === store.js
// Holds the state, tells everybody about changes and keeps it in the browser.
import { change, empty } from "./cash.js";

export function createStore(storage, key = "cashdesk") {
  const heard = new Set();
  let state = read();

  function read() {
    try {
      const old = JSON.parse(storage.getItem(key));
      return old && Array.isArray(old.sales) && typeof old.lines === "object" ? old : empty;
    } catch {
      return empty; // damaged or forbidden storage must not stop the shop
    }
  }
  return {
    get: () => state,
    do(action) {
      const next = change(state, action);
      if (next === state) return false;
      state = next;
      try { storage.setItem(key, JSON.stringify(state)); } catch { /* full: go on selling */ }
      heard.forEach((f) => f(state));
      return true;
    },
    listen(f) { heard.add(f); f(state); return () => heard.delete(f); },
    refresh() { state = read(); heard.forEach((f) => f(state)); },
  };
}
// === test/cash.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { bill, change, dayOf, empty, report } from "../cash.js";
import { createStore } from "../store.js";

const add = (state, ...ids) => ids.reduce((s, id) => change(s, { type: "add", id }), state);
const pay = (state, given, at = Date.parse("2026-12-24T10:00:00Z")) => change(state, { type: "pay", id: "x", at, given });
const pocket = (start = {}) => ({ data: { ...start }, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } });

test("adds and takes away", () => {
  let s = add(empty, "rice", "rice", "tea");
  assert.equal(bill(s).total, 280);
  s = change(s, { type: "less", id: "tea" });
  assert.deepEqual(s.lines, { rice: 2 });
  assert.equal(change(s, { type: "add", id: "gold" }), s);
});

test("5 percent from 1000 taka, not one taka before", () => {
  const five = add(empty, "oil", "oil", "oil", "oil", "oil");
  assert.equal(bill(five).discount, 0);
  assert.equal(bill(add(five, "soap")).discount, 50);
});

test("the old state is never changed", () => {
  const before = Object.freeze({ lines: Object.freeze({ tea: 1 }), sales: Object.freeze([]) });
  assert.equal(add(before, "tea").lines.tea, 2);
  assert.equal(before.lines.tea, 1);
});

test("no sale without goods or with too little money", () => {
  assert.equal(pay(empty, 100), empty);
  const s = add(empty, "tea");
  assert.equal(pay(s, 119), s);
  assert.equal(pay(s, NaN), s);
  assert.equal(pay(s, 500).sales[0].total, 120);
});

test("the day ends at midnight in Dhaka, not in London", () => {
  const late = Date.parse("2026-12-24T18:30:00Z");
  assert.equal(dayOf(late), "2026-12-25");
  const s = pay(add(empty, "egg", "egg", "tea"), 1000, late);
  assert.deepEqual(report(s, "2026-12-25"), { count: 1, taka: 420, best: "egg" });
  assert.equal(report(s, "2026-12-24").count, 0);
});

test("remembers everything, survives damaged storage", () => {
  const p = pocket(), a = createStore(p);
  a.do({ type: "add", id: "tea" });
  assert.equal(createStore(p).get().lines.tea, 1);
  for (const bad of ["{oops", "null", "[]", '{"lines":5}']) assert.deepEqual(createStore(pocket({ cashdesk: bad })).get(), empty);
});

test("listeners hear real changes only", () => {
  const s = createStore(pocket()), heard = [];
  const stop = s.listen((x) => heard.push(Object.keys(x.lines).length));
  s.do({ type: "add", id: "tea" });
  s.do({ type: "add", id: "nonsense" });
  stop();
  s.do({ type: "add", id: "egg" });
  assert.deepEqual(heard, [0, 1]);
});`,"Reading the page to find out the sum. The page shows the state, it is not the state.","মোট জানতে পাতা পড়া। পাতা অবস্থা দেখায়, পাতা নিজে অবস্থা নয়।","Where do I know this from?","এটা কোথায় দেখেছি?","It is the idea of Redux and of useReducer in React. If you understand it here, you know both.","এটাই Redux আর React-এর useReducer-এর ধারণা। এখানে বুঝলে দুটোই জানেন।",{"lang": "javascript", "noTry": 1, "note": ["The full project is on GitHub in samples/cashdesk.", "পুরো project GitHub-এ samples/cashdesk-এ।"], "check": "from node_lab import *\ncashdesk_tests()"}],
["Project: the page, in two languages · Project: পাতা, দুই ভাষায়","Tap a product, take the money, see the change. Everything is drawn from the state, in English or Bangla.","জিনিস চাপুন, টাকা নিন, ফেরত দেখুন। সব আঁকা হয় state থেকে, ইংরেজি বা বাংলায়।","A display board that only repeats what stands in the book.","খাতায় যা আছে শুধু তা দেখায় এমন board।",r`// === app.js
import { PRODUCTS, bill, dayOf, report } from "./cash.js";
import { createStore } from "./store.js";

const $ = (s) => document.querySelector(s);
const store = createStore(localStorage);
const lang = () => document.documentElement.lang;
const words = {
  en: { pay: "Pay", given: "Money given", back: "Give back", empty: "Tap a product", today: "Today", sales: "sales", discount: "Discount", short: "Not enough money" },
  bn: { pay: "টাকা নিন", given: "কত দিলেন", back: "ফেরত দিন", empty: "একটা জিনিস চাপুন", today: "আজ", sales: "বিক্রি", discount: "ছাড়", short: "টাকা কম" },
};
const t = (k) => words[lang()][k];
const num = (n) => new Intl.NumberFormat(lang() === "bn" ? "bn-BD" : "en-BD", { maximumFractionDigits: 0 }).format(n);
const taka = (n) => num(n) + " ৳";
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

function draw(state) {
  const b = bill(state);
  $("#products").replaceChildren(...PRODUCTS.map((p) => {
    const n = state.lines[p.id];
    const e = el("button", { className: "product" }, el("b", { textContent: lang() === "bn" ? p.bn : p.name }), el("span", { textContent: taka(p.taka) }));
    e.dataset.add = p.id;
    if (n) e.append(el("i", { textContent: num(n) }));
    return e;
  }));
  $("#lines").replaceChildren(...(b.items.length ? b.items.map((i) => {
    const less = el("button", { textContent: "−", ariaLabel: ${"`"}One ${"$"}{i.name} less${"`"} });
    less.dataset.less = i.id;
    return el("li", {}, el("span", { textContent: ${"`"}${"$"}{num(i.count)} × ${"$"}{lang() === "bn" ? i.bn : i.name}${"`"} }), el("span", { textContent: taka(i.sum) }), less);
  }) : [el("li", { textContent: t("empty") })]));
  $("#discount").textContent = b.discount ? ${"`"}${"$"}{t("discount")} ${"$"}{taka(-b.discount)}${"`"} : "";
  $("#total").textContent = taka(b.total);
  $("#pay").disabled = !b.items.length;
  $("#pay").textContent = t("pay");
  $("#given").placeholder = t("given");
  const r = report(state, dayOf(Date.now()));
  $("#today").textContent = ${"`"}${"$"}{t("today")}: ${"$"}{num(r.count)} ${"$"}{t("sales")}, ${"$"}{taka(r.taka)}${"`"};
}

document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]"), less = e.target.closest("[data-less]");
  if (add) { $("#message").textContent = ""; store.do({ type: "add", id: add.dataset.add }); }
  if (less) store.do({ type: "less", id: less.dataset.less });
});
$("#till").addEventListener("submit", (e) => {
  e.preventDefault();
  const total = bill(store.get()).total, given = Number($("#given").value || total);
  const ok = store.do({ type: "pay", id: crypto.randomUUID(), at: Date.now(), given });
  $("#message").textContent = ok ? ${"`"}${"$"}{t("back")}: ${"$"}{taka(given - total)}${"`"} : t("short");
  if (ok) $("#given").value = "";
});
$("#lang").addEventListener("click", () => {
  document.documentElement.lang = lang() === "en" ? "bn" : "en";
  draw(store.get());
});
window.addEventListener("storage", () => store.refresh()); // a second tab has sold something
store.listen(draw);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
<!-- === index.html -->
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'">
<title>Cash desk</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg">
<style>
  :root { --main: #1f5f8b } body { font: 17px system-ui; margin: 0; background: #eef2f6; color: #17212b } button, input { font: inherit }
  header { background: var(--main); color: #fff; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center } header button { background: none; border: 1px solid #fff; color: #fff; border-radius: 8px; padding: 4px 10px }
  main { padding: 12px; max-width: 560px; margin: auto } #products { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px }
  .product { position: relative; border: 0; border-radius: 12px; background: #fff; padding: 12px 6px; display: grid; gap: 4px } .product i { position: absolute; top: -5px; right: -3px; background: #d1432f; color: #fff; border-radius: 12px; padding: 0 7px; font-style: normal }
  .paper { background: #fff; border-radius: 12px; padding: 10px 14px; margin-top: 12px } ul { list-style: none; padding: 0; margin: 0 } li { display: flex; gap: 10px; padding: 5px 0; align-items: center } li span:first-child { flex: 1 } li button { width: 34px; height: 34px; border-radius: 17px; border: 0 }
  #total { font-size: 30px; font-weight: 700 } form { display: flex; gap: 8px; margin-top: 8px } #given { flex: 1; min-width: 0; padding: 10px; border: 1px solid #b7c3ce; border-radius: 9px } #pay { background: var(--main); color: #fff; border: 0; border-radius: 9px; padding: 10px 18px } #pay:disabled { opacity: .4 }
  #message { font-weight: 600; min-height: 1.4em }
</style>
<header><b id="today"></b><button id="lang">বাংলা / English</button></header>
<main>
  <section id="products" aria-label="Products"></section>
  <section class="paper" aria-label="Bill">
    <ul id="lines"></ul>
    <div id="discount"></div>
    <div id="total" role="status"></div>
    <form id="till"><input id="given" inputmode="numeric" type="number" min="0" aria-label="Money given"><button id="pay"></button></form>
    <p id="message" role="alert"></p>
  </section>
</main>
<script type="module" src="app.js"></script>
</html>`,"Storing numbers as finished text such as \"120 taka\". Store 120 and format it when drawing.","সংখ্যা তৈরি লেখা হিসেবে রাখা: \"১২০ ৳\"। রাখুন 120, আঁকার সময় সাজান।","Is it a problem to draw everything again?","সব আবার আঁকলে সমস্যা?","Not with some dozens of elements. With thousands take a framework or change only what is new.","কয়েক ডজন element-এ না। হাজার হলে framework নিন বা শুধু নতুনটা বদলান।",{"lang": "javascript", "noTry": 1, "check": "from node_lab import *\ncashdesk_page()"}],
["Project: works without internet · Project: Internet ছাড়া চলে","A service worker keeps the files. The power goes off, the router is dead, the shop goes on selling.","Service worker file রেখে দেয়। বিদ্যুৎ যায়, router বন্ধ, দোকান তবু বেচে।","A pantry. You cook from it and refill it when the shop is open.","ভাঁড়ার ঘর। সেখান থেকে রাঁধেন, দোকান খুললে আবার ভরেন।",r`// === sw.js
// Works without internet: answers from the pantry first and refills it in the background.
const PANTRY = "cashdesk-1"; // new number = new version
const FILES = ["./", "index.html", "app.js", "store.js", "cash.js", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(PANTRY).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== PANTRY).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const pantry = await caches.open(PANTRY), old = await pantry.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => { if (r.ok) pantry.put(e.request, r.clone()); return r; });
    if (old) { fresh.catch(() => {}); return old; }
    return fresh;
  })());
});
// === manifest.webmanifest
{ "name": "Cash desk", "short_name": "Cash", "start_url": "./", "display": "standalone", "background_color": "#eef2f6", "theme_color": "#1f5f8b", "icons": [{ "src": "icon.svg", "sizes": "any", "type": "image/svg+xml" }] }`,"Forgetting the number of the version. Then the users see the old page for weeks.","Version নম্বর ভুলে যাওয়া। User তখন কয়েক সপ্তাহ পুরোনো পাতা দেখে।","What does one need so that it can be installed?","Install করা যেতে কী লাগে?","HTTPS, a manifest with name and icon, and the page. Then the phone offers \"Add to home screen\".","HTTPS, নাম আর icon-সহ manifest, আর পাতা। তখন phone \"Add to home screen\" দেখায়।",{"lang": "javascript", "noTry": 1, "check": "from node_lab import *\ncashdesk_offline()"}],
["Interview: JavaScript · Interview: JavaScript","What is printed, and why? Ten classics and three live tasks.","কী print হয়, আর কেন? দশ চেনা প্রশ্ন আর তিন live কাজ।","Finger exercises for a pianist. Boring, but then the hands are free.","পিয়ানোবাদকের আঙুলের চর্চা। নীরস, কিন্তু পরে হাত মুক্ত।",r`// What is printed?
console.log([1, 2, 3].map(parseInt));                      // parseInt gets the index as the base: 1, NaN, NaN
console.log([] + [], [] + {}, typeof null, typeof (() => 1));
console.log([..."abc"].map((_, i, a) => a.at(-1 - i)).join(""));
console.log((() => { try { return "try"; } finally { console.log("finally first"); } })());
const a = { n: 1 }, b = a; b.n = 2; console.log(a.n, { n: 1 } === { n: 1 });
console.log([3, 1, 2].sort() === [3, 1, 2], [1, [2, [3]]].flat(Infinity));

// Live 1: debounce, only the last call counts
const debounce = (f, ms) => { let t; return (...x) => { clearTimeout(t); t = setTimeout(() => f(...x), ms); }; };
const save = debounce((t) => console.log("saved", t), 5); save("a"); save("ab"); save("abc");
await new Promise((r) => setTimeout(r, 20));

// Live 2: Promise.all by hand
const all = (ps) => new Promise((ok, no) => { const r = []; let left = ps.length; if (!left) ok(r); ps.forEach((p, i) => Promise.resolve(p).then((v) => { r[i] = v; if (!--left) ok(r); }, no)); });
console.log(await all([1, Promise.resolve(2), new Promise((r) => setTimeout(r, 3, 3))]), await all([Promise.reject("no")]).catch((e) => e));

// Live 3: are the brackets right?
const ok = (s) => { const stack = [], pair = { ")": "(", "]": "[", "}": "{" }; for (const c of s) { if ("([{".includes(c)) stack.push(c); else if (pair[c] && stack.pop() !== pair[c]) return false; } return !stack.length; };
console.log(["{[()]}", "([)]", "(("].map(ok));

for (const [q, x] of Object.entries({
  "var, let, const?": "function / block / block and not reassigned",
  "Hoisting?": "declarations are known before their line, let and const may not be used yet",
  "Event delegation?": "one listener high up, closest() finds the button",
  "CORS?": "the server says which other sites may read its answers. A rule of the browser",
  "Shallow or deep copy?": "{...a} copies one level, structuredClone all",
  "Map or object?": "Map for changing keys of any type, objects for fixed fields",
})) console.log(${"`"}${"$"}{q}\n  ${"$"}{x}${"`"});`,"Being silent while thinking. Speak your thoughts, the way counts more than the result.","চুপ করে ভাবা। ভাবনা বলুন, ফলের চেয়ে পথ বেশি গোনা হয়।","How do I prepare best?","সবচেয়ে ভালো প্রস্তুতি কী?","Change one line in each block below, say the result first, then press Run.","নিচের প্রতি block-এ এক লাইন বদলান, আগে ফল বলুন, তারপর Run চাপুন।",{"lang": "javascript"}],
  ],
};
