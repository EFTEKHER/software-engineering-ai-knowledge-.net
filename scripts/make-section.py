"""Turns a plain text file into a section of short lessons: src/content/data/<id>.js and explain/<id>.txt.

Usage: python scripts/make-section.py <file.txt> <id>
One lesson:
  === basic | English title · Bangla title
  10 lines: text, story, mistake, question, answer, each in English and then Bangla
  : lang java          options, one in each line. Python values: check, norun, lang, noTry, project, file, live, note ...
  ----                 then the code as it is
  ++++                 then the explanation (the same format as explain/*.txt)
"""
import json, pathlib, re, sys
src, name = sys.argv[1:]
here = pathlib.Path(__file__).resolve().parent.parent / "src/content/data"
levels, explain = {k: [] for k in ("basic", "mid", "adv", "job")}, []
raw = lambda t: "r`" + t.replace("${", '${"$"}{').replace("`", '${"`"}') + "`"
for block in re.split(r"^=== ", pathlib.Path(src).read_text(), flags=re.M)[1:]:
    head, _, rest = block.partition("\n")
    level, title = (x.strip() for x in head.split("|", 1))
    if "\n++++\n" not in rest: sys.exit("no explanation: " + title)
    top, _, rest = rest.partition("\n----\n")
    code, _, why = rest.partition("\n++++\n")
    lines = [l for l in top.split("\n") if l.strip()]
    # ": lab java_lab java()" is short for a check that runs java() from scripts/java_lab.py
    text, options = [l for l in lines if not l.startswith(": ")], {}
    if len(text) != 10: sys.exit(f"{title}: {len(text)} lines of text, not 10")
    for l in lines:
        if l.startswith(": "):
            k, _, v = l[2:].partition(" "); options[k] = eval(v) if v[:1] in "[{'\"(0123456789" else True if not v else v
    if "lab" in options:
        module, _, call = options.pop("lab").partition(" "); options["check"] = f"from {module} import *\n{call.replace(chr(92)+"NEXT", chr(10))}"
    en, bn, sen, sbn, men, mbn, qen, qbn, aen, abn = text
    j = lambda s: json.dumps(s, ensure_ascii=False)
    levels[level].append("[" + ",".join([j(title), j(en), j(bn), j(sen), j(sbn), raw(code.strip("\n")), *(j(x) for x in (men, mbn, qen, qbn, aen, abn)), j(options)]) + "]")
    explain.append((level, why.strip("\n")))
(here / f"{name}.js").write_text("const r = String.raw;\nexport default {\n" + "".join(f"  {k}: [\n" + ",\n".join(v) + ",\n  ],\n" for k, v in levels.items()) + "};\n")
order = sorted(explain, key=lambda x: list(levels).index(x[0]))
(here / "explain" / f"{name}.txt").write_text("".join(f"# {i}\n{w}\n" for i, (_, w) in enumerate(order, 1)))
print(name, {k: len(v) for k, v in levels.items()}, "total", len(order))
