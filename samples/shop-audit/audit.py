"""Audits a small shop: its website, its open doors, its files. Read-only, and only targets from scope.json.

python audit.py before            prints the report and writes before/report.md
Exit code 1 if something "high" is found, so a pipeline can stop the release."""
import json, pathlib, re, socket, ssl, sys, urllib.error, urllib.request
from dataclasses import dataclass

@dataclass(frozen=True)
class Finding:
    level: str          # high, medium, low
    title: str
    where: str
    fix: str

ORDER = {"high": 0, "medium": 1, "low": 2}

# ---------------------------------------------------------------- the website
HEADERS = {
    "content-security-policy": ("medium", "Allow scripts only from your own site"),
    "x-content-type-options": ("low", "Send nosniff"),
    "strict-transport-security": ("medium", "Send max-age=31536000 over HTTPS"),
}
NEVER_PUBLIC = ["/.env", "/.git/config", "/backup.sql"]

def fetch(url):
    try:
        with urllib.request.urlopen(url, timeout=5) as r: return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read(2000)
    except urllib.error.HTTPError as e: return e.code, {k.lower(): v for k, v in e.headers.items()}, b""

def website(base):
    _, headers, _ = fetch(base + "/")
    for name, (level, fix) in HEADERS.items():
        if name not in headers: yield Finding(level, f"Header {name} is missing", base, fix)
    if re.search(r"\d", headers.get("server", "")): yield Finding("low", f"Shows its version: {headers['server']}", base, "server_tokens off")
    for path in NEVER_PUBLIC:
        status, _, body = fetch(base + path)
        if status == 200 and body: yield Finding("high", f"{path} can be downloaded", base + path, "Remove it from the web folder and change every password in it")

# ---------------------------------------------------------------- the doors
def doors(host, allowed, to_check):
    for port in sorted(to_check):
        try: socket.create_connection((host, port), timeout=1).close()
        except OSError: continue
        if port not in allowed: yield Finding("high", f"Port {port} is open to everybody", f"{host}:{port}", "Publish only the website, keep the rest in an inner network")

# ---------------------------------------------------------------- the files
SECRET = re.compile(r"(?i)(password|secret|token|api_?key)\s*[:=]\s*[\"']?(?!\$\{)([^\s\"'}]{6,})")

def files(folder):
    for f in sorted(folder.rglob("*")):
        if not f.is_file() or f.name == "report.md" or f.stat().st_size > 200_000: continue
        text = f.read_text(errors="ignore")
        for m in SECRET.finditer(text):
            line = text[:m.start()].count("\n") + 1
            yield Finding("high", f"A {m[1].lower()} stands in the code ({m[2][:2]}***)", f"{f.relative_to(folder)}:{line}", "Read it from the environment and replace the old one")
        if f.name.startswith("compose"):
            for bad, level, title, fix in [
                ("privileged: true", "high", "Container has full power over the server", "Delete the line"),
                ("docker.sock", "high", "Container can control docker", "Delete the mount"),
                (":latest", "low", "Version of an image is not fixed", "Name a version")]:
                if bad in text: yield Finding(level, title, f.name, fix)
            if "read_only: true" not in text: yield Finding("low", "Container may change its own files", f.name, "read_only: true")

# ---------------------------------------------------------------- the report
def report(name, found):
    count = {l: sum(f.level == l for f in found) for l in ORDER}
    lines = [f"# Security report: {name}", "", ", ".join(f"{n} {l}" for l, n in count.items()), "", "| Level | Finding | Where | What to do |", "|---|---|---|---|"]
    return "\n".join(lines + [f"| {f.level} | {f.title} | {f.where} | {f.fix} |" for f in found]) + "\n"

def audit(folder):
    scope = json.loads((folder.parent / "scope.json").read_text())
    if not scope["permission"]: raise SystemExit("No written permission, no audit.")
    found = [*website(scope["website"]), *doors(scope["host"], set(scope["allowed_ports"]), scope["check_ports"]), *files(folder)]
    return sorted(set(found), key=lambda f: (ORDER[f.level], f.title))

if __name__ == "__main__":
    folder = pathlib.Path(sys.argv[1]).resolve()
    found = audit(folder)
    (folder / "report.md").write_text(report(folder.name, found))
    for f in found: print(f"{f.level:<7} {f.title}\n        {f.where}\n        -> {f.fix}")
    print(f"\n{len(found)} findings")
    sys.exit(any(f.level == "high" for f in found))
