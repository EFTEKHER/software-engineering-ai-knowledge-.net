// Prints every Data & AI lesson as JSON for scripts/run-data-code.py.
import { dataSections } from "../src/content/data/sections.js";
import { shapeSection } from "../src/content/data/index.js";
const ids = dataSections.map((s) => s.id);
const all = [];
for (const id of ids) all.push(...shapeSection(id, (await import(`../src/content/data/${id}.js`)).default, {}));
process.stdout.write(JSON.stringify(all));
