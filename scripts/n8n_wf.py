"""Writes n8n workflows from short lines. Usage: python scripts/n8n_wf.py <lessons.txt> : every code block that starts with "wf " becomes JSON.
  wf Name of the workflow
  Start = manualTrigger
  Order = set name=Asha cups=2 total={{ 15 * 2 }}
  Big? = if {{ $json.total }} number gt 100
  Ask = httpRequest {"url": "https://..."} + {"onError": "continueErrorOutput"}
  Start > Order > Big? ; Big?:1 > Ask ; Model ~ai_languageModel > Agent"""
import json, pathlib, re, sys
V = dict(manualTrigger=1, set=3.5, **{"if": 2.4}, switch=3.5, filter=2.4, merge=3.3, splitOut=1.1, aggregate=1, summarize=1.1, sort=1, limit=1, removeDuplicates=2, code=2, httpRequest=4.5, webhook=2.3, respondToWebhook=1.5, scheduleTrigger=1.4, emailSend=2.2,
         errorTrigger=1, stopAndError=1, executeWorkflow=1.4, executeWorkflowTrigger=1.3, splitInBatches=3, wait=1.3, dataTable=1.1, form=2.6, formTrigger=2.8, postgres=2.9, dateTime=2, html=1.3, rssFeedRead=1.2, crypto=2, compareDatasets=2.3, convertToFile=1.2,
         extractFromFile=1.2, readWriteFile=1.1, noOp=1, redis=1, telegram=1.3, stickyNote=1, httpRequestTool=4.5, dataTableTool=1.1, postgresTool=2.9)
A = dict(agent=3.1, chatTrigger=1.5, lmChatOllama=1, memoryBufferWindow=1.4, vectorStoreInMemory=1.4, embeddingsOllama=1, documentDefaultDataLoader=1.1, textSplitterRecursiveCharacterTextSplitter=1, toolWorkflow=2.2, toolCalculator=1, toolCode=1.3, mcpTrigger=2.1,
         mcpClientTool=1.4, chainLlm=1.9, outputParserStructured=1.3, textClassifier=1.1, informationExtractor=1.2, guardrails=2)
def value(v):
    if v.startswith("{{"): return "=" + v
    try: return json.loads(v)
    except ValueError: return v
def kind(v): return "boolean" if isinstance(v, bool) else "number" if isinstance(v, (int, float)) else "array" if isinstance(v, list) else "object" if isinstance(v, dict) else "string"
def condition(t):
    left, typ, op, *right = re.match(r"(\{\{.*?\}\}|\S+) (\w+) (\w+)(?: (.*))?$", t.strip()).groups()
    unary = op in ("true", "false", "empty", "notEmpty", "exists", "notExists")
    return {"leftValue": "=" + left if left.startswith("{{") else left, "rightValue": "" if unary else value(right[0]), "operator": {"type": typ, "operation": op} | ({"singleValue": True} if unary else {})}
def conditions(t):
    glue = "or" if " || " in t else "and"
    return {"options": {"caseSensitive": True, "typeValidation": "strict", "version": 3}, "combinator": glue, "conditions": [condition(x) for x in t.split(" || " if glue == "or" else " && ")]}
def pretty(o, ind=0, width=112):
    s = json.dumps(o, ensure_ascii=False)
    if len(s) + ind <= width or not isinstance(o, (dict, list)) or not o: return s
    p = " " * (ind + 2); a, b = ("{", "}") if isinstance(o, dict) else ("[", "]")
    body = [f"{json.dumps(k, ensure_ascii=False)}: " + pretty(v, ind + 2, width) for k, v in o.items()] if isinstance(o, dict) else [pretty(v, ind + 2, width) for v in o]
    return a + "\n" + ",\n".join(p + x for x in body) + "\n" + " " * ind + b
