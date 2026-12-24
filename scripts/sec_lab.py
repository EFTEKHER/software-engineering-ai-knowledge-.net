"""The security lessons. Kali runs in a container on the closed docker network "lab" (--internal: no way to the internet).
docker network create --internal lab; docker run -d --name kali --hostname kali --network lab --cap-add NET_RAW --cap-add NET_ADMIN -v /tmp/kali:/lab -w /lab kali-lab sleep infinity
Every target is a throw-away container of our own, started here and deleted after the lesson."""
import os, pathlib, re, shutil, subprocess, sys, tempfile, time
from java_lab import split
here = pathlib.Path(__file__).resolve().parent; LAB = pathlib.Path("/tmp/kali")
def sh(c, **k): return subprocess.run(c, shell=True, capture_output=True, text=True, timeout=300, **k)
def lesson(first="main.sh"):
    sh("docker exec kali sh -c 'rm -rf /lab/* /lab/.[a-z]*; id asha >/dev/null 2>&1 || useradd -m -s /bin/bash asha'")
    for f, b in split(pathlib.Path(os.environ["LESSON"]).read_text(), first).items(): (LAB / f).parent.mkdir(parents=True, exist_ok=True); (LAB / f).write_text(b.strip("\n") + "\n")
def tidy(t, drop=None): return "\n".join(l.rstrip() for l in re.sub(r"\x1b\[[\d;]*m", "", t).splitlines() if l.strip() and not (drop and re.search(drop, l)))
def kali(*commands, targets=(), user="root", drop=None, first="main.sh", wait=1.5, ok=False):
    """targets: (name.lab, docker options and image). Commands: 'shown #! real'."""
    lesson(first); names = []
    try:
        for n, image in targets:
            r = sh(f"docker run -d --name t-{n} --network lab --network-alias {n} {image}"); names.append(f"t-{n}")
            if r.returncode: raise SystemExit(r.stderr)
        if targets: time.sleep(wait)
        for c in commands:
            shown, _, real = c.partition(" #! "); r = subprocess.run(["docker", "exec", "-u", user, "-e", "https_proxy=", "-e", "http_proxy=", "-e", "HTTPS_PROXY=", "-e", "LC_ALL=C.UTF-8", "-e", "HOME=/tmp", "kali", "bash", "-c", real or shown], capture_output=True, text=True, timeout=300)
            if ok and r.returncode: raise SystemExit(shown + "\n" + r.stdout + r.stderr)
            print("$ " + shown); o = tidy(r.stdout + r.stderr, drop); print(o) if o else None
    finally:
        for n in names: sh(f"docker rm -f {n}")
def script(user="root", drop=None, name="main.sh"):
    """The bash lesson itself, each command shown before its result."""
    lesson(name); r = subprocess.run(["docker", "exec", "-u", user, "-e", "https_proxy=", "-e", "http_proxy=", "-e", "HTTPS_PROXY=", "-e", "LC_ALL=C.UTF-8", "-e", "PS4=$ ", "kali", "bash", "-c", f"umask 022; bash -x {name}"], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=300)
    print(re.sub(r"(?m)^\++ ", "$ ", tidy(r.stdout, drop)))
def python(args=""):
    """A Python lesson with the packages of the web environment (cryptography, argon2, pyjwt ...)."""
    r = subprocess.run(f"/tmp/w/pyweb/bin/python {os.environ['LESSON']} {args}", shell=True, capture_output=True, text=True, timeout=200)
    if r.returncode: raise SystemExit(r.stdout + r.stderr[-2500:])
    print(r.stdout.strip("\n"))
def certs(d=LAB, name="shop.lab"):
    r = sh(f"""openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.crt -days 30 -subj '/CN=Our own lab CA' && openssl req -newkey rsa:2048 -nodes -keyout shop.key -out shop.csr -subj '/CN={name}' && printf 'subjectAltName=DNS:{name}' > san && openssl x509 -req -in shop.csr -CA ca.crt -CAkey ca.key -days 20 -extfile san -out shop.crt && chmod 644 shop.key""", cwd=d)
    if r.returncode: raise SystemExit(r.stderr)
def inkali(c, drop=None):
    r = subprocess.run(["docker", "exec", "-e", "https_proxy=", "-e", "http_proxy=", "-e", "HTTPS_PROXY=", "-e", "LC_ALL=C.UTF-8", "-e", "HOME=/tmp", "kali", "bash", "-c", c], capture_output=True, text=True, timeout=300); return tidy(r.stdout + r.stderr, drop)
def nginx(conf, extra=""):
    sh("docker rm -f t-shop"); r = sh(f"docker run -d --name t-shop --network lab --network-alias shop.lab -v {LAB}/{conf}:/etc/nginx/conf.d/default.conf:ro -v {LAB}/shop.crt:/etc/nginx/tls/shop.crt:ro -v {LAB}/shop.key:/etc/nginx/tls/shop.key:ro {extra} nginx:alpine")
    time.sleep(1.5); up = sh("docker inspect -f '{{.State.Running}}' t-shop").stdout.strip()
    if r.returncode or up != "true": raise SystemExit(r.stderr + sh("docker logs t-shop").stderr)
