"""Runs the Nginx config shown in a lesson on a real Nginx and prints what curl gets.

Needs nginx, curl, openssl, root, and these names in /etc/hosts: asha.test api.test shop.test
"""
import http.server, json, os, pathlib, shutil, subprocess, threading, time

HOSTS = ("asha.test", "api.test", "shop.test")
work = pathlib.Path("/tmp/nginx-lab")

class App(http.server.BaseHTTPRequestHandler):
    """Stands in for a .NET app: says its port and what it heard."""
    def do_GET(self):
        if self.path.startswith("/slow"):
            time.sleep(3)
        body = json.dumps({"app": self.server.server_port, "path": self.path,
                           "host": self.headers.get("Host"), "scheme": self.headers.get("X-Forwarded-Proto"),
                           "visitor": self.headers.get("X-Forwarded-For")}).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    do_POST = do_GET
    def log_message(self, *a): pass

def sh(command):
    return subprocess.run(command, shell=True, capture_output=True, text=True, cwd=work,
                          env={**os.environ, "NO_PROXY": "*", "no_proxy": "*"})

def lab(*commands, apps=(5000,), conf=None, files=None):
    known = pathlib.Path("/etc/hosts").read_text()
    for name in HOSTS:
        if name not in known:
            with open("/etc/hosts", "a") as f: f.write(f"127.0.0.1 {name}\n")
    shutil.rmtree(work, ignore_errors=True); work.mkdir(parents=True)
    for d in ("/var/www/shop", "/var/www/admin", "/etc/nginx/certs"): os.makedirs(d, exist_ok=True)
    pages = {"/var/www/shop/index.html": "<h1>Asha Tea Shop</h1>\n", "/var/www/shop/menu.html": "<h1>Menu</h1>\n",
             "/var/www/shop/style.css": "body { color: #14202b; }\n" * 400,
             "/var/www/shop/404.html": "<h1>Page not found</h1>\n", "/var/www/admin/index.html": "<h1>Admin</h1>\n"}
    for path, text in {**pages, **(files or {})}.items():
        pathlib.Path(path).write_text(text)
    if not os.path.exists("/etc/nginx/certs/asha.pem"):
        sh("openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj /CN=asha.test "
           "-keyout /etc/nginx/certs/asha.key -out /etc/nginx/certs/asha.pem")
    text = conf if conf is not None else pathlib.Path(os.environ["LESSON"]).read_text()
    (work / "site.conf").write_text(text)
    (work / "nginx.conf").write_text(
        f"user root; pid {work}/nginx.pid; error_log {work}/error.log warn;\nevents {{}}\nhttp {{\n"
        f"include /etc/nginx/mime.types; access_log {work}/access.log;\ninclude {work}/site.conf;\n}}\n")
    servers = {}
    def start(port):
        servers[port] = http.server.ThreadingHTTPServer(("127.0.0.1", port), App)
        threading.Thread(target=servers[port].serve_forever, daemon=True).start()
    for port in apps: start(port)
    nginx = f"nginx -c {work}/nginx.conf"
    test = sh(nginx + " -t")
    if test.returncode: raise SystemExit(test.stderr)
    sh(nginx); time.sleep(0.5)
    try:
        for c in commands:
            if c == "nginx -t":
                print("$ sudo nginx -t"); print(test.stderr.replace(str(work) + "/nginx.conf", "/etc/nginx/nginx.conf").strip())
            elif c.startswith("stop "):
                port = int(c[5:]); servers[port].shutdown(); servers[port].server_close(); print(f"# the app on port {port} stops")
            elif c.startswith("replace "):
                a, b = c[8:].split(" => "); p = work / "site.conf"; p.write_text(p.read_text().replace(a, b))
                sh(nginx + " -s reload"); time.sleep(0.6); print(f"# change {a.strip(';')} to {b.strip(';')}, then: sudo nginx -s reload")
            else:
                shown, _, real = c.partition(" #! ")
                print("$ " + shown); print(sh(real or shown).stdout.rstrip())
    finally:
        sh(nginx + " -s stop"); time.sleep(0.3)
        for s in servers.values(): threading.Thread(target=s.shutdown, daemon=True).start()
