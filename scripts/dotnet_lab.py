"""Builds the Program.cs shown in a lesson with the real .NET SDK, starts it and prints what curl gets.

Lines the app writes to the console are shown too. Needs the .NET 10 SDK and curl.
"""
import os, pathlib, re, socket, subprocess, time

app = pathlib.Path("/tmp/dotnet-lab/app")
env = {**os.environ, "DOTNET_CLI_TELEMETRY_OPTOUT": "1", "DOTNET_NOLOGO": "1", "NO_PROXY": "*", "no_proxy": "*"}
env.pop("LESSON", None)

def web(*commands, environment="Production", settings=None):
    if not app.exists():
        subprocess.run(["dotnet", "new", "web", "-o", str(app)], env=env, check=True, capture_output=True)
    (app / "Program.cs").write_text(pathlib.Path(os.environ["LESSON"]).read_text())
    built = subprocess.run(["dotnet", "build", "-c", "Release", "-v", "q"], cwd=app, env=env, capture_output=True, text=True)
    if built.returncode: raise SystemExit(built.stdout[-3000:])
    for w in sorted(set(re.findall(r"warning \w+: [^\[]+", built.stdout))): raise SystemExit("WARNING " + w)
    log = open("/tmp/dotnet-lab/out.txt", "w+")
    dll = next((app / "bin/Release").glob("net*/app.dll"))
    p = subprocess.Popen(["dotnet", str(dll)], cwd=app, stdout=log, stderr=log, env={**env, "ASPNETCORE_URLS": "http://127.0.0.1:5000",
        "ASPNETCORE_ENVIRONMENT": environment, "Logging__LogLevel__Default": "None", **(settings or {})})
    seen = 0
    def app_lines():
        nonlocal seen
        time.sleep(0.25); text = pathlib.Path(log.name).read_text(); new, seen = text[seen:], len(text)
        for line in new.splitlines():
            if re.match(r"\s+(at |---)", line): continue                      # long lists of internal calls
            print("  app: " + re.sub(r"=> SpanId:.*? => (?=id )", "=> ", line))
    try:
        for _ in range(100):
            time.sleep(0.1)
            with socket.socket() as s:          # only knock, so the lesson's counters stay at 0
                if s.connect_ex(("127.0.0.1", 5000)) == 0: break
        time.sleep(0.2); seen = len(pathlib.Path(log.name).read_text())
        for c in commands:
            shown, _, real = c.partition(" #! ")
            print("$ " + shown)
            out = subprocess.run((real or shown), shell=True, env=env, capture_output=True, text=True).stdout.replace("\r", "").rstrip()
            if out: print(out)
            app_lines()
    finally:
        p.kill()

def console():
    """For a lesson that is a program, not a website."""
    if not app.exists():
        subprocess.run(["dotnet", "new", "web", "-o", str(app)], env=env, check=True, capture_output=True)
    (app / "Program.cs").write_text(pathlib.Path(os.environ["LESSON"]).read_text())
    p = subprocess.run(["dotnet", "run", "-c", "Release", "--no-launch-profile"], cwd=app, env=env, capture_output=True, text=True)
    if p.returncode: raise SystemExit(p.stdout + p.stderr)
    print("$ dotnet run"); print(p.stdout.replace("Building...\n", "").rstrip())

def split(text, first):
    """'// === Name.cs' starts a new file inside one lesson."""
    parts = re.split(r"^(?://|#|--) === (\S+).*\n", text, flags=re.M)
    files = {first: parts[0]} if parts[0].strip() else {}
    return files | dict(zip(parts[1::2], parts[2::2]))

def tests(*packages, runs=(("dotnet test", "", None),), after=None):
    """Runs the xUnit tests of a lesson. runs: (text to show, extra arguments, (old, new) to change in the code)."""
    d = pathlib.Path("/tmp/dotnet-lab/T"); import shutil
    shutil.rmtree(d, ignore_errors=True)
    subprocess.run(["dotnet", "new", "xunit", "-f", "net10.0", "-o", str(d)], env=env, check=True, capture_output=True)
    (d / "UnitTest1.cs").unlink()
    text = (d / "T.csproj").read_text()
    if "AspNetCore" in " ".join(packages): text = text.replace("<ItemGroup>", '<ItemGroup><FrameworkReference Include="Microsoft.AspNetCore.App" /></ItemGroup><ItemGroup>', 1)
    (d / "T.csproj").write_text(text.replace("</PropertyGroup>", "<NoWarn>$(NoWarn);xUnit1031;NU1903</NoWarn></PropertyGroup>", 1))
    for p in packages:
        name, _, v = p.partition("@")
        r = subprocess.run(["dotnet", "add", "package", name, *(["-v", v] if v else [])], cwd=d, env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stdout[-800:])
    code = pathlib.Path(os.environ["LESSON"]).read_text()
    for shown, args, change in runs:
        now = code
        if change:
            assert change[0] in code, change[0]
            now = code.replace(*change)
        for f, body in split(now, "Tests.cs").items(): (d / f).write_text(body)
        r = subprocess.run(f'dotnet test --logger "console;verbosity=normal" {args}', shell=True, cwd=d, env=env, capture_output=True, text=True)
        out = r.stdout + r.stderr
        if "error CS" in out or "Total tests" not in out: raise SystemExit(out[-2500:])
        print("$ " + shown)
        keep = False
        for line in out.splitlines():
            line = re.sub(r"\s*\[?<? ?[\d.]+ m?s\]?$", "", line)
            if re.match(r"\s+(Passed|Failed) ", line): print(line.strip()); keep = False
            elif re.match(r"\s+Error Message:", line): keep = True
            elif re.match(r"\s+(Stack Trace|Standard Output)", line): keep = line.strip().startswith("Standard")
            elif keep and line.strip(): print("    " + line.strip())
            elif re.match(r"(Total tests|\s+Passed:|\s+Failed:)", line): print(line.strip()); keep = False
        if after: after(d)

def browser(*args, shown="npx playwright test"):
    """Runs a Playwright lesson in a real browser. Needs the repo's node_modules."""
    root = pathlib.Path(__file__).resolve().parent.parent
    import shutil
    t = root / "_lesson"; shutil.rmtree(t, ignore_errors=True); t.mkdir()
    try:
        (t / "a.spec.js").write_text(pathlib.Path(os.environ["LESSON"]).read_text())
        (t / "c.mjs").write_text('export default { reporter: "list", outputDir: "/tmp/dotnet-lab/pw", use: { launchOptions: { executablePath: process.env.CH } } };')
        r = subprocess.run(["npx", "playwright", "test", "-c", str(t / "c.mjs"), *args], cwd=root, env={**env, "CH": os.environ.get("CH", "/opt/pw-browsers/chromium")}, capture_output=True, text=True)
        print("$ " + shown)
        print("\n".join(re.sub(r"_lesson/a.spec.js:\d+:\d+ › | \(\d.*?s\)", "", x).rstrip() for x in r.stdout.splitlines() if x.strip()))
        if r.returncode: raise SystemExit(r.stdout + r.stderr)
    finally:
        shutil.rmtree(t, ignore_errors=True)
