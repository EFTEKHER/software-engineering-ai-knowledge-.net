const r = String.raw;
export default {
  basic: [
["The qubit: an arrow, not a switch · Qubit: switch নয়, তীর","A bit is 0 or 1. A qubit is an arrow that can point in between. When you look, it jumps to 0 or 1, with a chance that the arrow decides.","Bit হলো 0 বা 1। Qubit একটা তীর, মাঝামাঝিও দেখাতে পারে। তাকালেই 0 বা 1-এ লাফায়, সম্ভাবনা ঠিক করে তীর।","A spinning coin. As long as it spins it is neither heads nor tails. Your hand on the table decides.","ঘুরন্ত মুদ্রা। ঘোরার সময় head-ও না, tail-ও না। টেবিলে হাত চাপলে ঠিক হয়।",r`import numpy as np
rng = np.random.default_rng(1)

zero, one = np.array([1, 0]), np.array([0, 1])
def qubit(angle): return np.cos(np.radians(angle) / 2) * zero + np.sin(np.radians(angle) / 2) * one    # 0 up, 180 down

def look(q, times):
    p_one = abs(q[1]) ** 2                              # length squared is the chance
    return rng.binomial(times, p_one) / times

for angle in (0, 45, 90, 135, 180):
    q = qubit(angle)
    print(f"{angle:>3} degrees  arrow ({q[0]:.2f}, {q[1]:.2f})  chance for 1: {abs(q[1]) ** 2:>4.0%}  seen in 1000 looks: {look(q, 1000):.1%}")

q = qubit(90)
seen = rng.random() < abs(q[1]) ** 2
q = one if seen else zero                               # looking changes it for good
print("first look:", int(seen), "| looked again ten times:", [int(rng.random() < abs(q[1]) ** 2) for _ in range(10)])
print("numbers needed to describe 1, 10, 50 qubits:", [f"{2 ** n:,}" for n in (1, 10, 50)])`,"\"It is 0 and 1 at the same time, so it calculates everything at once.\" You still get only one answer out. The art is to make the right one likely.","\"একসাথে 0 আর 1, তাই একবারেই সব হিসাব হয়।\" তবু বেরোয় একটাই উত্তর। ঠিকটাকে সম্ভাব্য করাই আসল কৌশল।","Do I need physics?","পদার্থবিদ্যা লাগবে?","No. Arrows, plus and times, and a little patience. Everything here runs on your laptop.","না। তীর, যোগ, গুণ আর একটু ধৈর্য। এখানে সব আপনার laptop-এ চলে।",{}],
["Gates turn the arrow · Gate তীর ঘোরায়","X turns it over, H puts it in the middle, Z changes a hidden sign. Each gate is a small table of four numbers.","X উল্টায়, H মাঝখানে আনে, Z লুকানো চিহ্ন বদলায়। প্রতি gate চার সংখ্যার ছোট table।","Dance steps. Half a turn twice, and you look in the old direction again.","নাচের ধাপ। দুইবার আধপাক, আবার পুরোনো দিকে মুখ।",r`import numpy as np
X = np.array([[0, 1], [1, 0]]); Z = np.array([[1, 0], [0, -1]]); H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)
zero = np.array([1, 0])

def show(name, q): print(f"{name:<18} arrow ({q[0]:+.2f}, {q[1]:+.2f})  chances {abs(q[0]) ** 2:.0%} / {abs(q[1]) ** 2:.0%}")
show("0", zero)
show("X", X @ zero)
show("H", H @ zero)
show("H, H", H @ H @ zero)
show("H, Z", Z @ H @ zero)
show("H, Z, H", H @ Z @ H @ zero)

print("\nEach gate keeps the length and can be undone:")
for n, G in {"X": X, "Z": Z, "H": H}.items(): print(" ", n, "undone by itself:", np.allclose(G @ G, np.eye(2)))
T = np.diag([1, np.exp(1j * np.pi / 4)])
print("  T eight times is nothing:", np.allclose(np.linalg.matrix_power(T, 8), np.eye(2)))`,"Thinking H is a dice. H followed by H gives 0 again, safely. A dice thrown twice never does that.","H-কে লুডু ভাবা। H-এর পরে H দিলে নিশ্চিত 0 ফেরে। দুইবার লুডু ছুড়লে তা হয় না।","Why can no gate forget something?","কোনো gate কিছু ভুলতে পারে না কেন?","Each gate can be run backwards. The laws of nature at this level know no waste bin.","প্রতি gate উল্টো চালানো যায়। এই স্তরে প্রকৃতির নিয়মে কোনো dustbin নেই।",{}],
["Two qubits, and entanglement · দুই qubit, আর entanglement","CNOT flips the second qubit if the first is 1. After an H the two belong together: look at one, and you know the other.","প্রথমটা 1 হলে CNOT দ্বিতীয়টা উল্টায়। H-এর পরে দুটো একসাথে বাঁধা: একটা দেখলেই অন্যটা জানা।","Two sealed envelopes with matching cards. But here the cards are not fixed until somebody opens one.","মিল থাকা card-সহ দুই বন্ধ খাম। কিন্তু এখানে কেউ খোলার আগে card ঠিকই হয় না।",r`import itertools
import numpy as np
rng = np.random.default_rng(3)
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2); I = np.eye(2)
CNOT = np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]])

start = np.array([1, 0, 0, 0])                           # chances for 00, 01, 10, 11
pair = CNOT @ np.kron(H, I) @ start
print("arrow:", np.round(pair, 2))
looks = rng.choice(["00", "01", "10", "11"], 1000, p=np.abs(pair) ** 2)
print({k: int((looks == k).sum()) for k in ("00", "01", "10", "11")}, "| Asha alone sees 1 in", f"{np.mean([l[0] == '1' for l in looks]):.0%}")

# The game of Bell: referee gives each a card 0 or 1. They win if (a != b) exactly when both cards are 1
fixed = max(np.mean([(a[x] != b[y]) == (x and y) for x in (0, 1) for y in (0, 1)])
            for a in itertools.product((0, 1), repeat=2) for b in itertools.product((0, 1), repeat=2))
def turn(t): return np.array([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]])
A, B = [0, np.pi / 4], [np.pi / 8, -np.pi / 8]          # which way they look, depending on the card
wins = 0
for _ in range(20_000):
    x, y = rng.integers(2), rng.integers(2)
    p = np.abs(np.kron(turn(A[x]), turn(B[y])) @ pair) ** 2
    a, b = divmod(rng.choice(4, p=p / p.sum()), 2)
    wins += (a != b) == bool(x and y)
print(f"best plan with fixed answers: {fixed:.0%} | with an entangled pair: {wins / 20_000:.1%}")`,"\"So one can send messages faster than light.\" No. Each side alone sees only pure chance.","\"তাহলে আলোর চেয়ে দ্রুত বার্তা পাঠানো যায়।\" না। প্রতি পক্ষ একা শুধু এলোমেলোই দেখে।","How do we know that the cards were not fixed before?","Card আগে থেকে ঠিক ছিল না জানি কীভাবে?","The test of Bell. With fixed cards at most 75 percent can be won, nature reaches 85. For the experiments there was a Nobel prize in 2022.","Bell-এর test। আগে ঠিক করা card-এ বড়জোর 75 ভাগ জেতা যায়, প্রকৃতি 85-এ পৌঁছায়। এই পরীক্ষায় 2022-এ Nobel।",{}],
["Circuits with Qiskit · Qiskit দিয়ে circuit","Qiskit is the most used Python library for it. You draw a circuit, a simulator or a real machine runs it many times.","Qiskit এর জন্য সবচেয়ে ব্যবহৃত Python library। Circuit আঁকেন, simulator বা আসল machine অনেকবার চালায়।","Sheet music. The same notes, played on a toy piano or in a concert hall.","স্বরলিপি। একই সুর, খেলনা পিয়ানোয় বা concert hall-এ।",r`from qiskit import QuantumCircuit, transpile
from qiskit.quantum_info import Statevector
from qiskit_aer import AerSimulator

qc = QuantumCircuit(3)
qc.h(0)
qc.cx(0, 1)
qc.cx(1, 2)
print(qc.draw("text"))
print("exact:", {str(k): f"{p:.0%}" for k, p in Statevector(qc).probabilities_dict().items()})

qc.measure_all()
sim = AerSimulator(seed_simulator=5)
print("1000 shots:", sim.run(qc, shots=1000).result().get_counts())

one = QuantumCircuit(2); one.x(0); one.measure_all()
print("qubit 0 is on, Qiskit writes:", list(sim.run(one).result().get_counts())[0])

real = transpile(qc, basis_gates=["rz", "sx", "x", "cx"], coupling_map=[[0, 1], [1, 0], [1, 2], [2, 1]], optimization_level=3, seed_transpiler=1)
print("translated for a real chip:", dict(real.count_ops()))`,"Reading the result from left to right. Qiskit writes qubit 0 on the right.","ফল বাঁ থেকে ডানে পড়া। Qiskit qubit 0 লেখে ডানে।","Can I use a real quantum computer?","আসল quantum computer ব্যবহার করতে পারি?","Yes. IBM Quantum gives some minutes a month for free after registration. Your circuit stays the same.","হ্যাঁ। Register করলে IBM Quantum মাসে কয়েক মিনিট বিনা পয়সায় দেয়। Circuit একই থাকে।",{"note": ["pip install qiskit qiskit-aer", "pip install qiskit qiskit-aer"], "check": "from quantum_lab import *\npython()"}],
  ],
  mid: [
["Interference: the wrong answers cancel · Interference: ভুল উত্তর কেটে যায়","Arrows with plus and minus add up or cancel out. A quantum program arranges it so that the wrong ways cancel.","Plus আর minus তীর যোগ হয় বা কেটে যায়। Quantum program এমন সাজায় যেন ভুল পথগুলো কাটে।","Noise cancelling headphones. Sound against the opposite sound gives silence.","Noise cancelling headphone। শব্দের বিপরীতে উল্টো শব্দ, ফল নীরবতা।",r`from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
sim = AerSimulator(seed_simulator=1)

def paths(look_in_between):
    qc = QuantumCircuit(1, 2)
    qc.h(0)
    if look_in_between: qc.measure(0, 0)
    qc.h(0)
    qc.measure(0, 1)
    c = sim.run(qc, shots=1000).result().get_counts()
    return sum(n for bits, n in c.items() if bits[0] == "0")
print("H, H:             0 seen", paths(False), "of 1000")
print("H, look, H:       0 seen", paths(True), "of 1000")

# A box knows a secret like 10110. For a number x it answers only: even or odd number of common ones
def box(qc, secret, n):
    for i, bit in enumerate(reversed(secret)):
        if bit == "1": qc.cx(i, n)

def classical(secret):                                  # one question for each digit
    ask = lambda x: sum(int(a) & int(b) for a, b in zip(x, secret)) % 2
    n = len(secret)
    return "".join(str(ask("0" * i + "1" + "0" * (n - i - 1))) for i in range(n)), n

def quantum(secret):
    n = len(secret); qc = QuantumCircuit(n + 1, n)
    qc.x(n); qc.h(range(n + 1))                          # all numbers at once, and a minus as a pencil
    box(qc, secret, n)                                   # the only question
    qc.h(range(n)); qc.measure(range(n), range(n))
    return list(sim.run(qc, shots=1).result().get_counts())[0], 1

for s in ("10110", "1100101011110001"):
    print(f"\nsecret {s}\n  classical: {classical(s)[0]} with {classical(s)[1]} questions\n  quantum:   {quantum(s)[0]} with {quantum(s)[1]} question")`,"Looking in the middle of the calculation. Then nothing cancels any more and all the advantage is gone.","হিসাবের মাঝখানে তাকানো। তখন আর কিছু কাটে না, সব সুবিধা শেষ।","How does one learn a secret with one question?","এক প্রশ্নে গোপন জানা যায় কীভাবে?","Ask about all numbers at once and let the answers write their signs. That is the trick of Bernstein and Vazirani.","একসাথে সব সংখ্যা নিয়ে জিজ্ঞেস করুন, উত্তর চিহ্ন হয়ে লেখা হয়। এটাই Bernstein-Vazirani-র কৌশল।",{"check": "from quantum_lab import *\npython()"}],
["Teleportation · Teleportation","A state is moved to another place without anything travelling but two normal bits. The original is destroyed on the way.","দুইটা সাধারণ bit ছাড়া কিছু না পাঠিয়েই অবস্থা অন্য জায়গায় যায়। পথে মূলটা নষ্ট হয়।","A fax machine that burns the original, and the paper is already lying at the receiver.","Fax machine, যেটা মূল কাগজ পুড়িয়ে ফেলে, আর প্রাপকের কাছে কাগজ আগেই ছিল।",r`import numpy as np
from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
from qiskit_aer import AerSimulator
sim = AerSimulator(seed_simulator=2)

def send(angle, use_the_two_bits=True):
    q, m, out = QuantumRegister(3), ClassicalRegister(2), ClassicalRegister(1)
    qc = QuantumCircuit(q, m, out)
    qc.ry(np.radians(angle), 0)                          # the state that Asha wants to send
    qc.h(1); qc.cx(1, 2)                                 # a pair: qubit 1 with Asha, qubit 2 with Babul
    qc.cx(0, 1); qc.h(0)
    qc.measure([0, 1], m)                                # Asha looks: her original is gone
    if use_the_two_bits:
        with qc.if_test((m[1], 1)): qc.x(2)              # she phones Babul, he repairs
        with qc.if_test((m[0], 1)): qc.z(2)
    qc.ry(-np.radians(angle), 2)                         # test: turn back, then it must be 0
    qc.measure(2, out)
    c = sim.run(qc, shots=1000).result().get_counts()
    return sum(n for k, n in c.items() if k.split()[0] == "0") / 1000

print("angle   arrived right   without the phone call")
for a in (0, 30, 77, 120): print(f"{a:>5} {send(a):>14.0%} {send(a, False):>18.0%}")`,"Expecting beaming as in the cinema, or faster than light. Without the two bits by normal line Babul has only nonsense.","Cinema-র মতো মানুষ পাঠানো বা আলোর চেয়ে দ্রুত আশা করা। সাধারণ লাইনের দুই bit ছাড়া Babul-এর কাছে শুধু অর্থহীন কিছু।","What is it good for?","কী কাজে লাগে?","For networks between quantum computers: it is their network cable.","Quantum computer-এর মধ্যে network-এ: এটাই তাদের cable।",{"check": "from quantum_lab import *\npython()"}],
["A key that nobody can overhear · আড়ি পাতা যায় না এমন key","BB84: Asha sends single light particles. Whoever listens must look, and looking leaves traces.","BB84: Asha একটা একটা আলোর কণা পাঠায়। শুনতে হলে তাকাতে হয়, আর তাকালে দাগ থাকে।","A letter written in ink that changes colour as soon as a stranger reads it.","এমন কালির চিঠি, অচেনা কেউ পড়লেই রং বদলায়।",r`import hashlib
import numpy as np
rng = np.random.default_rng(11)

def talk(n, listener):
    bits, way_a = rng.integers(2, size=n), rng.integers(2, size=n)         # what she sends, and how she holds the filter: + or x
    sent, way = bits.copy(), way_a.copy()
    if listener:
        way_e = rng.integers(2, size=n)
        sent = np.where(way_e == way, sent, rng.integers(2, size=n)); way = way_e      # wrong filter: he sees chance and sends on chance
    way_b = rng.integers(2, size=n)
    seen = np.where(way_b == way, sent, rng.integers(2, size=n))
    same = way_a == way_b                                                  # by phone: only the filters, never the bits
    a, b = bits[same], seen[same]
    test = len(a) // 4                                                     # sacrifice a quarter and compare
    return a[test:], b[test:], np.mean(a[:test] != b[:test])

for listener in (False, True):
    a, b, errors = talk(4000, listener)
    print(f"listener: {listener!s:<5} errors in the test: {errors:>5.1%}  ->", "stop, somebody is listening" if errors > .11 else f"{len(a)} secret bits, equal: {np.array_equal(a, b)}")
    if errors <= .11: key = hashlib.sha256(bytes(np.packbits(a))).digest()

text = "Meet me at 5".encode()
box = bytes(x ^ y for x, y in zip(text, key))
print(box.hex(), "->", bytes(x ^ y for x, y in zip(box, key)).decode())
print("chance that a listener stays unseen with 100 test bits:", f"{.75 ** 100:.0e}")`,"Forgetting to check who you are talking to. The key is safe, but perhaps you have agreed on it with the thief.","কার সাথে কথা বলছেন না দেখা। Key নিরাপদ, কিন্তু হয়তো চোরের সাথেই ঠিক করেছেন।","Is it used?","এটা কি ব্যবহার হয়?","Yes, between banks and offices, over glass fibre and even satellites. For normal websites new mathematics is enough, see the lesson on post-quantum keys.","হ্যাঁ, bank আর office-এ, glass fibre আর satellite-এও। সাধারণ website-এ নতুন গণিতই যথেষ্ট, post-quantum lesson দেখুন।",{}],
["Noise: why real machines err · Noise: আসল machine কেন ভুল করে","Heat, light and time disturb qubits. After some hundred steps often only chance remains. So measure how good a machine is.","তাপ, আলো আর সময় qubit-কে নাড়ায়। কয়েকশো ধাপ পরে প্রায়ই শুধু এলোমেলো থাকে। তাই machine কত ভালো মাপুন।","Whispering a sentence through a row of children. At the end something else comes out.","সারি বেঁধে শিশুদের কানে কানে কথা। শেষে অন্য কিছু বেরোয়।",r`import numpy as np
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, depolarizing_error

def machine(error):
    m = NoiseModel(); m.add_all_qubit_quantum_error(depolarizing_error(error, 2), ["cx"])
    return AerSimulator(noise_model=m, seed_simulator=4)

def agree(pairs, error, shots=20_000):                   # entangled pair, then an even number of CNOTs that should do nothing
    qc = QuantumCircuit(2); qc.h(0); qc.cx(0, 1)
    for _ in range(pairs): qc.cx(0, 1); qc.cx(0, 1)
    qc.measure_all()
    c = machine(error).run(qc, shots=shots).result().get_counts()
    return (c.get("00", 0) + c.get("11", 0) - c.get("01", 0) - c.get("10", 0)) / shots      # 1 perfect, 0 pure chance

print("CNOTs   error 0.1%   error 1%   error 5%")
for pairs in (0, 5, 25, 100): print(f"{1 + 2 * pairs:>5} {agree(pairs, .001):>12.2f} {agree(pairs, .01):>10.2f} {agree(pairs, .05):>10.2f}")

# Make the noise bigger on purpose and calculate back to zero
x, y = np.array([1, 3, 5]), []
for factor in x:                                          # each CNOT becomes 1, 3 or 5: the same task, more noise
    qc = QuantumCircuit(2); qc.h(0)
    for _ in range(factor): qc.cx(0, 1)
    for _ in range(10 * factor): qc.cx(0, 1)
    qc.measure_all(); c = machine(.01).run(qc, shots=50_000).result().get_counts()
    y.append((c.get("00", 0) + c.get("11", 0) - c.get("01", 0) - c.get("10", 0)) / 50_000)
better = np.exp(np.polyval(np.polyfit(x, np.log(y), 1), 0))
print(f"\nmeasured {y[0]:.3f}, with more noise {y[1]:.3f} and {y[2]:.3f} -> calculated for zero noise {better:.3f} (right: 1)")`,"Judging a machine by its number of qubits. A thousand bad ones are worth less than fifty good ones.","Qubit-এর সংখ্যা দিয়ে machine বিচার। হাজার খারাপের চেয়ে পঞ্চাশ ভালো দামি।","What can I do against it today?","আজ এর বিরুদ্ধে কী করতে পারি?","Short circuits, a good translation, and calculating the error out, as shown below.","ছোট circuit, ভালো অনুবাদ, আর নিচের মতো হিসাব করে ভুল বাদ দেওয়া।",{"check": "from quantum_lab import *\npython()"}],
  ],
  adv: [
["Grover: searching faster · Grover: দ্রুত খোঁজা","Finding one entry among a million takes half a million looks. Grover needs about 785. The arrow is turned a little towards the answer each time.","দশ লাখের মধ্যে একটা খুঁজতে গড়ে পাঁচ লাখ বার তাকাতে হয়। Grover-এর লাগে প্রায় 785। তীর প্রতিবার উত্তরের দিকে একটু ঘোরে।","A swing. Many small pushes at the right moment make it go high.","দোলনা। ঠিক সময়ে ছোট ছোট ধাক্কায় উঁচুতে ওঠে।",r`import math
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator
sim = AerSimulator(seed_simulator=1)

def minus_on(qc, bits):                                   # gives exactly this one entry a minus sign
    zeros = [i for i, b in enumerate(reversed(bits)) if b == "0"]
    if zeros: qc.x(zeros)
    qc.h(len(bits) - 1); qc.mcx(list(range(len(bits) - 1)), len(bits) - 1); qc.h(len(bits) - 1)
    if zeros: qc.x(zeros)

def grover(wanted, rounds):
    n = len(wanted); qc = QuantumCircuit(n)
    qc.h(range(n))                                        # all entries equally likely
    for _ in range(rounds):
        minus_on(qc, wanted)                              # the question: is it this one?
        qc.h(range(n)); minus_on(qc, "0" * n); qc.h(range(n))      # mirror all at the average
    qc.measure_all()
    return sim.run(qc, shots=2000).result().get_counts().get(wanted, 0) / 2000

wanted = "1011010"; best = round(math.pi / 4 * math.sqrt(2 ** len(wanted)) - .5)
print(f"{2 ** len(wanted)} entries, best number of rounds: {best}")
for r in (0, 2, 4, 6, best, best + 4, 2 * best): print(f"{r:>3} rounds {grover(wanted, r):>6.1%} {'#' * int(grover(wanted, r) * 40)}")

print("\nentries            normal (average)   Grover")
for n in (10, 20, 40): print(f"{2 ** n:>17,} {2 ** (n - 1):>17,} {math.pi / 4 * 2 ** (n / 2):>10,.0f}")`,"Pushing too often. After the best number of rounds the chance falls again.","বেশিবার ধাক্কা। সেরা সংখ্যার পরে সম্ভাবনা আবার কমে।","Does this break my passwords?","এতে কি আমার password ভাঙে?","It halves the length of a key in effect. AES-256 stays safe, AES-128 becomes weaker. So take the longer one.","কার্যত key-র দৈর্ঘ্য অর্ধেক হয়। AES-256 নিরাপদ থাকে, AES-128 দুর্বল হয়। তাই লম্বাটা নিন।",{"check": "from quantum_lab import *\npython()"}],
["Fourier: finding the rhythm · Fourier: তাল খুঁজে পাওয়া","The quantum Fourier transform finds in a flash how often something repeats. It is the engine of the most famous algorithm.","কোনো কিছু কতবার ফিরে আসে, quantum Fourier transform এক ঝলকে বের করে। সবচেয়ে বিখ্যাত algorithm-এর engine এটা।","A musician hears the notes in a chord. You hear only a sound.","সঙ্গীতজ্ঞ chord-এর ভেতরের স্বর শোনেন। আপনি শোনেন এক শব্দ।",r`import numpy as np
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from qiskit_aer import AerSimulator
sim = AerSimulator(seed_simulator=1)

def qft(n):
    qc = QuantumCircuit(n)
    for i in reversed(range(n)):
        qc.h(i)
        for j in range(i): qc.cp(np.pi / 2 ** (i - j), j, i)          # the further away, the smaller the turn
    for i in range(n // 2): qc.swap(i, n - 1 - i)
    return qc

n = 6; N = 2 ** n
rhythm = np.zeros(N); rhythm[3::8] = 1                                # something every 8 steps, starting at 3
after = np.abs(Statevector(rhythm / np.linalg.norm(rhythm)).evolve(qft(n)).data) ** 2
peaks = [i for i in range(N) if after[i] > .01]
print("peaks at", peaks, "-> rhythm:", N // peaks[1])
print("same as numpy:", np.allclose(after, np.abs(np.fft.ifft(rhythm, norm="ortho") / np.linalg.norm(rhythm)) ** 2))

def measure_turn(turn, digits):                                      # how far does this gate turn? (part of a full circle)
    qc = QuantumCircuit(digits + 1, digits)
    qc.h(range(digits)); qc.x(digits)
    for k in range(digits): qc.cp(2 * np.pi * turn * 2 ** k, k, digits)   # each qubit looks at it twice as long
    qc.compose(qft(digits).inverse(), range(digits), inplace=True)
    qc.measure(range(digits), range(digits))
    c = sim.run(qc, shots=1000).result().get_counts()
    return int(max(c, key=c.get), 2) / 2 ** digits
print("\ntrue turn 0.3141:", [(d, measure_turn(.3141, d)) for d in (3, 5, 8, 11)])
print("gates for 20 qubits:", 20 * 21 // 2, "| a normal FFT of 2^20 numbers:", f"{20 * 2 ** 20:,} steps")`,"Thinking it replaces the normal FFT for your data. Loading data in and reading results out is the bottleneck.","নিজের data-র সাধারণ FFT-র বদলি ভাবা। Data ঢোকানো আর ফল পড়াই আটকে দেয়।","What is phase estimation?","Phase estimation কী?","Measuring how far a gate turns its arrow, bit by bit. It is used in chemistry and in Shor.","একটা gate তীর কতটা ঘোরায়, bit ধরে মাপা। রসায়নে আর Shor-এ লাগে।",{"check": "from quantum_lab import *\npython()"}],
["Shor: taking numbers apart · Shor: সংখ্যা ভাঙা","The safety of many HTTPS keys rests on this: nobody can split a huge number into its factors. A big quantum computer could.","অনেক HTTPS key-র নিরাপত্তা এর উপর: বিশাল সংখ্যাকে কেউ উৎপাদকে ভাঙতে পারে না। বড় quantum computer পারত।","Mixing two colours is easy. Saying afterwards which two they were is hard.","দুই রং মেশানো সহজ। পরে কোন দুটো ছিল বলা কঠিন।",r`from fractions import Fraction
from math import gcd, log2
import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import UnitaryGate
from qiskit.synthesis import synth_qft_full
from qiskit_aer import AerSimulator
sim = AerSimulator(seed_simulator=3)

def times(a, N, power):                                   # the gate "multiply by a, power times, modulo N"
    size = 2 ** N.bit_length(); m = np.zeros((size, size)); f = pow(a, power, N)
    for x in range(size): m[(x * f) % N if x < N else x, x] = 1
    return UnitaryGate(m)

def find_rhythm(a, N, digits=8):
    w = N.bit_length(); qc = QuantumCircuit(digits + w, digits)
    qc.h(range(digits)); qc.x(digits)
    for k in range(digits): qc.append(times(a, N, 2 ** k).control(1), [k, *range(digits, digits + w)])
    qc.append(synth_qft_full(digits, inverse=True).to_gate(), range(digits))
    qc.measure(range(digits), range(digits))
    counts = sim.run(qc.decompose(reps=6), shots=50).result().get_counts()
    for bits in counts:                                    # each shot is a hint: the fraction k / rhythm
        r = Fraction(int(bits, 2), 2 ** digits).limit_denominator(N).denominator
        if pow(a, r, N) == 1: yield r

def split(N):
    for a in range(2, N):
        if gcd(a, N) > 1: continue                         # would be luck, not quantum
        for r in find_rhythm(a, N):
            if r % 2 == 0 and (f := gcd(pow(a, r // 2) - 1, N)) not in (1, N): return a, r, f, N // f
for N in (15, 21):
    a, r, p, q = split(N)
    print(f"{N}: powers of {a} repeat every {r} steps {[pow(a, i, N) for i in range(r + 1)]} -> {N} = {p} x {q}")

print("\nqubits without any error needed for RSA-2048: about", f"{2 * 2048 + 3:,}")
print("steps today, best normal method: about 2^112 | Shor: about", f"2^{log2(2048 ** 3):.0f}")`,"Panic. Today's machines are far too small and make too many errors. But secret data recorded today can be opened later.","আতঙ্ক। আজকের machine অনেক ছোট আর ভুলও বেশি। কিন্তু আজ record করা গোপন data পরে খোলা যেতে পারে।","What do I do now?","এখন কী করব?","Keep software up to date and use TLS 1.3 with the new hybrid keys. More in the project.","Software update রাখুন আর নতুন hybrid key-সহ TLS 1.3 নিন। আরও project-এ।",{"check": "from quantum_lab import *\npython()"}],
["Error correction · Error correction","Many weak qubits together form one strong one. Helpers ask \"are you two equal?\" without looking at the content.","অনেক দুর্বল qubit মিলে এক শক্তটা হয়। সহকারীরা ভেতর না দেখে জিজ্ঞেস করে \"তোমরা দুজন কি এক?\"","Three children carry the same message. If one makes a mistake, the other two outvote him.","তিন শিশু একই খবর নেয়। একজন ভুল করলে বাকি দুজনের ভোট জেতে।",r`import numpy as np
from qiskit import ClassicalRegister, QuantumCircuit, QuantumRegister
from qiskit_aer import AerSimulator
sim, rng = AerSimulator(seed_simulator=1), np.random.default_rng(1)

def protected(angle, broken):
    d, h = QuantumRegister(3), QuantumRegister(2); s, out = ClassicalRegister(2), ClassicalRegister(1)
    qc = QuantumCircuit(d, h, s, out)
    qc.ry(angle, d[0]); qc.cx(d[0], d[1]); qc.cx(d[0], d[2])            # one state spread over three
    if broken is not None: qc.x(d[broken])                              # an accident
    qc.cx(d[0], h[0]); qc.cx(d[1], h[0])                                # helper 0: are 0 and 1 equal?
    qc.cx(d[1], h[1]); qc.cx(d[2], h[1])                                # helper 1: are 1 and 2 equal?
    qc.measure(h, s)
    for value, repair in {1: 0, 3: 1, 2: 2}.items():
        with qc.if_test((s, value)): qc.x(d[repair])
    qc.cx(d[0], d[2]); qc.cx(d[0], d[1]); qc.ry(-angle, d[0]); qc.measure(d[0], out)
    c = sim.run(qc, shots=500).result().get_counts()
    k = max(c, key=c.get); return k.split()[1], sum(n for b, n in c.items() if b.split()[0] == "0") / 500
for b in (None, 0, 1, 2):
    helpers, right = protected(1.1, b); print(f"broken: {b!s:<5} helpers say {helpers}  state saved: {right:.0%}")

def still_wrong(copies, p, tries=200_000): return np.mean((rng.random((tries, copies)) < p).sum(1) > copies // 2)
print("\nerror of one qubit    3 copies    7 copies   15 copies")
for p in (.01, .1, .3, .55): print(f"{p:>18.0%} " + " ".join(f"{still_wrong(c, p):>11.3%}" for c in (3, 7, 15)))`,"Adding more qubits when each one is too bad. Below a certain quality it gets worse, not better.","প্রতি qubit বেশি খারাপ হলে আরও qubit যোগ করা। এক মানের নিচে ভালো না হয়ে খারাপ হয়।","Where do we stand?","আমরা কোথায়?","Several groups have shown that errors fall when the code grows. Useful machines need many thousand physical qubits.","কয়েক দল দেখিয়েছে code বাড়লে ভুল কমে। কাজের machine-এ হাজার হাজার physical qubit লাগে।",{"check": "from quantum_lab import *\npython()"}],
["Quantum and classical hand in hand · Quantum ও classical হাতে হাত","Today's machines manage only short circuits. So a normal computer turns the knobs, and the quantum part only measures. Called VQE.","আজকের machine শুধু ছোট circuit পারে। তাই সাধারণ computer knob ঘোরায়, quantum অংশ শুধু মাপে। নাম VQE।","Tuning a radio. You turn, you listen, you turn again.","Radio মেলানো। ঘোরান, শোনেন, আবার ঘোরান।",r`import numpy as np
from qiskit import QuantumCircuit
from qiskit.primitives import StatevectorEstimator
from qiskit.quantum_info import SparsePauliOp
from scipy.optimize import minimize

# Energy of a hydrogen molecule at its normal distance, written as a sum of measurements (literature values)
H2 = SparsePauliOp.from_list([("II", -1.052373), ("IZ", .397937), ("ZI", -.397937), ("ZZ", -.011280), ("XX", .180931)])
exact = min(np.linalg.eigvalsh(H2.to_matrix()))

def circuit(a):                                           # two knobs that matter, few gates
    qc = QuantumCircuit(2); qc.ry(a[0], 0); qc.ry(a[1], 1); qc.cx(1, 0); qc.ry(a[2], 0); return qc
machine, tries = StatevectorEstimator(), []
def energy(a):
    e = float(machine.run([(circuit(a), H2)]).result()[0].data.evs); tries.append(e); return e

r = minimize(energy, [0.1, 0.1, 0.1], method="COBYLA", options={"rhobeg": .8, "tol": 1e-6})
for i in (0, 5, 15, 30, len(tries) - 1): print(f"try {i:>3}: {min(tries[:i + 1]):.5f}")
print(f"exact:   {exact:.5f}  difference {abs(r.fun - exact):.1e}  (chemists need 1.6e-3)")
print("the circuit has", dict(circuit(r.x).count_ops()), "only")`,"Expecting an advantage for small tasks. A laptop calculates this molecule in a millisecond. We learn the method.","ছোট কাজে সুবিধা আশা করা। Laptop এই অণু এক মিলিসেকেন্ডে হিসাব করে। আমরা পদ্ধতি শিখি।","What is it for?","কী কাজে?","The energy of molecules, material research, and as a pattern for planning tasks (next lessons).","অণুর শক্তি, পদার্থ গবেষণা, আর planning কাজের নকশা (পরের lesson)।",{"check": "from quantum_lab import *\npython()"}],
  ],
  job: [
["Project: two rooms without quarrels · Project: ঝগড়াহীন দুই ঘর","Eight people, twelve quarrels, two rooms. Three ways to the best split, one of them with qubits. The same task exists for radio masts, chips and exam halls.","আট মানুষ, বারো ঝগড়া, দুই ঘর। সেরা ভাগের তিন পথ, একটা qubit দিয়ে। Radio tower, chip আর পরীক্ষার হলেও একই কাজ।","A teacher who sets up two classes so that quarrelling children are apart.","শিক্ষক দুই class সাজান যেন ঝগড়াটে শিশুরা আলাদা থাকে।",r`# === planner.py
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
    for room in "01": print(f"Room {int(room) + 1}:", ", ".join(p for p, r in zip(PEOPLE, rooms) if r == room))`,"Showing only the quantum result. Always put the simple method beside it, otherwise the number says nothing.","শুধু quantum ফল দেখানো। পাশে সব সময় সহজ পদ্ধতি রাখুন, না হলে সংখ্যার মানে নেই।","How does a quarrel become a gate?","ঝগড়া gate হয় কীভাবে?","Each quarrel turns the arrows a little if both people sit in different rooms. The mixing then makes such splits more likely.","দুজন আলাদা ঘরে থাকলে প্রতি ঝগড়া তীর একটু ঘোরায়। তারপর মেশানোয় এমন ভাগ বেশি সম্ভাব্য হয়।",{"note": ["The full project is on GitHub in samples/quantum-planner.", "পুরো project GitHub-এ samples/quantum-planner-এ।"], "check": "from quantum_lab import *\nsample(\"python planner.py\")"}],
["Project: the honest comparison · Project: সৎ তুলনা","More people, a machine with errors, and four tests. That is how you find out whether an advantage is real.","আরও মানুষ, ভুল করা machine, আর চার test। সুবিধা সত্যি কি না এভাবেই জানা যায়।","A new medicine is tested against the old one, not against nothing.","নতুন ওষুধ পুরোনোটার সাথে তুলনা হয়, কিছু না খাওয়ার সাথে নয়।",r`# === compare.py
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
# === test_planner.py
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
    assert abs(p.average(c, p.QUARRELS) - 12) < .5`,"Comparing with trying everything. Nobody does that in practice.","\"সব চেষ্টা\"-র সাথে তুলনা। বাস্তবে কেউ তা করে না।","So is it useless today?","তাহলে আজ কি অকাজের?","For this task yes. The knowledge is not: companies already look for people who can judge such offers calmly.","এই কাজে হ্যাঁ। জ্ঞানটা নয়: company এখনই এমন মানুষ খোঁজে যারা এসব প্রস্তাব শান্ত মাথায় বিচার করতে পারে।",{"check": "from quantum_lab import *\nsample(\"python compare.py\", \"pytest\")"}],
["Project: keys for the time after · Project: পরের সময়ের key","Data that must stay secret for ten years needs new keys today. ML-KEM is the new standard. One combines it with the old method.","দশ বছর গোপন থাকতে হবে এমন data-র আজই নতুন key লাগে। ML-KEM নতুন standard। পুরোনো পদ্ধতির সাথে মিলিয়ে নেওয়া হয়।","Two different locks on one door. The thief must be able to open both.","এক দরজায় দুই আলাদা তালা। চোরকে দুটোই খুলতে হবে।",r`import datetime as dt, os
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import mldsa, mlkem
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

mix = lambda old, new: HKDF(hashes.SHA256(), 32, None, b"lesson hybrid v1").derive(old + new)
# Server: two public keys
s_old, s_new = X25519PrivateKey.generate(), mlkem.MLKEM768PrivateKey.generate()
# Browser: one answer for each of them
c_old = X25519PrivateKey.generate(); secret_new, capsule = s_new.public_key().encapsulate()
browser = mix(c_old.exchange(s_old.public_key()), secret_new)
server = mix(s_old.exchange(c_old.public_key()), s_new.decapsulate(capsule))
nonce = os.urandom(12); box = AESGCM(browser).encrypt(nonce, "salary list 2026".encode(), None)
print("same key on both sides:", browser == server, "|", AESGCM(server).decrypt(nonce, box, None).decode())
print("size on the line: old", len(c_old.public_key().public_bytes_raw()), "bytes, new", len(capsule), "bytes")
sign = mldsa.MLDSA65PrivateKey.generate(); print("new signature:", len(sign.sign(b"invoice")), "bytes, the old one (Ed25519) has 64")

# The plan for a company: what first?
systems = [("Website TLS 1.2", "RSA-2048", 1, True), ("Patient archive", "RSA-2048", 30, True), ("Backups", "AES-256", 10, False),
           ("Login tokens", "ES256", 0, True), ("Contract signatures", "RSA-3072", 15, True), ("Old VPN", "DH-2048", 5, True)]
WEAK = ("RSA", "ES", "DH", "EC")                          # broken by Shor
def urgency(name, algo, years, outside, change=3, machine_in=10):       # Mosca: secrecy + time to change > time until the machine
    if not algo.startswith(WEAK): return 0, "fine, keep AES-256"
    late = years + change - machine_in
    return (late if late > 0 else 0) + 1, "start NOW" if late > 0 else "with the next update"
for s in sorted(systems, key=lambda s: -urgency(*s)[0]): print(f"{s[0]:<21} {s[1]:<9} secret for {s[2]:>2} years  {urgency(*s)[1]}")`,"Waiting until the big machine exists. Letters collected today are opened then.","বড় machine আসা পর্যন্ত অপেক্ষা। আজ জমানো চিঠি তখন খোলা হবে।","Is it a quantum program?","এটা কি quantum program?","No, normal mathematics on normal computers. Your browser probably already uses it with TLS 1.3.","না, সাধারণ computer-এ সাধারণ গণিত। আপনার browser সম্ভবত TLS 1.3-তে এখনই ব্যবহার করে।",{"check": "from quantum_lab import *\npython()"}],
["Interview, and reading the news · Interview, আর খবর পড়া","Where quantum computers help, where they do not, and five questions for every headline.","Quantum computer কোথায় কাজে আসে, কোথায় না, আর প্রতি শিরোনামের জন্য পাঁচ প্রশ্ন।","A map with white spots. Honest maps show them.","সাদা দাগসহ মানচিত্র। সৎ মানচিত্র সেগুলো দেখায়।",r`good = {"Simulating molecules and materials": "large gain expected", "Taking big numbers apart (Shor)": "large gain, needs error correction",
        "Unsorted search (Grover)": "square root, often eaten up by overhead", "Planning and optimisation": "open, no proof so far",
        "Machine learning on normal data": "mostly no advantage so far", "Databases, websites, Excel": "none"}
for task, gain in good.items(): print(f"{task:<37} {gain}")

def headline(better_than_best_classical, useful_task, errors_named, repeatable_by_others, cost_of_loading_counted):
    points = sum(locals().values()); return f"{points}/5 " + ("take it seriously" if points >= 4 else "read the paper first" if points >= 2 else "advertising")
print("\n'1000 times faster than a supercomputer':", headline(True, False, True, True, False))
print("'Our quantum AI predicts shares':         ", headline(False, True, False, False, False))

for q, a in {
    "What is a qubit in one sentence?": "an arrow of two numbers, its squares are the chances",
    "Superposition or a mixture?": "H after H gives 0 again, a mixture stays chance",
    "Why no copies?": "all gates are linear, a copy machine would not be",
    "What is decoherence?": "the surroundings look, and the state is lost",
    "Physical or logical qubit?": "real and faulty / made of many, corrected",
    "Which keys does Shor break?": "RSA, DH, elliptic curves. Not AES-256, not SHA-256"}.items(): print(f"\n{q}\n  {a}")`,"\"Quantum computers replace normal ones.\" They become a special chip for a few tasks, like a graphics card.","\"Quantum computer সাধারণটার জায়গা নেবে।\" কিছু কাজের বিশেষ chip হবে, graphics card-এর মতো।","How do I get into the field?","এই ক্ষেত্রে ঢুকব কীভাবে?","Python and linear algebra, IBM's free courses, small contributions to Qiskit or PennyLane, then a master's or a research job.","Python আর linear algebra, IBM-এর বিনা পয়সার course, Qiskit বা PennyLane-এ ছোট অবদান, তারপর master's বা গবেষণার চাকরি।",{}],
  ],
};
