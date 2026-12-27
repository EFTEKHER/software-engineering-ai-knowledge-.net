"""Builds the Program.cs shown in a lesson with the real .NET SDK, starts it and prints what curl gets.

Lines the app writes to the console are shown too. Needs the .NET 10 SDK and curl.
"""
import hashlib, os, pathlib, re, socket, subprocess, time

app = pathlib.Path("/tmp/dotnet-lab/app")
env = {**os.environ, "DOTNET_CLI_TELEMETRY_OPTOUT": "1", "DOTNET_NOLOGO": "1", "NO_PROXY": "*", "no_proxy": "*"}
env.pop("LESSON", None)

def project(packages):
    """One empty web project, or another one for each set of packages."""
    global app
    if packages: app = pathlib.Path("/tmp/dotnet-lab/" + re.sub(r"\W", "", packages[0]) + (hashlib.md5(" ".join(packages[1:]).encode()).hexdigest()[:6] if packages[1:] else "") + "/app")
    if app.exists(): return
    subprocess.run(["dotnet", "new", "web", "-o", str(app)], env=env, check=True, capture_output=True)
    for x in packages:
        name, _, v = x.partition("@")
        subprocess.run(["dotnet", "add", "package", name, "-v", v], cwd=app, env=env, check=True, capture_output=True)
    f = app / "app.csproj"; f.write_text(f.read_text().replace("</PropertyGroup>", "<NoWarn>$(NoWarn);NU1903</NoWarn></PropertyGroup>", 1))

def web(*commands, environment="Production", settings=None, packages=()):
    project(packages)
    (app / "Program.cs").write_text(pathlib.Path(os.environ["LESSON"]).read_text())
    built = subprocess.run(["dotnet", "build", "-c", "Release", "-v", "q"], cwd=app, env=env, capture_output=True, text=True)
    if built.returncode: raise SystemExit(built.stdout[-3000:])
    for w in sorted(set(re.findall(r"warning \w+: [^\[]+", built.stdout))): raise SystemExit("WARNING " + w)
    log = open("/tmp/dotnet-lab/out.txt", "w+")
    dll = next((app / "bin/Release").glob("net*/app.dll"))
    p = subprocess.Popen(["dotnet", str(dll)], cwd=app, stdout=log, stderr=log, env={**env, "ASPNETCORE_URLS": "http://127.0.0.1:5000",
        "ASPNETCORE_ENVIRONMENT": environment, "Logging__LogLevel__Default": "None", **(settings or {})})
    seen = 0
    def app_lines():
        nonlocal seen
        time.sleep(0.25); text = pathlib.Path(log.name).read_text(); new, seen = text[seen:], len(text)
        for line in new.splitlines():
            if re.match(r"\s+(at |---)", line): continue                      # long lists of internal calls
            print("  app: " + re.sub(r"=> SpanId:.*? => (?=id )", "=> ", line))
    try:
        for _ in range(100):
            time.sleep(0.1)
            with socket.socket() as s:          # only knock, so the lesson's counters stay at 0
                if s.connect_ex(("127.0.0.1", 5000)) == 0: break
        time.sleep(0.2); seen = len(pathlib.Path(log.name).read_text())
        for c in commands:
            shown, _, real = c.partition(" #! ")
            print("$ " + shown)
            out = subprocess.run((real or shown), shell=True, env=env, capture_output=True, text=True).stdout.replace("\r", "").rstrip()
            if "STEP FAILED" in out: raise SystemExit(out)
            if out: print(out)
            app_lines()
    finally:
        p.kill()

def console(typed="", packages=(), runs=1):
    """For a lesson that is a program, not a website."""
    project(packages)
    import shutil
    for x in ("Migrations", "Controllers", "Views", "Pages"): shutil.rmtree(app / x, ignore_errors=True)      # left by the lesson before
    (app / "Program.cs").write_text(pathlib.Path(os.environ["LESSON"]).read_text())
    for _ in range(runs):
        p = subprocess.run(["dotnet", "run", "-c", "Release", "--no-launch-profile"], cwd=app, env={**env, "Logging__LogLevel__Microsoft.Hosting.Lifetime": "None"}, capture_output=True, text=True, input=typed)
        if p.returncode: raise SystemExit(p.stdout + p.stderr)
        print("$ dotnet run"); print(re.sub(r".*: warning .*\n", "", p.stdout.replace("Building...\n", "")).rstrip())

