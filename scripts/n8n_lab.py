"""Runs the n8n lessons in a real n8n 3 on localhost:5678 (Docker), with a throw-away database, mail catcher and shop server."""
import http.cookiejar, http.server, json, os, pathlib, re, shutil, socket, subprocess, sys, threading, time, urllib.error, urllib.request
here = pathlib.Path(__file__).resolve().parent; LAB = pathlib.Path("/tmp/n8n-lab"); URL = "http://localhost:5678"
cj = http.cookiejar.LWPCookieJar("/tmp/n8n-lab/login.txt"); web = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(cj))
LOGIN = {"emailOrLdapLoginId": "lab@example.com", "password": "Lab-only-12345"}
env = {k: v for k, v in os.environ.items() if not k.lower().endswith("_proxy")}
def call(m, p, b=None):
    r = urllib.request.Request(URL + "/rest" + p, method=m, data=None if b is None else json.dumps(b).encode(), headers={"content-type": "application/json", "browser-id": "lab"})
    try: return json.loads(web.open(r, timeout=60).read() or "{}").get("data")
    except urllib.error.HTTPError as e: raise SystemExit(f"{m} {p} {e.code} {e.read()[:1500].decode()}")
def flat(t):
    a = json.loads(t); done = {}
    def get(i):
        if i in done: return done[i]
        v = a[i]
        if isinstance(v, dict): o = done[i] = {}; o.update({k: get(int(x)) if isinstance(x, str) else x for k, x in v.items()}); return o
        if isinstance(v, list): o = done[i] = []; o.extend(get(int(x)) if isinstance(x, str) else x for x in v); return o
        done[i] = v; return v
    return get(0)
CREDS = {"postgres": ("postgres", {"host": "localhost", "port": 5432, "database": "n8nlab", "user": "postgres", "password": "pass", "ssl": "disable"}), "emailSend": ("smtp", {"host": "localhost", "port": 1025, "secure": False, "user": "", "password": "", "disableStartTls": True}),
         "lmChatOllama": ("ollamaApi", {"baseUrl": "http://localhost:11434"}), "embeddingsOllama": ("ollamaApi", {"baseUrl": "http://localhost:11434"}), "header": ("httpHeaderAuth", {"name": "x-shop-key", "value": "only-for-this-lesson"})}
def cred(kind):
    typ, data = CREDS[kind]
    for c in call("GET", "/credentials") or []:
        if c["name"] == kind: return typ, {"id": c["id"], "name": kind}
    c = call("POST", "/credentials", {"name": kind, "type": typ, "data": data}); return typ, {"id": c["id"], "name": kind}
def texts():
    t = pathlib.Path(os.environ["LESSON"]).read_text(); p = re.split(r"(?m)^// === .*\n", t); return [json.loads(x) for x in p if x.strip().startswith("{")]
def save(w, ids=None, keep=("errorWorkflow",)):
    for n in w["nodes"]:
        k = n["type"].split(".")[-1].replace("Tool", "") if n["type"].endswith("Tool") and "base" in n["type"] else n["type"].split(".")[-1]
        if k in CREDS: t, c = cred(k); n["credentials"] = {t: c}
        if n["parameters"].get("authentication") == "headerAuth" or n["parameters"].get("genericAuthType") == "httpHeaderAuth": t, c = cred("header"); n["credentials"] = {t: c}
    s = json.dumps(w)
    for i, x in enumerate(ids or [], 1): s = s.replace(f"WORKFLOW_{i}", x)
    return call("POST", "/workflows", json.loads(s) | {"settings": json.loads(s).get("settings", {"executionOrder": "v1"})})
def clear():
    for w in call("GET", "/workflows?limit=200") or []:
        if w.get("active") or w.get("activeVersionId"): call("POST", f"/workflows/{w['id']}/deactivate", {})
        if not w.get("isArchived"): call("POST", f"/workflows/{w['id']}/archive", {})
        call("DELETE", f"/workflows/{w['id']}")
def execution(i, wait=60, until=("success", "error", "crashed", "canceled")):
    for _ in range(wait * 5):
        e = call("GET", f"/executions/{i}")
        if e["status"] in until: e["data"] = flat(e["data"]); return e
        time.sleep(0.2)
    raise SystemExit("no end: " + str(e)[:800])
