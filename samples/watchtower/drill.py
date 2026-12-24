"""A fire drill: writes invented events of a normal day and, in between, the traces of one attack.
Only log lines. Nothing here touches a real system."""
import json, random, sys

def normal(rnd, people=40, start=9 * 3600, hours=3):
    for _ in range(4000):
        p = rnd.randrange(people)
        base = {"t": start + rnd.random() * hours * 3600, "user": f"user{p}", "ip": f"10.0.0.{p + 10}", "host": f"pc{p}"}
        kind = rnd.random()
        if kind < .1: yield base | {"kind": "login", "ok": rnd.random() > .08}
        elif kind < .8: yield base | {"kind": "request", "session": f"s{p}", "country": "BD"}
        else: yield base | {"kind": "file", "action": "rewrite" if rnd.random() < .2 else "read"}

def attack(t=10 * 3600):
    """Password list, tired phone, moved session, curious hands, then the big rewrite."""
    out = "203.0.113.77"
    for i in range(12): yield {"t": t + i * 9, "kind": "login", "ok": False, "ip": out, "user": f"user{i}"}
    for i in range(5): yield {"t": t + 300 + i * 20, "kind": "mfa", "ok": False, "user": "user7", "ip": out}
    yield {"t": t + 420, "kind": "mfa", "ok": True, "user": "user7", "ip": out}
    yield {"t": t + 500, "kind": "request", "session": "s7", "country": "BD", "user": "user7", "ip": "10.0.0.17", "host": "pc7"}
    yield {"t": t + 540, "kind": "request", "session": "s7", "country": "XX", "user": "user7", "ip": out}
    yield {"t": t + 1500, "kind": "file", "action": "read", "canary": True, "host": "pc7", "user": "user7"}
    yield {"t": t + 2400, "kind": "network", "big": True, "host": "pc7", "user": "user7"}
    for i in range(400): yield {"t": t + 3000 + i * .3, "kind": "file", "action": "rewrite", "host": "pc7", "user": "user7"}

def events(with_attack=True, seed=1):
    e = [*normal(random.Random(seed)), *(attack() if with_attack else [])]
    return sorted(e, key=lambda x: x["t"])

if __name__ == "__main__":
    with open(sys.argv[1], "w") as f:
        for e in events("--quiet-day" not in sys.argv): f.write(json.dumps(e) + "\n")
