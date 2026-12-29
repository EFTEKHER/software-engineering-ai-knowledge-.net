"""Runs the scaffold lessons on a real SQL Server and a real Oracle Database Free.

docker run -d --name ms  -e ACCEPT_EULA=Y -e "MSSQL_SA_PASSWORD=Str0ng!Pass" -p 1433:1433 mcr.microsoft.com/mssql/server:2022-latest
docker run -d --name ora -e ORACLE_PWD=Str0ngPass1 -p 1521:1521 container-registry.oracle.com/database/free:latest-lite
and once in Oracle, as system in FREEPDB1:  CREATE TABLESPACE users DATAFILE 'users01.dbf' SIZE 50M AUTOEXTEND ON

A lesson is cut into files by lines like  -- === mssql.sql   -- === oracle.sql   # === commands.sh   // === Program.cs
"""
import os, pathlib, re, shutil, subprocess, sys
from dotnet_lab import split, env as base

MS = "Server=localhost;Database=Shop;User Id=sa;Password=Str0ng!Pass;TrustServerCertificate=True"
ORA = "User Id=shop;Password=Shop12345;Data Source=localhost:1521/FREEPDB1"
app = pathlib.Path("/tmp/dotnet-lab/scaffold/app")
env = {**base, "ConnectionStrings__Sql": MS, "ConnectionStrings__Ora": ORA, "Logging__LogLevel__Default": "None", "ASPNETCORE_ENVIRONMENT": "Development",
       "PATH": os.path.expanduser("~/.dotnet/tools") + ":" + os.environ["PATH"]}
PACKAGES = {"Microsoft.EntityFrameworkCore.SqlServer": "10.0.16", "Microsoft.EntityFrameworkCore.Design": "10.0.16", "Oracle.EntityFrameworkCore": "10.23.26400"}
LESSON_TEXT = pathlib.Path(os.environ["LESSON"]).read_text()
parts = split(LESSON_TEXT, "head")


def new(**more):
    """An empty web project with both databases in it."""
    if not (app / "app.csproj").exists():
        subprocess.run(["dotnet", "new", "web", "-o", str(app)], env=env, check=True, capture_output=True)
        for p, v in PACKAGES.items(): subprocess.run(["dotnet", "add", "package", p, "-v", v], cwd=app, env=env, check=True, capture_output=True)
        shutil.copy(app / "app.csproj", app.parent / "clean.csproj")
    for x in app.iterdir():
        if x.is_dir() and x.name not in ("obj", "Properties"): shutil.rmtree(x)
        elif x.suffix == ".cs": x.unlink()
    shutil.copy(app.parent / "clean.csproj", app / "app.csproj")
    (app / "Program.cs").write_text("WebApplication.CreateBuilder(args).Build().Run();")
    for p, v in more.items(): subprocess.run(["dotnet", "add", "package", p.replace("_", "."), "-v", v], cwd=app, env=env, check=True, capture_output=True)


def mssql(sql, fresh=False):
    head = "IF DB_ID('Shop') IS NOT NULL BEGIN ALTER DATABASE Shop SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE Shop END\nGO\nCREATE DATABASE Shop\nGO\n" if fresh else ""
    r = subprocess.run(["docker", "exec", "-i", "ms", "/opt/mssql-tools18/bin/sqlcmd", "-C", "-S", "localhost", "-U", "sa", "-P", "Str0ng!Pass", "-I", "-W", "-s", "|", "-r", "0"],
                       input=head + "USE Shop\nGO\nSET NOCOUNT ON\nGO\n" + sql + "\nGO\n", capture_output=True, text=True)
    out = r.stdout + r.stderr
    if "Msg " in out: sys.exit(out)
    return [x for x in out.splitlines() if x.strip() and not re.match(r"[-| ]+$|Changed database", x)]


def go(who, text):
    r = subprocess.run(["docker", "exec", "-i", "ora", "sqlplus", "-s", who + "@localhost/FREEPDB1"], input="SET PAGESIZE 100 LINESIZE 200 FEEDBACK OFF SQLBLANKLINES ON DEFINE OFF COLSEP '|'\n" + text + "\nEXIT\n", capture_output=True, text=True)
    if re.search(r"^(ORA|SP2|PLS)-|compilation errors", r.stdout, re.M): sys.exit(r.stdout)
    return [re.sub(r"\s*\|\s*", "|", x.strip()) for x in r.stdout.splitlines() if x.strip() and not re.match(r"[-| ]+$", x)]


