"""Browser tests: Playwright in /tmp/w/e2e (npm i -D @playwright/test @axe-core/playwright), Selenium in Python with the container selenium/standalone-chromium (name sel, host network).
The app under test is samples/cashdesk on port 5000, or the files of the lesson below web/."""
import os, pathlib, re, shutil, subprocess, sys, tempfile, time
from java_lab import split
here = pathlib.Path(__file__).resolve().parent; LAB = pathlib.Path("/tmp/w/e2e"); DESK = here.parent / "samples/cashdesk"; PY = "/tmp/w/pyweb/bin/python"
env = {k: v for k, v in os.environ.items() if k not in ("LESSON", "CI", "NO_COLOR") and not k.lower().endswith("_proxy")} | {"PATH": "/tmp/w/node/bin:" + os.environ["PATH"], "FORCE_COLOR": "0", "PLAYWRIGHT_BROWSERS_PATH": "/tmp/w/pwb", "PLAYWRIGHT_HTML_OPEN": "never"}
CONFIG = """import { defineConfig, devices } from "@playwright/test";
export default defineConfig({ testDir: "tests", use: { baseURL: "http://localhost:5000" }, projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }] });
"""
def files(first, extra=None):
    d = LAB / "lesson"; shutil.rmtree(d, ignore_errors=True); d.mkdir(); (d / "package.json").write_text('{ "type": "module" }')
    for f, b in split(pathlib.Path(os.environ["LESSON"]).read_text(), first).items(): (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(b.strip("\n") + "\n")
    return d
class App:
    """The website under test."""
    def __init__(self, folder=None): self.f = folder or DESK
    def __enter__(self): self.p = subprocess.Popen([sys.executable, "-m", "http.server", "5000", "--directory", str(self.f)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.7)
    def __exit__(self, *a): self.p.terminate(); self.p.wait()
def chrome(d):
    """Uses the Chromium of this machine for the Playwright of the lessons."""
    c = d / "playwright.config.js"; c = c if c.exists() else d / "playwright.config.ts"
    if not c.exists(): c = d / "playwright.config.js"; c.write_text(CONFIG)
    w = d / "lab.config.mjs"; w.write_text(f"""import c from "./{c.name}"; const x = {{ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }};
export default {{ ...c, reporter: c.reporter ?? "list", webServer: undefined, projects: (c.projects ?? [{{ name: "", use: {{}} }}]).map((p) => p.use?.defaultBrowserType === "firefox" || p.use?.browserName === "firefox" ? p : {{ ...p, use: {{ ...p.use, launchOptions: x }} }}) }};"""); return w
def tidy(t): return "\n".join(re.sub(r" \(\d+(\.\d+)?m?s\)", "", l).rstrip() for l in re.sub(r"\x1b\[[\d;]*[A-Za-z]", "", t).splitlines() if l.strip() and not re.search(r"^\s*─+|npx playwright show-|Error Context|error-context|Usage:|attachment #|test-results/|at /tmp|- Expect |- waiting for|ExperimentalWarning|--trace-warnings", l))
def playwright(args="", ok=True, app=True, runs=None, max_lines=40, before=None, show=None):
    d = files("tests/shop.spec.js"); chrome(d)
    with App(d / "web" if (d / "web").exists() else None):
        for a in runs or [args]:
            r = subprocess.run(f"npx playwright test -c lab.config.mjs {a}", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=280)
            if ok and r.returncode: raise SystemExit((r.stdout + r.stderr)[-3500:])
            print(("$ npx playwright test " + a).strip()); print("\n".join(tidy(r.stdout).splitlines()[:max_lines]))
    if show: show(d)
def picture(path):
    from PIL import Image
    f = sorted((LAB / "lesson").glob(path)); ims = [Image.open(x).convert("RGB") for x in f]; h = min(700, max(i.height for i in ims)); ims = [i.resize((round(i.width * h / i.height), h)) for i in ims]; o = Image.new("RGB", (sum(i.width + 16 for i in ims) + 16, h + 32), "#e6ebf1"); x = 16
    for i in ims: o.paste(i, (x, 16)); x += i.width + 16
    o.save(os.environ["CHART"], "WEBP", quality=82)
def selenium(*runs, photo=None):
    """webdriver.Chrome() of the lesson becomes the browser in the container."""
    d = files("test_shop.py"); (d / "sitecustomize.py").write_text("from selenium import webdriver as w\ndef chrome(options=None, **k):\n    o = options or w.ChromeOptions(); return w.Remote('http://localhost:4444', options=o)\nw.Chrome = chrome\n")
    subprocess.run("docker start sel", shell=True, capture_output=True)
    e = env | {"PYTHONPATH": str(d), "PYTHONDONTWRITEBYTECODE": "1", "PATH": "/tmp/w/pyweb/bin:" + env["PATH"]}
    with App(d / "web" if (d / "web").exists() else None):
        for a in runs or ["python test_shop.py"]:
            r = subprocess.run(a, shell=True, cwd=d, env=e, capture_output=True, text=True, timeout=280)
            if r.returncode: raise SystemExit((r.stdout + r.stderr)[-3500:])
            print("$ " + a); print("\n".join(re.sub(r"\s+\[ *\d+%\]| in [\d.]+s.*|=+", "", l).strip() for l in re.sub(r"\x1b\[[\d;]*m", "", r.stdout).splitlines() if l.strip() and not re.match(r"platform|rootdir|plugins|cachedir|collect|=+ test session|configfile|created|scheduling|\d+ workers", l)))
    if photo: picture(photo)
def traces(d): print("$ ls test-results/*"); print("\n".join(sorted({p.name for p in (d / "test-results").rglob("*") if p.suffix in (".zip", ".png")})))
def api_lesson():
    d = files("server.js"); chrome(d); p = subprocess.Popen(["node", "server.js"], cwd=d, env=env); time.sleep(0.6)
    try:
        r = subprocess.run("npx playwright test -c lab.config.mjs", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=200)
        if r.returncode: raise SystemExit(r.stdout[-3000:])
        print("$ npx playwright test"); print(tidy(r.stdout))
    finally: p.terminate()
def pictures():
    d = files("tests/look.spec.js"); chrome(d); web = d / "app"; shutil.copytree(DESK, web)
    def go(c, ok):
        r = subprocess.run("npx playwright test -c lab.config.mjs " + c, shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=200)
        if ok == bool(r.returncode): raise SystemExit(r.stdout[-3000:])
        return tidy(r.stdout)
    with App(web):
        go("--update-snapshots", True); print("$ npx playwright test"); print(go("", True))
        f = web / "index.html"; s = f.read_text(); f.write_text(s.replace("--main: #1f5f8b", "--main: #8b1f5f").replace("font-size: 30px", "font-size: 27px"))
        print("\n(now somebody changes a colour and a font size)\n$ npx playwright test"); print("\n".join(l for l in go("", False).splitlines() if re.search(r"^\s+[✓✘]|pixels|passed|failed$", l))[:900])
    x = next((d / "test-results").rglob("till-expected.png")).parent
    for i, n in enumerate(("expected", "actual", "diff")): shutil.copy(x / f"till-{n}.png", d / f"p{i}.png")
    picture("p[0-9].png")
E2E = here.parent / "samples/cashdesk-e2e"
def own_suite():
    d = LAB / "lesson"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(E2E, d); w = chrome(d); w.write_text(w.read_text().replace("export default { ...c,", "export default { ...c, workers: 2,")); return d
def suite():
    d = own_suite()
    with App(): r = subprocess.run("npx playwright test -c lab.config.mjs", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=280)
    if r.returncode: raise SystemExit(r.stdout[-3000:])
    print("$ npx playwright test"); print("\n".join(sorted((re.sub(r"\s+\d+ \[", " [", l) for l in tidy(r.stdout).splitlines() if "✓" in l)))); print(tidy(r.stdout).splitlines()[-1].strip())
def pipeline():
    d = own_suite(); e = env | {"CI": "1"}; run = lambda c, **k: subprocess.run(c, shell=True, cwd=d, env=e | k, capture_output=True, text=True, timeout=280)
    with App():
        for n in (1, 2):
            r = run(f"npx playwright test -c lab.config.mjs --shard={n}/2", PLAYWRIGHT_BLOB_OUTPUT_DIR=f"part{n}"); print(f"$ npx playwright test --shard={n}/2"); print("  " + tidy(r.stdout).splitlines()[-1].strip())
            if r.returncode: raise SystemExit(r.stdout[-2500:])
    (d / "all").mkdir(); [shutil.copy(z, d / "all" / f"{z.parent.name}-{z.name}") for z in d.glob("part*/*.zip")]
    r = run("npx playwright merge-reports --reporter=html,json ./all", PLAYWRIGHT_JSON_OUTPUT_NAME="results.json")
    if r.returncode: raise SystemExit(r.stdout + r.stderr)
    print("$ npx playwright merge-reports --reporter=html,json ./all"); print("$ node numbers.js"); print(run("node numbers.js").stdout.strip())
def mutation():
    import json
    d = files("tests/quick.spec.js"); chrome(d); web = d / "app"
    def go():
        with App(web): r = subprocess.run("npx playwright test -c lab.config.mjs", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=200)
        return {n: bool(re.search(rf"✓.*{n}", r.stdout)) for n in ("weak", "strong")}
    shutil.copytree(DESK, web); print("shop is fine:".ljust(28), {k: "green" if v else "RED" for k, v in go().items()})
    for b in json.loads((d / "breaks.json").read_text()):
        shutil.rmtree(web); shutil.copytree(DESK, web); f = web / b["file"]; s = f.read_text(); assert b["from"] in s, b; f.write_text(s.replace(b["from"], b["to"])); print((b["name"] + ":").ljust(28), {k: "green" if v else "RED" for k, v in go().items()})
