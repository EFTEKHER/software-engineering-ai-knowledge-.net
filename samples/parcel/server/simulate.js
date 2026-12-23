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
      if (p.state === "asked") { const mood = Math.random(); if (mood > 0.1) await call(token, `/parcels/${p.id}/${mood > 0.2 ? "accept" : "reject"}`, {}); }      // 10% simply do not answer
      if (p.state === "assigned") { at = p.from.at; await call(token, "/rider/here", { at }); await call(token, `/parcels/${p.id}/pick`, {}); }
      if (p.state === "picked") {
        at = p.to.at; await call(token, "/rider/here", { at });
        if ((await call(token, `/parcels/${p.id}/deliver`, { code: codes.get(p.id) })).status === 200) open--;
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
console.log(`60 parcels delivered in ${Math.round((Date.now() - start) / 1000)} seconds, ${requests} requests, no 5xx, slowest ${Math.round(slowest)} ms`);
