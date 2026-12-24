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
