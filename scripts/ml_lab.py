"""Runs the ML.NET lessons: one project with all ML packages, the files of the lesson inside."""
import os, pathlib, re, shutil, subprocess, socket, time
from dotnet_lab import env, split
PACKS = ["Microsoft.ML@6.0.0", "Microsoft.ML.FastTree@6.0.0", "Microsoft.ML.TimeSeries@6.0.0", "Microsoft.ML.Recommender@0.24.0", "Microsoft.ML.OnnxTransformer@6.0.0", "Microsoft.ML.OnnxRuntime@1.29.0", "Microsoft.ML.AutoML@0.24.0", "Microsoft.Extensions.ML@6.0.0"]
def folder(kind):
    d = pathlib.Path("/tmp/dotnet-lab/ml-" + kind)
    if not (d / "ready").exists():
        shutil.rmtree(d, ignore_errors=True)
        subprocess.run(["dotnet", "new", kind, "-f", "net10.0", "-o", str(d)], env=env, check=True, capture_output=True)
        for p in PACKS:
            n, _, v = p.partition("@"); r = subprocess.run(["dotnet", "add", "package", n, "-v", v], cwd=d, env=env, capture_output=True, text=True)
            if r.returncode: raise SystemExit(p + r.stdout[-800:])
        f = d / (d.name + ".csproj"); f.write_text(f.read_text().replace("</PropertyGroup>", "<NoWarn>$(NoWarn);NU1903;NU1701;xUnit1031</NoWarn><InvariantGlobalization>true</InvariantGlobalization></PropertyGroup>", 1))
        (d / "ready").write_text("")
    for f in [*d.glob("*.cs"), *d.glob("*.csv")]: f.unlink()
    return d
def put(d, first="Program.cs", keep=()):
    for f, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), first).items(): (d / f).write_text(body)
def build(d):
    r = subprocess.run(["dotnet", "build", "-c", "Release", "-v", "q"], cwd=d, env=env, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stdout[-3000:])
    for w in sorted(set(re.findall(r"warning \w+: [^\[]+", r.stdout))): raise SystemExit("WARNING " + w)
def ml(args="", before=None, shown="dotnet run"):
    d = folder("console"); put(d); build(d)
    if before: before(d)
    r = subprocess.run(["dotnet", str(next((d / "bin/Release").glob("net*/ml-console.dll"))), *args.split()], cwd=d, env=env, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stdout[-1500:] + r.stderr[-2500:])
    print("$ " + shown); print(r.stdout.rstrip())

RISK = pathlib.Path(__file__).resolve().parent.parent / "samples/loan-risk"
W = pathlib.Path("/tmp/dotnet-lab/risk")
def cmd(shown, real, ok=(0,), pick=None):
    r = subprocess.run(real, shell=True, cwd=RISK, env={**env, "MODELS": str(W / "models")}, capture_output=True, text=True, executable="/bin/bash")
    if r.returncode not in ok: raise SystemExit(real + "\n" + r.stdout[-2500:] + r.stderr[-1500:])
    out = [re.sub(r"\s*\[?<? ?[\d.]+ m?s\]?$", "", l) for l in r.stdout.splitlines() if l.strip() and (not pick or re.search(pick, l))]
    print("$ " + shown); print("\n".join(out)) if out else None
TRAIN = "dotnet run --project Trainer -c Release -- "
def risk_train():
    shutil.rmtree(W, ignore_errors=True); W.mkdir(parents=True)
    for name, seed, n in (("loans", 1, 20000), ("same", 1, 20000)): cmd("", f"python3 make_data.py {n} {seed} > {W}/{name}.csv") if False else subprocess.run(f"python3 make_data.py {n} {seed} > {W}/{name}.csv", shell=True, cwd=RISK, check=True)
    subprocess.run(["dotnet", "build", "-c", "Release", "-v", "q"], cwd=RISK, env=env, check=True, capture_output=True)
    print("$ python make_data.py 20000 1 > loans.csv")
    cmd("dotnet run --project Trainer -- loans.csv models 1.0", f"{TRAIN}{W}/loans.csv {W}/models 1.0")
    cmd("dotnet run --project Trainer -- loans.csv models 1.1      # the same data once more", f"{TRAIN}{W}/loans.csv {W}/models 1.1", ok=(2,))
    subprocess.run(f"sed -E 's/^([a-z]+),([0-9]+),/\\1,\\2000,/' {W}/loans.csv > {W}/wrong.csv", shell=True, check=True)
    cmd("dotnet run --project Trainer -- wrong.csv models 1.2      # somebody sent taka, not thousands", f"{TRAIN}{W}/wrong.csv {W}/models 1.2", ok=(1,))
def risk_api(*commands):
    if not (W / "models/loan.zip").exists(): raise SystemExit("run the trainer lesson first")
    log = open(W / "api.txt", "w+")
    p = subprocess.Popen(["dotnet", str(RISK / "Api/bin/Release/net10.0/Api.dll")], cwd=W, stdout=log, stderr=log, env={**env, "Models": str(W / "models"), "ASPNETCORE_URLS": "http://127.0.0.1:5000", "Logging__Console__FormatterName": "json" if False else "simple", "Logging__LogLevel__Default": "Warning", "Logging__LogLevel__Program": "Information"})
    try:
        for _ in range(100):
            time.sleep(0.1)
            with socket.socket() as s:
                if s.connect_ex(("127.0.0.1", 5000)) == 0: break
        time.sleep(0.5); seen = 0
        for c in commands:
            shown, _, real = c.partition(" #! "); print("$ " + shown)
            print(subprocess.run(real or shown, shell=True, cwd=W, env={**env, "RISK": str(RISK), "J": "Content-Type: application/json"}, capture_output=True, text=True, executable="/bin/bash").stdout.rstrip())
            time.sleep(0.2); t = pathlib.Path(log.name).read_text(); new, seen = t[seen:], len(t)
            for l in new.splitlines()[:6]:
                if l.strip().startswith("score") and new.count("score ") < 4: print("  log: " + l.strip())
    finally: p.kill()
def risk_tests():
    cmd("MODELS=../models dotnet test", 'dotnet test -c Release --logger "console;verbosity=normal"', pick=r"^\s+(Passed|Failed) |Total tests|^\s+Passed:")
