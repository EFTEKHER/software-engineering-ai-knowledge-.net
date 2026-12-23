"""A small shop server for the Flutter lessons, port 8086."""
import json, time
from urllib.parse import parse_qs, urlsplit
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
P = [{"id": i + 1, "name": n, "price": p} for i, (n, p) in enumerate([("Rice", 80), ("Red rice", 95), ("Lentils", 120), ("Mustard oil", 210), ("Tea", 60), ("Green tea", 140), ("Milk", 90), ("Eggs", 150)])]
class H(BaseHTTPRequestHandler):
    fails = 0
    def say(self, status, body):
        b = json.dumps(body).encode(); self.send_response(status); self.send_header("content-type", "application/json"); self.send_header("content-length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        u = urlsplit(self.path); path, q = u.path, parse_qs(u.query).get("q", [""])[0]; time.sleep(0.15)
        if path == "/products": self.say(200, [p for p in P if q.lower() in p["name"].lower()])
        elif path == "/flaky": H.fails += 1; self.say(503, {"error": "busy"}) if H.fails % 2 else self.say(200, P)
        elif path == "/me": self.say(200, {"name": "Asha"}) if self.headers.get("authorization") == "Bearer fresh" else self.say(401, {"error": "Please log in"})
        else: self.say(404, {"error": "not found"})
    def do_POST(self):
        self.rfile.read(int(self.headers.get("content-length") or 0)); time.sleep(0.1)
        self.say(*{"/refresh": (200, {"token": "fresh"}), "/like/1": (200, {}), "/like/2": (500, {"error": "no"})}.get(self.path, (404, {})))
    def log_message(self, *a): pass
ThreadingHTTPServer(("127.0.0.1", 8086), H).serve_forever()
