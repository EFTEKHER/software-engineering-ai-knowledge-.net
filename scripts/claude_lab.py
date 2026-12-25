"""Runs the Claude lessons without an API key.

A small server on this computer plays the Claude API. The real Anthropic SDK (or the real
Claude Code) sends real requests to it. The server checks the rules of the newest models and
answers with replies written in the lesson. No reply here comes from the real Claude.
    claude("Hi", tool("get_rate", currency="USD"), 529, reply)   the replies, in order
    run()                                                        runs the lesson code
"""
import hashlib, http.server, json, os, pathlib, re, subprocess, sys, threading, time

NOTE = "[practice server: we wrote the replies, not Claude]"
sent, queue, cache, batches = [], [], {}, {}
STRICT = ("claude-opus-5-6", "claude-sonnet-5-6")
LESSON = pathlib.Path(os.environ.get("LESSON", "lesson.txt"))
delay = 0


def tool(name, **input):
    return {"type": "tool_use", "id": f"toolu_{len(sent):02}_{name}", "name": name, "input": input}


def tokens(x):
    return max(1, len(x if isinstance(x, str) else json.dumps(x, ensure_ascii=False)) // 4)


def wrong(b):
    """The 400 errors that Opus 5.6 and Sonnet 5.6 document."""
    if not b.get("model", "").replace("anthropic.", "").startswith(STRICT):
        return
    for k in ("temperature", "top_p", "top_k"):
        if k in b:
            return f"{k} is not supported for this model."
    t = (b.get("thinking") or {}).get("type")
    if t not in (None, "adaptive"):
        return f'"thinking.type.{t}" is not supported for this model.'
    if (b.get("tool_choice") or {}).get("type") in ("any", "tool"):
        return 'tool_choice: type "tool" and "any" are not supported for this model.'
    m = b.get("messages") or [{}]
    if m[-1].get("role") == "assistant" and not b.get("compaction"):
        return "This model does not support assistant message prefill. The conversation must end with a user message."


def usage(b, out):
    """Counts like the real API: tools, system, messages; the part up to cache_control is cached."""
    parts = [("tools", x) for x in b.get("tools") or []]
    s = b.get("system") or []
    parts += [("system", x) for x in (s if isinstance(s, list) else [{"text": s}])] if s else []
    for m in b.get("messages", []):
        c = m["content"]
        parts += [("messages", x) for x in (c if isinstance(c, list) else [{"text": c}])]
    text, mark, total = "", 0, 0
    for _, p in parts:
        q = {k: v for k, v in p.items() if k != "cache_control"} if isinstance(p, dict) else p
        text += json.dumps(q); total += tokens(q)
        if isinstance(p, dict) and p.get("cache_control"):
            mark, key = total, hashlib.sha1((b["model"] + text).encode()).hexdigest()
    if b.get("cache_control"):
        mark, key = total, hashlib.sha1((b["model"] + text).encode()).hexdigest()
    read = write = 0
    if mark >= 512:
        read, write = (mark, 0) if key in cache else (0, mark)
        cache[key] = 1
    return {"input_tokens": total - read - write, "output_tokens": out, "cache_creation_input_tokens": write, "cache_read_input_tokens": read}


def message(b, r):
    stop = "end_turn"
    if isinstance(r, dict) and "stop_reason" in r:
        stop, r = r["stop_reason"], r.get("content", [])
    blocks = [x if isinstance(x, dict) else {"type": "text", "text": x, "citations": None} for x in (r if isinstance(r, list) else [r])]
    if any(x["type"] == "tool_use" for x in blocks):
        stop = "tool_use"
    return {"id": f"msg_{len(sent):03}", "type": "message", "role": "assistant", "model": b["model"], "content": blocks,
            "stop_reason": stop, "stop_sequence": None, "usage": usage(b, sum(tokens(x.get("text") or x) for x in blocks))}


class Api(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a): pass

    def say(self, code, body, kind="application/json", **head):
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        for k, v in {"content-type": kind, "content-length": str(len(data)), "request-id": f"req_{len(sent):03}", **{k.replace("_", "-"): v for k, v in head.items()}}.items():
            self.send_header(k, v)
        self.end_headers(); self.wfile.write(data)

    def error(self, code, text, **head):
        kind = {400: "invalid_request_error", 401: "authentication_error", 429: "rate_limit_error", 529: "overloaded_error"}.get(code, "api_error")
        self.say(code, {"type": "error", "error": {"type": kind, "message": text}, "request_id": f"req_{len(sent):03}"}, **head)

    def do_GET(self):
        path = self.path.split("?")[0]
        i = path.split("/")[-1 if not path.endswith("results") else -2]
        if path.endswith("/results"):
            return self.say(200, "\n".join(json.dumps(x) for x in batches[i]).encode(), "application/x-jsonl")
        if i in batches:
            return self.say(200, self.batch(i, "ended"))
        self.say(200, {"data": []})

    def batch(self, i, state):
        n = len(batches[i])
        return {"id": i, "type": "message_batch", "processing_status": state, "created_at": "2026-12-25T00:00:00Z", "expires_at": "2026-12-26T00:00:00Z",
                "archived_at": None, "cancel_initiated_at": None, "ended_at": None, "request_counts": {"processing": 0 if state == "ended" else n, "succeeded": n if state == "ended" else 0, "errored": 0, "canceled": 0, "expired": 0},
                "results_url": f"http://127.0.0.1:{self.server.server_port}/v1/messages/batches/{i}/results"}

    def do_POST(self):
        b = json.loads(self.rfile.read(int(self.headers.get("content-length", 0))) or b"{}")
        path = self.path.split("?")[0]
        m = re.search(r"/models/([^/:]+):(raw|stream)", path)          # Google Cloud puts the model in the address
        if m: b["model"] = m[1]
        b["_path"], b["_head"] = path, {k.lower(): v for k, v in self.headers.items()}
        if path.endswith("/batches"):
            i = "msgbatch_01"
            batches[i] = [{"custom_id": r["custom_id"], "result": {"type": "succeeded", "message": message(r["params"], self.next(r["params"]))}} for r in b["requests"]]
            return self.say(200, self.batch(i, "in_progress"))
        if "/messages" not in path and "Predict" not in path:
            return self.say(200, {})
        if path.endswith("count_tokens"):
            return self.say(200, {"input_tokens": usage(b, 0)["input_tokens"]})
        sent.append(b)
        bad = wrong(b)
        if bad: return self.error(400, bad)
        time.sleep(delay)
        r = self.next(b)
        if isinstance(r, int):
            return self.error(r, "Overloaded" if r == 529 else "Too many requests" if r == 429 else "Something is wrong", **({"retry_after": "0"} if r in (429, 529) else {}))
        r = message(b, r)
        self.stream(r) if b.get("stream") or "stream" in path else self.say(200, r)

    def next(self, b):
        r = queue[0] if len(queue) == 1 and callable(queue[0]) else queue.pop(0) if queue else "(no more replies)"
        return r(b) if callable(r) else r

    def stream(self, r):
        self.send_response(200); self.send_header("content-type", "text/event-stream"); self.send_header("connection", "close"); self.end_headers()
        def ev(kind, **d):
            self.wfile.write(f"event: {kind}\ndata: {json.dumps({'type': kind, **d})}\n\n".encode()); self.wfile.flush()
        ev("message_start", message={**r, "content": [], "stop_reason": None, "usage": {**r["usage"], "output_tokens": 1}})
        for i, x in enumerate(r["content"]):
            if x["type"] == "text":
                ev("content_block_start", index=i, content_block={"type": "text", "text": ""})
                for w in re.findall(r"\S+\s*", x["text"]): ev("content_block_delta", index=i, delta={"type": "text_delta", "text": w})
            else:
                ev("content_block_start", index=i, content_block={**x, "input": {}})
                ev("content_block_delta", index=i, delta={"type": "input_json_delta", "partial_json": json.dumps(x["input"])})
            ev("content_block_stop", index=i)
        ev("message_delta", delta={"stop_reason": r["stop_reason"], "stop_sequence": None}, usage={"output_tokens": r["usage"]["output_tokens"]})
        ev("message_stop"); self.close_connection = True


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Api)
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}"


