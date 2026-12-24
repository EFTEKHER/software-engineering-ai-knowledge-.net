"""Puts a new section into the website. Usage: python scripts/wire-section.py id "Name" icon "English line" "Bangla line" group
group is the id of a group in catalog.js. Run it again to refresh the number of lessons."""
import json, pathlib, re, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent / "src/content"
id, name, icon, en, bn, group = sys.argv[1:]
count = int(subprocess.check_output(["node", "-e", f"import('{root}/data/{id}.js').then(m=>console.log(Object.values(m.default).filter(Array.isArray).flat().length))"]))
p = root / "data/index.js"; t = p.read_text()
if f"./{id}.js" not in t: t = re.sub(r"(const load = \{\n)", rf'\1  {id}: () => import("./{id}.js"),\n', t); p.write_text(t)
p = root / "data/sections.js"; t = p.read_text()
block = f'  {{\n    id: "{id}",\n    name: {json.dumps(name)},\n    icon: "{icon}",\n    count: {count},\n    en: {json.dumps(en)},\n    bn: {json.dumps(bn, ensure_ascii=False)},\n  }},\n'
old = re.search(r'  \{\n    id: "' + id + r'",[\s\S]*?\n  \},\n', t)
t = t.replace(old[0], block) if old else t.replace('  {\n    id: "projects",', block + '  {\n    id: "projects",'); p.write_text(t)
p = root / "catalog.js"; t = p.read_text()
if f'data("{id}")' not in t:
    k = t.index("items: [", t.index(f'\n    id: "{group}",')) + 7; depth = 0
    for e in range(k, len(t)):
        depth += {"[": 1, "]": -1}.get(t[e], 0)
        if not depth: break
    t = t[:e].rstrip().rstrip(",") + f', data("{id}")' + t[e:]; p.write_text(t)
print(id, count)