def split(text, first):
    """'// === Name.cs' starts a new file inside one lesson."""
    parts = re.split(r"^(?://|#|--) === (\S+).*\n", text, flags=re.M)
    files = {first: parts[0]} if parts[0].strip() else {}
    return files | dict(zip(parts[1::2], parts[2::2]))

def tests(*packages, runs=(("dotnet test", "", None),), after=None):
    """Runs the xUnit tests of a lesson. runs: (text to show, extra arguments, (old, new) to change in the code)."""
    d = pathlib.Path("/tmp/dotnet-lab/T"); import shutil
    shutil.rmtree(d, ignore_errors=True)
    subprocess.run(["dotnet", "new", "xunit", "-f", "net10.0", "-o", str(d)], env=env, check=True, capture_output=True)
    (d / "UnitTest1.cs").unlink()
    text = (d / "T.csproj").read_text()
    if "AspNetCore" in " ".join(packages): text = text.replace("<ItemGroup>", '<ItemGroup><FrameworkReference Include="Microsoft.AspNetCore.App" /></ItemGroup><ItemGroup>', 1)
    (d / "T.csproj").write_text(text.replace("</PropertyGroup>", "<NoWarn>$(NoWarn);xUnit1031;NU1903</NoWarn></PropertyGroup>", 1))
    for p in packages:
        name, _, v = p.partition("@")
        r = subprocess.run(["dotnet", "add", "package", name, *(["-v", v] if v else [])], cwd=d, env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stdout[-800:])
    code = pathlib.Path(os.environ["LESSON"]).read_text()
    for shown, args, change in runs:
        now = code
        if change:
            assert change[0] in code, change[0]
            now = code.replace(*change)
        for f, body in split(now, "Tests.cs").items(): (d / f).write_text(body)
        r = subprocess.run(f'dotnet test --logger "console;verbosity=normal" {args}', shell=True, cwd=d, env=env, capture_output=True, text=True)
        out = r.stdout + r.stderr
        if "error CS" in out or "Total tests" not in out: raise SystemExit(out[-2500:])
        print("$ " + shown)
        keep = False
        for line in out.splitlines():
            line = re.sub(r"\s*\[?<? ?[\d.]+ m?s\]?$", "", line)
            if re.match(r"\s+(Passed|Failed) ", line): print(line.strip()); keep = False
            elif re.match(r"\s+Error Message:", line): keep = True
            elif re.match(r"\s+(Stack Trace|Standard Output)", line): keep = line.strip().startswith("Standard")
            elif keep and line.strip(): print("    " + line.strip())
            elif re.match(r"(Total tests|\s+Passed:|\s+Failed:)", line): print(line.strip()); keep = False
        if after: after(d)

def browser(*args, shown="npx playwright test"):
    """Runs a Playwright lesson in a real browser. Needs the repo's node_modules."""
    root = pathlib.Path(__file__).resolve().parent.parent
    import shutil
    t = root / "_lesson"; shutil.rmtree(t, ignore_errors=True); t.mkdir()
    try:
        (t / "a.spec.js").write_text(pathlib.Path(os.environ["LESSON"]).read_text())
        (t / "c.mjs").write_text('export default { reporter: "list", outputDir: "/tmp/dotnet-lab/pw", use: { launchOptions: { executablePath: process.env.CH } } };')
        r = subprocess.run(["npx", "playwright", "test", "-c", str(t / "c.mjs"), *args], cwd=root, env={**env, "CH": os.environ.get("CH", "/opt/pw-browsers/chromium")}, capture_output=True, text=True)
        print("$ " + shown)
        print("\n".join(re.sub(r"_lesson/a.spec.js:\d+:\d+ › | \(\d.*?s\)", "", x).rstrip() for x in r.stdout.splitlines() if x.strip()))
        if r.returncode: raise SystemExit(r.stdout + r.stderr)
    finally:
        shutil.rmtree(t, ignore_errors=True)

def shell():
    """Runs a shell lesson in an empty folder."""
    import tempfile
    with tempfile.TemporaryDirectory() as t:
        e = {k: v for k, v in env.items() if not k.startswith("GIT_")} | {"HOME": t, "GIT_CONFIG_NOSYSTEM": "1"}
        p = subprocess.run(["bash", os.environ["LESSON"]], cwd=t, env=e, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        if p.returncode: raise SystemExit(p.stdout)
        print(p.stdout.replace(t, "~").rstrip())

def folder():
    """Writes the '=== name' files of a lesson into an empty folder and gives it back."""
    import tempfile
    t = pathlib.Path(tempfile.mkdtemp(prefix="lesson-"))
    for f, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), "main.txt").items():
        (t / f).parent.mkdir(parents=True, exist_ok=True); (t / f).write_text(body)
    return t

