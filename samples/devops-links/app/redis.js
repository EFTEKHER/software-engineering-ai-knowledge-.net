// A tiny Redis client: enough for SET NX, GET and PING, with reconnect. In bigger projects take the package "redis".
import { connect } from "node:net";

export function redisStore(url) {
  const { hostname, port } = new URL(url);
  let socket, waiting = [], buffer = "";

  function open() {
    socket = connect({ host: hostname, port: +port || 6379 });
    socket.setEncoding("utf8").setTimeout(3000, () => socket.destroy(new Error("Redis is silent")));
    socket.on("data", (d) => { buffer += d; read(); });
    socket.on("error", () => {});
    socket.on("close", () => { waiting.forEach((w) => w.no(new Error("Redis is gone"))); waiting = []; buffer = ""; socket = null; });
  }
  function read() {
    while (waiting.length) {
      const end = buffer.indexOf("\r\n");
      if (end < 0) return;
      const kind = buffer[0], head = buffer.slice(1, end);
      let value = head, used = end + 2;
      if (kind === "$") {
        const n = +head;
        if (n < 0) value = null;
        else { if (buffer.length < used + n + 2) return; value = buffer.slice(used, used + n); used += n + 2; }
      }
      buffer = buffer.slice(used);
      const w = waiting.shift();
      if (kind === "-") w.no(new Error(head)); else w.ok(value);
      if (!waiting.length) socket.setTimeout(0);
    }
  }
  const ask = (...parts) => new Promise((ok, no) => {
    if (!socket) open();
    socket.setTimeout(3000);
    waiting.push({ ok, no });
    socket.write(`*${parts.length}\r\n` + parts.map((p) => `$${Buffer.byteLength(p)}\r\n${p}\r\n`).join(""));
  });
  return {
    addIfNew: async (k, v) => (await ask("SET", "link:" + k, v, "NX")) === "OK",
    get: (k) => ask("GET", "link:" + k),
    ready: async () => (await ask("PING")) === "PONG",
    close: async () => socket?.end(),
  };
}
