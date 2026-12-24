"""Runs the PHP and Laravel lessons with PHP 8.5 in the container php85 (docker run -d --name php85 --network host -v /tmp/php-lab:/tmp/php-lab ...)."""
import os, pathlib, re, shutil, subprocess, sys, time
import pyweb_lab as w
from java_lab import split
LAB = pathlib.Path("/tmp/php-lab"); here = w.here; env = w.env
IN = "docker exec -i -e SECRET_KEY=only-for-this-lesson -e NO_COLOR=1 "
def inside(c, d, typed=None, ok=False, extra="", timeout=200):
    r = subprocess.run(["bash", "-c", f"{IN} {extra} -w {d} php85 sh -c \"$C\""], env=env | {"C": c}, input=typed, capture_output=True, text=True, timeout=timeout)
    if ok and r.returncode: raise SystemExit(c + "\n" + (r.stdout + r.stderr)[-3500:])
    return r
def files(d, first):
    shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    for f, body in split_php(pathlib.Path(os.environ["LESSON"]).read_text(), first).items(): (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(body.strip("\n") + "\n")
def split_php(text, first): return split(text, first)
def show(t): return re.sub(r"\n\s*\n+", "\n", re.sub(r"(?m)^(PHP )?(Deprecated|Warning):.*Xdebug.*\n", "", t)).strip("\n")
def php(args="main.php", typed=None, shown=None, ok=True, first="main.php", then=()):
    d = LAB / "one"; files(d, first)
    for a in (args, *then):
        a, _, real = a.partition(" #! "); r = inside(real or ("php " + a), d, typed, ok); print("$ " + (shown or ("php " + a if not real else a))); print(show(r.stdout + ("" if ok else r.stderr)).replace(str(d) + "/", "").replace(str(d), "."))
def serve(*commands, pages=None, size=(420, 520), first="public/index.php", log=None, root="public", before=()):
    """php -S with the files of the lesson."""
    d = LAB / "web"; files(d, first)
    for c in before: inside(c, d, ok=True)
    subprocess.run(IN + f"-d -w {d} php85 sh -c 'php -d display_errors=stderr -S 0.0.0.0:5000 -t {root} {'' if not (d / root / 'index.php').exists() else root + '/index.php'} 2> server.txt'", shell=True, check=True, env=env); f = d / "server.txt"; time.sleep(0.8); seen = 0
    try:
        for c in commands:
            w.sh(c, d)
            if log:
                time.sleep(0.1); t = f.read_text(); new, seen = t[seen:], len(t)
                for l in new.splitlines():
                    if re.search(log, l): print("  server: " + re.sub(r"^\[.*?\] ", "", l))
        if pages: w.photo(d, pages, *size)
    finally: subprocess.run("docker exec php85 pkill -f 'php -d display_errors=stderr -S'", shell=True, env=env)
def phpdir():
    """A folder with phpunit from Composer, made once."""
    d = LAB / "unit"
    if not (d / "vendor/bin/phpunit").exists():
        d.mkdir(parents=True, exist_ok=True); r = inside("composer require --dev phpunit/phpunit -q -n 2>&1", d, extra=f"-e https_proxy={os.environ.get('https_proxy', '')} -e SSL_CERT_FILE=/tmp/ca.crt -e COMPOSER_CAFILE=/tmp/ca.crt -e COMPOSER_ALLOW_SUPERUSER=1", timeout=300)
        if not (d / "vendor/bin/phpunit").exists(): raise SystemExit(r.stdout + r.stderr)
    return d
def composer_lesson():
    d = LAB / "comp"; files(d, "main.php"); inside("composer dump-autoload -q -n", d, extra="-e COMPOSER_ALLOW_SUPERUSER=1", ok=True); print("$ composer dump-autoload"); print("$ php main.php"); print(show(inside("php main.php", d, ok=True).stdout)); print("$ composer check"); print(show(inside("composer check -n 2>&1", d, extra="-e COMPOSER_ALLOW_SUPERUSER=1").stdout))
def phpunit(source=None):
    u = phpdir(); d = LAB / "one"
    if source: shutil.rmtree(d, ignore_errors=True); shutil.copytree(source, d)
    else: files(d, "x.php")
    (d / "boot.php").write_text(f"<?php require '{u}/vendor/autoload.php'; spl_autoload_register(function ($c) {{ $f = __DIR__ . '/src/' . str_replace(['App\\\\', '\\\\'], ['', '/'], $c) . '.php'; if (is_file($f)) require_once $f; elseif ($c === 'App\\Distance') require_once __DIR__ . '/src/Delivery.php'; }});")
    r = inside(f"php {u}/vendor/bin/phpunit --bootstrap boot.php --testdox --do-not-record-test-run-history --colors=never tests 2>&1", d)
    if "OK (" not in r.stdout: raise SystemExit(r.stdout[-3000:])
    print("$ vendor/bin/phpunit --testdox tests"); print("\n".join(l for l in show(r.stdout).splitlines() if not re.match(r"PHPUnit|Runtime|Time:|\.+ ", l)))
LIB = here.parent / "samples/library-php"
def library_rules():
    d = LAB / "one"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(LIB, d); (d / "try.php").write_text("""<?php
require 'src/Library.php'; use Library\\{Library, Refused};
$lib = Library::open(':memory:'); foreach (['Asha', 'Babul'] as $i => $n) $lib->query('INSERT INTO users (phone, name, hash) VALUES (?, ?, 1)', [$i, $n]);
foreach ([['Gitanjali', 1], ['Himu', 2]] as $b) $lib->query("INSERT INTO books (title, author, copies) VALUES (?, 'x', ?)", $b);
$day = fn($s) => new DateTimeImmutable("2026-12-$s");
$try = function ($text, $f) { try { $r = $f(); echo "$text -> $r\\n"; } catch (Refused $e) { echo "$text -> no: {$e->getMessage()}\\n"; } };
$try('1 Dec, Asha takes Gitanjali', fn() => 'until ' . $lib->lend(1, 1, $day('01'))->format('j M'));
$try('2 Dec, Babul wants it too', fn() => $lib->lend(1, 2, $day('02')));
$try('2 Dec, Asha takes Himu', fn() => 'until ' . $lib->lend(2, 1, $day('02'))->format('j M'));
$try('2 Dec, Asha takes Himu again', fn() => $lib->lend(2, 1, $day('02')));
$try('18 Dec, Asha brings Gitanjali', fn() => $lib->giveBack(1, $day('18')) . ' taka for 3 late days');
$try('18 Dec, now Babul', fn() => 'until ' . $lib->lend(1, 2, $day('18'))->format('j M'));
"""); print("$ php try.php"); print(show(inside("php try.php", d, ok=True).stdout))
def library_pages():
    d = LAB / "web"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(LIB, d); inside("READER_PASSWORD=lab-asha-123 STAFF_PASSWORD=lab-karim-123 php seed.php", d, ok=True)
    subprocess.run(IN + f"-d -w {d} php85 sh -c 'php -d display_errors=stderr -S 0.0.0.0:5000 -t public public/index.php 2> server.txt'", shell=True, check=True, env=env); time.sleep(0.8)
    login = lambda ph, pw: f'await p.fill("[name=phone]", "{ph}"); await p.fill("[name=password]", "{pw}"); await p.click("main button");'
    try: w.sh("a form without its token #! curl -s -w ' %{http_code}' -d 'phone=1&password=2' $B/login", d); w.photo(d, [("log in", "/", ""), ("borrowed", None, login("01711111111", "lab-asha-123") + ' await p.click("[name=book][value=\'2\']"); await p.click("[name=book][value=\'3\']");'), ("the desk", None, 'await p.click("header button"); ' + login("01811111111", "lab-karim-123") + ' await p.click("text=Desk"); await p.click("[name=loan]");')], 400, 600)
    finally: subprocess.run("docker exec php85 pkill -f 'php -d display_errors=stderr -S'", shell=True, env=env)
def library_tests():
    phpunit(LIB); d = LAB / "one"
    try:
        r = subprocess.run("docker build -q -t lab-library . && docker run -d -p 5000:8080 --name lab-library lab-library", shell=True, cwd=LIB, env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stderr[-2000:])
        time.sleep(2.5); print("$ docker build -t library . && docker run -d -p 8080:8080 library"); w.sh("curl -I localhost:8080 #! curl -sI $B/ | grep -iE '^HTTP|^x-content|^content-sec'", d); w.sh("can a visitor download the database or the code? #! for f in library.db src/Library.php seed.php; do echo \"/$f -> $(curl -s $B/$f | grep -q 'Town Library</title>' && echo 'only the login page' || echo 'CHECK THIS')\"; done", d)
    finally: subprocess.run("docker rm -f lab-library; docker rmi lab-library", shell=True, capture_output=True)
LARA = LAB / "lara"; ART = "php -d variables_order=EGPCS artisan "
def laravel(*commands, pages=None, size=(420, 520), copy=None, shell=None, before=(), log=None, test=False, model=False, extra=""):
    """The files of the lesson inside a fresh Laravel project. 'art ...' and shell run in the container, the rest is curl against the running site."""
    subprocess.run("git reset -q --hard && git clean -fdq && rm -f database/database.sqlite storage/logs/*.log storage/framework/views/*.php bootstrap/cache/*.php && touch database/database.sqlite", shell=True, cwd=LARA, check=True)
    if copy: shutil.copytree(copy, LARA, dirs_exist_ok=True)
    else:
        for f, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), "routes/web.php").items(): (LARA / f).parent.mkdir(parents=True, exist_ok=True); (LARA / f).write_text(body.strip("\n") + "\n")
    inside(ART + "migrate --force -q", LARA, ok=True)
    for c in before: inside(c, LARA, ok=True, extra=extra)
    def clean(t): return "\n".join(l.rstrip() for l in show(re.sub(r"\x1b\[[\d;?]*[a-zA-Z]", "", t)).replace(str(LARA) + "/", "").splitlines() if l.strip() and not re.match(r"\s*(Duration:|INFO  Processing)", l))
    m = None
    if model: import fake_ollama; m = fake_ollama.start()
    if shell:
        q = lambda t: "'" + t.replace("\\", "\\\\").replace("'", "\\'") + "'"
        boot = "<?php require 'vendor/autoload.php'; (require 'bootstrap/app.php')->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap();\n"
        line = lambda l: f"echo '> ', {q(l.replace('App' + chr(92) + 'Models' + chr(92), '').replace('Illuminate' + chr(92) + 'Database' + chr(92) + 'Eloquent' + chr(92), ''))}, \"\\n\"; $r = {l}; if (!is_null($r)) echo is_scalar($r) ? var_export($r, true) : json_encode($r, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), \"\\n\";"
        (LARA / "try.php").write_text(boot + "\n".join(map(line, shell))); print("$ php artisan tinker"); o = clean(inside("php try.php", LARA, ok=True, extra=extra).stdout); print(o)
        if "vendor frames" in o: raise SystemExit("failed")
    port = "8000"; f = LARA / "server.txt"; seen = 0
    subprocess.run(IN + f"-d -e PHP_CLI_SERVER_WORKERS=3 {extra} -w {LARA}/public php85 sh -c 'php -d display_errors=stderr -S 0.0.0.0:5000 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php 2> ../server.txt'", shell=True, check=True, env=env); time.sleep(0.7)
    try:
        for c in commands:
            a, _, real = c.partition(" #! ")
            if a.startswith("artisan ") or real.startswith("in "): r = inside(real[3:] if real.startswith("in ") else (ART + (real or a[8:])), LARA, extra=extra); print("$ " + ("php " + a if a.startswith("artisan ") else a)); print(clean(r.stdout + r.stderr))
            else: w.sh(c, LARA)
        if pages: w.photo(LARA, pages, *size)
        if test:
            r = inside(ART + "test --without-tty 2>&1", LARA, extra="-e COLUMNS=90"); o = clean(r.stdout)
            if r.returncode: raise SystemExit(o[-4000:])
            print("$ php artisan test"); print(re.sub(r" +\d+\.\d+s *$", "", o, flags=re.M))
    finally: subprocess.run("docker exec php85 pkill -f 'php -d display_errors=stderr -S'", shell=True, env=env)
