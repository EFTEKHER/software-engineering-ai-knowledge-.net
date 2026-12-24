"""Runs the smart contract lessons with Hardhat 3 in /tmp/w/chain (npm i -D hardhat @nomicfoundation/hardhat-toolbox-mocha-ethers @openzeppelin/contracts)."""
import os, pathlib, re, shutil, subprocess, time
from java_lab import split
LAB = pathlib.Path("/tmp/w/chain"); here = pathlib.Path(__file__).resolve().parent
env = {k: v for k, v in os.environ.items() if k != "LESSON"} | {"PATH": "/tmp/w/node/bin:" + os.environ["PATH"], "NODE_USE_ENV_PROXY": "1", "NO_COLOR": "1", "HARDHAT_DISABLE_TELEMETRY_PROMPT": "true"}
def clean(t): return re.sub(r"\n\s*\n+", "\n", "\n".join(l.rstrip() for l in re.sub(r"\x1b\[[\d;]*m", "", t).splitlines() if not re.search(r"Compil|Downloading solc|No contracts to compile|WARNING: hre|Nothing to (compile|test)", l))).strip("\n")
def files(source=None):
    for d in ("contracts", "scripts", "test", "web", "artifacts", "cache"): shutil.rmtree(LAB / d, ignore_errors=True)
    if source: shutil.copytree(source, LAB, dirs_exist_ok=True, ignore=shutil.ignore_patterns("package.json", "README.md", "hardhat.config.js"))
    else:
        for f, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), "contracts/Main.sol").items(): (LAB / f).parent.mkdir(parents=True, exist_ok=True); (LAB / f).write_text(body.strip("\n") + "\n")
def run(c, shown=None, ok=True):
    r = subprocess.run("npx hardhat " + c, shell=True, cwd=LAB, env=env, capture_output=True, text=True, timeout=280)
    if ok and r.returncode: raise SystemExit((r.stdout + r.stderr)[-3500:])
    print("$ npx hardhat " + (shown or c)); print(clean(r.stdout + ("" if ok else r.stderr)))
def script(*names, source=None):
    files(source)
    for n in names or ("scripts/try.js",): run("run " + n)
def test(source=None, gas=False):
    files(source); r = subprocess.run("npx hardhat test mocha" + (" --gas-stats" if gas else ""), shell=True, cwd=LAB, env=env, capture_output=True, text=True, timeout=280)
    if r.returncode: raise SystemExit((r.stdout + r.stderr)[-3500:])
    print("$ npx hardhat test" + (" --gas-stats" if gas else "")); print("\n".join(re.sub(r" \(\d+m?s\)", "", l) for l in clean(r.stdout).splitlines() if not re.match(r"Running|\s*$|[╔╚╟]|║ (contracts|Bytecode|Deployment|  )|║\s+Gas", l)))
def aid_web():
    import pyweb_lab as w
    files(here.parent / "samples/aid-chain"); shutil.copy(LAB / "node_modules/ethers/dist/ethers.min.js", LAB / "web/ethers.min.js")
    e = env | {"no_proxy": "*", "NO_PROXY": "*"}; e.pop("NODE_USE_ENV_PROXY")
    n = subprocess.Popen(["npx", "hardhat", "node"], cwd=LAB, env=e, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True); h = subprocess.Popen(["python3", "-m", "http.server", "5000", "--directory", "web"], cwd=LAB, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(7); r = subprocess.run("npx hardhat run scripts/deploy.js --network localhost", shell=True, cwd=LAB, env=e, capture_output=True, text=True, timeout=100)
        if r.returncode: raise SystemExit(r.stdout + r.stderr[-2500:])
        print("$ npx hardhat run scripts/deploy.js --network localhost"); print(clean(r.stdout))
        (LAB / "scripts/proof.js").write_text('import { network } from "hardhat"; import { readFile } from "node:fs/promises"; const { ethers } = await network.getOrCreate(); const { address, abi } = JSON.parse(await readFile("web/contract.json")); await (await new ethers.Contract(address, abi, (await ethers.getSigners())[1]).showProof(ethers.id("receipt"), "ipfs://well")).wait();')
        w.photo(LAB, [("6 of 10 are there", "/", "await p.waitForSelector('#diary li');"), ("goal reached", None, "await p.click('#give'); await p.waitForFunction(() => document.querySelectorAll('#diary li').length == 2); await p.click('#give'); await p.waitForFunction(() => document.querySelectorAll('#diary li').length > 4);")], 400, 620)
        subprocess.run("npx hardhat run scripts/proof.js --network localhost", shell=True, cwd=LAB, env=e, capture_output=True, timeout=100)
    finally:
        import signal; os.killpg(n.pid, signal.SIGTERM); h.terminate()
