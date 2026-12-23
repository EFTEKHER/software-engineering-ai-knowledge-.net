"""Runs the Dart and Flutter lessons. Needs Flutter 3.50 (FLUTTER_HOME or /tmp/w/flutter-sdk/flutter) and two projects in /tmp/flutter-lab:
  flutter create --empty --platforms web shop      with the packages of the lessons
  dart create -t console dart_lab                  with http, shelf, shelf_router, test"""
import os, pathlib, re, shutil, socket, subprocess, sys, time
from urllib.parse import unquote
from java_lab import split
LAB = pathlib.Path("/tmp/flutter-lab"); SDK = os.environ.get("FLUTTER_HOME", "/tmp/w/flutter-sdk/flutter")
env = {k: v for k, v in os.environ.items() if k != "LESSON" and not k.lower().endswith("_proxy")} | {"PATH": SDK + "/bin:" + os.environ.get("NODE26", "/tmp/w/node") + "/bin:" + os.environ["PATH"], "NO_COLOR": "1", "CI": "true"}
API = ("python3 " + str(pathlib.Path(__file__).resolve().parent / "flutter_api.py"),)
def put(d, folders, first):
    for f in folders: shutil.rmtree(d / f, ignore_errors=True)
    for f, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), first).items(): (d / f).parent.mkdir(parents=True, exist_ok=True); (d / f).write_text(body)
def dart(args="run bin/main.dart", typed="", shown=None, ok=True, first="bin/main.dart", then=()):
    """Runs the lesson as a Dart program."""
    d = LAB / "dart_lab"; put(d, ("bin", "lib", "test"), first)
    for a in (args, *then):
        r = subprocess.run("dart " + a, shell=True, cwd=d, env=env, input=typed, capture_output=True, text=True, timeout=200)
        if ok and r.returncode: raise SystemExit((r.stdout + r.stderr)[-3500:])
        t = re.sub(r"\n#\d+ .*|Building package executable.*\n|Built .*\n", "", r.stdout + ("" if ok else r.stderr)).replace(str(d) + "/", "")
        print("$ " + (shown or "dart " + a.replace("run bin/main.dart", "run"))); print(clean_test(t))
