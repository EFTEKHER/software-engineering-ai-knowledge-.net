"""A small stand-in for a language model that speaks the Ollama protocol, so AI lessons run without a big download.
It follows simple rules: it calls a fitting tool, copies the best sentence of the given text, or answers a few fixed questions.
The code of the lessons is the real code: with Ollama installed the same program talks to a real model."""
import http.server, json, math, re, threading, zlib

STOP = set("the and for how what who are is was you your with from that this can does will has have not but which when much many a an of to in on it its my me i do be".split())
def words(t): return [w[:5] for w in re.findall(r"[^\W_]+", t.lower()) if w not in STOP and len(w) > 1]
def embed(t):
    v = [0.0] * 512
    for w in words(t): v[zlib.crc32(w.encode()) % 512] += 1
    n = math.sqrt(sum(x * x for x in v)) or 1
    return [x / n for x in v]
def best(question, sentences):
    q = set(words(question)); ranked = sorted(sentences, key=lambda s: -len(q & set(words(s))))
    return ranked[0] if ranked and len(q & set(words(ranked[0]))) >= 2 else None

def chat(r):
    msgs = r["messages"]; last = msgs[-1]
    ask = next(m["content"] for m in reversed(msgs) if m["role"] == "user")
    if last["role"] == "tool":
        done = [m["content"] for m in msgs if m["role"] == "tool"]
        return {"content": "Here is what I found: " + " and ".join(x.strip('"') for x in done)}
    if r.get("tools"):
        tool = max(r["tools"], key=lambda t: len(set(words(ask)) & set(words(t["function"]["description"] + " " + t["function"]["name"]))))["function"]
        if set(words(ask)) & set(words(tool["description"])):
            args = {}
            for name, p in tool["parameters"].get("properties", {}).items():
                numbers = re.findall(r"\d+", ask)
                if p.get("type") in ("integer", "number"): args[name] = int(numbers[min(len(args), len(numbers) - 1)]) if numbers else 0
                else: args[name] = (re.findall(r"\b(?:to|in|for|of) ([A-Z]\w+|\w+)\b", ask) or [ask.split()[-1].strip("?.")])[-1]
            return {"content": "", "tool_calls": [{"id": "call_1", "function": {"name": tool["name"], "arguments": args}}]}
    if "JSON" in ask or r.get("format"):
        t = ask.split("Your response")[0].lower()
        bad = any(w in t for w in ("late", "broken", "bad", "never", "cold", "wrong"))
        item = next((w for w in ("rice", "tea", "oil", "phone", "burger") if w in t), "unknown")
        return {"content": json.dumps({"item": item, "mood": "ANGRY" if bad else "HAPPY", "answerToday": bad})}
    if "---" in ask or "context" in ask.lower():
        parts = [x for x in re.split(r"-{5,}", ask) if x.strip()]; text = parts[1] if len(parts) > 2 else ''; question = ask.strip().split("\n")[0]
        s = best(question, [x.strip() for x in re.split(r"(?<=[.!?])\s+|\n", text) if x.strip()])
        return {"content": s or "I do not know. Please ask our shop."}
    if "my name" in ask.lower():
        for m in msgs:
            f = re.search(r"\bI am (\w+)", m["content"]) if m["role"] == "user" else None
            if f: return {"content": f"Your name is {f[1]}."}
        return {"content": "I do not know your name."}
    f = re.search(r"\bI am (\w+)", ask)
    if f: return {"content": f"Nice to meet you, {f[1]}!"}
    return {"content": "Spring Boot is a ready-made base for web services in Java."}

class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def send(self, body, kind="application/json"):
        self.send_response(200); self.send_header("Content-Type", kind); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self): self.send(b'{"models":[]}')
    def do_POST(self):
        if self.headers.get("Transfer-Encoding") == "chunked":
            raw = b""
            while (n := int(self.rfile.readline().strip() or b"0", 16)): raw += self.rfile.read(n); self.rfile.readline()
            self.rfile.readline()
        else: raw = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        r = json.loads(raw); base = {"model": r.get("model", "m"), "created_at": "2026-12-24T00:00:00Z"}
        if self.path == "/api/embed":
            texts = r["input"] if isinstance(r["input"], list) else [r["input"]]
            return self.send(json.dumps({**base, "embeddings": [embed(t) for t in texts], "prompt_eval_count": 1}).encode())
        m = {"role": "assistant", **chat(r)}; end = {"done": True, "done_reason": "stop", "prompt_eval_count": sum(len(words(x["content"] or "")) for x in r["messages"]), "eval_count": len(words(m["content"]))}
        if not r.get("stream"): return self.send(json.dumps({**base, "message": m, **end}).encode())
        lines = [{**base, "message": {**m, "content": w + " "}, "done": False} for w in m["content"].split()] or [{**base, "message": m, "done": False}]
        self.send("".join(json.dumps(x) + "\n" for x in [*lines, {**base, "message": {"role": "assistant", "content": ""}, **end}]).encode(), "application/x-ndjson")

def start(port=11434):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
if __name__ == "__main__": http.server.ThreadingHTTPServer(("127.0.0.1", 11434), Handler).serve_forever()
