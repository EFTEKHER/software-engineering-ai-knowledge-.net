"""Runs a lesson with Program.cs and angular/ files: builds a real Angular app and uses it in a browser against the API."""
import json, os, pathlib, subprocess, sys
import dotnet_lab as L

def run():
    files = L.split(pathlib.Path(os.environ["LESSON"]).read_text(), "Program.cs")
    ng = pathlib.Path("/tmp/dotnet-lab/angular")
    if not (ng / "node_modules").exists():
        subprocess.run("rm -rf angular && npx -y @angular/cli@21 new angular --defaults --skip-git --skip-tests --ssr=false --style=css", shell=True, cwd="/tmp/dotnet-lab", check=True, capture_output=True)
    for f, body in files.items():
        if f.startswith("angular/"): (ng.parent / f).write_text(body)
    r = subprocess.run("npx ng build --configuration development", shell=True, cwd=ng, capture_output=True, text=True)
    if r.returncode: sys.exit(r.stdout + r.stderr)
    page = subprocess.Popen([sys.executable, "-m", "http.server", "4200", "--bind", "127.0.0.1", "-d", str(ng / "dist/angular/browser")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    main = pathlib.Path("/tmp/dotnet-lab/P.cs"); main.write_text(files["Program.cs"]); os.environ["LESSON"] = str(main)
    try:
        L.site(js="""
const all = async () => (await p.locator("li span").allInnerTexts()).join(", "); const seen = new Set(); p.on("request", r => { if (r.url().includes("/api/")) seen.add(r.method()); });
await p.goto("http://localhost:4200"); await p.getByText("Rajshahi").waitFor(); say("list: " + await all());
await p.getByPlaceholder("New city").fill("K"); await p.getByText("Add").click(); await p.getByRole("alert").waitFor(); say("add 'K': " + await p.getByRole("alert").innerText());
await p.getByPlaceholder("New city").fill("Khulna"); await p.getByText("Add").click(); await p.getByText("Khulna").waitFor(); say("add Khulna: " + await all());
await p.getByText("Edit").first().click(); await p.getByLabel("City name").fill("Dhaka North"); await p.getByText("Save").click(); await p.getByText("Dhaka North").waitFor(); say("edit: " + await all());
await p.getByText("Delete").last().click(); await p.waitForTimeout(400); say("delete the last one: " + await all()); say("methods used: " + [...seen].join(", "));""")
    finally: page.kill()
