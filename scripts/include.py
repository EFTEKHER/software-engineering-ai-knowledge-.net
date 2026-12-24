"""Puts pieces of a real project into lesson texts, so lessons and project never differ.
  <<< path                  the whole file
  <<< path | from >>> to    the lines from the first one with 'from' to the next one with 'to' (^x: the line starts with x)
Usage: python scripts/include.py lessons.txt samples/folder"""
import pathlib, re, sys
text, root = pathlib.Path(sys.argv[1]).read_text(), pathlib.Path(sys.argv[2])
def put(m):
    name, _, part = m[1].partition(" | "); name = name.strip()
    hits = [f for f in root.rglob(pathlib.Path(name).name) if str(f).endswith(name) and not re.search(r"/(target|build|node_modules|\.dart_tool|bin|obj)/", str(f))]
    if len(hits) != 1: sys.exit(f"{name}: {len(hits)} files")
    lines = hits[0].read_text().rstrip("\n").split("\n")
    if part:
        a, b = part.split(" >>> "); i = next((k for k, l in enumerate(lines) if a in l), None)
        if i is None: sys.exit(f"{name}: no line with {a}")
        j = next((k for k in range(i, len(lines)) if (lines[k].startswith(b[1:]) if b.startswith("^") else b in lines[k])), None)
        if j is None: sys.exit(f"{name}: no line with {b}")
        lines = lines[i:j + 1]; cut = min(len(l) - len(l.lstrip()) for l in lines if l.strip()); lines = [l[cut:] for l in lines]
    path = hits[0].relative_to(root); mark = {".sql": "--", ".yml": "#", ".yaml": "#", ".py": "#", ".html": "<!--", ".xml": "<!--"}.get(path.suffix, "#" if path.name == "Dockerfile" else "//")
    return f"{mark} === {path}" + (" -->" if mark == "<!--" else "") + ("   (a part)" if part else "") + "\n" + "\n".join(lines)
print(re.sub(r"^<<< (.+)$", put, text, flags=re.M), end="")