def run(command, cwd, show=None, quiet=False, ok=True):
    r = subprocess.run(command, shell=True, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if ok and r.returncode: raise SystemExit(command + "\n" + r.stdout[-2500:])
    if not quiet: print("$ " + (show or command)); print(r.stdout.rstrip())
    return r.stdout

def sql_server(limit=None):
    """Runs a T-SQL lesson on a real SQL Server 2022 container named ms (password in MSSQL_PASSWORD)."""
    text = pathlib.Path(os.environ["LESSON"]).read_text()
    head = "IF DB_ID('Lesson') IS NOT NULL BEGIN ALTER DATABASE Lesson SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE Lesson END\nGO\nCREATE DATABASE Lesson\nGO\nUSE Lesson\nGO\n"
    r = subprocess.run(["docker", "exec", "-i", "ms", "/opt/mssql-tools18/bin/sqlcmd", "-C", "-S", "localhost", "-U", "sa", "-P", os.environ.get("MSSQL_PASSWORD", "Str0ng!Pass"),
                        "-I", "-W", "-s", "|", "-r", "0"], input=head + text, env=env, capture_output=True, text=True)
    out = [x.rstrip() for x in (r.stdout + r.stderr).splitlines()]
    out = [x for x in out if x and not re.match(r"[-| ]+$|\(\d+ rows? affected\)|Changed database", x)]
    if any(x.startswith("Msg ") for x in out): raise SystemExit("\n".join(out))
    done, group = [], []                                   # line up the columns of each result
    for x in [*out, ""]:
        cells = x.split("|")
        if group and len(cells) != len(group[0]):
            w = [max(len(g[i]) for g in group) + 2 for i in range(len(group[0]))]
            done += ["".join(c.ljust(n) for c, n in zip(g, w)).rstrip() for g in group]; group = []
        group.append(cells)
    return done

def rabbit():
    """An empty RabbitMQ for each lesson, in a container named rq."""
    if subprocess.run("docker start rq", shell=True, capture_output=True).returncode:
        subprocess.run("docker run -d --name rq -p 5672:5672 -p 15672:15672 rabbitmq:4-management-alpine", shell=True, check=True, capture_output=True)
    subprocess.run("docker exec rq rabbitmqctl await_startup && docker exec rq rabbitmqctl delete_vhost / ; docker exec rq rabbitmqctl add_vhost / && docker exec rq rabbitmqctl set_permissions -p / guest '.*' '.*' '.*'", shell=True, check=True, capture_output=True)

def with_js(packages, node_packages="@microsoft/signalr@10"):
    """Program.cs plus a chat.js that Node runs against it. SignalR's JavaScript client is the same in Node and in a browser."""
    project(packages)
    files = split(pathlib.Path(os.environ["LESSON"]).read_text(), "Program.cs")
    js = pathlib.Path("/tmp/dotnet-lab/js"); js.mkdir(exist_ok=True)
    if not (js / "node_modules/@microsoft").exists():
        subprocess.run(f"npm init -y && npm i {node_packages}", shell=True, cwd=js, check=True, capture_output=True)
    (js / "chat.js").write_text('const signalR = require("@microsoft/signalr");\n' + files["chat.js"])
    f = pathlib.Path("/tmp/dotnet-lab/Program.cs"); f.write_text(files["Program.cs"]); os.environ["LESSON"] = str(f)
    web(f"node chat.js #! cd {js} && timeout 20 node chat.js", packages=packages)

def redis():
    """An empty Redis in a container named rd."""
    if subprocess.run("docker start rd", shell=True, capture_output=True).returncode:
        subprocess.run("docker run -d --name rd -p 6379:6379 redis:7-alpine", shell=True, check=True, capture_output=True)
    time.sleep(1); subprocess.run("docker exec rd redis-cli flushall", shell=True, check=True, capture_output=True)

def site(*commands, packages=(), js=None, settings=None, environment="Production", before=None):
    """An app of many files: '// === Views/Home/Index.cshtml' starts each one. js: Playwright steps with page `p` and `say(text)`.
    Playwright also saves /tmp/dotnet-lab/shot.png when the steps call shot(), and the lesson then shows that picture."""
    import shutil
    project(packages)
    for x in ("Views", "Pages", "Areas", "Resources", "logs", "Controllers", "Migrations", "wwwroot", "uploads", "Data", "Models"): shutil.rmtree(app / x, ignore_errors=True)
    (app / "wwwroot").mkdir(); shutil.rmtree(app / "obj/Release", ignore_errors=True)
    for x in [*app.glob("*.db*"), *(y for y in app.glob("*.cs"))]: x.unlink()
    files = split(pathlib.Path(os.environ["LESSON"]).read_text(), "Program.cs")
    if any(f.endswith(".cshtml") for f in files):                      # the two small files that "dotnet new mvc" makes for you
        files.setdefault("Views/_ViewImports.cshtml", "@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers\n@addTagHelper *, app\n")
        if "Views/Shared/_Layout.cshtml" in files: files.setdefault("Views/_ViewStart.cshtml", '@{ Layout = "_Layout"; }\n')
    for f, body in files.items():
        if f == "Program.cs": continue
        (app / f).parent.mkdir(parents=True, exist_ok=True); (app / f).write_text(body)
    main = pathlib.Path("/tmp/dotnet-lab/Program.cs"); main.write_text(files["Program.cs"]); os.environ["LESSON"] = str(main)
    if before: (app / "Program.cs").write_text(files["Program.cs"]); before(app)
    if js:
        root = pathlib.Path(__file__).resolve().parent.parent; f = root / "_site.mjs"; pic = pathlib.Path("/tmp/dotnet-lab/shot.png"); pic.unlink(missing_ok=True)
        f.write_text('import { chromium } from "@playwright/test";\nconst b = await chromium.launch({ executablePath: process.env.CH || "/opt/pw-browsers/chromium" });\n'
            'const p = await (await b.newContext({ viewport: { width: 460, height: 560 } })).newPage(); p.setDefaultTimeout(6000); const u = "http://127.0.0.1:5000"; const say = (t) => console.log(t);\n'
            'const shot = () => p.screenshot({ path: "/tmp/dotnet-lab/shot.png" });\ntry {\n' + js + '\n} catch (e) { console.log("STEP FAILED " + e.message.split("\\n")[0]); process.exitCode = 1; }\nawait b.close();\n')
        try: web(*commands, f"in the browser #! cd {root} && node _site.mjs 2>&1", packages=packages, settings=settings, environment=environment)
        finally: f.unlink()
        if pic.exists():
            from PIL import Image
            Image.open(pic).save(os.environ["CHART"], "WEBP", quality=85)
    else: web(*commands, packages=packages, settings=settings, environment=environment)

SQL = {"ConnectionStrings__Db": "Server=localhost,1433;Database=Lesson;User Id=sa;Password=" + os.environ.get("MSSQL_PASSWORD", "Str0ng!Pass") + ";TrustServerCertificate=True"}
def setup_sql():
    """Runs the '=== setup.sql' part of a lesson in an empty database named Lesson."""
    files = split(pathlib.Path(os.environ["LESSON"]).read_text(), "Program.cs"); keep = os.environ["LESSON"]
    f = pathlib.Path("/tmp/dotnet-lab/setup.sql"); f.write_text(files["setup.sql"]); os.environ["LESSON"] = str(f)
    sql_server(); os.environ["LESSON"] = keep

def mail_server(port=2525):
    """A small mail server that keeps what it gets in .box.mails (needs: pip install aiosmtpd)."""
    import email, email.policy
    from aiosmtpd.controller import Controller
    class Box:
        mails = []
        async def handle_DATA(self, server, session, envelope):
            self.mails.append(email.message_from_bytes(envelope.content, policy=email.policy.default)); return "250 OK"
    box = Box(); c = Controller(box, hostname="127.0.0.1", port=port); c.start(); c.box = box
    return c

def wrong():
    """Each line that starts with //! is wrong on purpose. Turn them on one by one and show what the compiler says."""
    code = pathlib.Path(os.environ["LESSON"]).read_text()
    print("\nWhat the compiler says to the lines with //!")
    for m in re.finditer(r"^( *)//! (.*?)( +// .*)?$", code, flags=re.M):
        (app / "Program.cs").write_text(code[:m.start()] + m[1] + m[2] + code[m.end():])
        p = subprocess.run(["dotnet", "build", "-c", "Release", "-v", "q", "--nologo"], cwd=app, env=env, capture_output=True, text=True)
        e = re.search(r"error (CS\d+): (.*?) \[", p.stdout)
        if not e: raise SystemExit("this line is not wrong: " + m[2] + p.stdout[-500:])
        print(f"{m[2]}\n   {e[1]}: {e[2]}")
