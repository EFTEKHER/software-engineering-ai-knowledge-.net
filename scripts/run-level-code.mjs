// Runs every C# example of src/content/easy/levels and saves the real output.
// Usage: node scripts/run-level-code.mjs [id ...]   (needs the .NET SDK)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
const dir = new URL("../src/content/easy/levels/", import.meta.url);
const out = new URL("outputs.json", dir);
const outputs = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
const work = process.env.LEVEL_DIR || "/tmp/level-code";
mkdirSync(work, { recursive: true });
// Console examples and small web apps need different SDKs.
for (const [name, sdk] of [["console", "Microsoft.NET.Sdk"], ["web", "Microsoft.NET.Sdk.Web"]]) {
  mkdirSync(`${work}/${name}`, { recursive: true });
  writeFileSync(`${work}/${name}/app.csproj`, `<Project Sdk="${sdk}"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable><InvariantGlobalization>true</InvariantGlobalization><NoWarn>$(NoWarn);CS8632;CS1591</NoWarn></PropertyGroup><ItemGroup><PackageReference Include="Microsoft.EntityFrameworkCore.Sqlite" Version="10.0.1" /></ItemGroup></Project>`);
  execFileSync("dotnet", ["restore", `${work}/${name}`], { stdio: "ignore" });
}
const only = process.argv.slice(2);
let failed = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".js") && f !== "index.js")) {
  const data = (await import(new URL(f, dir))).default;
  for (const [id, x] of Object.entries(data))
    for (const k of ["mc", "ac"]) {
      const key = `${id}:${k}`;
      if (!x[k] || (only.length ? !only.includes(id) : outputs[key]?.code === x[k])) continue;
      try {
        if (x.sh) {
          const text = execFileSync("bash", ["-c", x[k]], { encoding: "utf8", cwd: mkdtempSync("/tmp/lv-"), timeout: 30000 });
          outputs[key] = { code: x[k], out: text.trimEnd() };
          console.log(`== ${key}\n${text.trimEnd()}`);
          writeFileSync(out, JSON.stringify(outputs, null, 1));
          continue;
        }
        const app = `${work}/${/WebApplication|Host\.Create|Extensions\.Configuration/.test(x[k]) ? "web" : "console"}`;
        writeFileSync(app + "/Program.cs", x[k]);
        execFileSync("dotnet", ["build", app, "--no-restore", "-v", "q", "-nologo"], { encoding: "utf8" });
        const text = execFileSync("dotnet", [app + "/bin/Debug/net10.0/app.dll"], { encoding: "utf8", cwd: app, timeout: 30000 });
        outputs[key] = { code: x[k], out: text.trimEnd() };
        console.log(`== ${key}\n${text.trimEnd()}`);
      } catch (e) {
        failed++;
        console.log(`!! ${key} FAILED\n${(e.stdout || "") + (e.stderr || "")}`.slice(0, 900));
      }
      writeFileSync(out, JSON.stringify(outputs, null, 1));
    }
}
process.exit(failed ? 1 : 0);
