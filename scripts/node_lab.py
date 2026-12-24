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

PARCEL = pathlib.Path(__file__).resolve().parent.parent / "samples/parcel"
def parcel(*commands, photo=None, log=None, settings=None):
    """The real project (samples/parcel/server) with an empty database. $ASHA is a customer, $RIDER a rider, $BOSS an admin."""
    import json
    mongo("parcel"); s = PARCEL / "server"
    if not (s / "node_modules").exists(): subprocess.run("npm ci", shell=True, cwd=s, env=os.environ | {"PATH": env["PATH"]}, check=True, capture_output=True)
    out = open(LAB / "parcel.txt", "w+")
    e = env | {"JWT_KEY": "only-for-this-lesson-32-letters-long", "PORT": "3000"} | (settings or {})
    p = subprocess.Popen(["node", "src/main.js"], cwd=s, env=e, stdout=out, stderr=subprocess.STDOUT); seen = 0
    def curl(path, body, token=""): return json.loads(subprocess.run(["curl", "-s", "localhost:3000/api" + path, "-H", "Content-Type: application/json", "-H", "Authorization: Bearer " + token, "-d", json.dumps(body)], env=env, capture_output=True, text=True).stdout or "null")
    try:
        for _ in range(100):
            time.sleep(0.1)
            if p.poll() is not None: raise SystemExit(pathlib.Path(out.name).read_text()[-3000:])
            with socket.socket() as c:
                if c.connect_ex(("127.0.0.1", 3000)) == 0: break
        t = {}
        for who, ph, role in (("ASHA", "01711111111", "customer"), ("RIDER", "01811111111", "rider"), ("BOSS", "01911111111", "customer")): t[who] = curl("/register", {"phone": ph, "name": who.title(), "password": "long-enough", "role": role})["token"]
        subprocess.run(["docker", "exec", "mg", "mongosh", "--quiet", "parcel", "--eval", "db.users.updateOne({name:'Boss'},{$set:{role:'admin'}})"], capture_output=True)
        t["BOSS"] = curl("/login", {"phone": "01911111111", "password": "long-enough"})["token"]
        e2 = e | t | {"J": "Content-Type: application/json", "A": "localhost:3000/api"}; seen = len(pathlib.Path(out.name).read_text())
        for c in commands:
            shown, _, real = c.partition(" #! "); print("$ " + shown)
            r = subprocess.run(real or shown, shell=True, env=e2, cwd=s, capture_output=True, text=True, executable="/bin/bash"); x = clean(r.stdout) or r.stderr[-600:]
            x = re.sub(r"\b[0-9A-Z]{12}\b", "<parcel>", x); x = re.sub(r"\b[0-9a-f]{16}\b", "<rider>", x); x = re.sub(r'"(?:at|askedUntil|seen)":"[^"]*"', '"at":"<now>"', x)
            if x: print(x)
            if log:
                time.sleep(0.3); a = pathlib.Path(out.name).read_text(); new, seen = a[seen:], len(a)
                for l in new.splitlines():
                    if re.search(log, l): print("  app: " + re.sub(r"\b[0-9A-Z]{12}\b", "<parcel>", l))
        if photo: photo(t)
    finally: p.terminate(); p.wait(15)
def parcel_tests():
    mongo(None); r = subprocess.run("node --test", shell=True, cwd=PARCEL / "server", env=env, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stdout[-3000:])
    print("$ node --test"); print(clean(r.stdout))
def parcel_simulation():
    d = LAB / "parcel-compose"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(PARCEL, d, ignore=shutil.ignore_patterns("app"))
    f = d / "server/Dockerfile"; f.write_text(f.read_text().replace("RUN npm ci --omit=dev", "COPY node_modules node_modules")); (d / "server/.dockerignore").write_text(".env\n")      # no internet inside a build on this machine
    e = env | {"JWT_KEY": "only-for-this-lesson-32-letters-long", "ACCEPT_SECONDS": "2", "LIMIT_PER_MINUTE": "100000"}
    try:
        r = subprocess.run("docker compose up -d --build --wait", shell=True, cwd=d, env=e, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stderr[-3000:])
        print("$ docker compose up -d --build"); print(subprocess.run("docker compose ps --format '{{.Service}} {{.State}}'", shell=True, cwd=d, env=e, capture_output=True, text=True).stdout.rstrip())
        r = subprocess.run("node simulate.js http://localhost:8091", shell=True, cwd=d / "server", env=env, capture_output=True, text=True, timeout=200)
        print("$ node simulate.js http://localhost:8091"); print(r.stdout.rstrip() or r.stderr[-2000:])
        q = "docker compose exec -T db mongosh --quiet parcel --eval \"print(JSON.stringify(db.parcels.aggregate([{\\$sortByCount:'\\$state'}]).toArray())); print('ledger sum', db.ledger.aggregate([{\\$group:{_id:null,s:{\\$sum:'\\$taka'}}}]).toArray()[0].s, 'in', db.ledger.countDocuments(), 'lines'); print('riders still carry', db.riders.aggregate([{\\$group:{_id:null,s:{\\$sum:'\\$carrying'}}}]).toArray()[0].s); print('asked more than once:', db.parcels.countDocuments({'history.5':{\\$exists:true}}))\""
        print("$ and what does the database say?"); print(subprocess.run(q, shell=True, cwd=d, env=e, capture_output=True, text=True).stdout.rstrip())
    finally: subprocess.run("docker compose down -v", shell=True, cwd=d, env=e, capture_output=True)
