import random
import planner as p

def test_everything_is_the_limit():
    best = p.separated(p.try_everything(8, p.QUARRELS))
    assert p.separated(p.simple(8, p.QUARRELS, random.Random(1))) <= best
    assert p.separated(p.quantum(8, p.QUARRELS)[0]) == best

def test_much_better_than_chance():
    assert p.quantum(8, p.QUARRELS)[1] > 1.3 * sum(p.QUARRELS.values()) / 2

def test_two_people_in_a_quarrel():
    rooms, mean, _ = p.quantum(2, {(0, 1): 1}, layers=1)
    assert rooms[0] != rooms[1] and mean > .95

def test_untrained_circuit_is_only_chance():
    from qiskit_aer import AerSimulator
    c = AerSimulator(seed_simulator=1).run(p.circuit(8, p.QUARRELS, [0, 0]), shots=4000).result().get_counts()
    assert abs(p.average(c, p.QUARRELS) - 12) < .5
