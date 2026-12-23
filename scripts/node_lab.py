"""Runs the Node.js and MongoDB lessons. Needs Node 26 (NODE26 or /tmp/w/node), and Docker with mongo:8 as a replica set named rs0 (container mg) and redis (container rd).
The packages live in /tmp/node-lab: npm i express mongodb mongoose zod jose ws redis csv-parse"""
import os, pathlib, re, shutil, socket, subprocess, sys, time
from java_lab import split
LAB = pathlib.Path("/tmp/node-lab")
env = {k: v for k, v in os.environ.items() if k not in ("LESSON", "NODE_OPTIONS", "NODE_USE_ENV_PROXY") and not k.lower().endswith("_proxy")} | {"PATH": os.environ.get("NODE26", "/tmp/w/node") + "/bin:" + os.environ["PATH"], "MONGO_URL": "mongodb://localhost:27017/?replicaSet=rs0", "NODE_NO_WARNINGS": "1", "NO_COLOR": "1"}
def files(first="app.js", clean=True):
    d = LAB / "lesson"
    if clean: shutil.rmtree(d, ignore_errors=True)
    d.mkdir(exist_ok=True); (d / "package.json").write_text('{ "type": "module" }\n')
    for f, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), first).items(): (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(body)
    return d
def mongo(drop="shop"):
    subprocess.run("docker start mg rd", shell=True, capture_output=True)
    for _ in range(60):
        r = subprocess.run(["docker", "exec", "mg", "mongosh", "--quiet", "--eval", "db.hello().isWritablePrimary"], capture_output=True, text=True)
        if "true" in r.stdout: break
        time.sleep(0.5)
    if drop: subprocess.run(["docker", "exec", "mg", "mongosh", "--quiet", drop, "--eval", "db.dropDatabase()"], capture_output=True)
def clean(t): return re.sub(r" \([\d.]+ms\)|\nℹ (?:duration_ms|suites|cancelled|skipped|todo).*", "", re.sub(r"\n    at .*(?:node:|node_modules).*", "", t.replace("\r", ""))).rstrip()
def node(args="app.js", typed="", shown=None, db=False, ok=True, extra=None):
    if db: mongo()
    d = files()
    r = subprocess.run("node " + args, shell=True, cwd=d, env=env | (extra or {}), input=typed, capture_output=True, text=True, timeout=120)
    if ok and r.returncode: raise SystemExit(r.stdout[-1500:] + r.stderr[-2500:])
    print("$ " + (shown or "node " + args)); print(clean(r.stdout + ("" if ok else r.stderr)))
def web(*commands, start="app.js", port=3000, db=False, extra=None, first="app.js", redis=False, stop=None):
    """Starts the lesson, sends the commands, shows the answers and what the app prints."""
    if db or redis: mongo()
    if redis: subprocess.run("docker exec rd redis-cli flushall", shell=True, capture_output=True)
    d = files(first); log = open(LAB / "log.txt", "w+")
    p = subprocess.Popen(["node", *start.split()], cwd=d, env=env | {"PORT": str(port)} | (extra or {}), stdout=log, stderr=subprocess.STDOUT); seen = 0
    def lines():
        nonlocal seen
        time.sleep(0.25); t = pathlib.Path(log.name).read_text(); new, seen = t[seen:], len(t)
        for l in clean(new).splitlines(): print("  app: " + l) if l.strip() else None
    try:
        for _ in range(150):
            time.sleep(0.1)
            if p.poll() is not None: raise SystemExit("THE APP STOPPED\n" + pathlib.Path(log.name).read_text()[-3000:])
            with socket.socket() as s:
                if s.connect_ex(("127.0.0.1", port)) == 0: break
        print("$ node " + start); lines()
        for c in commands:
            shown, _, real = c.partition(" #! "); print("$ " + shown)
            r = subprocess.run(real or shown, shell=True, cwd=d, env=env | {"J": "Content-Type: application/json"}, capture_output=True, text=True, executable="/bin/bash"); out = clean(r.stdout) or r.stderr[-500:]
            out = re.sub(r"\b[0-9a-f]{24}\b", "<id>", out)
            if out: print(out)
            lines()
        if stop: print("$ " + stop); p.terminate(); p.wait(20); lines()
    finally: p.kill()
