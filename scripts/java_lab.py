"""Runs the Java and Spring Boot lessons for real.

Needs JDK 25 (JAVA_HOME or /tmp/w/jdk25) and Maven. Spring lessons use Spring Boot 4.2.1; the libraries come from Maven Central once.
"""
import hashlib, json, os, pathlib, re, shutil, socket, subprocess, sys, tempfile, time

JDK = os.environ.get("JDK25", "/tmp/w/jdk25")
env = {k: v for k, v in os.environ.items() if k not in ("LESSON", "JAVA_TOOL_OPTIONS", "_JAVA_OPTIONS")}
env |= {"JAVA_HOME": JDK, "PATH": JDK + "/bin:" + os.environ["PATH"], "NO_PROXY": "*", "no_proxy": "*"}
online = {**env, **{k: os.environ[k] for k in ("JAVA_TOOL_OPTIONS",) if k in os.environ}}
lab = pathlib.Path("/tmp/java-lab"); lab.mkdir(exist_ok=True)
noise = re.compile(r"Picked up |WARNING: (A terminally|A restricted|sun\.misc|Please|Use --|Restricted|java\.lang\.System::|.*has been called by)|^\s*$")

def lesson(): return pathlib.Path(os.environ["LESSON"]).read_text()
def split(text, first):
    """'// === path/Name.java' starts a new file inside one lesson."""
    parts = re.split(r"^(?://|#|--|<!--) === (\S+).*\n", text, flags=re.M)
    files = {first: parts[0]} if parts[0].strip() else {}
    return files | dict(zip(parts[1::2], parts[2::2]))

