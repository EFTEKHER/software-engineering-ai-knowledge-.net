"""Turns second examples written as plain text into extra/<section>.js.   Usage: python scripts/add-extra.py section file.txt ...
=== 5 [lang=text]   T title (English · Bangla), E and B text, <<<code, >>>check (Python that runs it), >>>explain ("@ code", English, Bangla), >>>end"""
import json, pathlib, re, sys
section, *files = sys.argv[1:]; js = lambda s: json.dumps(s, ensure_ascii=False)
raw = lambda s: js(s) if "`" in s or "${" in s else "r`" + s + "`"
found = {}
for f in files:
    for head, top, code, check, about in re.findall(r"^=== (.+)\n([\s\S]*?)<<<code\n([\s\S]*?)>>>check\n([\s\S]*?)>>>explain\n([\s\S]*?)^>>>end$", pathlib.Path(f).read_text(), flags=re.M):
        n, *o = head.split(); t = dict((l[0], l[2:].strip()) for l in top.splitlines() if l.strip()); ls = [l for l in about.splitlines() if l.strip()]
        steps = [[ls[i][2:], ls[i + 1].strip(), ls[i + 2].strip()] for i in range(0, len(ls), 3)]
        assert len(ls) % 3 == 0 and not [1 for i in range(0, len(ls), 3) if ls[i][:2] != "@ "], (n, "explain")
        found[int(n)] = f"{{\ntitle: {js(t['T'])},\nen: {js(t['E'])},\nbn: {js(t['B'])},\nlang: {js(o[0][5:] if o else 'csharp')},\ncode: {raw(code.rstrip())}," + (f"\ncheck: {raw('from dotnet_lab import *' + chr(10) + check.rstrip())}," if check.strip() else "") + f"\nsteps: {json.dumps(steps, ensure_ascii=False, indent=0)},\n}}"
root = pathlib.Path(__file__).resolve().parent.parent
(root / f"src/content/data/extra/{section}.js").write_text("const r = String.raw;\n// Made by scripts/add-extra.py: a second example for the lesson with this number.\nexport default {\n" + "".join(f"{k}: {v},\n" for k, v in sorted(found.items())) + "};\n")
print(section, len(found), "second examples")
