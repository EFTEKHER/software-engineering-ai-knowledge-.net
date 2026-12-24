"""The DevOps lessons: bash and git, docker, a real small Kubernetes (k3s, started by /tmp/w/k3s-up.sh), Terraform with the docker provider, Ansible, Prometheus."""
import json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
from java_lab import split
here = pathlib.Path(__file__).resolve().parent; SRC = here.parent / "samples/devops-links"
env = {k: v for k, v in os.environ.items() if k not in ("LESSON", "NODE_USE_ENV_PROXY") and not k.lower().endswith("_proxy")} | {"PATH": "/tmp/w/node/bin:/tmp/w:" + os.environ["PATH"], "KUBECONFIG": "/tmp/w/kube.yaml", "NO_COLOR": "1", "GIT_PAGER": "cat"}

def files(first="main.sh"):
    d = pathlib.Path(tempfile.mkdtemp(prefix="devops-", dir="/tmp"))
    for f, b in split(pathlib.Path(os.environ["LESSON"]).read_text(), first).items():
        (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(b.strip("\n") + "\n")
        if f.endswith(".sh"): (d / f).chmod(0o755)
    return d
def run(c, d, more=None, t=280): return subprocess.run(["bash", "-c", c], cwd=d, env=env | (more or {}), capture_output=True, text=True, timeout=t)
def say(c, d, more=None, ok=False, drop=None):
    shown, _, real = c.partition(" #! "); r = run(real or shown, d, more); print("$ " + shown)
    o = "\n".join(l.rstrip() for l in re.sub(r"\x1b\[[\d;]*m", "", r.stdout + r.stderr).splitlines() if l.strip() and not (drop and re.search(drop, l)))
    if ok and r.returncode: raise SystemExit(o)
    if o: print(o)
    return r
def bash(*commands):
    d = files()
    for c in commands: say(c, d)

def images():
    d = files("Dockerfile"); say("docker build --build-arg VERSION=1.0.0 -t hello:1.0.0 . #! docker build -q --build-arg VERSION=1.0.0 -t hello:1.0.0 . | cut -c1-19", d, ok=True)
    try:
        say("docker run -d -p 3999:3000 --name hello hello:1.0.0, then ask, and look inside #! docker run -d --name hello-t -p 3999:3000 hello:1.0.0 >/dev/null; sleep 1; curl -s localhost:3999; echo; docker exec hello-t sh -c 'whoami; ls'", d)
        t = time.time(); run("docker stop -t 8 hello-t", d); print(f"$ docker stop hello\n{'stops at once' if time.time() - t < 3 else 'had to be forced'}")
        size = int(run("docker image inspect -f '{{.Size}}' hello:1.0.0", d).stdout) / 1e6; print(f"size of the finished image: {size:.0f} MB")
        f = d / "server.js"; f.write_text(f.read_text().replace("`Hello", "`Helo")); r = run("docker build -t hello:1.0.1 . 2>&1", d)
        print("$ docker build ... after a typing mistake"); print("no image: the test is red" if r.returncode and "greets" in r.stdout else r.stdout[-800:])
    finally: run("docker container remove -f hello-t; docker image remove hello:1.0.0", d)

def pipeline():
    """Plays the run steps of a workflow, job by job."""
    import yaml
    d = files("server.js"); y = yaml.safe_load((d / ".github/workflows/check.yml").read_text())
    def play():
        done = {}
        for name, j in y["jobs"].items():
            if any(not done[n] for n in j.get("needs", [])): print(f"  {name:<13} skipped"); done[name] = False; continue
            good = True
            for m in (j.get("strategy", {}).get("matrix", {}).get("suite") or [None]):
                for s in j["steps"]:
                    if "run" not in s: continue
                    c = s["run"].replace("${{ matrix.suite }}", str(m)); r = run(c, d, {"GITHUB_SHA": "c0ffee1234567"}); good &= not r.returncode
                    print(f"  {name + (f' ({m})' if m else ''):<13} {'ok ' if not r.returncode else 'RED'} {c[:62]}")
                    if r.returncode: print("       found:", (r.stdout + r.stderr).strip().splitlines()[0][:90]); break
            done[name] = good
    print("push 1"); play(); (d / "db.js").write_text('const password = "hunter2hunter2";\n'); print("push 2, with a password in the code"); play()

class Space:
    """A name space of its own for each lesson."""
    def __init__(self, first): self.first = first
    def __enter__(self):
        subprocess.run(["bash", "/tmp/w/k3s-up.sh"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.d = files(self.first); self.ns = "lesson-" + str(int(time.time()) % 100000); self.k(f"create namespace {self.ns}", ok=True); return self
    def __exit__(self, *a): run(f"kubectl delete namespace {self.ns} --wait=false", self.d)
    def k(self, c, ok=False):
        r = run(f"kubectl -n {self.ns} {c}", self.d)
        if ok and r.returncode: raise SystemExit(c + "\n" + r.stdout + r.stderr)
        return (r.stdout + r.stderr).strip()
    def show(self, c, shown=None, last=None):
        o = self.k(c).splitlines(); print("$ kubectl " + (shown or c)); print("\n".join(l.rstrip() for l in (o[-last:] if last else o)))
    def pods(self, app):
        now = time.time(); p = json.loads(self.k(f"get pods -l app={app} -o json"))["items"]
        return [(x["metadata"]["name"], all(c["ready"] for c in x["status"].get("containerStatuses", [{"ready": False}])), sum(c["restartCount"] for c in x["status"].get("containerStatuses", [])), "deletionTimestamp" in x["metadata"]) for x in p]
    def until(self, what, seconds=60):
        for _ in range(seconds * 2):
            if what(): return True
            time.sleep(0.5)
        raise SystemExit("waited in vain")
def answers(port, n=20, path="/"):
    from collections import Counter
    return Counter(run(f"for i in $(seq {n}); do curl -s -m 3 localhost:{port}{path} || echo nothing; done", "/tmp").stdout.split("\n")[:-1])

def first_pods():
    with Space("web.yaml") as s:
        s.show("apply -f web.yaml"); s.k("rollout status deploy/web --timeout 90s", ok=True); s.show("get deployment web")
        time.sleep(1); print("$ thirty visits"); print(len(answers(30081, 30)), "different pods have answered")
        old = {p[0] for p in s.pods("web")}; victim = sorted(old)[0]; t = time.time(); s.k(f"delete pod {victim} --wait=false")
        s.until(lambda: len([p for p in s.pods("web") if p[1] and not p[3]]) == 3 and {p[0] for p in s.pods("web") if not p[3]} != old)
        now = [p for p in s.pods("web") if not p[3]]; print("$ kubectl delete pod (one of the three)"); print(f"{len(now)} pods are running again, {len([p for p in now if p[0] not in old])} of them is new, after {'less than 15' if time.time() - t < 15 else 'some'} seconds")
        s.k("scale deployment web --replicas=5"); s.show("rollout status deploy/web --timeout 60s", "scale deployment web --replicas=5", last=1)
def health():
    with Space("shop.yaml") as s:
        s.show("create secret generic shop --from-literal=token=only-for-the-lesson"); s.k("apply -f shop.yaml", ok=True); s.show("rollout status deploy/shop --timeout 90s", "apply -f shop.yaml", last=1)
        print("$ what does the program see?"); print(s.k("""exec deploy/shop -- node -e "console.log(process.env.GREETING, '| token has', process.env.TOKEN.length, 'letters | file:', require('fs').readFileSync('/etc/shop/menu.txt', 'utf8').trim())" """))
        a, b = sorted(p[0] for p in s.pods("shop")); s.k(f"""exec {a} -- node -e "fetch('http://localhost:3000/busy')" """); s.until(lambda: not all(p[1] for p in s.pods("shop")))
        time.sleep(1); print("$ the first one says: I am busy"); print("ready:", [p[1] for p in sorted(s.pods("shop"))], "| restarts:", [p[2] for p in sorted(s.pods("shop"))], "| gets visitors:", s.k("get endpointslices -l kubernetes.io/service-name=shop -o jsonpath='{range .items[*].endpoints[*]}{.conditions.ready} {end}'"))
        s.k(f"""exec {b} -- node -e "fetch('http://localhost:3000/hang').catch(() => {{}}); setTimeout(() => process.exit(), 300)" """); s.until(lambda: max(p[2] for p in s.pods("shop")) > 0)
        print("$ the second one hangs"); print("restarts:", [p[2] for p in sorted(s.pods("shop"))], "<- Kubernetes has started it anew")
def rollout():
    with Space("web.yaml") as s:
        s.k("apply -f web.yaml", ok=True); s.show("rollout status deploy/web --timeout 90s", "apply -f web.yaml", last=1)
        s.k("set env deploy/web VERSION=2"); s.show("rollout status deploy/web --timeout 90s", "set env deployment/web VERSION=2", last=1); time.sleep(3); print("visitors see:", dict(answers(30082, path="/hello.txt")))
        s.k("set env deploy/web VERSION=broken"); time.sleep(8); p = [x for x in s.pods("web") if not x[3]]; print("$ kubectl set env deployment/web VERSION=broken"); print(f"{len(p)} pods, {sum(x[1] for x in p)} ready"); print("visitors see:", dict(answers(30082, path="/hello.txt")))
        s.show("rollout undo deploy/web", "rollout undo deployment/web"); s.show("rollout status deploy/web --timeout 90s", last=1)

def terraform():
    d = files("main.tf"); T = pathlib.Path("/tmp/w/tf"); shutil.copytree(T / ".terraform", d / ".terraform"); shutil.copy(T / ".terraform.lock.hcl", d)
    tf = lambda c: run(f"docker run --rm --network host -v {d}:/w -w /w -v /var/run/docker.sock:/var/run/docker.sock hashicorp/terraform {c} -no-color 2>&1", d)
    def show(c, shown, keep):
        r = tf(c); print("$ terraform " + shown); o = [l.rstrip() for l in r.stdout.splitlines() if re.search(keep, l)]; print("\n".join(o)); return r
    try:
        show("plan", "plan", r"^  # |^Plan:|Error"); r = show("apply -auto-approve", "apply", r"^Apply|^addresses|^  \"http|^password|^Error")
        if r.returncode: raise SystemExit(r.stdout[-2500:])
        time.sleep(1); print("$ curl localhost:8101 localhost:8102"); print("both answer:", all("nginx" in run(f"curl -s localhost:{p}", d).stdout for p in (8101, 8102)))
        show("plan", "plan (nothing was changed)", r"^No changes|^Plan:"); run("docker container remove -f tf-web-2", d); show("plan", "plan (somebody has removed a container by hand)", r"^  # docker_container.*(will|must)|^Plan:")
        show("apply -auto-approve -var copies=3", "apply -var copies=3", r"^Apply|Error"); show("plan -var copies=9", "plan -var copies=9", r"Between|Error:")
    finally: r = show("destroy -auto-approve", "destroy", r"^Destroy|Error")
def ansible():
    d = files("site.yml"); run("docker run -d --name ans-t -v " + str(d) + ":/w -w /w ans-lab sleep 600", d)
    go = lambda: run("docker exec -e ANSIBLE_NOCOLOR=1 -e ANSIBLE_LOCALHOST_WARNING=False -e ANSIBLE_PYTHON_INTERPRETER=/usr/local/bin/python3 ans-t ansible-playbook -i hosts.ini site.yml", d)
    def show(title, keep):
        r = go(); print("$ ansible-playbook -i hosts.ini site.yml   " + title)
        if r.returncode: raise SystemExit((r.stdout + r.stderr)[-2500:])
        task = ""
        for l in r.stdout.splitlines():
            if m := re.match(r"(?:TASK|RUNNING HANDLER) \[(.*?)\]", l): task = m[1]
            elif re.match(r"(changed|ok|failed):", l) and re.match(keep, l) and "Gathering" not in task: print(f"  {l.split(':')[0]:<8} {task}")
            elif l.startswith("server1 "): print("  " + re.sub(r"\s+", " ", l.split(":", 1)[1]).strip().split(" unreachable")[0])
    try:
        show("(first time)", "."); show("(again)", "changed"); run("docker exec ans-t sh -c 'echo hacked > /srv/shop/shop.conf'", d); show("(somebody has changed the file)", "changed"); print("$ cat /srv/shop/shop.conf"); print(run("docker exec ans-t cat /srv/shop/shop.conf", d).stdout.strip())
    finally: run("docker container remove -f ans-t", d)
def monitoring():
    d = files("prometheus.yml"); ps = []; run("docker run -d --name mon-r --network host redis:7-alpine redis-server --port 6390 --save ''", d)
    try:
        ps.append(subprocess.Popen(["node", "server.js"], cwd=SRC / "app", env=env | {"REDIS_URL": "redis://localhost:6390", "VERSION": "1.0.0"}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        run(f"docker run -d --name mon-p --network host -v {d}/prometheus.yml:/etc/prometheus/prometheus.yml:ro -v {d}/rules.yml:/etc/prometheus/rules.yml:ro prom/prometheus --config.file=/etc/prometheus/prometheus.yml", d); time.sleep(4)
        ps.append(subprocess.Popen(["node", str(SRC / "load.js"), "http://localhost:3000", "70"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)); time.sleep(20)
        import urllib.parse
        def ask(q): return json.loads(run(f"curl -s 'localhost:9090/api/v1/query?query={urllib.parse.quote(q)}'", d).stdout)["data"]["result"]
        def alarms(): return [(a["labels"]["alertname"], a["state"], a["annotations"]["summary"]) for a in json.loads(run("curl -s localhost:9090/api/v1/alerts", d).stdout)["data"]["alerts"]]
        q = (d / "questions.txt").read_text().splitlines()
        print("$ how many answers in 30 seconds?"); [print("  code", x["metric"]["code"], "more than", int(float(x["value"][1]) // 1000) * 1000) for x in ask(q[0]) if float(x["value"][1]) > 1000]
        print("$ 95 of 100 visitors wait at most"); print(f"  {float(ask(q[1])[0]['value'][1]) * 1000:.0f} ms"); print("$ alarms?"); print(" ", alarms() or "none")
        run("docker stop -t 1 mon-r", d); t = time.time(); print("--- now the store is switched off")
        while not any(a[1] == "firing" for a in alarms()) and time.time() - t < 45: time.sleep(0.5)
        print("$ up?"); print("  up =", ask(q[2])[0]["value"][1]); print("$ alarms?"); a = alarms(); print("  " + (f"{a[0][0]} is {a[0][1]}, after {'less than 30' if time.time() - t < 30 else 'many'} seconds" if a else "none")); assert a
    finally: [p.terminate() for p in ps]; run("docker container remove -f mon-r mon-p", d)
def gitops():
    with Space("gitops.sh") as s:
        d = s.d; (d / "live/kustomization.yaml").write_text((d / "live/kustomization.yaml").read_text() + f"namespace: {s.ns}\n")
        g = "git -c user.name=Asha -c user.email=asha@example.com"; r = run(f"git init -q -b main remote && cp -r base live remote/ && cd remote && git add . && {g} commit -qm 'web with 2 copies' && cd .. && git clone -q remote cluster", d); assert not r.returncode, r.stderr
        log = open(d / "log.txt", "w"); p = subprocess.Popen(["bash", "gitops.sh"], cwd=d, env=env, stdout=log, stderr=log); seen = 0
        copies = lambda: s.k("get deploy web -o jsonpath='{.spec.replicas} {.spec.template.spec.containers[0].env[0].value}'")
        def news(title, want):
            nonlocal seen
            s.until(lambda: copies() == want, 40); time.sleep(1); t = (d / "log.txt").read_text(); print("--- " + title); print("\n".join("  " + l.rstrip() for l in t[seen:].splitlines())); seen = len(t); print("  in the cluster:", copies())
        try:
            news("the first look into Git", "2 calm"); run(f"cd remote && sed -i 's/calm/happy/' base/web.yaml && {g} commit -qam 'be happy'", d); news("Asha commits: MOOD = happy", "2 happy")
            s.k("scale deploy web --replicas=5"); time.sleep(4); news("somebody secretly types: kubectl scale --replicas=5", "2 happy")
            run(f"cd remote && {g} revert --no-edit HEAD", d); news("git revert", "2 calm")
        finally: p.terminate()

def links_tests():
    r = run("node --test", SRC / "app"); assert not r.returncode, r.stdout; print("$ node --test"); print("\n".join(re.sub(r" \([\d.]+ms\)", "", l) for l in r.stdout.splitlines() if "✔" in l))
    d = files("x.js"); p = subprocess.Popen(["node", "server.js"], cwd=SRC / "app", env=env | {"PORT": "3055", "VERSION": "1.0.0", "SLOW_MS": "700", "LEAVE_MS": "300"}, stdout=open(d / "log.txt", "w"), stderr=subprocess.STDOUT); time.sleep(0.6)
    say("curl -i localhost:3000/links -d '{\"address\": \"https://example.com/sale\"}' #! curl -si localhost:3055/links -d '{\"address\": \"https://example.com/sale\"}' | grep -E 'HTTP|version|code' | sed -E 's/\"code\":\"[a-z0-9]+\"/\"code\":\"<six letters>\"/'", d)
    q = subprocess.Popen("curl -s -o /dev/null -w '%{http_code}' localhost:3055/", shell=True, env=env, stdout=subprocess.PIPE, text=True); time.sleep(0.2); p.terminate(); time.sleep(0.05); ready = run("curl -s -o /dev/null -w '%{http_code}' localhost:3055/ready", d).stdout
    print("$ stop it while somebody is still waiting for an answer"); print(f"  /ready says {ready}, the waiting customer still gets {q.communicate()[0]}, exit code {p.wait(10)}")
class Live:
    """The project in the cluster, in a name space of its own."""
    def __enter__(self):
        subprocess.run(["bash", "/tmp/w/k3s-up.sh"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); run("kubectl delete namespace links --ignore-not-found --timeout 90s", SRC); self.ns = "links"; self.d = SRC
        for v in ("1.0.0", "1.1.0"): r = run(f"docker build -q --build-arg VERSION={v} -t links:{v} app", SRC); assert not r.returncode, r.stderr
        r = run("kubectl create namespace links && kubectl apply -k k8s/live && kubectl -n links rollout status sts/store --timeout 90s && kubectl -n links rollout status deploy/links --timeout 90s", SRC); assert not r.returncode, r.stdout + r.stderr; time.sleep(2); return self
    def __exit__(self, *a): run("kubectl delete namespace links --wait=false", SRC)
    k, show, until, pods = Space.k, Space.show, Space.until, Space.pods
    def load(self, seconds): return subprocess.Popen(["node", "load.js", "http://localhost:30080", str(seconds)], cwd=SRC, env=env, stdout=subprocess.PIPE, text=True)
def told(p):
    o = json.loads(p.communicate()[0]); n = o["requests"]; bad = n - o["answers"].get("302", 0); return o | {"bad": bad, "n": n}
def links_release():
    with Live() as s:
        print("$ kubectl apply -k k8s/live"); s.show("get deployment,statefulset", None)
        p = s.load(25); time.sleep(3); print("$ node load.js http://localhost:30080 25 &"); s.show("set image deploy/links links=links:1.1.0"); s.show("rollout status deploy/links --timeout 90s", last=1); r = told(p)
        print(f"load test: more than {r['n'] // 1000 * 1000} answers, {r['bad']} wrong, right: {r['right']}, versions seen: {', '.join(r['versions'])}, exit code {p.returncode}")
def links_drill():
    r = run("docker run --rm -v $PWD/monitoring:/m -w /m --entrypoint promtool prom/prometheus test rules rules.test.yaml", SRC); print("$ promtool test rules rules.test.yaml"); print("  " + (r.stdout + r.stderr).split()[-1]); assert not r.returncode
    with Live() as s:
        code = json.loads(run("""curl -s localhost:30080/links -d '{"address": "https://example.com/before"}'""", SRC).stdout)["code"]
        def drill(title, act, sec=20):
            p = s.load(sec); time.sleep(3); act(); r = told(p); print(f"--- {title}\n  {r['bad'] / r['n']:.1%} of the answers were wrong{'' if r['bad'] else ', nobody noticed'}"); return r
        drill("one pod dies suddenly", lambda: s.k(f"delete pod {s.pods('links')[0][0]} --grace-period=0 --force")); s.k("rollout status deploy/links --timeout 60s")
        drill("the store dies", lambda: s.k("delete pod store-0 --grace-period=1")); s.until(lambda: run(f"curl -s -o /dev/null -w '%{{http_code}}' localhost:30080/{code}", SRC).stdout == "302"); print("  afterwards the old link still leads to:", run(f"curl -si localhost:30080/{code} | grep -i ^location", SRC).stdout.split()[-1])
        drill("a version that does not exist is released", lambda: s.k("set image deploy/links links=links:9.9.9")); s.show("rollout undo deploy/links")