def clean_test(t): return re.sub(r"\n\s*\n", "\n", re.sub(r"(?m)^\d\d:\d\d (\+\d+)", r"\1", re.sub(r"(?m)^\d\d:\d\d \+\d+(?: -\d+)?: loading.*\n", "", t))).rstrip()
HEAD = """
// ignore_for_file: unused_import, unused_element
import 'dart:io'; import 'dart:ui' as ui; import 'package:flutter/rendering.dart'; import 'package:flutter/services.dart'; import 'package:flutter_test/flutter_test.dart'; import 'package:material_ui/material_ui.dart'; import 'package:flutter_secure_storage/flutter_secure_storage.dart';
%IMPORT%
late WidgetTester t; var shots = 0;
Finder find_(Object o) => o is Finder ? o : o is IconData ? find.byIcon(o) : o is Type ? find.byType(o) : o is Key ? find.byKey(o) : find.text('$o');
Future<void> settle([int ms = 900]) async { for (var i = 0; i < ms ~/ 50; i++) { await t.pump(const Duration(milliseconds: 50)); } }
Future<void> real([int ms = 600]) async { for (var i = 0; i < 30; i++) { await t.runAsync(() => Future.delayed(Duration(milliseconds: ms ~/ 30))); await t.pump(); } await settle(); }
Future<void> tap(Object o) async { print('> tap ${o is IconData ? 'the icon' : o}'); await t.tap(find_(o).last); await settle(); }
Future<void> type(Object label, String text) async { print('> type "$text"${label is String ? ' into $label' : ''}'); await t.enterText(label is String ? find.ancestor(of: find.text(label), matching: find.byType(TextField)).first : find_(label).last, text); await settle(); }
Future<void> swipe(Object o, Offset by) async { print('> swipe $o'); await t.drag(find_(o).first, by); await settle(); }
List<String> seen() => [for (final e in find.byType(RichText).evaluate()) (e.widget as RichText).text.toPlainText()].where((s) => s.isNotEmpty && s.codeUnitAt(0) < 0xE000).toList();
void texts([String name = 'on the screen']) => print('$name: ${seen().join(' | ')}');
Future<void> shot(String name) async { final layer = t.binding.renderViews.first.debugLayer! as OffsetLayer; final r = t.view.physicalSize;
  await t.runAsync(() async { final i = await layer.toImage(Offset.zero & r); final b = await i.toByteData(format: ui.ImageByteFormat.png); File('build/shots/${shots++}_${Uri.encodeComponent(name)}.png')..createSync(recursive: true)..writeAsBytesSync(b!.buffer.asUint8List()); }); }
void main() {
  setUpAll(() async { final dir = '%SDK%/bin/cache/artifacts/material_fonts/';
    for (final f in {'Roboto': ['Roboto-Regular.ttf', 'Roboto-Medium.ttf', 'Roboto-Bold.ttf'], 'MaterialIcons': ['MaterialIcons-Regular.otf'], '.SF UI Text': ['Roboto-Regular.ttf'], 'monospace': ['Roboto-Regular.ttf']}.entries) { final l = FontLoader(f.key); for (final n in f.value) { l.addFont(File(dir + n).readAsBytes().then((b) => ByteData.sublistView(b))); } await l.load(); } final bn = File('%LAB%/NotoSansBengali.ttf'); if (bn.existsSync()) { await (FontLoader('NotoSansBengali')..addFont(bn.readAsBytes().then((b) => ByteData.sublistView(b)))).load(); } });
  testWidgets('lesson', (tester) async { t = tester; WidgetsApp.debugAllowBannerOverride = false; debugDisableShadows = false; HttpOverrides.global = null; FlutterSecureStorage.setMockInitialValues({});
    t.view.physicalSize = const Size(%W% * 2, %H% * 2); t.view.devicePixelRatio = 2;
    try { %START% %STEPS% } finally { debugDisableShadows = true; await t.pumpWidget(const SizedBox()); await t.pump(const Duration(seconds: 1)); t.view.reset(); }
  });
}"""
SHOP = ("import 'package:shared_preferences/shared_preferences.dart'; import 'package:shared_preferences_platform_interface/in_memory_shared_preferences_async.dart'; import 'package:shared_preferences_platform_interface/shared_preferences_async_platform_interface.dart'; import 'package:shop/main.dart' as app;", "SharedPreferences.setMockInitialValues({}); SharedPreferencesAsyncPlatform.instance = InMemorySharedPreferencesAsync.empty(); app.main(); await settle();")
def screen(steps="await shot('');", w=360, h=560, before=None, analyze=True, project="shop", start=SHOP):
    """Starts the lesson in a test, taps and types, and takes photos like a phone."""
    d = LAB / project; (d / "test").mkdir(exist_ok=True)
    if project == "shop": put(d, ("lib", "test", "build/shots"), "lib/main.dart"); (d / "test").mkdir(exist_ok=True)
    shutil.rmtree(d / "build/shots", ignore_errors=True)
    if analyze:
        r = subprocess.run("dart analyze --fatal-infos lib", shell=True, cwd=d, env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit("ANALYZE\n" + r.stdout[-3000:])
    (d / "test/lab_test.dart").write_text(HEAD.replace("%IMPORT%", start[0]).replace("%START%", start[1]).replace("%SDK%", SDK).replace("%LAB%", str(LAB)).replace("%STEPS%", steps).replace("%W%", str(w)).replace("%H%", str(h)))
    server = before and subprocess.Popen(before[0], shell=True, cwd=before[1] if len(before) > 1 else d, env=env, start_new_session=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        if server: time.sleep(4)
        r = subprocess.run("flutter test --no-pub -r silent test/lab_test.dart", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=300)
    finally:
        if server: os.killpg(server.pid, 15)
    if r.returncode: raise SystemExit(r.stdout[-3500:] + r.stderr[-1500:])
    print(clean_test(r.stdout)); photos(sorted((d / "build/shots").glob("*.png")))
def photos(files):
    if not files: return
    from PIL import Image, ImageDraw, ImageFont
    pics = [(Image.open(f).convert("RGB"), unquote(f.stem.partition("_")[2])) for f in files]; W, H = pics[0][0].size; g, top = 40, 60 if any(n for _, n in pics) else 20
    out = Image.new("RGB", (len(pics) * (W + g) + g, H + top + 30), "#e9edf2"); draw = ImageDraw.Draw(out); font = ImageFont.truetype(SDK + "/bin/cache/artifacts/material_fonts/Roboto-Medium.ttf", 30)
    for i, (p, n) in enumerate(pics):
        x = g + i * (W + g); draw.text((x + W / 2, 30), n, font=font, fill="#33475b", anchor="mm"); draw.rounded_rectangle((x - 6, top - 6, x + W + 5, top + H + 5), 34, fill="#1d2733")
        m = Image.new("L", p.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, W - 1, H - 1), 28, fill=255); out.paste(p, (x, top), m)
    if out.width > 1500: out = out.resize((1500, out.height * 1500 // out.width))
    out.save(os.environ["CHART"], "WEBP", quality=82)
def tests(args="", show=None):
    """The lesson brings its own tests."""
    d = LAB / "shop"; put(d, ("lib", "test"), "lib/main.dart")
    r = subprocess.run("flutter test --no-pub -r expanded " + args, shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=300)
    if r.returncode: raise SystemExit(r.stdout[-3500:] + r.stderr[-1500:])
    print("$ flutter test " + args); print(clean_test(r.stdout))
def offline(): tests("test/products_test.dart")
def l10n(steps, **k):
    d = LAB / "shop"; put(d, ("lib", "test"), "lib/main.dart")
    r = subprocess.run("flutter gen-l10n", shell=True, cwd=d, env=env, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stdout + r.stderr)
    made = {f: (d / "lib/l10n" / f).read_text() for f in ("words.dart", "words_en.dart", "words_bn.dart")}
    p = pathlib.Path(os.environ["LESSON"]); t = p.read_text(); p.write_text(t + "".join(f"\n// === lib/l10n/{f}\n{x}" for f, x in made.items()))
    try: print("$ flutter gen-l10n"); screen(steps, **k)
    finally: p.write_text(t); (d / "l10n.yaml").unlink()
def webbuild(define="API_URL=https://api.shop.example", photo=True):
    """flutter build web, and the result in a real browser."""
    d = LAB / "shop"; put(d, ("lib", "test"), "lib/main.dart"); c = f"flutter build web --dart-define={define}"
    r = subprocess.run(c + " --no-pub --no-web-resources-cdn", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=580)
    if r.returncode: raise SystemExit(r.stdout[-2500:] + r.stderr[-2500:])
    print("$ " + c); print(re.sub(r"(?m)^(Wasm|Use --|Font asset|See |.*wasm).*\n?", "", re.sub(r" +\d+[.,]\d+s", "", r.stdout)).strip()); w = d / "build/web"
    print(f"$ du -h build/web/main.dart.js\n{(w / 'main.dart.js').stat().st_size / 1e6:.1f} MB")
    server = subprocess.Popen([sys.executable, "-m", "http.server", "8087", "-d", str(w)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); root = pathlib.Path(__file__).resolve().parent.parent; f = root / "photo-tmp.mjs"; png = d / "build/shots/0_in the browser.png"; png.parent.mkdir(exist_ok=True)
    f.write_text("""import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }), p = await b.newPage({ viewport: { width: 360, height: 300 }, deviceScaleFactor: 2 });
await p.goto("http://localhost:8087/"); await p.waitForSelector("flutter-view, flt-glass-pane", { state: "attached" }); await p.waitForTimeout(3000); await p.screenshot({ path: process.argv[2] }); await b.close();""")
    try: time.sleep(1); r = subprocess.run(["node", str(f), str(png)], cwd=root, env=env, capture_output=True, text=True)
    finally: server.terminate(); f.unlink()
    if r.returncode: raise SystemExit(r.stderr[-1500:])
    photos([png])
def quality():
    d = LAB / "dart_lab"; keep = (d / "analysis_options.yaml").read_text(); put(d, ("bin", "lib", "test"), "bin/main.dart")
    try:
        for c in ("dart analyze", "dart fix --apply", "dart analyze"):
            r = subprocess.run(c, shell=True, cwd=d, env=env, capture_output=True, text=True); print("$ " + c); print(re.sub(r"\n\s*\n", "\n", r.stdout.replace(str(d), "").replace("dart_lab", "myapp")).strip())
        print("$ cat bin/main.dart"); print((d / "bin/main.dart").read_text().rstrip())
    finally: (d / "analysis_options.yaml").write_text(keep)

APP = pathlib.Path(__file__).resolve().parent.parent / "samples/parcel/app"
def appcopy():
    d = LAB / "parcel_app"; [shutil.rmtree(d / f, ignore_errors=True) for f in ("lib", "test")]; shutil.copytree(APP, d, dirs_exist_ok=True, ignore=shutil.ignore_patterns("build", ".dart_tool", "pubspec.lock"))
    if not (d / ".dart_tool").exists(): subprocess.run("flutter pub get", shell=True, cwd=d, env=env | {k: v for k, v in os.environ.items() if k.lower().endswith("_proxy")}, check=True, capture_output=True)
    return d
def app(steps, w=360, h=600):
    """The real app (samples/parcel/app) with the pretended server of its tests."""
    appcopy(); screen(steps, w, h, project="parcel_app", analyze=False, start=("import 'dart:async'; import 'package:parcel_app/core/parcel.dart'; import 'package:parcel_app/core/api.dart'; import 'fake_server.dart';", f"final server = FakeServer(); final gps = StreamController<Place>(); Future<void> open({{String? who, String role = 'customer'}}) async {{ await t.open(server, as: who == null ? null : token(who, role), gps: gps.stream); t.view.physicalSize = const Size({w} * 2, {h} * 2); t.view.devicePixelRatio = 2; await settle(); }}"))
def app_tests(args="--exclude-tags server"):
    d = appcopy(); (d / "test/lab_test.dart").unlink(missing_ok=True)
    for c in ("dart analyze --fatal-infos", "flutter test -r expanded " + args):
        r = subprocess.run(c, shell=True, cwd=d, env=env, capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stdout[-3000:] + r.stderr[-1000:])
        print("$ " + c); print(clean_test(r.stdout.replace(str(d) + "/", "")).replace("parcel_app", "app"))
def server_test():
    from node_lab import parcel
    def go(_): app_tests("--tags server")
    parcel(photo=go)
def two_people():
    """Builds the app for the web, lets the real server deliver it, and plays customer and rider in two browser windows."""
    from node_lab import parcel, PARCEL
    d = appcopy(); c = "flutter build web --base-href /app/ --dart-define=API_URL=/api/"
    r = subprocess.run(c + " --no-web-resources-cdn", shell=True, cwd=d, env=env, capture_output=True, text=True, timeout=580)
    if r.returncode: raise SystemExit(r.stdout[-2500:] + r.stderr[-2500:])
    print("$ " + c); web = PARCEL / "server/public/app"; shutil.rmtree(web, ignore_errors=True); shutil.copytree(d / "build/web", web); shots = d / "build/shots"; shutil.rmtree(shots, ignore_errors=True); shots.mkdir()
    root = pathlib.Path(__file__).resolve().parent.parent; f = root / "photo-tmp.mjs"
    def go(_):
        r = subprocess.run(["node", str(f), str(shots)], cwd=root, env=env, capture_output=True, text=True, timeout=200)
        print(r.stdout.rstrip())
        if r.returncode: raise SystemExit(r.stdout + r.stderr[-2500:])
        photos(sorted(shots.glob("*.png")))
    f.write_text((root / "samples/parcel/app/tool/two_people.mjs").read_text())
    try: parcel(photo=go, settings={"LIMIT_PER_MINUTE": "1000"})
    finally: f.unlink(); shutil.rmtree(web)