def env(**more):
    keep = {k: v for k, v in os.environ.items() if not k.startswith(("ANTHROPIC", "CLAUDE", "AWS_", "GOOGLE", "AZURE")) and "proxy" not in k.lower()}
    return {**keep, "ANTHROPIC_BASE_URL": URL, "ANTHROPIC_API_KEY": "practice-key", "NO_PROXY": "*", "PYTHONWARNINGS": "ignore", **more}


def claude(*replies):
    queue.extend(replies)


def user(b):
    """The last text of the user in a request."""
    c = b["messages"][-1]["content"]
    return c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if x.get("type") == "text")


def files():
    """A lesson may hold many files: a line '# file: name' starts each one."""
    parts = re.split(r"^(?:#|//|<!--) file: (\S+).*\n", LESSON.read_text(), flags=re.M)
    for name, text in zip(parts[1::2], parts[2::2]):
        p = pathlib.Path(name); p.parent.mkdir(parents=True, exist_ok=True); p.write_text(text.rstrip() + "\n")
    return parts[1::2]


def run(code=None, note=True, **more):
    pathlib.Path("app.py").write_text(code or LESSON.read_text())
    p = subprocess.run([sys.executable, "app.py"], capture_output=True, text=True, env=env(**more), timeout=120)
    if note: print(NOTE)
    print(p.stdout.rstrip())
    if p.returncode: sys.exit(p.stderr[-1500:])


def cli(*args, note=True, **more):
    """The real Claude Code, in an empty home folder, talking only to the practice server."""
    home = pathlib.Path("home").resolve(); home.mkdir(exist_ok=True)
    p = subprocess.run(["claude", *args], capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=120,
                       env=env(HOME=str(home), CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC="1", DISABLE_AUTOUPDATER="1", IS_SANDBOX="1", **more))
    if note: print(NOTE)
    return p


def agent(*replies):
    """Replies for Claude Code and the Agent SDK. Their small side requests (chat titles) do not take a reply."""
    todo = list(replies)
    def answer(b):
        if not b.get("tools"): return "Practice"
        r = todo.pop(0) if todo else "(no more replies)"
        return r(b) if callable(r) else r
    queue.append(answer)


def lesson(section, n):
    """The code of another lesson, for a project in more than one part."""
    root = pathlib.Path(__file__).resolve().parent
    return next(l["code"] for l in json.loads(subprocess.check_output(["node", str(root / "dump-data.mjs")])) if l["id"] == f"{section}-{n - 1}")
