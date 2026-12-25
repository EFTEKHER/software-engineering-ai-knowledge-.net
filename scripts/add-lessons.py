"""Turns lessons written as plain text into <section>More.js (or a whole section) and explain/<section>.txt.

Usage: python scripts/add-lessons.py section file.txt ...
A lesson:   === 34 basic after=3 [lang=text]      then one line each: T title, E/B text, S/s story,
M/m mistake, A/a question, R/r answer (big letter English, small letter Bangla).
Then <<<code, the code, >>>check, the Python that runs it, >>>explain, the lines of explain/<section>.txt, >>>end.
M, A and R may also come after >>>end.
"""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent / "src/content/data"
section, *files = sys.argv[1:]
old = (root / f"{section}.js").exists() and "addLessons" in (root / f"{section}.js").read_text()
js = lambda s: json.dumps(s, ensure_ascii=False)
raw = lambda s: js(s) if "`" in s or "${" in s else "r`" + s + "`"
levels, explain = {}, {}
for f in files:
    for head, body, tail in re.findall(r"^=== (.+)\n([\s\S]*?)^>>>end\n([\s\S]*?)(?=^=== \d|\Z)", pathlib.Path(f).read_text(), flags=re.M):
        n, level, *more = head.split(); o = dict(x.split("=") for x in more)
        top, rest = body.split("<<<code\n", 1); code, rest = rest.split(">>>check\n", 1); check, about = rest.split(">>>explain\n", 1)
        t = dict((x[0], x[2:].strip()) for x in (top + tail).splitlines() if x.strip())
        assert set("TEBSsMmAaRr") <= set(t), (n, set("TEBSsMmAaRr") - set(t))
        opt = ([f"n: {n}"] if old else []) + ([f"after: {o['after']}"] if "after" in o else []) + [f"lang: {js(o.get('lang', 'csharp'))}"]
        if check.strip(): opt.append("check: " + raw(f"from {o.get('lib', 'dotnet_lab')} import *\n" + check.rstrip()))
        levels.setdefault(level, []).append("[" + ",\n".join([js(t[k]) for k in "TEBSs"] + [raw(code.rstrip("\n"))] + [js(t[k]) for k in "MmAaRr"] + ["{ " + ", ".join(opt) + " }"]) + "],")
        explain[int(n)] = about.strip()
out = "const r = String.raw;\n// Made by scripts/add-lessons.py. Every lesson with a check runs for real; the first line of the check names its lab in scripts/.\nexport default {\n" + "".join(f"  {k}: [\n" + "\n".join(v) + "\n  ],\n" for k, v in levels.items()) + "};\n"
(root / f"{section}{'More' if old else ''}.js").write_text(out)
p = root / f"explain/{section}.txt"; t = p.read_text() if p.exists() else ""
parts = {int(a): b.strip() for a, b in re.findall(r"^# (\d+)\n([\s\S]*?)(?=^# \d+\n|\Z)", t, flags=re.M)} | explain
p.write_text("\n".join(f"# {k}\n{v}" for k, v in sorted(parts.items())) + "\n")
print(section, sum(map(len, levels.values())), "lessons")
