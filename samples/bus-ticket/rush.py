"""A rush on the ticket shop: 500 people want 2 seats each, and the bus has only 40."""
import collections, concurrent.futures, json, random, sys, time, urllib.error, urllib.request

base = sys.argv[1]
def call(path, body=None, token="", key=""):
    r = urllib.request.Request(base + "/api" + path, None if body is None else json.dumps(body).encode(),
                               {"Content-Type": "application/json", "Idempotency-Key": key} | ({"Authorization": "Bearer " + token} if token else {}))
    try:
        with urllib.request.urlopen(r, timeout=30) as a: return a.status, json.loads(a.read() or b"null")
    except urllib.error.HTTPError as e: return e.code, None

tokens = []
for i in range(20):                                      # 20 accounts, 25 tries each
    who = {"email": f"user{i}@mail.test", "password": "a-long-one"}
    call("/register", who); tokens.append(call("/login", who)[1]["token"])

def person(n):
    token, start = tokens[n % 20], time.perf_counter()
    letter, row = random.choice("AC"), random.randint(1, 10)
    seats = [f"{letter}{row}", f"{chr(ord(letter) + 1)}{row}"]
    status, b = call("/bookings", {"tripId": 1, "seats": seats}, token)
    ms = (time.perf_counter() - start) * 1000
    if status == 201: call(f"/bookings/{b['id']}/pay", {"phone": "01711111111"}, token, key=b["id"])
    return status, ms

start = time.perf_counter()
with concurrent.futures.ThreadPoolExecutor(100) as pool: results = list(pool.map(person, range(500)))
seconds = time.perf_counter() - start
print("answers:", dict(sorted(collections.Counter(s for s, _ in results).items())))
times = sorted(ms for _, ms in results)
print(f"500 people in {seconds:.0f} seconds | the middle one waited {times[250]:.0f} ms, the slowest 5% more than {times[475]:.0f} ms")
seats = call("/trips/1/seats")[1]
print("seats taken:", sum(not s["free"] for s in seats), "of", len(seats), "| pairs sold:", sum(s == 201 for s, _ in results))
