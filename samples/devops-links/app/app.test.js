import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createLinks, goodAddress, memoryStore } from "./links.js";
import { createApp } from "./server.js";

let base, app, broken = false;
before(async () => {
  const m = memoryStore();
  app = createApp({ ...m, get: async (k) => { if (broken) throw new Error("down"); return m.get(k); }, ready: async () => !broken }, { version: "t" });
  await new Promise((x) => app.server.listen(0, x));
  base = `http://localhost:${app.server.address().port}`;
});
after(() => app.server.close());
const post = (body) => fetch(base + "/links", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

test("make a link and follow it", async () => {
  const { code } = await (await post({ address: "https://example.com/a?b=1" })).json();
  const r = await fetch(`${base}/${code}`, { redirect: "manual" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "https://example.com/a?b=1");
});
test("refuses what is no web address", async () => {
  assert.deepEqual(["javascript:alert(1)", "example.com", "", "ftp://x.y"].map(goodAddress), [false, false, false, false]);
  assert.equal((await post({ address: "javascript:alert(1)" })).status, 422);
  assert.equal((await post("{oops")).status, 400);
  assert.equal((await fetch(base + "/unknown")).status, 404);
});
test("a code that is taken is not overwritten", async () => {
  const codes = ["aaaa", "aaaa", "bbbb"], links = createLinks(memoryStore(), () => codes.shift());
  assert.equal(await links.make("https://one.example"), "aaaa");
  assert.equal(await links.make("https://two.example"), "bbbb");
  assert.equal(await links.find("aaaa"), "https://one.example/");
});
test("store down: not ready, but alive", async () => {
  broken = true;
  assert.equal((await fetch(base + "/ready")).status, 503);
  assert.equal((await fetch(base + "/live")).status, 200);
  assert.equal((await fetch(base + "/abcd")).status, 503);
  broken = false;
});
test("counts for the monitoring", async () => {
  const m = await (await fetch(base + "/metrics")).text();
  assert.match(m, /http_requests_total\{code="302"\} 1/);
  assert.match(m, /http_seconds_bucket\{le="\+Inf"\} \d+/);
});
