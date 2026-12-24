// Plays customers and counts every mistake: node load.js http://localhost:30080 20
const [, , base, seconds = 10] = process.argv;
const { code } = await (await fetch(base + "/links", { method: "POST", body: JSON.stringify({ address: "https://example.com/" }) })).json();
const end = Date.now() + seconds * 1000, codes = {}, versions = {}, times = [];

await Promise.all(Array.from({ length: 10 }, async () => {
  while (Date.now() < end) {
    const t = performance.now();
    let result;
    try {
      const r = await fetch(`${base}/${code}`, { redirect: "manual", signal: AbortSignal.timeout(3000) });
      result = r.status; versions[r.headers.get("x-version")] = (versions[r.headers.get("x-version")] ?? 0) + 1;
    } catch (e) { result = e.cause?.code ?? e.name; }
    codes[result] = (codes[result] ?? 0) + 1;
    times.push(performance.now() - t);
    await new Promise((x) => setTimeout(x, 20));
  }
}));
times.sort((a, b) => a - b);
const good = codes[302] ?? 0;
console.log(JSON.stringify({ requests: times.length, answers: codes, right: ((good / times.length) * 100).toFixed(2) + "%", versions: Object.keys(versions), p95ms: Math.round(times[Math.floor(times.length * 0.95)]) }));
process.exit(good / times.length >= 0.999 ? 0 : 1);
