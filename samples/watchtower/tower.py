"""Watchtower: reads events, applies rules, joins alarms into cases and proposes steps.

python tower.py events.jsonl        prints cases; nothing is ever done without a human being"""
import json, pathlib, sqlite3, sys
from collections import defaultdict, deque

HERE = pathlib.Path(__file__).parent
STEPS = {  # the playbook: what a human should do, in this order
    "many-wrong-logins": ["Check whether one of them worked", "Switch on a limit for this address"],
    "one-try-many-people": ["Block the address for one hour", "Tell the people concerned to change reused passwords"],
    "push-flood": ["Call the person by phone", "Change the password", "Turn on number matching or passkeys"],
    "session-moves": ["End all sessions of the person", "Look what the session has changed", "Check the computer for malware"],
    "canary": ["Cut the computer off the network, do not switch it off", "Look who is logged in there"],
    "mass-change": ["Cut the computer off the network, do not switch it off", "Stop the backup job, so that good copies are not overwritten", "Call the incident leader"],
    "big-upload": ["Block the target address", "Find out which files went out", "Inform the data protection officer"],
}

class Tower:
    def __init__(self, rules, db=":memory:"):
        self.rules = rules
        self.window = defaultdict(deque)
        self.last = {}
        self.db = sqlite3.connect(db)
        self.db.execute("CREATE TABLE IF NOT EXISTS alarms (t REAL, rule TEXT, level INT, who TEXT, links TEXT, text TEXT)")

    def feed(self, e):
        """One event in, new alarms out."""
        for r in self.rules:
            who = e.get(r["by"])
            if who is None or any(e.get(k) != v for k, v in r["match"].items()): continue
            q = self.window[r["id"], who]
            q.append((e["t"], e.get(r["different"]) if "different" in r else None))
            while e["t"] - q[0][0] > r["seconds"]: q.popleft()
            size = len({x for _, x in q}) if "different" in r else len(q)
            if size < r["count"] or e["t"] - self.last.get((r["id"], who), -1e9) < 3600: continue      # once an hour is enough
            self.last[r["id"], who] = e["t"]
            links = sorted({f"{k}:{e[k]}" for k in ("ip", "user", "session", "host") if e.get(k)})
            self.db.execute("INSERT INTO alarms VALUES (?,?,?,?,?,?)", (e["t"], r["id"], r["level"], str(who), json.dumps(links), r["text"]))
            yield {"t": e["t"], "rule": r["id"], "level": r["level"], "who": who}

    def cases(self):
        """Alarms that share an address, a person or a computer belong together."""
        cases = []
        for t, rule, level, who, links, text in self.db.execute("SELECT * FROM alarms ORDER BY t"):
            links = set(json.loads(links))
            same = [c for c in cases if c["links"] & links]
            new = {"links": links, "alarms": [(t, level, text, rule)]}
            for c in same:
                new = {"links": new["links"] | c["links"], "alarms": c["alarms"] + new["alarms"]}
                cases.remove(c)
            cases.append(new)
        for c in cases:
            c["alarms"].sort()
            kinds = {a[3] for a in c["alarms"]}
            c["score"] = min(10, max(a[1] for a in c["alarms"]) + 2 * (len(kinds) - 1))       # a chain weighs more than a single alarm
            c["steps"] = list(dict.fromkeys(s for a in sorted(c["alarms"], key=lambda a: -a[1]) for s in STEPS[a[3]]))
        return sorted(cases, key=lambda c: -c["score"])

def clock(t): return f"{int(t) // 3600:02d}:{int(t) // 60 % 60:02d}:{int(t) % 60:02d}"

if __name__ == "__main__":
    tower = Tower(json.loads((HERE / "rules.json").read_text()))
    n = 0
    for line in open(sys.argv[1]):
        n += 1
        list(tower.feed(json.loads(line)))
    cases = tower.cases()
    print(f"{n} events, {sum(len(c['alarms']) for c in cases)} alarms, {len(cases)} cases")
    for i, c in enumerate(cases, 1):
        print(f"\nCase {i}, score {c['score']} of 10: {', '.join(sorted(c['links']))}")
        for t, level, text, _ in c["alarms"]: print(f"  {clock(t)}  level {level}  {text}")
        print("  Proposed, a human decides:")
        for s in c["steps"][:4]: print("   [ ]", s)
