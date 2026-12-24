import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { createLinks, memoryStore } from "./links.js";
import { redisStore } from "./redis.js";

export function createApp(store, { version = "dev", slowMs = 0 } = {}) {
  const links = createLinks(store), count = new Map(), times = [0, 0, 0, 0], LIMITS = [0.05, 0.2, 1, Infinity];
  let seconds = 0, leaving = false;

  const metrics = () => [
    "# TYPE http_requests_total counter",
    ...[...count].map(([code, n]) => `http_requests_total{code="${code}"} ${n}`),
    "# TYPE http_seconds histogram",
    ...LIMITS.map((l, i) => `http_seconds_bucket{le="${l === Infinity ? "+Inf" : l}"} ${times[i]}`),
    `http_seconds_sum ${seconds}`, `http_seconds_count ${times[3]}`,
    `app_info{version="${version}"} 1`,
  ].join("\n") + "\n";

  const server = createServer(async (q, r) => {
    const start = performance.now(), path = q.url.split("?")[0];
    const send = (code, body = "", type = "application/json", more = {}) => {
      if (!["/live", "/ready", "/metrics"].includes(path)) {
        const s = (performance.now() - start) / 1000;
        count.set(code, (count.get(code) ?? 0) + 1); seconds += s;
        LIMITS.forEach((l, i) => s <= l && times[i]++);
        console.log(JSON.stringify({ at: new Date().toISOString(), method: q.method, path, code, ms: Math.round(s * 1000) }));
      }
      r.writeHead(code, { "content-type": type, "x-version": version, ...(leaving && { connection: "close" }), ...more }).end(body);
    };
    try {
      if (path === "/live") return send(200, "alive", "text/plain");                                       // is the program running?
      if (path === "/ready") return send(!leaving && (await store.ready().catch(() => false)) ? 200 : 503);  // may it get work?
      if (path === "/metrics") return send(200, metrics(), "text/plain");
      if (slowMs) await new Promise((x) => setTimeout(x, slowMs));
      if (path === "/" && q.method === "GET") return send(200, JSON.stringify({ app: "links", version }));
      if (path === "/links" && q.method === "POST") {
        let text = "";
        for await (const part of q) if ((text += part).length > 4000) return send(413);
        let address; try { address = JSON.parse(text).address; } catch { return send(400, '{"error":"no JSON"}'); }
        const code = await links.make(address);
        return code ? send(201, JSON.stringify({ code })) : send(422, '{"error":"a full http address, please"}');
      }
      const to = /^\/[a-z0-9]{4,12}$/.test(path) && (await links.find(path.slice(1)));
      return to ? send(302, "", "text/plain", { location: to }) : send(404);
    } catch (e) {
      console.error(JSON.stringify({ at: new Date().toISOString(), error: e.message }));
      send(503, '{"error":"please try again"}');
    }
  });
  return {
    server,
    async leave(waitMs = 5000) {                                  // first say "no more work", then finish what is open
      leaving = true;
      await new Promise((x) => setTimeout(x, waitMs));
      await new Promise((x) => { server.close(x); server.closeIdleConnections(); });
      await store.close();
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const store = process.env.REDIS_URL ? redisStore(process.env.REDIS_URL) : memoryStore();
  const app = createApp(store, { version: process.env.VERSION, slowMs: +process.env.SLOW_MS || 0 });
  app.server.listen(process.env.PORT ?? 3000, () => console.log(`links ${process.env.VERSION ?? "dev"} is listening`));
  for (const s of ["SIGTERM", "SIGINT"]) process.once(s, async () => { await app.leave(+(process.env.LEAVE_MS ?? 5000)); process.exit(0); });
}