def tls():
    lesson("old.conf"); certs()
    try:
        for conf in ("old.conf", "good.conf"):
            nginx(conf); print(f"--- {conf}\n$ sslscan shop.lab"); o = inkali("sslscan --no-colour shop.lab"); rows = [l for l in o.splitlines() if re.match(r"\s*(SSLv|TLSv1\.\d\s+(en|dis)|Accepted|Preferred)", l)]
            weak = [l for l in rows if re.search(r"Accepted|Preferred", l) and not re.search(r"(ECDHE|TLS_).*(GCM|CHACHA|CCM)", l)]
            print("\n".join(l for l in rows if "abled" in l)); print(f"accepted methods: {sum('Accepted' in l or 'Preferred' in l for l in rows)}, weak ones: {len(weak)}"); print("\n".join("  " + re.sub(r"\s+", " ", l.strip()) for l in weak[:3]))
        print("$ openssl s_client -connect shop.lab:443 -CAfile ca.crt"); print("\n".join(l for l in inkali("openssl s_client -connect shop.lab:443 -CAfile ca.crt </dev/null").splitlines() if re.match(r"\s*(depth=1|subject=|issuer=|New, TLS|Verif)", l)))
        print("$ curl https://shop.lab"); print(inkali("curl -sS https://shop.lab | head -3").splitlines()[0]); print("$ curl -I --cacert ca.crt https://shop.lab"); print("\n".join(l for l in inkali("curl -sI --cacert ca.crt https://shop.lab").splitlines() if re.match(r"HTTP|strict", l)))
    finally: sh("docker rm -f t-shop")
def web_scan():
    lesson("before.conf"); certs(); (LAB / "backup").mkdir(); (LAB / "backup/orders.sql").write_text("INSERT INTO orders VALUES (1, 'only invented data');\n")
    try:
        for conf in ("before.conf", "after.conf"):
            nginx(conf, f"-v {LAB}/backup:/usr/share/nginx/html/backup:ro"); print(f"--- {conf}")
            print("$ whatweb http://shop.lab"); print(re.sub(r"IP\[[^\]]*\], |Country\[[^\]]*\](\[..\])?, ", "", inkali("whatweb --color=never http://shop.lab")))
            print("$ curl http://shop.lab/backup/"); o = re.sub(r"<[^>]+>", " ", inkali("curl -s http://shop.lab/backup/")); print(re.sub(r"[ \n]+", " ", o).strip()[:110])
            print("$ nikto -h http://shop.lab"); print("\n".join(re.sub(r" See: .*", "", l)[:120] for l in inkali("nikto -h http://shop.lab -maxtime 40s </dev/null").splitlines() if re.match(r"\+ (\[|/|Server|\d+ requests)", l)))
    finally: sh("docker rm -f t-shop")
def traffic():
    lesson("main.sh"); certs(); (LAB / "both.conf").write_text("server { listen 80; listen 443 ssl; ssl_certificate /etc/nginx/tls/shop.crt; ssl_certificate_key /etc/nginx/tls/shop.key; root /usr/share/nginx/html; }\n")
    try:
        nginx("both.conf"); inkali("chmod 777 /lab; tshark -i eth0 -w /tmp/calls.pcap -a duration:6 host shop.lab & sleep 2; curl -s -o /dev/null -u asha:my-password http://shop.lab/; curl -s -o /dev/null --cacert ca.crt -u asha:my-password https://shop.lab/; wait; cp /tmp/calls.pcap .")
        for c in ("tshark -r calls.pcap -Y http.request -T fields -e http.host -e http.request.uri -e http.authbasic", "tshark -r calls.pcap -Y tls.handshake.type==1 -T fields -e tls.handshake.extensions_server_name", "tshark -r calls.pcap -Y 'http contains \"Basic\"' | wc -l", "tshark -r calls.pcap -q -z conv,tcp"):
            print("$ " + c); print(inkali(c, drop=r"^Running as|^=+$|^Filter|\|\s*<-|Frames"))
    finally: sh("docker rm -f t-shop")
def hardening():
    lesson("sshd_lab.conf"); print("$ nft -f firewall.nft"); print(inkali("nft -f firewall.nft; nft list chain inet wall in | grep policy | sed 's/^\t*//'"))
    try:
        sh(f"docker run -d --name t-guest --network lab redis:7-alpine sleep 60"); print("$ from another computer: is port 22, 80, 8000 open?"); inkali("nohup sh -c 'for p in 22 80 8000; do python3 -m http.server $p --directory /tmp & done' >/dev/null 2>&1 & sleep 1")
        for p in (22, 80, 8000): print(f"  {p}: " + ("open" if sh(f"docker exec t-guest timeout 2 nc -z kali {p}").returncode == 0 else "no answer"))
    finally: inkali("nft flush ruleset; pkill -f http.server"); sh("docker rm -f t-guest")
    print("$ lynis audit system --quick"); o = inkali("lynis audit system --quick --no-colors 2>&1"); print("\n".join(l for l in o.splitlines() if re.search(r"Hardening index|Tests performed", l))); s = re.findall(r"\* (.+?) \[([A-Z]+-\d+)\]", o); print("\n".join(f"  {b}: {a}" for a, b in s[:6]))
