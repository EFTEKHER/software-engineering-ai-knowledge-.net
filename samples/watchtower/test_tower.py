import json, pathlib
import drill
from tower import Tower

RULES = json.loads((pathlib.Path(__file__).parent / "rules.json").read_text())

def run(events):
    t = Tower(RULES)
    return t, [a for e in events for a in t.feed(e)]

def test_a_quiet_day_is_quiet():
    for seed in range(20): assert run(drill.events(False, seed))[1] == []

def test_every_step_of_the_attack_is_seen():
    assert {a["rule"] for a in run(drill.events())[1]} >= {"one-try-many-people", "push-flood", "session-moves", "canary", "big-upload", "mass-change"}

def test_it_is_one_case_and_not_six():
    cases = run(drill.events())[0].cases()
    assert len(cases) == 1 and cases[0]["score"] == 10

def test_seen_long_before_the_damage():
    alarms = run(drill.events())[1]
    first, damage = alarms[0]["t"], next(e["t"] for e in drill.attack() if e.get("action") == "rewrite")
    assert damage - first > 45 * 60

def test_no_second_alarm_within_an_hour():
    e = [{"t": i, "kind": "login", "ok": False, "ip": "x", "user": "a"} for i in range(100)]
    assert len(run(e)[1]) == 1

def test_every_rule_has_steps():
    from tower import STEPS
    assert {r["id"] for r in RULES} == set(STEPS)
