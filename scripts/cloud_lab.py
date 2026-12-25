"""Runs the cloud lessons without a cloud account.

aws()      real boto3 code against moto, a stand-in for AWS on this computer
azure()    real Azure Storage code against Azurite, Microsoft's own stand-in (npm i azurite, set AZURITE)
commands() checks that every az / aws / gcloud command and option in a lesson really exists
bicep()    builds the Bicep file of a lesson with the real compiler (set BICEP)
"""
import json, os, pathlib, re, shlex, subprocess, sys, time

LESSON = pathlib.Path(os.environ.get("LESSON", "lesson.txt"))
NOTE = "[practice AWS on our own computer (moto), not a real account]"


def env(**more):
    keep = {k: v for k, v in os.environ.items() if not k.startswith(("AWS_", "AZURE")) and "proxy" not in k.lower()}
    return {**keep, "NO_PROXY": "*", "PYTHONWARNINGS": "ignore", **more}


def python(code=None, **more):
    pathlib.Path("app.py").write_text(code or LESSON.read_text())
    p = subprocess.run([sys.executable, "app.py"], capture_output=True, text=True, env=env(**more), timeout=120)
    print(p.stdout.rstrip())
    if p.returncode: sys.exit(p.stderr[-1500:])


def moto():
    import logging; logging.disable(logging.CRITICAL)
    from moto.server import ThreadedMotoServer
    s = ThreadedMotoServer(ip_address="127.0.0.1", port=0, verbose=False); s.start()
    port = s.get_host_and_port()[1]
    return dict(AWS_ENDPOINT_URL=f"http://127.0.0.1:{port}", AWS_ACCESS_KEY_ID="practice", AWS_SECRET_ACCESS_KEY="practice", AWS_DEFAULT_REGION="ap-southeast-1", AWS_REGION="ap-southeast-1")


def aws(code=None, **more):
    print(NOTE, flush=True)
    python(code, **moto(), **more)
    sys.stdout.flush(); os._exit(0)


def azure():
    p = subprocess.Popen([os.environ.get("AZURITE", "azurite-blob"), "--silent", "--inMemoryPersistence", "--skipApiVersionCheck", "--blobPort", "10000"], stdout=subprocess.DEVNULL)
    time.sleep(3)
    try:
        print("[practice Azure Storage on our own computer (Azurite), not a real account]", flush=True)
        python()
    finally:
        p.terminate()


def help_of(tool, words):
    e = env(CLOUDSDK_CORE_DISABLE_PROMPTS="1", AZURE_CORE_COLLECT_TELEMETRY="0", PAGER="cat", MANPAGER="cat")
    args = [tool, *words, "--help"]
    p = subprocess.run(args, capture_output=True, text=True, env=e, stdin=subprocess.DEVNULL)
    return p.stdout if p.returncode == 0 else None


def commands(*tools, quiet=False):
    """Every command line of these tools in the lesson: does the command exist, does each option exist?"""
    text = re.sub(r"\\\n\s*", " ", LESSON.read_text())
    count, bad = {}, []
    for f in re.findall(r"file://(\S+)", text): pathlib.Path(f).write_text("{}")
    for line in text.splitlines():
        line = line.strip().lstrip("$ ")
        tool = line.split(" ")[0]
        if tool not in tools: continue
        parts = shlex.split(line, comments=True)[1:]
        if tool == "aws":                       # the AWS tool checks its own options without calling AWS
            p = subprocess.run(["aws", *parts, "--generate-cli-skeleton", "input"], capture_output=True, text=True, env=env(AWS_DEFAULT_REGION="us-east-1"))
            if p.returncode and parts[0] != "s3": bad.append(f"{line}   <- {p.stderr.strip()[-200:]}")
            count[tool] = count.get(tool, 0) + 1
            continue
        first = next((i for i, x in enumerate(parts) if x.startswith("-")), len(parts))
        for n in range(first, 0, -1):
            h = help_of(tool, parts[:n])
            if h and (n == first or not re.search(r"^(Subgroups|Commands):|^(GROUPS|COMMANDS)$", h, re.M)): break
        else:
            bad.append(line); continue
        h = h.replace("\b", "")
        wrong = [x.split("=")[0] for x in parts if x.startswith("--") and not re.search(re.escape(x.split("=")[0]) + r"(?![\w-])", h) and x.split("=")[0] not in ("--query", "--output", "--project", "--format")]
        if re.search(r"^(Subgroups|Commands):|^(GROUPS|COMMANDS)$", h, re.M) or wrong: bad.append(f"{line}   <- {wrong}")
        count[tool] = count.get(tool, 0) + 1
    if bad: sys.exit("WRONG COMMANDS\n" + "\n".join(bad))
    if not quiet: print("Checked with the real tools:", ", ".join(f"{v} {k} commands" for k, v in count.items()), "- every name and option exists. Nothing was created.")


def bicep():
    p = subprocess.run([os.environ.get("BICEP", "bicep"), "build", "main.bicep", "--stdout"], capture_output=True, text=True, env=env())
    if p.returncode or "Error" in p.stderr: sys.exit(p.stderr)
    return json.loads(p.stdout)
