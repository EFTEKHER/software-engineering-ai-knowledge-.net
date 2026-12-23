// Compiles the Angular lessons with the real Angular compiler (strict templates) for the live preview.
// Needs a folder with the Angular packages:
//   mkdir ng && cd ng && npm init -y && npm i @angular/{core,common,forms,router,compiler,compiler-cli,platform-browser} rxjs tslib typescript esbuild @babel/core
//   ANGULAR_DIR=ng node scripts/run-angular-code.mjs
// Writes src/content/data/outputs.json and public/data/angular-live.js.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import raw from "../src/content/data/angular.js";
import { shapeSection } from "../src/content/data/index.js";
const dir = path.resolve(process.env.ANGULAR_DIR || "ng"), src = path.join(dir, "lessons"), out = path.join(dir, "out");
const need = createRequire(path.join(dir, "x.js"));
const { build, transformSync } = need("esbuild");
const babel = await import(need.resolve("@babel/core"));
const { createEs2015LinkerPlugin } = await import(need.resolve("@angular/compiler-cli/linker/babel"));

for (const d of [src, out]) rmSync(d, { recursive: true, force: true });
mkdirSync(src);
const lessons = shapeSection("angular", raw, {});
for (const l of lessons)
  if (l.lang === "angular") {
    mkdirSync(path.join(src, l.id));
    writeFileSync(path.join(src, l.id, l.code.includes("app.spec.ts") ? "app.spec.ts" : "app.ts"), l.code);
    if (l.code.includes("app.spec.ts"))      // the test is for the counter of the Signals lesson
      writeFileSync(path.join(src, l.id, "app.ts"), lessons.find((x) => x.id === "angular-3").code);
  }
writeFileSync(path.join(src, "globals.d.ts"), "declare function describe(n: string, f: () => void): void; declare function it(n: string, f: () => unknown): void; declare function expect(x: unknown): { toBe(y: unknown): void; toContain(y: unknown): void };");
writeFileSync(path.join(dir, "tsconfig.json"), JSON.stringify({
  compilerOptions: { target: "es2022", module: "es2022", moduleResolution: "bundler", strict: true, outDir: "out", rootDir: "lessons", lib: ["es2023", "dom", "dom.iterable"], skipLibCheck: true, types: [] },
  angularCompilerOptions: { strictTemplates: true }, include: ["lessons"],
}));
execFileSync("node", [path.join(dir, "node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js"), "-p", dir], { stdio: "inherit" });

const names = ["@angular/core", "@angular/core/rxjs-interop", "@angular/common", "@angular/common/http", "@angular/forms", "@angular/forms/signals", "@angular/router", "rxjs", "tslib"];
await build({
  stdin: {
    resolveDir: dir,
    contents: names.map((n, i) => `import * as m${i} from "${n}";`).join("\n") + `
import { bootstrapApplication } from "@angular/platform-browser";
import { LocationStrategy } from "@angular/common";
const all = { ${names.map((n, i) => `"${n}": m${i}`).join(", ")} };
// The preview frame has no address bar, so the router keeps its address in memory.
class Memory {
  stack = ["/"]; listeners = [];
  path() { return this.stack.at(-1); } prepareExternalUrl(x) { return x; } getBaseHref() { return "/"; } getState() { return null; }
  pushState(s, t, u) { this.stack.push(u || "/"); } replaceState(s, t, u) { this.stack[this.stack.length - 1] = u || "/"; }
  forward() {} back() { this.stack.pop(); this.listeners.forEach((f) => f({ type: "popstate" })); } historyGo() {} onPopState(f) { this.listeners.push(f); }
}
window.startAngular = (run) => {
  const module = { exports: {} };
  run(module, module.exports, (n) => all[n]);
  const own = module.exports.appConfig?.providers ?? [];
  bootstrapApplication(module.exports.App, { providers: [...own, { provide: LocationStrategy, useClass: Memory }] }).catch((e) => console.error(e));
};`,
  },
  bundle: true, minify: true, format: "iife", target: "es2022", legalComments: "none", conditions: ["es2022"],
  define: { ngDevMode: "false", ngJitMode: "false", ngI18nClosureMode: "false" }, outfile: "public/data/angular-live.js",
  plugins: [{ name: "link", setup(b) {
    b.onLoad({ filter: /@angular[\\/].*\.mjs$/ }, async ({ path: p }) => {
      const code = readFileSync(p, "utf8");
      if (!code.includes("ɵɵngDeclare")) return { contents: code };
      const done = await babel.transformAsync(code, { filename: p, configFile: false, babelrc: false, compact: false, plugins: [createEs2015LinkerPlugin({ linkerJitMode: false, fileSystem: { resolve: path.resolve, exists: () => false, readFile: (f) => readFileSync(f, "utf8"), relative: path.relative, dirname: path.dirname, join: path.join }, logger: { level: 1, debug() {}, info() {}, warn: console.warn, error: console.error } })] });
      return { contents: done.code };
    });
  } }],
});
const file = "src/content/data/outputs.json", outputs = JSON.parse(readFileSync(file, "utf8"));
for (const l of lessons)
  if (l.live) outputs[l.id] = { js: transformSync(readFileSync(path.join(out, l.id, "app.js"), "utf8"), { format: "cjs", target: "es2022", minifySyntax: true, define: { ngDevMode: "false", ngJitMode: "false" } }).code };
writeFileSync(file, JSON.stringify(outputs, null, 1) + "\n");
console.log(lessons.filter((l) => l.live).length, "Angular lessons compiled");
