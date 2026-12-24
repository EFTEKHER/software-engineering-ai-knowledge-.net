"""Runs the project in samples/coaching-center for the lessons. A copy is used, so the repo stays clean."""
import os, pathlib, re, shutil, subprocess, time
import dotnet_lab as L
root = pathlib.Path(__file__).resolve().parent.parent
work = pathlib.Path("/tmp/dotnet-lab/coaching")

def copy():
    shutil.rmtree(work, ignore_errors=True)
    shutil.copytree(root / "samples/coaching-center", work, ignore=shutil.ignore_patterns("bin", "obj", "*.db*", "logs"))

def references():
    copy()
    print("$ dotnet build"); out = L.run("dotnet build Coaching.slnx", work, quiet=True); print("\n".join(l.strip() for l in out.splitlines() if "Build succeeded" in l or "Warning(s)" in l or "Error(s)" in l))
    for p in ("Core", "Infrastructure", "Web"):
        refs = re.findall(r'(?:Project|Package)Reference Include="([^"]+)"', (work / f"src/Coaching.{p}/Coaching.{p}.csproj").read_text())
        print(f"{p + ' knows:':22}" + (", ".join(pathlib.Path(r).stem if r.endswith("csproj") else r for r in refs) or "nobody"))

def tests(which):
    copy(); out = L.run(f'dotnet test tests/Coaching.Tests --filter "{which}" --logger "console;verbosity=normal"', work, quiet=True)
    print(f"$ dotnet test --filter {which}")
    for l in out.splitlines():
        if re.match(r"\s+(Passed|Failed) ", l): print(re.sub(r"Coaching\.Tests\.|\s*\[[^\]]*\]$", "", l.strip()))
        elif re.match(r"Total tests|\s+(Passed|Failed):", l): print(l.strip())

def site(js, *commands):
    copy(); L.run("dotnet publish src/Coaching.Web -c Release -o out", work, quiet=True)
    log = open("/tmp/dotnet-lab/coaching.txt", "w")
    p = subprocess.Popen(["dotnet", "Coaching.Web.dll"], cwd=work / "out", stdout=log, stderr=log, env={**L.env, "ASPNETCORE_URLS": "http://127.0.0.1:5000", "FirstPassword": "lesson-pass-1"})
    try:
        L.run("curl -s --retry 40 --retry-delay 1 --retry-all-errors 127.0.0.1:5000/health", work, quiet=True)
        if js:
            f = root / "_site.mjs"
            f.write_text('import { chromium } from "@playwright/test";\nconst b = await chromium.launch({ executablePath: process.env.CH || "/opt/pw-browsers/chromium" });\n'
                'const p = await (await b.newContext({ viewport: { width: 460, height: 560 } })).newPage(); p.setDefaultTimeout(6000); const u = "http://127.0.0.1:5000"; const say = (t) => console.log(t);\n'
                'const shot = () => p.screenshot({ path: "/tmp/dotnet-lab/shot.png" });\n' + js + '\nawait b.close();\n')
            try: print("$ in the browser\n" + L.run("node _site.mjs", root, quiet=True).rstrip())
            finally: f.unlink()
        for c in commands:
            shown, _, real = c.partition(" #! "); print("$ " + shown); print(L.run(real or shown, work, quiet=True).replace("\r", "").rstrip())
        log.flush(); return pathlib.Path(log.name).read_text()
    finally: p.kill()
