"""Runs the lessons of the food delivery project (samples/food-delivery) against the real, running system.

Start it first:  cd samples/food-delivery && cp env.example .env && KITCHEN_TIMEOUT=25 docker compose up --build -d
"""
import json, os, pathlib, re, subprocess, time, uuid
root = pathlib.Path(__file__).resolve().parent.parent / "samples/food-delivery"
env = {**os.environ, "NO_PROXY": "*", "no_proxy": "*", "DOTNET_NOLOGO": "1", "KITCHEN_TIMEOUT": "25"}; env.pop("LESSON", None)
api = "http://localhost:8080"
settings = dict(l.split("=", 1) for l in (root / ".env").read_text().split() if "=" in l) if (root / ".env").exists() else {}

def same():
    """The code in the lesson must be the code in the project. '...' marks a part that the lesson leaves out."""
    text = pathlib.Path(os.environ["LESSON"]).read_text()
    parts = re.split(r"^(?://|#|<!--) === (\S+).*\n", text, flags=re.M)[1:]
    assert parts, "no file names in this lesson"
    for name, body in zip(parts[::2], parts[1::2]):
        real, at = (root / name).read_text(), 0
        for piece in re.split(r"^\s*(?://|#|<!--) \.\.\..*\n?", body, flags=re.M):
            piece = piece.strip("\n").rstrip()
            if not piece: continue
            found = real.find(piece, at)
            assert found >= 0, f"{name} is different from the lesson:\n{piece[:400]}"
            at = found + len(piece)

def sh(command, show=None, quiet=False, cut=None):
    r = subprocess.run(command, shell=True, cwd=root, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, executable="/bin/bash")
    if r.returncode: raise SystemExit(command + "\n" + r.stdout[-2000:])
    out = r.stdout.replace(str(root), ".").rstrip()
    if cut: out = "\n".join(l[:cut] for l in out.splitlines())
    if not quiet: print("$ " + (show or command)); print(out) if out else None
    return out

def call(method, path, token=None, body=None, key=None, show=None):
    """One HTTP call through the gateway. Prints it short and gives the answer back."""
    head = (["-H", f"Authorization: Bearer {token}"] if token else []) + (["-H", f"Idempotency-Key: {key}"] if key else [])
    if body is not None: head += ["-H", "Content-Type: application/json", "-d", json.dumps(body)]
    out = subprocess.run(["curl", "-s", "-w", "\n%{http_code}", "-X", method, api + path, *head], env=env, capture_output=True, text=True).stdout
    text, code = out.rsplit("\n", 1)
    if show is not False:
        print(f"{method} {path}" + (f"  {json.dumps(body, ensure_ascii=False)}" if body is not None else "") + (f"   ({show})" if show else ""))
        short = re.sub(r'"(accessToken)":"([^"]{12})[^"]*"', r'"\1":"\2..."', re.sub(r',?"traceId":"[^"]*"|"type":"[^"]*",', "", text))
        print(f"  {code} {short}".rstrip())
    return json.loads(text) if text and text[0] in "[{" else None

def customer(show=False): return call("POST", "/api/users/register", body={"email": f"rahim{uuid.uuid4().hex[:6]}@mail.com", "password": "biryani-123"}, show=show)["accessToken"]
def cook(): return call("POST", "/api/users/login", body={"email": "kitchen@food.local", "password": settings["KITCHEN_PASSWORD"]}, show=False)["accessToken"]
def new_order(*lines, phone="01711000000"): return {"address": {"street": "Road 5", "area": "Dhanmondi", "phone": phone}, "lines": [{"dishId": d, "quantity": q} for d, q in lines]}
def place(token, *lines, show=False, key=None): return call("POST", "/api/orders/v1", token, new_order(*lines), key or str(uuid.uuid4()), show)["id"]
def status(token, id): return call("GET", f"/api/orders/v1/{id}", token, show=False)
def until(token, id, what, seconds=40):
    for _ in range(seconds * 5):
        s = status(token, id)
        if s["status"] == what: return s
        time.sleep(0.2)
    raise SystemExit(f"{id} is {s}, not {what}")
def sql(db, query, show=None):
    out = sh(f"docker compose exec -T db psql -U food {db} -c '{query}'", quiet=True)
    print(f"{db}=> " + (show or query)); print("\n".join(l.rstrip() for l in out.splitlines() if not re.match(r"\(\d+ rows?\)|\s*$", l)))
def logs(service, word, since="30s", n=3):
    out = sh(f"docker compose logs {service} --no-log-prefix --since {since}", quiet=True)
    rows = [json.loads(l) for l in out.splitlines() if l.startswith("{")]
    return [r for r in rows if word in r["Message"]][-n:]
def tests(project, only=""):
    out = sh(f"dotnet test tests/{project} --logger 'console;verbosity=normal'" + (f" --filter {only}" if only else ""), quiet=True)
    print(f"$ dotnet test tests/{project}" + (f" --filter {only}" if only else ""))
    print("\n".join(re.sub(r" \[.*", "", l).strip() for l in out.splitlines() if re.match(r"\s*(Passed|Failed) |Total tests|\s+(Passed|Failed):", l)))
def trace(limit=60):
    """The trace that went through the most services in the last minutes."""
    import datetime as d, urllib.parse as q, urllib.request as u
    n, f = d.datetime.now(d.UTC), "%Y-%m-%dT%H:%M:%SZ"
    url = "http://localhost:16686/api/v3/traces?" + q.urlencode({"query.service_name": "gateway", "query.start_time_min": (n - d.timedelta(minutes=3)).strftime(f), "query.start_time_max": (n + d.timedelta(minutes=1)).strftime(f), "query.search_depth": 50})
    with u.build_opener(u.ProxyHandler({})).open(url) as page: found = json.load(page)
    all_ = {}
    for x in found["result"]["resourceSpans"]:
        service = next(a["value"]["stringValue"] for a in x["resource"]["attributes"] if a["key"] == "service.name")
        for y in x["scopeSpans"]:
            for z in y["spans"]: all_.setdefault(z["traceId"], []).append((int(z["startTimeUnixNano"]), int(z["endTimeUnixNano"]), service, z["name"], y["scope"]["name"]))
    return sorted(max(all_.values(), key=lambda t: (len({x[2] for x in t}), len(t))))
