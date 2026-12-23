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
