"""Runs the Flask and Django lessons with a real server. Needs a venv (PYWEB or /tmp/w/pyweb) with the packages of the lessons."""
import os, pathlib, re, shutil, socket, subprocess, sys, textwrap, time
from java_lab import split
VENV = os.environ.get("PYWEB", "/tmp/w/pyweb"); LAB = pathlib.Path("/tmp/pyweb-lab"); LAB.mkdir(exist_ok=True); here = pathlib.Path(__file__).resolve().parent
env = {k: v for k, v in os.environ.items() if k != "LESSON" and not k.lower().endswith("_proxy")} | {"PATH": VENV + "/bin:/tmp/w/node/bin:" + os.environ["PATH"], "PYTHONDONTWRITEBYTECODE": "1", "NO_COLOR": "1", "B": "localhost:5000", "J": "content-type: application/json", "PYTHONUNBUFFERED": "1", "SECRET_KEY": "only-for-this-lesson-not-for-real-life-use-0123456789"}
def files(d, first):
    for f, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), first).items(): (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(body.strip("\n") + "\n")
def clean(t):
    t = re.sub(r"(?mi)^(date|server|content-length|connection|vary|x-frame-options|x-content-type-options|referrer-policy|cross-origin-opener-policy|expires|content-type: text/html.*):.*\r?\n", "", t.replace("\r", "\n") if "\r\n" not in t else t.replace("\r\n", "\n"))
    return re.sub(r"\n\s*\n+", "\n", t).strip("\n")
def sh(c, d, shown=None, ok=False, quiet=False, typed=None):
    shown, _, real = c.partition(" #! "); r = subprocess.run(real or shown, shell=True, cwd=d, env=env, input=typed, capture_output=True, text=True, executable="/bin/bash", timeout=200)
    if ok and r.returncode: raise SystemExit(c + "\n" + (r.stdout + r.stderr)[-3000:])
    if not quiet: print("$ " + shown); t = clean(r.stdout) or clean(r.stderr[-900:]); print(t) if t else None
def wait(p, log, port=5000):
    for _ in range(150):
        time.sleep(0.1)
        if p.poll() is not None: raise SystemExit(pathlib.Path(log).read_text()[-3000:])
        with socket.socket() as c:
            if c.connect_ex(("127.0.0.1", port)) == 0: return
    raise SystemExit("no server\n" + pathlib.Path(log).read_text()[-2000:])
def photo(d, pages, w=430, h=640):
    """pages: (name, address, javascript steps with p = page)"""
    f = here.parent / "photo-tmp.mjs"; out = d / "shots"; shutil.rmtree(out, ignore_errors=True); out.mkdir()
    steps = "\n".join(f'await p.goto("http://localhost:5000{a}"); {s} await p.waitForTimeout(400); await p.screenshot({{ path: "{out}/{i}_{n}.png" }});' if a is not None else f'{s} await p.waitForTimeout(400); await p.screenshot({{ path: "{out}/{i}_{n}.png" }});' for i, (n, a, s) in enumerate(pages))
    f.write_text(f'import {{ chromium }} from "playwright"; const b = await chromium.launch({{ executablePath: "/opt/pw-browsers/chromium" }}), p = await b.newPage({{ viewport: {{ width: {w}, height: {h} }}, deviceScaleFactor: 1.6 }}); p.setDefaultTimeout(8000);\n{steps}\nawait b.close();')
    try: r = subprocess.run(["node", str(f)], cwd=here.parent, env=env, capture_output=True, text=True)
    finally: f.unlink()
    if r.returncode: raise SystemExit(r.stderr[-1800:])
    from PIL import Image, ImageDraw, ImageFont
    pics = [Image.open(x).convert("RGB") for x in sorted(out.glob("*.png"))]; names = [n for n, _, _ in pages]; W, H = pics[0].size; g = 24; o = Image.new("RGB", (len(pics) * (W + g) + g, H + 70), "#e6ebf1"); dr = ImageDraw.Draw(o); font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    for i, p in enumerate(pics): x = g + i * (W + g); dr.text((x + W / 2, 24), names[i], font=font, fill="#33475b", anchor="mm"); o.paste(p, (x, 46)); dr.rectangle((x - 1, 45, x + W, 46 + H), outline="#33475b")
    o.save(os.environ["CHART"], "WEBP", quality=82)
def serve(d, start, commands, log=None, pages=None, size=(430, 640), before=()):
    for c in before: sh(c, d, ok=True, quiet=not c.startswith("!")) if not c.startswith("!") else sh(c[1:], d, ok=True)
    f = d / "server.txt"
    p = subprocess.Popen(start, shell=True, cwd=d, env=env, stdout=open(f, "w"), stderr=subprocess.STDOUT, start_new_session=True); seen = 0
    try:
        wait(p, f); seen = len(f.read_text())
        for c in commands:
            sh(c, d)
            if log:
                time.sleep(0.2); t = f.read_text(); new, seen = t[seen:], len(t)
                for l in new.splitlines():
                    if re.search(log, l): print("  server: " + l)
        if pages: photo(d, pages, *size)
    finally: os.killpg(p.pid, 15); p.wait(10)
def flask(*commands, log=None, pages=None, size=(430, 640), before=(), tests=False, app="app", first="app.py", after=()):
    """flask run with the files of the lesson."""
    d = LAB / "flask"; shutil.rmtree(d, ignore_errors=True); d.mkdir(); files(d, first)
    if commands or pages: serve(d, f"flask --app {app} run --port 5000", commands, log, pages, size, before)
    elif before: [sh(c.lstrip("!"), d, ok=True) for c in before]
    if tests: sh("pytest -q --no-header -p no:cacheprovider", d, ok=True)
    for c in after: sh(c, d)
def base():
    """An empty project like after: django-admin startproject config . && python manage.py startapp shop"""
    b = LAB / "django-base"
    if not b.exists():
        b.mkdir(); [subprocess.run(c, shell=True, cwd=b, env=env, check=True) for c in ("django-admin startproject config .", "python manage.py startapp shop")]
        s = b / "config/settings.py"; t = s.read_text().replace("INSTALLED_APPS = [", 'INSTALLED_APPS = [\n    "shop",').replace("ALLOWED_HOSTS = []", 'ALLOWED_HOSTS = ["localhost", "testserver"]').replace('TIME_ZONE = "UTC"', 'TIME_ZONE = "Asia/Dhaka"'); s.write_text(re.sub(r"SECRET_KEY = .*", 'SECRET_KEY = "only-for-this-lesson-not-for-real-life-use-0123456789"', t))
        (b / "config/urls.py").write_text('from django.contrib import admin\nfrom django.urls import include, path\n\nurlpatterns = [path("admin/", admin.site.urls), path("", include("shop.urls"))]\n'); (b / "shop/urls.py").write_text("urlpatterns = []\n")
        (b / "shop/tests.py").unlink(); (b / "shop/views.py").write_text(""); (b / "shop/admin.py").write_text("")
    return b
def django(*commands, log=None, pages=None, size=(430, 640), before=(), settings="", shell=None, tests=False, first="shop/views.py", migrate=True, show=False, users=False, seed=None, after=(), prepare=None, base_edit=False, server="python manage.py runserver 5000 --noreload --nothreading"):
    d = LAB / "django"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(base(), d); files(d, first)
    if prepare: subprocess.run(prepare, shell=True, env=env, check=True, capture_output=True)
    if settings: (d / "config/settings.py").open("a").write("\n" + textwrap.dedent(settings) + "\n")
    if migrate: sh("python manage.py makemigrations shop", d, ok=True, quiet=not show); sh("python manage.py migrate #! python manage.py migrate -v 0", d, ok=True, quiet=True)
    if users: sh("x #! python manage.py shell -v 0", d, ok=True, quiet=True, typed="from django.contrib.auth.models import User\nUser.objects.create_superuser('boss','b@x.com','lab-boss-123')\nUser.objects.create_user('asha','a@x.com','lab-asha-123')\nUser.objects.create_user('babul','c@x.com','lab-babul-123')\n")
    if seed: sh("x #! python manage.py shell -v 0", d, ok=True, quiet=True, typed=seed)
    if shell: sh("python manage.py shell < try.py #! python manage.py shell -v 0", d, ok=True, typed=shell) if isinstance(shell, str) else sh("python try.py #! python manage.py shell -v 0", d, ok=True, typed=(d / "try.py").read_text())
    if commands or pages: serve(d, server, commands, log, pages, size, before)
    if tests: sh("python manage.py test #! python manage.py test -v 2 2>&1 | grep -E '^test_|^Ran|^OK|FAILED|Error'", d)
    for c in after: sh(c, d)
CLINIC = here.parent / "samples/clinic"
def clinic(d=None):
    d = LAB / "clinic"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(CLINIC, d); return d
def clinic_rules():
    d = clinic(); sh("python try.py #! python -", d, ok=True, typed='''
import logging
from datetime import date, datetime, timedelta
from clinic import calendar, create_app
from clinic.models import Appointment, User, db
app = create_app(SECRET_KEY="x", SQLALCHEMY_DATABASE_URI="sqlite://")
now = datetime(2026, 12, 23, 9)
with app.app_context():
    db.create_all(); db.session.add(User(phone="017", name="Dr. Rahman", hash="x", role="doctor")); db.session.commit()
    day = date(2026, 12, 24)
    def show(): print("free:", *(f"{t:%H:%M}" for t in calendar.free_times(1, day, now)))
    def attempt(who, at):
        try: a = calendar.book(who, 1, at, now); print(f"patient {who} gets {at:%a %H:%M}"); return a
        except calendar.Refused as e: print(f"patient {who}: {e}")
    show(); a = attempt(2, datetime(2026, 12, 24, 17)); attempt(3, datetime(2026, 12, 24, 17)); attempt(3, datetime(2026, 12, 25, 17)); show()
    calendar.cancel(a, now); print("patient 2 cancels"); attempt(3, datetime(2026, 12, 24, 17))
    try: calendar.cancel(db.session.get(Appointment, 1), datetime(2026, 12, 24, 16))
    except calendar.Refused as e: print("too late:", e)
''')
def clinic_pages():
    d = clinic(); env["DATABASE_URL"] = f"sqlite:///{d}/lab.db"; b = ["flask --app clinic db upgrade #! flask --app clinic db upgrade 2>/dev/null", "flask --app clinic add-doctor 01700000000 'Dr. Rahman' --password lab-doctor-1"]
    login = lambda ph, pw: f'await p.fill("form:first-of-type [name=phone]", "{ph}"); await p.fill("form:first-of-type [name=password]", "{pw}"); await p.click("form:first-of-type button");'
    new = 'await p.fill("#new [name=phone]", "01711111111"); await p.fill("#new [name=name]", "Asha"); await p.fill("#new [name=password]", "long-enough"); await p.click("#new button");'
    day = 'const d = new Date(Date.now() + 864e5 * (new Date().getDay() === 4 ? 2 : 1)).toISOString().slice(0, 10); await p.goto("http://localhost:5000/doctors/1?day=" + d);'
    serve(d, "flask --app clinic run --port 5000", ["curl -i localhost:5000/ #! curl -si $B/ | grep -E 'HTTP|Location'"], pages=[("choose a time", "/login", new + day), ("booked", None, 'await p.click(".times button:nth-of-type(3)");'), ("the doctor's day", None, 'await p.click("header button"); await p.locator("main form").first().locator("[name=phone]").fill("01700000000"); await p.locator("main form").first().locator("[name=password]").fill("lab-doctor-1"); await p.locator("main form").first().locator("button").click();')], size=(400, 560), before=["!" + x for x in b])
def clinic_tests():
    d = clinic(); sh("python -m pytest -v #! python -m pytest -v --no-header -p no:cacheprovider 2>&1 | grep -vE '^(=|$|collecting)' | sed 's/ *\\[.*//'", d, ok=True); env["DATABASE_URL"] = f"sqlite:///{d}/lab.db"; sh("flask --app clinic db upgrade #! flask --app clinic db upgrade 2>/dev/null; echo tables are ready", d)
    p = subprocess.Popen("gunicorn -b :5000 -w 3 'clinic:create_app()'", shell=True, cwd=d, env=env, stderr=open(d / "g.txt", "w"), start_new_session=True)
    try: wait(p, d / "g.txt"); time.sleep(1); print("$ gunicorn -b :5000 -w 3 'clinic:create_app()'"); print(len(re.findall("Booting worker", (d / "g.txt").read_text())), "workers"); sh("curl localhost:5000/login #! curl -s -o /dev/null -w '%{http_code}' $B/login", d)
    finally: os.killpg(p.pid, 15)

STORE = here.parent / "samples/django-store"
def store():
    d = LAB / "store"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(STORE, d); env.update(DB_PASSWORD="pass", DB_NAME="storelab", PYTHONWARNINGS="ignore"); (d / "static-files").mkdir(exist_ok=True)
    subprocess.run("docker exec pg psql -qU postgres -c 'DROP DATABASE IF EXISTS storelab WITH (FORCE)' -c 'DROP DATABASE IF EXISTS test_storelab WITH (FORCE)' -c 'CREATE DATABASE storelab'", shell=True, check=True, capture_output=True); sh("python manage.py migrate -v 0", d, ok=True, quiet=True); return d
def store_rules():
    d = store(); sh("python try.py #! python manage.py shell -v 0", d, ok=True, typed="""
import uuid
from store.models import *
from store.services import *
asha = User.objects.create_user("asha"); rice = Product.objects.create(name="Rice", price=80, stock=3); tea = Product.objects.create(name="Tea", price=60, stock=10); key = uuid.uuid4()
def buy(cart, key):
    try: o = checkout(asha, cart, "House 7, Dhaka", key); print(f"{o}: {o.total} taka,", ", ".join(f"{l.count} x {l.product}" for l in o.lines.all()))
    except CannotBuy as e: print("no:", e)

buy({rice.pk: 2, tea.pk: 1}, key)
buy({rice.pk: 2, tea.pk: 1}, key)
buy({tea.pk: 5, rice.pk: 2}, uuid.uuid4())
buy({}, uuid.uuid4())
print("stock:", dict(Product.objects.values_list("name", "stock")), "orders:", Order.objects.count())

""")
def store_pages():
    d = store(); sh("seed #! python manage.py shell -v 0", d, ok=True, quiet=True, typed="from store.models import *\nUser.objects.create_superuser('boss','b@x.com','lab-boss-123')\n[Product.objects.create(name=n,price=p,stock=s) for n,p,s in (('Honey',500,4),('Mustard oil',210,9),('Pitha',120,0),('Rice, Dinajpur',80,40))]\n")
    serve(d, "DEBUG=1 python manage.py runserver 5000 --noreload", ["curl localhost:5000/api/products/ #! curl -s $B/api/products/ | cut -c1-120"], pages=[
        ("the cart", "/", 'await p.locator("main .card button").nth(0).click(); await p.locator("main .card button").nth(1).click(); await p.locator("main .card button").nth(1).click(); await p.goto("http://localhost:5000/cart/");'),
        ("the order", "/join/", 'await p.fill("[name=username]", "asha"); await p.fill("[name=phone]", "01711111111"); await p.fill("[name=password1]", "long-enough-1"); await p.fill("[name=password2]", "long-enough-1"); await p.click("main button"); await p.goto("http://localhost:5000/cart/"); await p.fill("[name=address]", "House 7, Dhaka"); await p.getByText("Order now").click(); await p.waitForURL("**/orders/*/");'),
        ("the office", None, 'await p.context().clearCookies(); await p.goto("http://localhost:5000/admin/login/?next=/admin/store/order/1/change/"); await p.fill("#id_username", "boss"); await p.fill("#id_password", "lab-boss-123"); await p.click("[type=submit]");')], size=(430, 620))
def store_tests():
    d = store(); sh("python manage.py test #! python manage.py test -v 2 2>&1 | grep -E '^test_|^Ran|^OK|FAILED|Error' | sed 's/ (.*)//'", d, ok=True)
    f = d / "Dockerfile"; f.write_text("FROM python:3.13-slim\nWORKDIR /app\nCOPY venv /usr/local/lib/python3.13/site-packages\nCOPY . .\nRUN SECRET_KEY=build python manage.py collectstatic --noinput && useradd app\nUSER app\n" + f.read_text().splitlines()[-1].replace("gunicorn", "python -m gunicorn") + "\n")      # no internet inside a build on this machine
    (d / ".dockerignore").write_text("static-files\n"); shutil.copytree(VENV + "/lib/python3.13/site-packages", d / "venv", ignore=shutil.ignore_patterns("__pycache__", "tests"))
    c = d / "compose.yaml"; c.write_text(c.read_text().replace('"8000:8000"', '"5000:8000"')); e = env | {"DB_PASSWORD": "lab"}
    try:
        r = subprocess.run("docker compose up -d --build --wait", shell=True, cwd=d, env=e, capture_output=True, text=True, timeout=300)
        if r.returncode: raise SystemExit(r.stderr[-2500:])
        time.sleep(5); print("$ docker compose up -d --build"); print(subprocess.run("docker compose ps --format '{{.Service}} {{.State}}'", shell=True, cwd=d, env=e, capture_output=True, text=True).stdout.rstrip()); sh("curl localhost:8000/api/products/ #! curl -s -w ' %{http_code}' $B/api/products/", d); sh("curl -I localhost:8000/static/admin/css/base.css #! curl -sI $B/static/admin/css/base.css | head -1", d)
    finally: subprocess.run("docker compose down -v --rmi local", shell=True, cwd=d, env=e, capture_output=True); shutil.rmtree(d / "venv", ignore_errors=True)