def helpdesk_live():
    import base64
    src = here.parent / "samples/helpdesk-laravel"; laravel(copy=src, test=True)
    E = env | {"APP_KEY": "base64:" + base64.b64encode(os.urandom(32)).decode()}
    run = lambda c, t=200: subprocess.run(c, shell=True, cwd=LARA, env=E, capture_output=True, text=True, timeout=t)
    (LARA / ".dockerignore").write_text(".git\nnode_modules\nserver.txt\ntry.php\n")
    try:
        r = run("docker compose -p desk up -d --build --wait --wait-timeout 120 2>&1", 400)
        if r.returncode: raise SystemExit(r.stdout[-3000:] + run("docker compose -p desk logs | tail -40").stdout)
        print("$ docker compose up -d --build"); print(run("docker compose -p desk ps --format '{{.Service}}: {{.State}}'").stdout.strip())
        r = run("docker compose -p desk exec -T -e SEED_PASSWORD=lab-secret-123 web php artisan db:seed --force"); assert r.returncode == 0, r.stdout + r.stderr
        env["B"] = "http://localhost:8080"; w.sh("curl -I localhost:8080/tickets #! curl -sI $B/tickets | grep -iE '^HTTP|^location'", LARA)
        t = "rm -f jar; T=$(curl -s -c jar -b jar $B/login | grep -oP '_token\" value=\"\\K[^\"]+' | head -1); curl -s -o /dev/null -c jar -b jar -d email=karim@example.com -d password=lab-secret-123 --data-urlencode _token=$T $B/login; T=$(curl -s -c jar -b jar $B/tickets/1 | grep -oP '_token\" value=\"\\K[^\"]+' | head -1); curl -s -o /dev/null -w '%{http_code}' -c jar -b jar -d 'text=It comes tomorrow' --data-urlencode _token=$T $B/tickets/1/answer; rm -f jar"
        w.sh("the team answers ticket 1 #! " + t, LARA); time.sleep(5)
        print("$ docker compose logs mails"); o = run("docker compose -p desk logs --no-log-prefix mails").stdout; print("\n".join(l.strip()[:80] for l in re.findall(r"(?m)^.*(?:Subject:|To:|DONE).*$", re.sub(r"\x1b\[[\d;]*m", "", o))[:5]))
        print("$ docker compose exec clock php artisan schedule:list"); print(re.sub(r"\.{5,}", " ... ", run("docker compose -p desk exec -T clock php artisan schedule:list").stdout.strip()))
    finally: env["B"] = "http://localhost:5000"; run("docker compose -p desk down -v; docker rmi helpdesk")