def short(j, n=150): s = json.dumps(j, ensure_ascii=False); return s if len(s) <= n else s[:n] + " ..."
def items(e, show, limit=6):
    runs = e["data"]["resultData"]["runData"]; bad = e["data"]["resultData"].get("error")
    if bad and bad.get("node", {}).get("name") not in (show or runs): print("STOPPED at", bad.get("node", {}).get("name"), ":", bad.get("message"), bad.get("description") or "")
    for n in show or runs:
        if n not in runs: print(f"{n}: not reached"); continue
        for k, run in enumerate(runs[n]):
            if run.get("error"): print(f"{n}: ERROR {run['error'].get('message')}")
            outs = next(iter((run.get("data") or {}).values()), []) or []
            for o, its in enumerate(outs):
                if not its: continue
                label = f"{n}" + (f", run {k + 1}" if len(runs[n]) > 1 else "") + (f", output {o + 1}" if len(outs) > 1 else ""); print(f"{label}: {len(its)} item{'s' if len(its) != 1 else ''}")
                for it in its[:limit]: print("   " + short(it["json"]) + ("  + file " + ", ".join(b.get("fileName") or "?" for b in it["binary"].values()) if it.get("binary") else ""))
                if len(its) > limit: print(f"   ... and {len(its) - limit} more")
def photo(path, w=1200, h=520, out="CHART"):
    f = here.parent / "photo-tmp.mjs"; png = "/tmp/n8n-lab/photo.png"
    f.write_text("""import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }), p = await b.newPage({ viewport: { width: +process.argv[4] + 0, height: +process.argv[5] + 0 }, deviceScaleFactor: 1.25 });
await p.context().addCookies([{ name: "n8n-auth", value: process.argv[6], domain: "localhost", path: "/" }]); await p.addInitScript(() => localStorage.setItem("n8n-browserId", "lab"));
await p.goto("http://localhost:5678" + process.argv[2]); await p.waitForTimeout(3500);
const c = p.locator(process.argv[7]).first(); await c.waitFor({ timeout: 15000 }); await p.addStyleTag({ content: `[data-test-id="canvas-controls"], .vue-flow__minimap, [class*="_runWorkflowButtonContainer"], [class*="executionButtons"], [class*="executionPreview"] > div:first-child, [class*="_toast"], .el-notification, [data-test-id="canvas-wrapper"] ~ *, [data-test-id="canvas-build-with-ai"] { display: none !important }` });
await p.keyboard.press("1"); await p.waitForTimeout(900); await c.screenshot({ path: process.argv[3] }); await b.close();""")
    try: r = subprocess.run(["node", str(f), path, png, str(w), str(h), next(c.value for c in cj if c.name == 'n8n-auth'), '[data-test-id="canvas"], .vue-flow'], cwd=here.parent, env=env, capture_output=True, text=True)
    finally: f.unlink()
    if r.returncode: raise SystemExit(r.stderr[-1500:])
    from PIL import Image, ImageChops
    im = Image.open(png).convert("RGB"); im.save(os.environ["CHART"], "WEBP", quality=85)