def parcel_photo(token):
    """Sends a parcel on the real page, a rider brings it, and the browser takes a picture on the way."""
    root = PARCEL.parent.parent; f = root / "photo-tmp.mjs"; png = str(LAB / "parcel.png")
    f.write_text("""
import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }).catch(() => chromium.launch()), p = await b.newPage({ viewport: { width: 430, height: 860 }, deviceScaleFactor: 2 });
const rider = (path, body = {}) => fetch("http://localhost:3000/api" + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.argv[3] }, body: JSON.stringify(body) });
await rider("/rider/here", { at: [90.37, 23.81] });
await p.goto("http://localhost:3000/"); await p.fill("[name=phone]", "01722222222"); await p.fill("[name=password]", "long-enough"); await p.fill("[name=name]", "Mina"); await p.click("form button");
await p.locator("#map").waitFor({ state: "visible" }); const map = await p.locator("#map").boundingBox();
await p.mouse.click(map.x + map.width * 0.22, map.y + map.height * 0.5); await p.mouse.click(map.x + map.width * 0.75, map.y + map.height * 0.62);
await p.waitForSelector("#send:not([hidden])"); console.log(await p.textContent("#hint")); await p.fill("#phone", "01911111111"); await p.click("#go");
await p.waitForFunction(() => document.querySelector("#state").textContent.startsWith("asked")); const id = (await p.textContent("#hint")).split(" ")[1].slice(0, -1);
await rider(`/parcels/${id}/accept`); await rider(`/parcels/${id}/pick`); await rider("/rider/here", { at: [90.39, 23.785] });
await p.waitForFunction(() => document.querySelector("#state").textContent.startsWith("picked")); await p.waitForTimeout(1500);
console.log(await p.textContent("#state")); console.log((await p.locator("#history li").allTextContents()).join(" > ")); await p.screenshot({ path: process.argv[2] }); await b.close();""")
    try: r = subprocess.run(["node", str(f), png, token["RIDER"]], cwd=root, env=env, capture_output=True, text=True)
    finally: f.unlink()
    if r.returncode: raise SystemExit(r.stderr[-1500:])
    print(r.stdout.rstrip())
    from PIL import Image
    Image.open(png).convert("RGB").save(os.environ["CHART"], "WEBP", quality=82)
DESK = pathlib.Path(__file__).resolve().parent.parent / "samples/cashdesk"
def cashdesk_tests():
    r = subprocess.run("node --test", shell=True, cwd=DESK, env=env, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stdout[-3000:])
    print("$ node --test"); print(clean(r.stdout))
def desk_photo(pages, size=(400, 640)):
    import pyweb_lab as w
    s = subprocess.Popen([sys.executable, "-m", "http.server", "5000", "--directory", str(DESK)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
    try: w.photo(LAB, pages, *size)
    finally: s.terminate(); shutil.rmtree(LAB / "shots", ignore_errors=True)
TAP = lambda *ids: " ".join(f"await p.click('[data-add={i}]');" for i in ids)
def cashdesk_page(): desk_photo([("tap", "/", TAP("oil", "oil", "oil", "oil", "oil", "soap", "tea")), ("paid", None, "await p.fill('#given', '1500'); await p.click('#pay');"), ("Bangla", None, TAP("rice", "milk") + " await p.click('#lang');")])
def cashdesk_offline():
    desk_photo([("with internet", "/", "await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500);" + TAP("tea") + " await p.click('#pay');"),
        ("server off, page loaded anew", None, "(await import('node:child_process')).execSync(\"pkill -f 'http[.]server 5000'\"); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('#today');"),
        ("goes on selling", None, TAP("egg", "egg") + " await p.fill('#given', '500'); await p.click('#pay');")])
    print("server stopped, network off, page loaded anew: still sells")