def code_scan():
    lesson("app.py"); (LAB / "settings.py").write_text('DEBUG = True\nPAYMENT_TOKEN = "' + "sk_" + "test_" + 'q8Zr4TnW1xYb7Kd2LmV5cH9a"\n')
    print("$ gitleaks git --redact -v"); sh("docker exec kali chown -R 0:0 /lab"); g = sh("rm -rf .git; git init -q . && git add settings.py app.py requirements.txt && git -c user.name=lab -c user.email=l@x commit -qm 'first version' && git rm -q settings.py && git -c user.name=lab -c user.email=l@x commit -qm 'password removed'", cwd=LAB)
    if g.returncode: raise SystemExit(g.stderr)
    o = inkali("git config --global --add safe.directory /lab; gitleaks git --redact -v --no-banner --no-color . 2>&1")
    if "RuleID" not in o: raise SystemExit("gitleaks: " + o)
    print("\n".join(l for l in o.splitlines() if re.match(r"Finding|Secret|RuleID|File|Line|.*(leaks|commits)", l)))
    B = "/tmp/w/pyweb/bin/"; print("$ bandit -q -r app.py"); o = sh(f"{B}bandit -q -r app.py", cwd=LAB).stdout; print("\n".join(l.strip() for l in o.splitlines() if re.search(r">> Issue|Severity|Location", l)))
    print("$ pip-audit -r requirements.txt"); r = sh(f"{B}pip-audit -r requirements.txt --no-deps --disable-pip 2>&1", cwd=LAB); print("\n".join(re.sub(r"\s{2,}", "  ", l)[:90] for l in [l for l in r.stdout.splitlines() if 'WARNING' not in l][:6]))
def integrity():
    lesson("rules.yar"); r = subprocess.run(["docker", "exec", "kali", "bash", "-c", "bash main.sh 2>&1"], capture_output=True, text=True); L = r.stdout.splitlines()
    print("$ sha256sum --quiet -c known-good.txt"); print("\n".join(l for l in L if l.startswith(("site/", "sha256sum:")) and ("FAILED" in l or "WARNING" in l))); print("$ files that are new or changed"); print("\n".join(l for l in L if re.fullmatch(r"site/\S+", l))); print("$ yara -m rules.yar site -r"); print("\n".join(l for l in L if l.startswith("Test_")))
def shop_audit(which):
    src = here.parent / "samples/shop-audit"; E = os.environ | {"DB_PASSWORD": "lab-db-pass", "CACHE_PASSWORD": "lab-cache-pass"}
    run = lambda c: subprocess.run(c, shell=True, cwd=src, env=E, capture_output=True, text=True, timeout=300)
    try:
        r = run(f"docker compose -f {which}/compose.yaml up -d"); 
        if r.returncode: raise SystemExit(r.stderr[-2000:])
        time.sleep(3); print(f"$ docker compose -f {which}/compose.yaml up -d\n$ python audit.py {which}"); r = run(f"env -u https_proxy -u http_proxy -u HTTPS_PROXY -u HTTP_PROXY python3 audit.py {which}"); print(r.stdout.strip() + r.stderr); print(f"exit code {r.returncode}")
        if which == "after":
            print("$ curl localhost:8080"); print(run("curl -s --noproxy '*' localhost:8080").stdout.strip()); print("$ can the web container change its own page?"); print(run("docker compose -f after/compose.yaml exec -T web sh -c 'echo x > /usr/share/nginx/html/index.html' 2>&1").stdout.strip()[:120])
            r = run("/tmp/w/pyweb/bin/python -m pytest -q test_audit.py 2>&1"); assert r.returncode == 0, r.stdout; print("$ pytest -q"); print(re.sub(r" in [\d.]+s", "", r.stdout.strip().splitlines()[-1]))
    finally: run(f"docker compose -f {which}/compose.yaml down -v; rm -rf __pycache__ .pytest_cache */report.md")
def tower(what):
    src = here.parent / "samples/watchtower"; d = pathlib.Path(tempfile.mkdtemp()); shutil.copytree(src, d / "w"); d = d / "w"
    if what == "run":
        for c in ("python drill.py day.jsonl", "python tower.py day.jsonl", "python drill.py calm.jsonl --quiet-day", "python tower.py calm.jsonl"):
            r = sh(c.replace("python", sys.executable, 1), cwd=d); print("$ " + c); print((r.stdout + r.stderr).rstrip()) if r.stdout + r.stderr else None
    else:
        r = sh("/tmp/w/pyweb/bin/python -m pytest -v test_tower.py", cwd=d)
        if r.returncode: raise SystemExit(r.stdout[-2500:])
        print("$ pytest -v"); print("\n".join(re.sub(r"\s+\[.*", "", l.split("::")[1]) for l in r.stdout.splitlines() if "::" in l))
