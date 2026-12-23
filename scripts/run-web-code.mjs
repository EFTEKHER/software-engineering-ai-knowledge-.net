// Runs the JavaScript and TypeScript lessons, and compiles the React ones for the live preview.
// Writes src/content/data/outputs.json and public/data/react-live.js.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { build, transformSync } from "esbuild";
import raw from "../src/content/data/frontend.js";
import { shapeSection } from "../src/content/data/index.js";
const file = "src/content/data/outputs.json";
const outputs = JSON.parse(readFileSync(file, "utf8"));
await build({
  stdin: { contents: 'import * as React from "react"; import { createRoot } from "react-dom/client"; window.React = React; window.createRoot = createRoot;', resolveDir: process.cwd() },
  bundle: true, minify: true, format: "iife", legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' }, outfile: "public/data/react-live.js",
});
for (const l of shapeSection("frontend", raw, {})) {
  if (l.live === "react")
    outputs[l.id] = { js: transformSync(l.code, { loader: "tsx", format: "cjs", minifySyntax: true }).code };
  else if (l.canRunJs) {
    const code = l.lang === "typescript" ? transformSync(l.code, { loader: "ts" }).code : l.code;
    outputs[l.id] = { out: execFileSync("node", ["--input-type=module", "-e", code], { encoding: "utf8" }).trimEnd() };
  }
}
writeFileSync(file, JSON.stringify(outputs, null, 1) + "\n");
