"""Splits people into two rooms so that as many quarrels as possible are separated (max-cut).
Three ways to the same answer: try everything, a simple classical method, and a quantum circuit (QAOA)."""
import itertools, random
import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
from scipy.optimize import minimize

PEOPLE = ["Asha", "Babul", "Chan", "Dina", "Eva", "Farid", "Gita", "Hasan"]
QUARRELS = {(0, 1): 3, (0, 2): 1, (1, 2): 2, (1, 3): 2, (2, 4): 3, (3, 4): 1, (3, 5): 3, (4, 6): 2, (5, 6): 1, (5, 7): 2, (6, 7): 3, (0, 7): 1}

def separated(rooms, quarrels=QUARRELS): return sum(w for (a, b), w in quarrels.items() if rooms[a] != rooms[b])

def try_everything(n, quarrels):
    return max((r for r in itertools.product("01", repeat=n) if r[0] == "0"), key=lambda r: separated(r, quarrels))

def simple(n, quarrels, rnd, rounds=20):
    """Start by chance, move one person as long as it helps. The honest opponent of the quantum computer."""
    best = None
    for _ in range(rounds):
        r = [rnd.choice("01") for _ in range(n)]
        while True:
            better = [i for i in range(n) if separated(r[:i] + ["10"[int(r[i])]] + r[i + 1:], quarrels) > separated(r, quarrels)]
            if not better: break
            r[better[0]] = "10"[int(r[better[0]])]
        if best is None or separated(r, quarrels) > separated(best, quarrels): best = r
    return tuple(best)

def circuit(n, quarrels, angles):
    """One qubit for each person. First all splits at once, then each layer rewards good splits and mixes."""
    layers = len(angles) // 2
    qc = QuantumCircuit(n)
    qc.h(range(n))
    for gamma, beta in zip(angles[:layers], angles[layers:]):
        for (a, b), w in quarrels.items(): qc.rzz(-gamma * w, a, b)       # quarrel separated: the arrow turns the good way
        qc.rx(2 * beta, range(n))
    qc.measure_all()
    return qc

def average(counts, quarrels):
    return sum(separated(bits[::-1], quarrels) * c for bits, c in counts.items()) / sum(counts.values())

def quantum(n, quarrels, layers=2, shots=1000, backend=None, seed=1):
    backend = backend or AerSimulator(seed_simulator=seed)
    def run(angles, shots=shots): return backend.run(transpile(circuit(n, quarrels, angles), backend, seed_transpiler=seed), shots=shots).result().get_counts()
    rng, best = np.random.default_rng(seed), None
    for _ in range(4):                                                      # a few starts, otherwise one sticks in a hollow
        r = minimize(lambda a: -average(run(a), quarrels), rng.uniform(0, .8, 2 * layers), method="COBYLA", options={"maxiter": 60, "rhobeg": .25})
        if best is None or r.fun < best.fun: best = r
    counts = run(best.x, 4000)
    top = max(counts, key=lambda b: separated(b[::-1], quarrels))
    return tuple(top[::-1]), average(counts, quarrels), counts

if __name__ == "__main__":
    n, total = len(PEOPLE), sum(QUARRELS.values())
    best = try_everything(n, QUARRELS)
    print(f"{total} points of quarrel, {2 ** (n - 1)} possible splits")
    print("try everything:", separated(best), "| simple method:", separated(simple(n, QUARRELS, random.Random(1))), f"| pure chance on average: {total / 2:.0f}")
    rooms, mean, counts = quantum(n, QUARRELS)
    hit = sum(c for b, c in counts.items() if separated(b[::-1], QUARRELS) == separated(best)) / sum(counts.values())
    print(f"quantum circuit: best {separated(rooms)}, average {mean:.1f}, the best split in {hit:.0%} of all shots (by chance {2 * 1 / 2 ** n:.1%} for each best split)")
    for room in "01": print(f"Room {int(room) + 1}:", ", ".join(p for p, r in zip(PEOPLE, rooms) if r == room))