def servers(names):
    out = []
    for n in names:
        if n == "shop": out.append(subprocess.Popen([sys.executable, str(here / "flutter_api.py")], env=env))
        if n == "ai": out.append(subprocess.Popen([sys.executable, str(here / "fake_ollama.py")], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        if n == "mail": threading.Thread(target=mailbox, daemon=True).start()
        if n == "db": subprocess.run("docker exec pg psql -qU postgres -c 'DROP DATABASE IF EXISTS n8nlab WITH (FORCE)' -c 'CREATE DATABASE n8nlab'", shell=True, check=True, capture_output=True)
    time.sleep(1.2); return out
mails = []
def mailbox():
    s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("127.0.0.1", 1025)); s.listen(20)
    def talk(c):
        f = c.makefile("rwb", buffering=0); say = lambda t: f.write((t + "\r\n").encode()); say("220 lab"); m = {}
        while l := f.readline().decode().strip():
            u = l.upper()
            if u.startswith("EHLO") or u.startswith("HELO"): say("250 lab")
            elif u.startswith("DATA"):
                say("354 go"); body = b""
                while (x := f.readline()) != b".\r\n": body += x
                import email, email.policy; msg = email.message_from_bytes(body, policy=email.policy.default); t = msg.get_body(("plain", "html"))
                mails.append(f"To: {msg['to']}\nSubject: {msg['subject']}\n" + (re.sub(r"<[^>]+>", "", t.get_content()).strip() if t else "") + "".join(f"\nAttachment: {a.get_filename()}" for a in msg.iter_attachments())); say("250 ok")
            elif u.startswith("QUIT"): say("221 bye"); break
            else: say("250 ok")
        c.close()
    while True: c, _ = s.accept(); threading.Thread(target=talk, args=(c,), daemon=True).start()
def start(need):
    if not subprocess.run("curl -s localhost:5678/healthz", shell=True, env=env, capture_output=True).stdout: raise SystemExit("n8n is not running")
    try: cj.load(ignore_discard=True); call("GET", "/login")
    except (OSError, SystemExit): cj.clear(); call("POST", "/login", LOGIN); cj.save(ignore_discard=True)
    clear(); return servers(need)
def run(show=None, need=(), pic=True, sql=None, before=None, tail=None, limit=6, h=520, w=1200, wait=60, main=0):
    """Press "Execute workflow"."""
    ps = start(need)
    try:
        for x in ([before] if isinstance(before, str) else before or []): subprocess.run(["docker", "exec", "-i", "pg", "psql", "-qU", "postgres", "n8nlab"], input=x, text=True, check=True, capture_output=True)
        ws = []; T = texts()
        for t in T[1:]: ws.append(save(t))
        ids = [x["id"] for x in ws]; first = save(T[0], ids)
        for x in ws: publish(x)
        trig = next(n["name"] for n in first["nodes"] if "rigger" in n["type"] or n["type"].endswith("webhook"))
        r = call("POST", f"/workflows/{first['id']}/run", {"workflowData": first, "triggerToStartFrom": {"name": trig}}); e = execution(r["executionId"], wait); items(e, show, limit); time.sleep(0.5)
        if e["data"]["resultData"].get("error") and not show: print("STOPPED:", e["data"]["resultData"]["error"].get("message"))
        after(sql, tail); pic and photo(f"/workflow/{first['id']}/executions/{r['executionId']}", w, h)
    finally: [p.kill() for p in ps]
def publish(w): call("POST", f"/workflows/{w['id']}/activate", {"versionId": w["versionId"]})
def after(sql, tail):
    for m in mails: print("--- mail in the inbox\n" + m)
    if sql: print("$ " + sql); print(subprocess.run(["docker", "exec", "pg", "psql", "-U", "postgres", "n8nlab", "-c", sql], capture_output=True, text=True).stdout.rstrip())
    if tail: tail()
def clean(t): return re.sub(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22}", "<id>", t)
def live(*commands, show=None, need=(), sql=None, before=None, pic=True, h=520, w=1200, limit=6, settle=0.8, errors=False):
    """Publish it, then call it from outside."""
    ps = start(need)
    try:
        for x in ([before] if isinstance(before, str) else before or []): subprocess.run(["docker", "exec", "-i", "pg", "psql", "-qU", "postgres", "n8nlab"], input=x, text=True, check=True, capture_output=True)
        T = texts(); ws = [save(t) for t in T[1:]]; ids = [x["id"] for x in ws]
        if errors: T[0]["settings"] = {"executionOrder": "v1", "errorWorkflow": ws[0]["id"]}
        first = save(T[0], ids)
        for x in ws: publish(x)
        publish(first); time.sleep(0.8); e2 = env | {"N": URL, "J": "content-type: application/json"}
        for c in commands:
            c, _, real = c.partition(" #! "); print("$ " + c); r = subprocess.run(real or c, shell=True, env=e2, capture_output=True, text=True, executable="/bin/bash"); print(clean(r.stdout.rstrip() or r.stderr[-500:].rstrip()))
        time.sleep(settle); es = call("GET", "/executions?limit=5&filter=" + urllib.request.quote(json.dumps({"workflowId": first["id"]})))["results"]
        if show is not None and es: items(execution(es[0]["id"]), show, limit)
        after(sql, None); pic and es and photo(f"/workflow/{first['id']}/executions/{es[0]['id']}", w, h)
    finally: [p.kill() for p in ps]
def form():
    """Opens the form in a browser, fills it in and takes its picture."""
    ps = start(()); f = here.parent / "photo-tmp.mjs"
    try:
        w = save(texts()[0]); publish(w); time.sleep(0.8)
        f.write_text("""import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }), p = await b.newPage({ viewport: { width: 520, height: 640 }, deviceScaleFactor: 1.5 });
await p.goto("http://localhost:5678/form/leave"); await p.waitForTimeout(1500); const i = p.locator("input:visible"); if (!(await i.count())) { await p.screenshot({ path: "/tmp/w/form.png" }); console.error((await p.content()).slice(-1800)); process.exit(1); } await i.nth(0).fill("Asha"); await i.nth(1).fill("2"); await p.locator("select").selectOption("Family"); await p.screenshot({ path: "/tmp/n8n-lab/form.png" });
await p.locator("button[type=submit], #submit-btn").click(); await p.waitForTimeout(1200); console.log("the page says: " + (await p.locator("body").innerText()).split("\\n").filter(Boolean)[0]); await b.close();""")
        r = subprocess.run(["node", str(f)], cwd=here.parent, env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stderr[:2500])
        print(r.stdout.rstrip()); time.sleep(0.5); e = call("GET", "/executions?limit=1&filter=" + urllib.request.quote(json.dumps({"workflowId": w["id"]})))["results"][0]; items(execution(e["id"]), ["Request", "Yes at once"])
        photo(f"/workflow/{w['id']}/executions/{e['id']}", 1000, 420)
        from PIL import Image
        a, c = Image.open("/tmp/n8n-lab/form.png").convert("RGB"), Image.open("/tmp/n8n-lab/photo.png").convert("RGB"); c = c.resize((a.width * c.width // c.width + 320, (a.width + 320) * c.height // c.width)); o = Image.new("RGB", (a.width + c.width + 20, max(a.height, c.height)), "white"); o.paste(a, (0, 0)); o.paste(c, (a.width + 20, 0)); o.save(os.environ["CHART"], "WEBP", quality=85)
    finally: f.unlink(missing_ok=True); [p.kill() for p in ps]
def last(w): return call("GET", "/executions?limit=1&filter=" + urllib.request.quote(json.dumps({"workflowId": w["id"]})))["results"][0]["id"]
def curl(shown, real): print("$ " + shown); r = subprocess.run(real, shell=True, env=env | {"N": URL, "J": "content-type: application/json"}, capture_output=True, text=True, executable="/bin/bash"); print(clean(r.stdout.rstrip())); return r.stdout
def approval():
    ps = start(["mail"]); w = save(texts()[0]); publish(w); time.sleep(0.8)
    curl("the customer asks: 800 taka back", """curl -s $N/webhook/refund -H "$J" -d '{"name":"Asha","taka":800}'"""); time.sleep(2); i = last(w); print("status of the workflow:", call("GET", f"/executions/{i}")["status"])
    m = mails.pop(); print("--- mail in the inbox\n" + re.sub(r"waiting/\d+\?signature=\w+", "waiting/<secret>?signature=<secret>", m)); url = re.search(r"Yes: (\S+)", m)[1]
    curl("a stranger guesses the address", f"curl -s -w ' %{{http_code}}' '{re.sub('signature=.*', 'signature=abc&answer=yes', url)}'"); curl("the boss clicks on Yes", f"curl -s '{url}'"); time.sleep(1); items(execution(i), ["Yes?", "Pay back"]); photo(f"/workflow/{w['id']}/executions/{i}", 1200, 480)
def mcp():
    ps = start(["shop"])
    try:
        w = save(texts()[0]); publish(w); time.sleep(1); H = "-H 'content-type: application/json' -H 'accept: application/json, text/event-stream'"; K = "-H 'x-shop-key: only-for-this-lesson'"
        curl("without the key", f"""curl -s -w ' %{{http_code}}' $N/mcp/shop {H} -d '{{}}'""")
        init = """{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"lab","version":"1"}}}"""
        s = subprocess.run(f"curl -si $N/mcp/shop {H} {K} -d '{init}'", shell=True, env=env | {"N": URL}, capture_output=True, text=True).stdout; sid = re.search(r"(?i)mcp-session-id: (\S+)", s); S = f"-H 'mcp-session-id: {sid[1]}'" if sid else ""
        subprocess.run(f"""curl -s $N/mcp/shop {H} {K} {S} -d '{{"jsonrpc":"2.0","method":"notifications/initialized"}}'""", shell=True, env=env | {"N": URL}, capture_output=True)
        def ask(shown, body):
            r = subprocess.run(["bash", "-c", f"curl -s {URL}/mcp/shop {H} {K} {S} -d '{body}'"], env=env, capture_output=True, text=True).stdout; j = json.loads(re.search(r"\{.*\}", r)[0]); print("$ " + shown); return j.get("result", j)
        r = ask("tools/list", '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'); [print(f"{t['name']}: {t['description']}  needs {list(t['inputSchema'].get('properties', {}))}") for t in r["tools"]]
        for n, a in (("products", {"word": "tea"}), ("bill", {"price": 60, "pieces": 3})): r = ask(f"tools/call {n} {json.dumps(a)}", json.dumps({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": n, "arguments": a}})); print(short(r["content"][0]["text"] if "content" in r else r, 300))
    finally: [p.kill() for p in ps]
def compose():
    d = pathlib.Path("/tmp/n8n-compose"); d.mkdir(exist_ok=True); (d / "compose.yaml").write_text(pathlib.Path(os.environ["LESSON"]).read_text().replace("docker.n8n.io/n8nio/n8n:3.7.5", "n8nio/n8n:latest").replace("DB_TYPE:", "N8N_LISTEN_ADDRESS: 0.0.0.0\n    N8N_WORKER_SERVER_ADDRESS: 0.0.0.0\n    DB_TYPE:")   # this machine has no IPv6); (d / ".env").write_text("DB_PASSWORD=only-for-this-lesson\nN8N_ENCRYPTION_KEY=only-for-this-lesson-key\nWEBHOOK_URL=http://localhost:5690\n")
    try:
        r = subprocess.run("docker compose up -d --wait --wait-timeout 240", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=400)
        if r.returncode: raise SystemExit(r.stderr[-1500:] + subprocess.run("docker compose logs --tail 20 n8n worker", shell=True, cwd=d, env=env, capture_output=True, text=True).stdout[-3000:])
        time.sleep(8); print("$ docker compose up -d"); print(subprocess.run("docker compose ps --format '{{.Service}} {{.State}}'", shell=True, cwd=d, env=env, capture_output=True, text=True).stdout.rstrip()); print("$ docker compose logs worker"); print("\n".join(sorted({re.sub(r"^\S+\s+\| +", "", l) for l in subprocess.run("docker compose logs worker", shell=True, cwd=d, env=env, capture_output=True, text=True).stdout.splitlines() if re.search(r"ready|Concurrency|Version", l)})))
        print("$ curl localhost:5690/healthz/readiness"); print(subprocess.run("curl -s localhost:5690/healthz/readiness", shell=True, env=env, capture_output=True, text=True).stdout)
    finally: subprocess.run("docker compose down -v", shell=True, cwd=d, env=env, capture_output=True)
def shopsql(): return (here.parent / "samples/n8n-shop/tables.sql").read_text()
def psql(q, shown=None): r = subprocess.run(["docker", "exec", "-i", "pg", "psql", "-U", "postgres", "n8nlab", "-c", q], capture_output=True, text=True); print("$ " + (shown or q)); print((r.stdout or r.stderr).rstrip())
def sqltest():
    servers(["db"]); subprocess.run(["docker", "exec", "-i", "pg", "psql", "-qU", "postgres", "n8nlab", "-v", "ON_ERROR_STOP=1"], input=shopsql(), text=True, check=True, capture_output=True)
    psql("""SELECT * FROM book_order('a', 'Asha', 'a@x.com', '[{"sku":"RICE","n":2},{"sku":"TEA","n":1}]')"""); psql("""SELECT * FROM book_order('a', 'Asha', 'a@x.com', '[{"sku":"RICE","n":2}]')""", "the same ref once more"); psql("""SELECT * FROM book_order('b', 'B', 'b@x.com', '[{"sku":"TEA","n":2},{"sku":"TEA","n":2},{"sku":"GOLD","n":1}]')""", "4 teas in two lines, and gold"); psql("SELECT sku, stock FROM products")
def cli():
    start(["db", "mail"]); subprocess.run(["docker", "exec", "-i", "pg", "psql", "-qU", "postgres", "n8nlab"], input=shopsql(), text=True, check=True, capture_output=True)
    w = save(json.loads((here.parent / "samples/n8n-shop/new-order.json").read_text())); publish(w); time.sleep(1)
    print("$ n8n export:workflow --all --separate --pretty"); subprocess.run("docker exec n8n sh -c 'rm -f /home/node/.n8n/export/*.json; mkdir -p /home/node/.n8n/export; n8n export:workflow --all --separate --pretty --output=/home/node/.n8n/export/'", shell=True, env=env, capture_output=True); f = next((LAB / "export").glob("*.json")); j = json.loads(f.read_text()); print(f"1 file: {j['name']}, {len(j['nodes'])} nodes"); print("a password in it?", "yes" if "\"pass\"" in f.read_text() else "no")
    t = re.split(r"# === test.sh.*\n", pathlib.Path(os.environ["LESSON"]).read_text())[1]; r = subprocess.run(["bash", "-c", t], env=env | {"N": URL}, capture_output=True, text=True); print("$ bash test.sh"); print(r.stdout.rstrip() + r.stderr); print("exit code", r.returncode)