def java(typed="", args="", shown=None, options="", ok=True):
    """One file, like a beginner runs it: java Main.java"""
    d = pathlib.Path(tempfile.mkdtemp(prefix="java-"))
    for f, body in split(lesson(), "Main.java").items(): (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(body)
    p = subprocess.run(f"java {options} Main.java {args}", shell=True, cwd=d, env=env, input=typed, capture_output=True, text=True, timeout=120)
    if ok and p.returncode: raise SystemExit(p.stdout + p.stderr)
    print("$ " + (shown or f"java Main.java {args}".strip())); print((p.stdout + ("" if ok else p.stderr)).rstrip())

def sh(command, cwd=None, show=None, quiet=False, ok=True, net=False):
    r = subprocess.run(command, shell=True, cwd=cwd, env=online if net else env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, executable="/bin/bash")
    if ok and r.returncode: raise SystemExit(command + "\n" + r.stdout[-3000:])
    out = "\n".join(l for l in r.stdout.splitlines() if not noise.match(l))
    if not quiet: print("$ " + (show or command)); print(out) if out else None
    return out

# short name -> Maven library. Versions come from Spring Boot when there is no third part.
B = "org.springframework.boot:"
LIBS = {"web": B + "spring-boot-starter-webmvc", "validation": B + "spring-boot-starter-validation", "jpa": B + "spring-boot-starter-data-jpa", "jdbc": B + "spring-boot-starter-jdbc",
        "h2": "com.h2database:h2", "postgres": "org.postgresql:postgresql", "flyway": B + "spring-boot-starter-flyway,org.flywaydb:flyway-database-postgresql", "security": B + "spring-boot-starter-security",
        "jwt": B + "spring-boot-starter-security-oauth2-resource-server", "actuator": B + "spring-boot-starter-actuator", "aop": B + "spring-boot-starter-aspectj", "cache": B + "spring-boot-starter-cache",
        "redis": B + "spring-boot-starter-data-redis", "rabbit": B + "spring-boot-starter-rabbitmq", "mail": B + "spring-boot-starter-mail", "restclient": B + "spring-boot-starter-restclient", "websocket": B + "spring-boot-starter-websocket"}
TESTS = {"web": B + "spring-boot-starter-webmvc-test", "security": B + "spring-boot-starter-security-test", "jpa": B + "spring-boot-starter-data-jpa-test", "restclient": B + "spring-boot-starter-restclient-test",
         "containers": B + "spring-boot-testcontainers,org.testcontainers:testcontainers-junit-jupiter,org.testcontainers:testcontainers-postgresql,org.testcontainers:testcontainers-rabbitmq"}

def pom(deps, boms=()):
    def one(x, scope=""): g, a, *v = x.split(":"); return f"<dependency><groupId>{g}</groupId><artifactId>{a}</artifactId>" + (f"<version>{v[0]}</version>" if v else "") + scope + "</dependency>"
    libs = [one(x) for d in deps if d in LIBS or ":" in d for x in LIBS.get(d, d).split(",")]
    libs += [one(x, "<scope>test</scope>") for d in deps if d in TESTS for x in TESTS[d].split(",")] + [one(B + "spring-boot-starter-test", "<scope>test</scope>")]
    managed = "".join(f"<dependency><groupId>{g}</groupId><artifactId>{a}</artifactId><version>{v}</version><type>pom</type><scope>import</scope></dependency>" for g, a, v in (b.split(":") for b in boms))
    return f"""<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion>
<parent><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId><version>4.2.1</version></parent>
<groupId>shop</groupId><artifactId>app</artifactId><version>1.0</version><properties><java.version>25</java.version></properties>
<dependencyManagement><dependencies>{managed}</dependencies></dependencyManagement>
<dependencies>{"".join(libs)}</dependencies>
<build><plugins><plugin><groupId>org.springframework.boot</groupId><artifactId>spring-boot-maven-plugin</artifactId></plugin></plugins></build></project>"""

def project(deps, boms=()):
    """One folder for each set of libraries, with the class path saved in a file."""
    d = lab / hashlib.md5(json.dumps([deps, boms]).encode()).hexdigest()[:10]
    if not (d / "cp.txt").exists():
        shutil.rmtree(d, ignore_errors=True); d.mkdir(); (d / "pom.xml").write_text(pom(deps, boms))
        sh("mvn -q -B dependency:build-classpath -Dmdep.outputFile=cp.txt", d, quiet=True, net=True)
    for x in ("src", "target"): shutil.rmtree(d / x, ignore_errors=True)
    for f, body in split(lesson(), "App.java").items():
        if f.endswith((".py", "pom.xml")): continue
        if f.endswith(".java"): f = ("src/test/java/" if f.endswith(("Test.java", "Tests.java")) else "src/main/java/") + ("shop/" + f if "/" not in f else f)
        elif f != "pom.xml": f = "src/main/resources/" + f
        else: continue
        (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(body)
    return d

def spring(*commands, deps=("web",), settings=None, boms=(), show_log=None, wait=40, port=8080, args=""):
    """Compiles the lesson, starts it and prints what each command gets. The text before ' #! ' is shown, the rest is run.
    Lines that the app prints with 'APP ' or that match show_log are shown too."""
    d = project(deps, boms); cp = (d / "cp.txt").read_text().strip()
    (d / "target/classes").mkdir(parents=True)
    if (d / "src/main/resources").exists(): shutil.copytree(d / "src/main/resources", d / "target/classes", dirs_exist_ok=True)
    sh(f"javac -parameters -Xlint:deprecation,removal,unchecked -Werror -proc:none -d target/classes -cp '{cp}' $(find src/main/java -name '*.java')", d, quiet=True)
    log = open(lab / "out.txt", "w+"); main = next(m for f in (d / "src/main/java").rglob("*.java") for m in re.findall(r"@SpringBootApplication[\s\S]*?class (\w+)", f.read_text()))
    e = {**env, "SERVER_PORT": str(port), "SPRING_MAIN_BANNER_MODE": "off", "LOGGING_LEVEL_ROOT": "WARN", **(settings or {})}
    p = subprocess.Popen(["java", "-cp", f"{d}/target/classes:{cp}", "shop." + main, *args.split()], cwd=d, env=e, stdout=log, stderr=subprocess.STDOUT)
    seen = 0
    def lines():
        nonlocal seen
        time.sleep(0.3); t = pathlib.Path(log.name).read_text(); new, seen = t[seen:], len(t)
        for l in new.splitlines():
            if l.startswith("APP "): print("  app: " + l[4:])
            elif show_log and re.search(show_log, l): print("  log: " + l.strip()[:230])
    try:
        for _ in range(wait * 10):
            time.sleep(0.1)
            if p.poll() is not None: break
            with socket.socket() as s:
                if s.connect_ex(("127.0.0.1", port)) == 0: break
        if p.poll() is not None and commands: raise SystemExit("THE APP STOPPED\n" + pathlib.Path(log.name).read_text()[-3500:])
        time.sleep(0.3); lines()
        for c in commands:
            shown, _, real = c.partition(" #! "); print("$ " + shown)
            out = subprocess.run(real or shown, shell=True, env=env, capture_output=True, text=True, executable="/bin/bash").stdout.replace("\r", "").rstrip()
            if out: print(out)
            lines()
    finally: p.terminate(); p.wait(20)

def tests(deps=("web",), boms=()):
    """mvn test, and only the lines that matter."""
    d = project(deps, boms)
    out = sh("mvn -o -B test", d, quiet=True, ok=False)
    if "Tests run:" not in out or "COMPILATION ERROR" in out:                      # the first time some plugins are still missing
        out = sh("mvn -B test", d, quiet=True, ok=False, net=True)
    if "BUILD SUCCESS" not in out: raise SystemExit(out[-4000:])
    print("$ mvn test")
    for f in sorted((d / "target/surefire-reports").glob("*.xml")):
        for n in re.findall(r'<testcase name="([^"]+)"', f.read_text()): print("ok   " + n.replace("&quot;", '"').replace("&gt;", ">"))
    print(re.findall(r"Tests run: .*", out)[-1])

def postgres(name="lesson"):
    """An empty PostgreSQL database in a container named pg. Gives the settings for Spring."""
    if subprocess.run("docker start pg", shell=True, capture_output=True).returncode:
        subprocess.run("docker run -d --name pg -p 5432:5432 -e POSTGRES_PASSWORD=pass postgres:17-alpine", shell=True, check=True, capture_output=True)
    for _ in range(40):
        if not subprocess.run("docker exec pg pg_isready -h 127.0.0.1 -U postgres", shell=True, capture_output=True).returncode: break
        time.sleep(0.5)
    psql(f'drop database if exists {name} with (force)', "postgres"); psql(f"create database {name}", "postgres")
    return {"SPRING_DATASOURCE_URL": f"jdbc:postgresql://localhost:5432/{name}", "SPRING_DATASOURCE_USERNAME": "postgres", "SPRING_DATASOURCE_PASSWORD": "pass"}
def psql(query, db="lesson", show=None):
    r = subprocess.run(["docker", "exec", "pg", "psql", "-U", "postgres", "-d", db, "-c", query], capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)
    if show: print(f"{db}=> " + show); print("\n".join(l.rstrip() for l in r.stdout.splitlines() if l.strip() and not re.match(r"\(\d+ rows?\)", l)))
    return r.stdout

def libs(*deps):
    """The class path of some libraries, for lessons that are one file."""
    d = lab / hashlib.md5(json.dumps(["libs", deps]).encode()).hexdigest()[:10]
    if not (d / "cp.txt").exists():
        shutil.rmtree(d, ignore_errors=True); d.mkdir(); (d / "pom.xml").write_text(pom(deps))
        sh("mvn -q -B dependency:build-classpath -Dmdep.outputFile=cp.txt", d, quiet=True, net=True)
    return (d / "cp.txt").read_text().strip()

def maven(name="shop", keep=None, *commands):
    """A plain Maven project exactly as shown. keep saves the files for the next lesson of the same project."""
    d = lab / ("maven-" + name)
    if keep != "add": shutil.rmtree(d, ignore_errors=True)
    for f, body in split(lesson(), "pom.xml").items(): (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(body)
    for c in commands or ("mvn test",):
        shown, _, real = c.partition(" #! "); real = real or shown
        if not real.startswith("mvn"): sh(real, d, shown); continue
        out = sh(real.replace("mvn", "mvn -B"), d, quiet=True, net=True, ok=False)
        if "BUILD SUCCESS" not in out: raise SystemExit(out[-4000:])
        print("$ " + shown)
        for f in sorted((d / "target/surefire-reports").glob("*.xml")) if "test" in shown else []:
            for n in re.findall(r'<testcase name="([^"]+)"', f.read_text()): print("ok   " + n.replace("&quot;", '"').replace("&gt;", ">"))
        n = re.findall(r"Tests run: \d+, Failures: \d+", out)
        if n: print(n[-1])
        print("BUILD SUCCESS")

AI_BOM = "org.springframework.ai:spring-ai-bom:2.1.1"
LIBS |= {"session": "org.springframework.ai:spring-ai-session-advisor", "ollama": "org.springframework.ai:spring-ai-starter-model-ollama", "rag": "org.springframework.ai:spring-ai-vector-store,org.springframework.ai:spring-ai-vector-store-advisor",
         "mcp": "org.springframework.ai:spring-ai-starter-mcp-server-webmvc"}
def ai(*commands, deps=("web", "ollama"), **more):
    """A Spring AI lesson. A small stand-in answers in place of a real model (scripts/fake_ollama.py)."""
    import fake_ollama
    s = fake_ollama.start()
    try: spring(*commands, deps=deps, boms=(AI_BOM,), **more)
    finally: s.shutdown()

def start_errors(profiles, deps=("web",)):
    """Starts the lesson once for each profile and prints what Spring says about the failure."""
    d = project(deps); cp = (d / "cp.txt").read_text().strip(); (d / "target/classes").mkdir(parents=True)
    if (d / "src/main/resources").exists(): shutil.copytree(d / "src/main/resources", d / "target/classes", dirs_exist_ok=True)
    sh(f"javac -parameters -proc:none -d target/classes -cp '{cp}' $(find src/main/java -name '*.java')", d, quiet=True)
    with socket.socket() as busy:
        busy.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); busy.bind(("0.0.0.0", 9090)); busy.listen()
        for p in profiles:
            t = subprocess.run(["java", "-cp", f"{d}/target/classes:{cp}", "shop.App"], cwd=d, env={**env, "SPRING_PROFILES_ACTIVE": p, "SPRING_MAIN_BANNER_MODE": "off"}, capture_output=True, text=True, timeout=60).stdout
            m = re.search(r"Description:\s*([\s\S]*?)Action:\s*([\s\S]*?)\s*\Z", t)
            if not m: raise SystemExit(p + " did not fail:\n" + t[-3000:])
            print(f"$ SPRING_PROFILES_ACTIVE={p} java -jar app.jar")
            for name, x in (("Description", m[1]), ("Action", m[2])): print(f"  {name}: " + re.sub(r"\s+", " ", re.sub(r"\[/tmp[^\]]*/", "[", x)).strip()[:330])

def docker(name, *commands, deps=("web",)):
    """Builds the lesson with Maven, then a Docker image with the Dockerfile of the lesson."""
    d = project(deps); files = split(lesson(), "App.java"); (d / "Dockerfile").write_text(files["Dockerfile"])
    if "compose.yaml" in files: (d / "compose.yaml").write_text(files["compose.yaml"])
    x = (d / "pom.xml").read_text()
    if "finalName" not in x: (d / "pom.xml").write_text(x.replace("<build>", "<build><finalName>app</finalName>"))
    out = sh("mvn -B -DskipTests package", d, quiet=True, ok=False, net=True)
    if "BUILD SUCCESS" not in out: raise SystemExit(out[-3000:])
    try:
        for c in commands:
            shown, _, real = c.partition(" #! "); print("$ " + shown)
            r = subprocess.run(real or shown, shell=True, cwd=d, env=env, capture_output=True, text=True, executable="/bin/bash")
            if r.returncode: raise SystemExit(c + "\n" + r.stdout[-1500:] + r.stderr[-2500:])
            if r.stdout.strip(): print(r.stdout.rstrip())
    finally: subprocess.run("docker compose down -v", shell=True, cwd=d, capture_output=True)

BUS = pathlib.Path(__file__).resolve().parent.parent / "samples/bus-ticket"
def bus(*commands, photo=None, log=None):
    """Starts the real project (samples/bus-ticket) with an empty database. Three trips and two users are there; $ASHA and $BOSS hold their tokens."""
    code = hashlib.md5(b"".join(f.read_bytes() for f in sorted((BUS / "src/main").rglob("*")) if f.is_file()) + (BUS / "pom.xml").read_bytes()).hexdigest()
    mark = lab / "bus.md5"
    if not mark.exists() or mark.read_text() != code or not (BUS / "target/app.jar").exists():
        out = sh("mvn -B -DskipTests package", BUS, quiet=True, ok=False, net=True)
        if "BUILD SUCCESS" not in out: raise SystemExit(out[-3000:])
        mark.write_text(code)
    s = postgres("bus")
    subprocess.run("docker start rq >/dev/null; for i in $(seq 40); do docker exec rq rabbitmqctl await_startup >/dev/null 2>&1 && break; sleep 1; done; for q in tickets tickets.dead refunds; do docker exec rq rabbitmqctl delete_queue $q >/dev/null 2>&1; done", shell=True)
    out = open(lab / "bus.txt", "w+")
    p = subprocess.Popen(["java", "-jar", str(BUS / "target/app.jar")], env={**env, **s, "SERVER_PORT": "8080", "JWT_KEY": "only-for-this-lesson-32-letters-long", "SPRING_MAIN_BANNER_MODE": "off", "LOGGING_PATTERN_CONSOLE": "LOG %msg%n"}, stdout=out, stderr=subprocess.STDOUT)
    seen = 0
    try:
        for _ in range(400):
            time.sleep(0.1)
            with socket.socket() as c:
                if c.connect_ex(("127.0.0.1", 8080)) == 0: break
        else: raise SystemExit(pathlib.Path(out.name).read_text()[-3000:])
        token = {}
        for who in ("asha", "boss"):
            body = json.dumps({"email": who + "@mail.test", "password": who + "-2026-tea"})
            call = lambda path: subprocess.run(["curl", "-s", "localhost:8080/api/" + path, "-H", "Content-Type: application/json", "-d", body], env=env, capture_output=True, text=True).stdout
            call("register")
            if who == "boss": psql("update users set role = 'ADMIN' where email = 'boss@mail.test'", "bus")
            token[who.upper()] = json.loads(call("login"))["token"]
        seen = len(pathlib.Path(out.name).read_text())
        e = {**env, **token, "J": "Content-Type: application/json"}
        for c in commands:
            shown, _, real = c.partition(" #! "); print("$ " + shown)
            r = subprocess.run(real or shown, shell=True, env=e, cwd=BUS, capture_output=True, text=True, executable="/bin/bash"); text = r.stdout.replace("\r", "").rstrip()
            text = re.sub(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22}", "<booking id>", text)
            print(text if text else "(no text)" if r.returncode == 0 and "curl" in shown and "http_code" not in shown else r.stderr[-600:])
            if log:
                time.sleep(0.3); t = pathlib.Path(out.name).read_text(); new, seen = t[seen:], len(t)
                for l in new.splitlines():
                    if re.search(log, l): print("  log: " + l.removeprefix("LOG "))
        if photo: photo()
    finally: p.terminate(); p.wait(30)

def bus_photo():
    """Buys a ticket on the real page with a browser and keeps a picture of it."""
    script = """
import { chromium, devices } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }).catch(() => chromium.launch()), p = await b.newPage({ viewport: { width: 430, height: 860 }, deviceScaleFactor: 2 });
const say = async (t) => console.log(t + (await p.textContent("#info")));
await p.goto("http://localhost:8080/");
await p.fill("[name=email]", "mina@mail.test"); await p.fill("[name=password]", "green-tea"); await p.click("form button");
await p.click(".trip button"); await p.click("text=A1"); await p.click("text='B1'"); await say("chosen: ");
await p.click("#hold"); await p.waitForFunction(() => document.querySelector("#info").textContent.includes("yours")); 
console.log("kept:   " + (await p.textContent("#info")).replace(/[0-9]:[0-9]{2}/, "4:59"));
await p.fill("#phone", "01711111111"); await p.click("#payNow"); await p.waitForSelector("#ticket:not([hidden])");
console.log("ticket: " + (await p.textContent("#ticket")).replace(/[0-9A-F]{8}$/, "<code>"));
await p.waitForTimeout(400); await p.screenshot({ path: process.argv[2] }); await b.close();"""
    root = BUS.parent.parent; f = root / "photo-tmp.mjs"; f.write_text(script); png = str(lab / "bus.png")
    try: r = subprocess.run(["node", str(f), png], cwd=root, env=env, capture_output=True, text=True)
    finally: f.unlink()
    if r.returncode: raise SystemExit(r.stderr[-1500:])
    print(r.stdout.rstrip())
    from PIL import Image
    Image.open(png).convert("RGB").save(os.environ["CHART"], "WEBP", quality=82)

def bus_rush():
    """The whole project with docker compose, and the load test on it. Java comes from the jar built here, because this machine may not download inside a container."""
    e = {**env, "JWT_KEY": "only-for-this-lesson-32-letters-long"}; d = lab / "bus-compose"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(BUS, d, ignore=shutil.ignore_patterns("target"))
    out = sh("mvn -B -DskipTests package", BUS, quiet=True, ok=False, net=True)
    if "BUILD SUCCESS" not in out: raise SystemExit(out[-3000:])
    shutil.copy(BUS / "target/app.jar", d / "app.jar"); f = d / "Dockerfile"
    f.write_text(re.sub(r"COPY pom.xml[\s\S]*?DskipTests package\n", "COPY app.jar target/app.jar\n", f.read_text()))
    c = (d / "compose.yaml"); c.write_text(c.read_text().replace("JWT_KEY: ${", "BUS_LIMIT_PER_MINUTE: 100000\n      JWT_KEY: ${"))
    try:
        r = subprocess.run("docker compose up -d --build", shell=True, cwd=d, env=e, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stderr[-2500:])
        for _ in range(120):
            if subprocess.run("curl -fs localhost:8090/actuator/health", shell=True, env=env, capture_output=True).returncode == 0: break
            time.sleep(1)
        print("$ docker compose up -d --build"); print(subprocess.run("docker compose ps --format '{{.Service}} {{.State}}'", shell=True, cwd=d, env=e, capture_output=True, text=True).stdout.rstrip())
        print("$ python rush.py http://localhost:8090")
        r = subprocess.run([sys.executable, "rush.py", "http://localhost:8090"], cwd=d, env=env, capture_output=True, text=True); print(r.stdout.rstrip() or r.stderr[-1500:])
        time.sleep(3); print("$ docker compose exec db psql -U postgres bus -c 'select state, count(*), (select count(*) from ticket) as tickets from booking group by state'")
        print(subprocess.run("docker compose exec -T db psql -U postgres bus -c 'select state, count(*), (select count(*) from ticket) as tickets from booking group by state' | grep -v row", shell=True, cwd=d, env=e, capture_output=True, text=True).stdout.rstrip())
    finally: subprocess.run("docker compose down -v", shell=True, cwd=d, env=e, capture_output=True)

def bus_tests():
    out = sh("TESTCONTAINERS_RYUK_DISABLED=true mvn -B test", BUS, quiet=True, ok=False, net=True)
    if "BUILD SUCCESS" not in out: raise SystemExit(out[-3000:])
    print("$ mvn test"); x = (BUS / "target/surefire-reports/TEST-bus.BusTest.xml").read_text()
    for n in re.findall(r'<testcase name="([^"]+)"', x): print("ok   " + n)
    print(re.findall(r"Tests run: \d+, Failures: \d+", out)[-1])
