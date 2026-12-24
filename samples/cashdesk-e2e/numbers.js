// Reads results.json and prints the three figures that a team needs.
import { readFileSync } from "node:fs";

const { suites, stats } = JSON.parse(readFileSync("results.json", "utf8"));
const all = (s) => [...(s.specs ?? []).flatMap((x) => x.tests.map((t) => ({ title: x.title, project: t.projectName, status: t.status, ms: t.results.reduce((a, r) => a + r.duration, 0) }))), ...(s.suites ?? []).flatMap(all)];
const tests = suites.flatMap(all);
const slow = tests.toSorted((a, b) => b.ms - a.ms).slice(0, 3);

console.log(`${stats.expected} of ${tests.length} tests are right, ${stats.unexpected} failed, ${stats.flaky} needed a second try`);
console.log(`Slowest: ${slow.map((t) => `${t.title} (${t.project})`).join("; ")}`);
for (const t of tests.filter((t) => t.status === "flaky")) console.log(`Repair this one: ${t.title}`);
