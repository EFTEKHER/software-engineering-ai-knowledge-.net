// Prints every Data & AI lesson as JSON for scripts/run-data-code.py.
import { dataSections } from "../src/content/data/sections.js";
import { shapeSection } from "../src/content/data/index.js";
const ids = dataSections.map((s) => s.id);
const all = [];
for (const id of ids) all.push(...shapeSection(id, (await import(`../src/content/data/${id}.js`)).default, {}));
// The second example of a lesson runs like a lesson of its own: "webapi-4-more".
const more = all.filter((l) => l.extra).map((l) => ({ id: l.id + "-more", title: l.extra.title, code: l.extra.code, check: l.extra.check, canRun: false, formulas: [] }));
process.stdout.write(JSON.stringify([...all, ...more]));
