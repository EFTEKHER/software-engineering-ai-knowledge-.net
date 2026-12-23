// Prints every Data & AI lesson as JSON for scripts/run-data-code.py.
import { shapeSection } from "../src/content/data/index.js";
const ids = ["python", "statistics", "excel", "analyst", "ml", "dl", "cv", "mlops"];
const all = [];
for (const id of ids) all.push(...shapeSection(id, (await import(`../src/content/data/${id}.js`)).default, {}));
process.stdout.write(JSON.stringify(all));
