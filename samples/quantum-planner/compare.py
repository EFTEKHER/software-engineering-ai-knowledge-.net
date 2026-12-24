"""Honest comparison: more people, and a computer with errors like today's real ones."""
import random
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error
import planner as p

def town(n, seed): r = random.Random(seed); return {(a, b): r.randint(1, 4) for a in range(n) for b in range(a + 1, n) if r.random() < .5}

def noisy(error):
    m = NoiseModel()
    m.add_all_qubit_quantum_error(depolarizing_error(error / 10, 1), ["rx", "h", "rz", "sx"])
    m.add_all_qubit_quantum_error(depolarizing_error(error, 2), ["rzz", "cx"])
    return AerSimulator(noise_model=m, seed_simulator=1)

print("people  best  simple  quantum: best  average  by chance")
for n in (4, 7, 10):
    q = town(n, n); best = p.separated(p.try_everything(n, q), q)
    rooms, mean, _ = p.quantum(n, q, layers=2, shots=500)
    print(f"{n:>6} {best:>5} {p.separated(p.simple(n, q, random.Random(1)), q):>7} {p.separated(rooms, q):>14} {mean:>8.1f} {sum(q.values()) / 2:>10.1f}")

q = p.QUARRELS
print("\nerror of a two-qubit gate -> average result")
for e in (0, .01, .05, .2):
    print(f"{e:>6.0%}  {p.quantum(8, q, shots=500, backend=noisy(e) if e else None)[1]:.1f}")

big = town(60, 1); r = p.simple(60, big, random.Random(1), rounds=3)
print(f"\n60 people, {2 ** 59:.0e} possible splits, on a normal laptop: {p.separated(r, big) / sum(big.values()):.0%} of all quarrels separated, no quantum computer needed")
