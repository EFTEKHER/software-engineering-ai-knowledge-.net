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
    base = `http://localhost:${server.address().port}/api`;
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
    assert.equal((await call(far, `/parcels/${p.id}/accept`, {})).status, 404);            // not his parcel
    for (const move of ["accept", "pick"]) assert.equal((await call(near, `/parcels/${p.id}/${move}`, {})).status, 200);
    assert.equal((await call(near, "/parcels/" + p.id)).data.code, undefined);             // the rider never sees the code
    assert.equal((await call(near, `/parcels/${p.id}/deliver`, { code: "0000" })).status, 409);
    const all = await Promise.all([1, 2, 3].map(() => call(near, `/parcels/${p.id}/deliver`, { code: p.code })));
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
    await call(one, `/parcels/${p.id}/reject`, {});
    while ((await until(asha, p.id, "asked")).riderName !== "Two") await sleep(30);
    clock = 61_000;                                                                        // Two does not answer
    assert.equal(await parcels.takeBackUnanswered(), 1);
    while ((await until(asha, p.id, "asked")).riderName !== "Three") await sleep(30);
    assert.equal((await call(two, `/parcels/${p.id}/accept`, {})).status, 404);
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
    assert.equal((await call(rohan, `/parcels/${p.id}/cancel`, {})).status, 404);          // somebody else's
    await call(r, `/parcels/${p.id}/accept`, {}); await call(r, `/parcels/${p.id}/pick`, {});
    const no = await call(asha, `/parcels/${p.id}/cancel`, {});
    assert.deepEqual([no.status, no.data.error], [409, "The parcel is picked"]);
  });
  it("the open page sees the rider move", async () => {
    const asha = await join("customer", "Asha"), r = await rider("Rider", nearMirpur), p = await place(asha);
    await until(asha, p.id, "asked");
    const page = await fetch(`${base}/parcels/${p.id}/live?token=${asha}`), seen = [];
    (async () => { for await (const piece of page.body.pipeThrough(new TextDecoderStream())) seen.push(piece); })().catch(() => {});
    await call(r, `/parcels/${p.id}/accept`, {});
    await sleep(200);
    await call(r, "/rider/here", { at: [90.39, 23.8] });
    await sleep(300);
    const text = seen.join("");
    assert.match(text, /"state":"assigned"/);
    assert.match(text, /event: rider\ndata: \{"name":"Rider","at":\[90.39,23.8\]\}/);
  });
});
