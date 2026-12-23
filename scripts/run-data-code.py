"""Runs every Python lesson and Excel formula in the Data & AI track.

Usage: python scripts/run-data-code.py [lesson-id ...]
Writes src/content/data/outputs.json and charts in public/data/.
Needs: numpy pandas scipy statsmodels scikit-learn matplotlib opencv-python-headless
torch fastapi httpx openpyxl, LibreOffice for the Excel lessons, nginx + root for hosting,
the .NET 10 SDK for middleware, and langchain langgraph langgraph-checkpoint-sqlite mcp.
React lessons: scripts/run-web-code.mjs. Angular lessons: scripts/run-angular-code.mjs.
The llm section needs transformers and peft, and downloads a small open model. It takes about 20 minutes.
The research project (dl-25 to dl-32) takes about 30 minutes.
"""
import json, os, pathlib, subprocess, sys, tempfile

root = pathlib.Path(__file__).resolve().parent.parent
out_file = root / "src/content/data/outputs.json"
charts = root / "public/data"
charts.mkdir(parents=True, exist_ok=True)
lessons = json.loads(subprocess.check_output(["node", str(root / "scripts/dump-data.mjs")]))
only = set(sys.argv[1:])
results = {k: v for k, v in json.loads(out_file.read_text()).items() if k in {l["id"] for l in lessons}}

PRELUDE = """
import matplotlib as _m; _m.use("Agg")
import matplotlib.pyplot as _p, os as _o, warnings as _w
_w.filterwarnings("ignore")
def _show(*a, **k):
    _p.savefig(_o.environ["CHART"], dpi=110, bbox_inches="tight", format="webp")
    _p.close("all")
_p.show = _show
"""
failed = []
def plain(v):
    return v if isinstance(v, (bool, int, str)) or v is None else round(v, 4)

for l in lessons:
    if only and l["id"] not in only:
        continue
    code = l.get("check") or l["code"]
    if l["canRun"] or l.get("check"):
        with tempfile.TemporaryDirectory() as tmp:
            d = tmp
            if l.get("project"):        # these lessons use files made by the ones before
                d = str(pathlib.Path(tempfile.gettempdir(), "lesson-project-" + l["project"]))
                os.makedirs(d, exist_ok=True)
            if l.get("file"):
                pathlib.Path(d, l["file"]).write_text(l["code"])
            pathlib.Path(tmp, "lesson.txt").write_text(l["code"])   # a check can test this text
            chart = pathlib.Path(tmp) / "c.webp"
            pre = PRELUDE if "plt" in code else "import warnings; warnings.filterwarnings('ignore')\n"
            pathlib.Path(d, "main.py").write_text(pre + code)
            p = subprocess.run([sys.executable, "main.py"], cwd=d, capture_output=True, text=True, timeout=3000,
                               env={**os.environ, "CHART": str(chart), "LESSON": str(pathlib.Path(tmp, "lesson.txt")), "PYTHONPATH": str(root / "scripts"), "OMP_NUM_THREADS": "2", "PYTHONWARNINGS": "ignore"})
            if p.returncode:
                failed.append(l["id"]); print("FAIL", l["id"], l["title"], "\n", p.stderr[-900:])
                continue
            r = {"out": p.stdout.rstrip()}
            if chart.exists():
                (charts / f"{l['id']}.webp").write_bytes(chart.read_bytes())
                r["img"] = f"/data/{l['id']}.webp"
            results[l["id"]] = r
    if l.get("grid") and l["formulas"]:
        from openpyxl import Workbook, load_workbook
        with tempfile.TemporaryDirectory() as d:
            wb = Workbook(); ws = wb.active
            for row in l["grid"]:
                ws.append(row)
            for f in l["formulas"]:
                if f.get("value") is None:
                    ws[f["cell"]] = f["formula"].replace("IFS(", "_xlfn.IFS(") if f["formula"].startswith("=IFS(") else f["formula"]
            wb.save(f"{d}/a.xlsx")
            subprocess.run(["soffice", "--headless", "--convert-to", "xlsx:Calc MS Excel 2007 XML", "--outdir", f"{d}/o", f"{d}/a.xlsx"],
                           capture_output=True, timeout=120)
            got = load_workbook(f"{d}/o/a.xlsx", data_only=True).active
            cells = {f["cell"]: plain(got[f["cell"]].value) for f in l["formulas"] if f.get("value") is None}
            for y, row in enumerate(l["grid"], 1):      # formulas inside the sheet itself
                for x, v in enumerate(row):
                    if isinstance(v, str) and v.startswith("="):
                        c = "ABCDEFGH"[x] + str(y); cells[c] = str(got[c].value).split(" ")[0]
            bad = {k: v for k, v in cells.items() if v is None or str(v).startswith("#")}
            if bad:
                failed.append(l["id"]); print("FAIL", l["id"], bad)
            results.setdefault(l["id"], {})["cells"] = cells

out_file.write_text(json.dumps(results, ensure_ascii=False, indent=1) + "\n")
print(len(results), "results,", len(failed), "failed", failed)
sys.exit(bool(failed))