def workflow(text):
    lines = [l for l in re.sub(r"\\\n\s*", " ", text).strip().split("\n") if l.strip()]; name = lines[0][3:].strip(); nodes, con, order = {}, {}, []
    for l in lines[1:]:
        m = re.match(r"(.+?) = (\w+)(?: (.*))?$", l)
        if m and " > " not in l.split(" = ")[0]:
            n, t, rest = m[1], m[2], m[3] or ""; extra = {}
            if (e := re.search(r" ?\+ (\{.*\})$", rest)): extra = json.loads(e[1]); rest = rest[:e.start()]
            if t == "set" and not rest.startswith("{\""):
                keep = "all " in rest[:4]; rest = rest[4:] if keep else rest
                pairs = [(k, value(v.strip('"') if not v.startswith("{{") else v)) for k, v in re.findall(r"(\w+)=(\{\{.*?\}\}|\[.*?\]|\".*?\"|\S+)", rest)]
                p = {"assignments": {"assignments": [{"name": k, "type": "number" if isinstance(v, str) and v.startswith("={{") and re.search(r"[*+/-] ?\d|\d ?[*/-]|toNumber|sum\(|length|\* ", v) and '"' not in v and not re.search(r"'[^']*' ?\+|\+ ?'", v) else kind(v), "value": v} for k, v in pairs]}}
                if keep: p["includeOtherFields"] = True
            elif t in ("if", "filter"): p = {"conditions": conditions(rest)}
            elif t == "switch" and not rest.startswith("{\""): p = {"rules": {"values": [{"conditions": conditions(c.partition(": ")[2]), "renameOutput": True, "outputKey": c.partition(": ")[0].strip()} for c in rest.split(" | ")]}}
            else: p = json.loads(rest) if rest else {}
            pre = "@n8n/n8n-nodes-langchain." if t in A else "n8n-nodes-base."
            nodes[n] = {"name": n, "type": pre + t, "typeVersion": A.get(t) or V[t], "position": [0, 0], "parameters": p} | extra; continue
        for chain in l.split(" ; "):
            parts = [x.strip() for x in chain.split(" > ")]
            for a, b in zip(parts, parts[1:]):
                a, _, ai = a.partition(" ~"); a, _, out = a.partition(":") if a not in nodes else (a, "", ""); b, _, inp = b.partition(":") if b not in nodes and " ~" not in b else (b.partition(" ~")[0], "", ""); typ = ai or "main"
                assert a in nodes and b in nodes, (name, a, b)
                rows = con.setdefault(a, {}).setdefault(typ, [])
                while len(rows) <= int(out or 0): rows.append([])
                rows[int(out or 0)].append({"node": b, "type": typ, "index": int(inp or 0)})
    # place: x = longest way from the start, y = own row for each branch, helpers of an AI node below it
    depth = {n: 0 for n in nodes}
    for _ in nodes:
        for a, c in con.items():
            for row in c.get("main", []):
                for e in row:
                    if depth[e["node"]] < depth[a] + 1 <= len(nodes) and not (nodes[e["node"]]["type"].endswith("splitInBatches") and depth[e["node"]]): depth[e["node"]] = depth[a] + 1
    helper = {a: next(e["node"] for t in c.values() for r in t for e in r) for a, c in con.items() if "main" not in c}
    row = {}; lane = {}
    def walk(n, y):
        if n in lane: return
        while (depth[n], y) in row: y += 1
        row[(depth[n], y)] = n; lane[n] = y
        for i, r in enumerate(con.get(n, {}).get("main", [])):
            for j, e in enumerate(r): walk(e["node"], y + i + j)
    targets = {e["node"] for c in con.values() for t in c.values() for r in t for e in r}
    for n in nodes:
        if n not in targets and n not in helper: walk(n, max(lane.values(), default=-1) + 1 if lane else 0)
    count = {}
    for n in nodes:
        if n in helper:
            h = helper[n]; h2 = helper.get(h); k = count[h] = count.get(h, -1) + 1
            base = nodes[h]["position"] if h2 else [depth[h] * 224, lane.get(h, 0) * 192]; nodes[n]["position"] = [base[0] + (k - 1) * 144 + 60, base[1] + 224]
        else: nodes[n]["position"] = [depth[n] * 224, lane.get(n, 0) * 192]
    return f'{{\n  "name": {json.dumps(name, ensure_ascii=False)},\n  "nodes": [\n' + ",\n".join("    " + pretty(n, 4) for n in nodes.values()) + '\n  ],\n  "connections": {\n' + ",\n".join(f"    {json.dumps(k, ensure_ascii=False)}: " + pretty(v, 4) for k, v in con.items()) + "\n  }\n}"
def code(block):
    parts = re.split(r"(?m)^(?=wf )", block); return "\n\n".join((f"// === {i}\n" if len(parts[1:]) > 1 else "") + workflow(p) for i, p in enumerate(parts[1:], 1)) if parts[1:] else block
if __name__ == "__main__":
    p = pathlib.Path(sys.argv[1]); print(re.sub(r"(?s)(?<=\n----\n)(wf .*?)(?=\n\+\+\+\+\n)", lambda m: code(m[1]), p.read_text()), end="")
