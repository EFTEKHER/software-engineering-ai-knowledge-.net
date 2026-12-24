"""Runs the quantum lessons with Qiskit and Qiskit Aer (simulator) from /tmp/w/pyweb."""
import os, pathlib, re, shutil, subprocess, tempfile
from java_lab import split
here = pathlib.Path(__file__).resolve().parent; PY = "/tmp/w/pyweb/bin/python"
def go(c, d, shown=None):
    r = subprocess.run(c.replace("python", PY, 1) if c.startswith("python") else c, shell=True, cwd=d, capture_output=True, text=True, timeout=500, env=os.environ | {"PYTHONWARNINGS": "ignore"})
    if r.returncode: raise SystemExit((r.stdout + r.stderr)[-3000:])
    if shown: print("$ " + shown)
    print(r.stdout.strip("\n"))
def python(): go(f"{PY} {os.environ['LESSON']}", None)
def sample(*commands):
    d = pathlib.Path(tempfile.mkdtemp()) / "p"; shutil.copytree(here.parent / "samples/quantum-planner", d)
    for c in commands:
        if c.startswith("pytest"):
            r = subprocess.run(f"{PY} -m pytest -v", shell=True, cwd=d, capture_output=True, text=True, timeout=500)
            if r.returncode: raise SystemExit(r.stdout[-2500:])
            print("$ pytest -v"); print("\n".join(re.sub(r"\s+\[.*", "", l.split("::")[1]) for l in r.stdout.splitlines() if "::" in l))
        else: go(c, d, c)
