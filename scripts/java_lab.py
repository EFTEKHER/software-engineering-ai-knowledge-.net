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