def ora_admin(text): return go("system/Str0ngPass1", text)


def oracle(sql, fresh=False):
    if fresh:
        go("system/Str0ngPass1", "BEGIN FOR s IN (SELECT sid, serial# n FROM v$session WHERE username='SHOP') LOOP EXECUTE IMMEDIATE 'ALTER SYSTEM KILL SESSION '''||s.sid||','||s.n||''' IMMEDIATE'; END LOOP; END;\n/\n"
           "DROP USER IF EXISTS shop CASCADE;\nCREATE USER shop IDENTIFIED BY \"Shop12345\" DEFAULT TABLESPACE users QUOTA UNLIMITED ON users;\nGRANT CONNECT, RESOURCE, CREATE VIEW TO shop;")
    return go("shop/Shop12345", sql)


def databases():
    if "mssql.sql" in parts: mssql(parts["mssql.sql"], True)
    if "oracle.sql" in parts: oracle(parts["oracle.sql"], True)


NOISE = r"Build started|Build succeeded|To protect potentially|^\s*$|^Done\."
def sh(cmd, show=True, ok=True, noise=NOISE):
    p = subprocess.run(cmd, shell=True, cwd=app, env=env, capture_output=True, text=True)
    out = [x.replace(str(app), ".") for x in (p.stdout + p.stderr).splitlines() if not re.search(noise, x)]
    if ok and p.returncode: sys.exit(cmd + "\n" + "\n".join(out)[-3000:])
    if show:
        print("$ " + re.sub(r"\s+", " ", cmd)); print("\n".join(out)) if out else None
    return out


def commands(name="commands.sh", only="dotnet ef", **k):
    """Runs the command lines of the lesson itself."""
    for line in re.sub(r"\\\n\s*", "", parts[name]).splitlines():
        line = line.split(" #")[0].strip()
        if line.startswith(only): sh(line, **k)


def files(folder):
    print(f"{folder}/: " + ", ".join(sorted(x.name for x in (app / folder).iterdir())))


def show(path, only=None):
    text = (app / path).read_text().replace("\ufeff", "").splitlines()
    print(f"--- {path}")
    for l in text:
        if l.strip() and not l.startswith("using") and (not only or re.search(only, l)): print(l)


def write():
    for n, t in parts.items():
        if n.endswith((".cs", ".json", ".t4")): (app / n).parent.mkdir(parents=True, exist_ok=True); (app / n).write_text(t)


def run(shown="dotnet run", **more):
    b = subprocess.run(["dotnet", "build", "-v", "q", "--nologo"], cwd=app, env=env, capture_output=True, text=True)
    if b.returncode: sys.exit(b.stdout[-3000:])
    p = subprocess.run(["dotnet", "run", "--no-build", "--no-launch-profile"], cwd=app, env={**env, **more}, capture_output=True, text=True)
    if p.returncode: sys.exit(p.stdout + p.stderr[:1500])
    print("$ " + shown); print(p.stdout.rstrip())


def serve(*asks):
    """Starts the website and asks it. Each ask: 'text to show #! real curl'."""
    import time, socket
    b = subprocess.run(["dotnet", "build", "-v", "q", "--nologo"], cwd=app, env=env, capture_output=True, text=True)
    if b.returncode: sys.exit(b.stdout[-3000:])
    p = subprocess.Popen(["dotnet", "run", "--no-build", "--no-launch-profile"], cwd=app, env={**env, "ASPNETCORE_URLS": "http://127.0.0.1:5077"}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, start_new_session=True)
    try:
        for _ in range(150):
            time.sleep(0.1)
            with socket.socket() as s:
                if s.connect_ex(("127.0.0.1", 5077)) == 0: break
        for a in asks:
            shown, _, real = a.partition(" #! ")
            print("$ " + shown); print(subprocess.run(real or shown, shell=True, env=env, capture_output=True, text=True).stdout.strip())
    finally:
        import signal; os.killpg(p.pid, signal.SIGKILL)
