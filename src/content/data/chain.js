const r = String.raw;
export default {
  basic: [
["A chain of fingerprints · আঙুলছাপের শিকল","Each block holds the fingerprint of the one before. Change an old page and every later fingerprint is wrong.","প্রতি block-এ আগেরটার আঙুলছাপ থাকে। পুরোনো পাতা বদলালে পরের সব ছাপ ভুল হয়ে যায়।","A diary in which each page begins with the last sentence of the page before.","ডায়েরি, যার প্রতি পাতা শুরু হয় আগের পাতার শেষ বাক্য দিয়ে।",r`import hashlib, json

def fingerprint(block): return hashlib.sha256(json.dumps(block, sort_keys=True).encode()).hexdigest()

class Chain:
    def __init__(self): self.blocks = [{"number": 0, "before": "0" * 64, "data": "start"}]
    def add(self, data): self.blocks.append({"number": len(self.blocks), "before": fingerprint(self.blocks[-1]), "data": data})
    def first_mistake(self):
        for old, new in zip(self.blocks, self.blocks[1:]):
            if new["before"] != fingerprint(old): return old["number"]

c = Chain()
for d in ["Asha pays Babul 50", "Babul pays Chan 20", "Chan pays Asha 5"]: c.add(d)
for b in c.blocks: print(b["number"], b["before"][:8], "->", fingerprint(b)[:8], b["data"])
print("mistake at:", c.first_mistake())

c.blocks[1]["data"] = "Asha pays Babul 5000"
print("after the forgery, mistake at:", c.first_mistake())

print(hashlib.sha256(b"rice").hexdigest()[:16], hashlib.sha256(b"Rice").hexdigest()[:16], "<- one letter, all different")`,"Thinking a blockchain hides data. Everybody can read everything. It only prevents secret changes.","Blockchain data লুকায় ভাবা। সবাই সব পড়তে পারে। এটা শুধু গোপন বদল ঠেকায়।","Do I need a blockchain for my shop?","আমার দোকানে blockchain লাগবে?","Probably not. A database is faster and cheaper. A chain helps when several parties do not trust each other and nobody shall be the boss.","সম্ভবত না। Database দ্রুত আর সস্তা। কয়েক পক্ষ একে অন্যকে বিশ্বাস না করলে আর কেউ boss না হলে chain কাজে আসে।",{}],
["Mining: making forgery expensive · Mining: জালিয়াতি দামি করা","A block counts only if its fingerprint begins with many zeros. You find such a number only by trying. Checking takes one moment.","ছাপ অনেক শূন্য দিয়ে শুরু হলে তবেই block গোনা হয়। এমন সংখ্যা শুধু চেষ্টা করেই মেলে। যাচাই এক মুহূর্তের।","A lottery with a million tickets. Winning is hard, but everybody sees at once whether a ticket has won.","দশ লাখ টিকিটের lottery। জেতা কঠিন, কিন্তু টিকিট জিতেছে কি না সবাই সাথে সাথে দেখে।",r`import hashlib

def mine(before, data, zeros):
    nonce = 0
    while not (h := hashlib.sha256(f"{before}{data}{nonce}".encode()).hexdigest()).startswith("0" * zeros): nonce += 1
    return nonce, h

for zeros in range(1, 6):
    nonce, h = mine("", "Asha pays Babul 50", zeros)
    print(f"{zeros} zeros: {nonce + 1:>9,} tries (on average {16 ** zeros:>9,})  {h[:14]}...")

def p_catch_up(q, z):                                   # chance that an attacker with share q makes up z blocks (Bitcoin paper)
    from math import exp, factorial
    if q >= .5: return 1.0
    lam = z * q / (1 - q)
    return 1 - sum(lam ** k * exp(-lam) / factorial(k) * (1 - (q / (1 - q)) ** (z - k)) for k in range(z + 1))
print("\nAttacker owns   after 1 block   after 6 blocks")
for q in (.1, .3, .45, .51): print(f"{q:>10.0%} {p_catch_up(q, 1):>15.1%} {p_catch_up(q, 6):>15.2%}")`,"Believing miners solve useful problems. They only guess. That is exactly what costs so much power.","Miner কাজের অঙ্ক কষে ভাবা। তারা শুধু আন্দাজ করে। এতেই এত বিদ্যুৎ লাগে।","Does every chain do this?","সব chain কি এটা করে?","No. Ethereum has used proof of stake since 2022 and needs over 99 percent less energy.","না। Ethereum 2022 থেকে proof of stake ব্যবহার করে, 99 ভাগেরও কম শক্তি লাগে।",{}],
["Wallets: a key, not a purse · Wallet: থলি নয়, চাবি","A wallet holds no coins. It holds a private key. With it you sign, and everybody can check it with your address.","Wallet-এ কোনো coin নেই। আছে private key। তা দিয়ে সই করেন, আর address দিয়ে সবাই যাচাই করে।","A stamp that only you own. The account book lies open, but only your stamp can move your line.","শুধু আপনার একটা সিল। হিসাবের খাতা খোলা, কিন্তু আপনার লাইন নড়ে শুধু আপনার সিলে।",r`import hashlib, json
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec

ECDSA = ec.ECDSA(hashes.SHA256())
class Wallet:
    def __init__(self, seed):                              # a real wallet makes the key by pure chance
        self.key = ec.derive_private_key(int.from_bytes(hashlib.sha256(seed.encode()).digest()), ec.SECP256K1())
        self.public = self.key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.CompressedPoint)
        self.address = "0x" + hashlib.sha256(self.public).hexdigest()[-40:]
    def pay(self, to, coins, number):
        t = {"from": self.address, "to": to, "coins": coins, "number": number}
        return t | {"public": self.public.hex(), "sign": self.key.sign(json.dumps(t, sort_keys=True).encode(), ECDSA).hex()}

def valid(t, balance, used):
    body = {k: t[k] for k in ("from", "to", "coins", "number")}
    if "0x" + hashlib.sha256(bytes.fromhex(t["public"])).hexdigest()[-40:] != t["from"]: return "key does not fit the address"
    try: ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256K1(), bytes.fromhex(t["public"])).verify(bytes.fromhex(t["sign"]), json.dumps(body, sort_keys=True).encode(), ECDSA)
    except InvalidSignature: return "signature is wrong"
    if t["number"] != used.get(t["from"], 0): return "already used"
    if balance.get(t["from"], 0) < t["coins"]: return "not enough coins"
    return "ok"

asha, babul = Wallet("only for this lesson 1"), Wallet("only for this lesson 2")
balance, used = {asha.address: 100}, {}
t = asha.pay(babul.address, 30, 0)
print(asha.address, "->", babul.address[:10] + "...")
print("Asha pays 30:          ", valid(t, balance, used))
print("somebody writes 90:    ", valid(t | {"coins": 90}, balance, used))
print("Babul in Asha's name:  ", valid(babul.pay(babul.address, 90, 0) | {"from": asha.address}, balance, used))
used[asha.address] = 1
print("same payment again:    ", valid(t, balance, used))
print("more than she has:     ", valid(asha.pay(babul.address, 900, 1), balance, used))`,"Typing the 12 words into a website or giving them to \"support\". Whoever has the words has everything, for ever.","12 শব্দ কোনো website-এ লেখা বা \"support\"-কে দেওয়া। শব্দ যার, চিরকালের জন্য সব তার।","What if I lose the key?","Key হারালে?","Then the money is lost. There is no \"forgot password\". That is why larger sums need several keys.","তাহলে টাকা শেষ। \"Forgot password\" নেই। তাই বড় অঙ্কে কয়েকটা key লাগে।",{"check": "from sec_lab import *\npython()"}],
["Merkle trees: proof without the whole list · Merkle tree: পুরো তালিকা ছাড়া প্রমাণ","A thousand entries, one fingerprint on top. With only ten small numbers you prove that yours is among them.","হাজার লেখা, উপরে এক ছাপ। মাত্র দশ ছোট সংখ্যায় প্রমাণ হয় আপনারটা ভেতরে আছে।","A family tree. To prove that you belong, you need only your line of ancestors, not all cousins.","বংশতালিকা। আপনি পরিবারের কি না প্রমাণে শুধু নিজের পূর্বপুরুষের সারি লাগে, সব ভাইবোন নয়।",r`import hashlib
H = lambda mark, *parts: hashlib.sha256(mark + b"".join(parts)).digest()
leaf, node = (lambda x: H(b"\0", x.encode())), (lambda a, b: H(b"\1", a, b))

def levels(items):
    rows = [[leaf(x) for x in items]]
    while len(rows[-1]) > 1:
        r = rows[-1]
        rows.append([node(r[i], r[i + 1]) if i + 1 < len(r) else r[i] for i in range(0, len(r), 2)])
    return rows
def proof(rows, i):
    way = []
    for r in rows[:-1]:
        j = i ^ 1                                       # my neighbour: 6 <-> 7
        if j < len(r): way.append(("left" if j < i else "right", r[j]))
        i //= 2
    return way
def check(item, way, root):
    h = leaf(item)
    for side, other in way: h = node(other, h) if side == "left" else node(h, other)
    return h == root

certificates = [f"RUET {year} number {n}" for year in range(2020, 2027) for n in range(150)]
rows = levels(certificates); root = rows[-1][0]
mine = "RUET 2024 number 77"
way = proof(rows, certificates.index(mine))
print(len(certificates), "certificates, one fingerprint:", root.hex()[:16])
print("proof:", len(way), "small numbers,", len(way) * 32, "bytes")
print("genuine:", check(mine, way, root), "| forged:", check("RUET 2024 number 777", way, root))`,"Hashing leaves and inner nodes in the same way. Then somebody can pass off a node as a leaf. Put a mark in front.","পাতা আর ভেতরের node একইভাবে hash করা। তখন node-কে পাতা বলে চালানো যায়। সামনে চিহ্ন দিন।","Where is it used outside of blockchains?","Blockchain-এর বাইরে কোথায় লাগে?","In Git, in backups, and in the public lists of all HTTPS certificates.","Git-এ, backup-এ, আর সব HTTPS certificate-এর public তালিকায়।",{}],
["How strangers agree · অচেনারা কীভাবে একমত হয়","Thousands of computers hold the same book. The rule \"the longest valid chain counts\" or votes with a deposit bring them together.","হাজার computer একই খাতা রাখে। \"সবচেয়ে লম্বা বৈধ শিকলই গোনা\" বা জামানতসহ ভোট তাদের একমত করে।","A village without a mayor. Whoever lies in the vote loses the cow he has pledged.","মেয়রহীন গ্রাম। ভোটে মিথ্যা বললে বন্ধক রাখা গরু যায়।",r`import random
rnd = random.Random(4)

def pow_race(nodes=6, minutes=300, delay=.15):           # two find a block at nearly the same time: a fork
    chains, forks = {n: ["start"] for n in range(nodes)}, 0
    for m in range(minutes):
        if rnd.random() < .1:                              # somebody finds a block
            n = rnd.randrange(nodes); base = chains[n]
            new = base + [f"{m}:{n}"]
            if rnd.random() < delay: k = (n + 1) % nodes; chains[k] = base + [f"{m}:{k}"]; forks += 1
            chains[n] = new
        best = max(chains.values(), key=len)
        for k in chains:
            if len(chains[k]) < len(best): chains[k] = best     # the longer one wins, the shorter one is thrown away
    return len(best) - 1, forks, len({c[-1] for c in chains.values()})
blocks, forks, versions = pow_race()
print(f"proof of work: {blocks} blocks, {forks} short quarrels, versions at the end: {versions}")

stake = {"Asha": 32, "Babul": 64, "Chan": 32, "Liar": 32}
def choose(): return rnd.choices(list(stake), stake.values())[0]
count = {n: 0 for n in stake}
for _ in range(10_000): count[choose()] += 1
print("proof of stake, who writes a block:", {n: f"{c / 100:.0f}%" for n, c in count.items()})

votes = {n: {"A"} for n in stake}; votes["Liar"] = {"A", "B"}                       # votes for two versions at once
for n, v in votes.items():
    if len(v) > 1: print(f"{n} voted twice: loses {stake[n] // 2} of {stake[n]} coins"); stake[n] //= 2
yes = sum(stake[n] for n, v in votes.items() if v == {"A"}); total = sum(stake.values())
print(f"{yes / total:.0%} say A:", "final, nobody can take it back" if yes * 3 >= total * 2 else "keep voting")`,"Seeing a payment and handing over the goods at once. Another branch may still win. Wait for confirmations.","Payment দেখেই মাল দিয়ে দেওয়া। অন্য শাখা জিততে পারে। নিশ্চিত হওয়া পর্যন্ত থামুন।","What is finality?","Finality কী?","The point from which a block can no longer be taken back. In Ethereum that takes some minutes.","যে মুহূর্ত থেকে block আর ফেরানো যায় না। Ethereum-এ কয়েক মিনিট লাগে।",{}],
  ],
  mid: [
["Your first smart contract · প্রথম smart contract","A small program that lives on the chain. Everybody can call it, nobody can change it afterwards. The language is Solidity.","Chain-এ থাকা ছোট program। সবাই ডাকতে পারে, পরে কেউ বদলাতে পারে না। ভাষা Solidity।","A drinks machine in the street. Coin in, drink out, without a seller.","রাস্তার পানীয়ের machine। Coin দিন, পানীয় নিন, বিক্রেতা ছাড়া।",r`// === contracts/Guestbook.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Guestbook {
    struct Entry { address who; uint64 time; string text; }

    Entry[] public entries;
    address public immutable owner;

    event Written(address indexed who, string text);
    error TooLong(uint256 max);

    constructor() { owner = msg.sender; }

    function write(string calldata text) external {
        require(bytes(text).length <= 60, TooLong(60));
        entries.push(Entry(msg.sender, uint64(block.timestamp), text));
        emit Written(msg.sender, text);
    }

    function count() external view returns (uint256) { return entries.length; }
}

// === scripts/try.js
import { network } from "hardhat";

const { ethers } = await network.create();
const [asha, babul] = await ethers.getSigners();              // invented people with invented coins

const book = await ethers.deployContract("Guestbook");
console.log("lives at an address:", ethers.isAddress(await book.getAddress()));

await book.write("Hello from Asha");
const receipt = await (await book.connect(babul).write("Babul was here")).wait();
console.log("entries:", await book.count(), "| second:", (await book.entries(1)).text);
console.log("written by Babul:", (await book.entries(1)).who === babul.address, "| gas used:", receipt.gasUsed > 40_000n ? "over 40000" : "little");

try { await book.write("x".repeat(100)); } catch (e) { console.log("refused:", /TooLong\(\d+\)/.exec(e.message)[0]); }`,"Storing secrets in a private variable. \"private\" only means: other contracts cannot read it. People can.","private variable-এ গোপন কথা। private মানে শুধু অন্য contract পড়তে পারে না। মানুষ পারে।","Do I need real money to learn?","শিখতে আসল টাকা লাগে?","No. Hardhat plays a whole chain on your computer, with invented coins. Before trading with real crypto money read the law of your country; in Bangladesh the central bank does not allow it.","না। Hardhat আপনার computer-এ বানানো coin দিয়ে পুরো chain চালায়। আসল crypto লেনদেনের আগে নিজের দেশের আইন পড়ুন; বাংলাদেশে কেন্দ্রীয় bank এর অনুমতি দেয় না।",{"lang": "javascript", "noTry": 1, "note": ["Start: mkdir chain, cd chain, npx hardhat --init. Contracts go into contracts, scripts into scripts.", "শুরু: mkdir chain, cd chain, npx hardhat --init। Contract যায় contracts-এ, script যায় scripts-এ।"], "check": "from chain_lab import *\nscript()"}],
["Data and rights · Data ও অধিকার","mapping is the dictionary, struct a form, modifier a door guard. Everything you store costs money for ever.","mapping হলো অভিধান, struct একটা form, modifier দরজার পাহারা। যা রাখবেন তার জন্য টাকা লাগে।","Lockers in a station. Each one has a number, and the clerk looks at your card first.","স্টেশনের locker। প্রতিটায় number, আর কর্মী আগে card দেখে।",r`// === contracts/Certificates.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

/// A university stores fingerprints of certificates. No names on the chain.
contract Certificates {
    enum State { Unknown, Valid, Withdrawn }
    struct Certificate { State state; uint40 issued; address by; }

    address public owner;
    mapping(address => bool) public office;
    mapping(bytes32 => Certificate) private list;

    event Issued(bytes32 indexed print, address indexed by);
    event Withdrawn(bytes32 indexed print, string why);
    error NotAllowed(); error AlreadyThere(); error NotValid();

    modifier onlyOffice() { require(office[msg.sender], NotAllowed()); _; }

    constructor() { owner = msg.sender; office[msg.sender] = true; }

    function setOffice(address who, bool yes) external { require(msg.sender == owner, NotAllowed()); office[who] = yes; }

    function issue(bytes32[] calldata prints) external onlyOffice {
        for (uint256 i; i < prints.length; ++i) {
            require(list[prints[i]].state == State.Unknown, AlreadyThere());
            list[prints[i]] = Certificate(State.Valid, uint40(block.timestamp), msg.sender);
            emit Issued(prints[i], msg.sender);
        }
    }

    function withdraw(bytes32 print, string calldata why) external onlyOffice {
        require(list[print].state == State.Valid, NotValid());
        list[print].state = State.Withdrawn;
        emit Withdrawn(print, why);
    }

    function check(bytes32 print) external view returns (State state, uint40 issued) {
        Certificate storage c = list[print];
        return (c.state, c.issued);
    }
}

// === scripts/try.js
import { network } from "hardhat";

const { ethers } = await network.create();
const [ruet, clerk, stranger] = await ethers.getSigners();
const c = await ethers.deployContract("Certificates");

const salt = ethers.id("only the owner of the certificate gets this");       // otherwise names could be guessed
const print = (text) => ethers.solidityPackedKeccak256(["string", "bytes32"], [text, salt]);
const words = ["unknown", "valid", "withdrawn"];
const ask = async (text) => words[Number((await c.check(print(text))).state)];
const no = async (p) => { try { await p; return "worked"; } catch (e) { return "refused: " + /'(\w+)\(/.exec(e.message)?.[1]; } };

await c.setOffice(clerk.address, true);
await c.connect(clerk).issue([print("Asha, BSc CSE, 2024"), print("Babul, BSc CSE, 2024")]);
console.log("Asha, BSc:", await ask("Asha, BSc CSE, 2024"), "| Asha, PhD:", await ask("Asha, PhD CSE, 2024"));
console.log("a stranger issues one:", await no(c.connect(stranger).issue([print("Me, PhD")])));
console.log("twice the same:       ", await no(c.issue([print("Asha, BSc CSE, 2024")])));
await c.withdraw(print("Babul, BSc CSE, 2024"), "error in the exam list");
console.log("Babul:", await ask("Babul, BSc CSE, 2024"));`,"Looping over a list that grows without end. One day it costs more gas than a block has room for, and the function is dead.","অন্তহীন বাড়া তালিকায় loop। একদিন block-এর জায়গার চেয়ে বেশি gas লাগে, আর function মরে যায়।","How do I delete something on the chain?","Chain-এ কিছু মুছব কীভাবে?","delete sets it to zero for the future. The past stays readable, so never write personal data there.","delete ভবিষ্যতের জন্য শূন্য করে। অতীত পড়া যায়, তাই ব্যক্তিগত data কখনো লিখবেন না।",{"lang": "javascript", "noTry": 1, "check": "from chain_lab import *\nscript()"}],
["Money in contracts, safely · Contract-এ টাকা, নিরাপদে","payable functions receive coins. When paying out hold the order: check, write down, then send.","payable function coin নেয়। দেওয়ার সময় ক্রম: যাচাই, লেখা, তারপর পাঠানো।","A cashier who first crosses out your line and then hands over the money. Not the other way round.","Cashier আগে আপনার লাইন কাটে, তারপর টাকা দেয়। উল্টোটা নয়।",r`// === contracts/SavingsBox.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SavingsBox is ReentrancyGuard {
    mapping(address => uint256) public saved;
    error Nothing(); error NotSent();

    receive() external payable { saved[msg.sender] += msg.value; }

    function takeAll() external nonReentrant {
        uint256 amount = saved[msg.sender];                          // 1 check
        require(amount > 0, Nothing());
        saved[msg.sender] = 0;                                       // 2 write down
        (bool ok, ) = msg.sender.call{value: amount}("");            // 3 send, always last
        require(ok, NotSent());
    }
}

// === contracts/Greedy.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {SavingsBox} from "./SavingsBox.sol";

/// Our test: a receiver that asks a second time while it is being paid.
contract Greedy {
    SavingsBox box; uint256 public secondTries;
    constructor(SavingsBox b) payable { box = b; (bool ok, ) = address(b).call{value: msg.value}(""); require(ok); }
    function go() external { box.takeAll(); }
    receive() external payable { ++secondTries; try box.takeAll() {} catch {} }
}

// === scripts/try.js
import { network } from "hardhat";

const { ethers } = await network.create();
const eth = (n) => ethers.parseEther(String(n)), show = (x) => ethers.formatEther(x);
const [asha] = await ethers.getSigners();
const box = await ethers.deployContract("SavingsBox"), at = await box.getAddress();
const inBox = async () => show(await ethers.provider.getBalance(at));

await asha.sendTransaction({ to: at, value: eth(5) });
const greedy = await ethers.deployContract("Greedy", [at], { value: eth(1) });
console.log("in the box:", await inBox());

await greedy.go();
console.log("greedy asked again", await greedy.secondTries(), "time, box now:", await inBox(), "(Asha's 5 are safe)");
await box.takeAll();
console.log("Asha took hers, box now:", await inBox());
try { await box.takeAll(); } catch (e) { console.log("again:", /Nothing/.exec(e.message)[0]); }`,"Sending first and writing down afterwards. The receiver can call again in between. In 2016 a fund lost 60 million dollars like that.","আগে পাঠানো, পরে লেখা। প্রাপক মাঝখানে আবার ডাকতে পারে। 2016-তে এভাবে এক fund 60 million dollar হারায়।","Why does everybody fetch his money himself?","সবাই নিজের টাকা নিজে নেয় কেন?","If the contract sends to all in a loop, one receiver who refuses blocks everybody.","Contract loop-এ সবাইকে পাঠালে একজনের আপত্তিতে সবাই আটকে যায়।",{"lang": "javascript", "noTry": 1, "check": "from chain_lab import *\nscript()"}],
["Your own token (ERC-20) · নিজের token (ERC-20)","ERC-20 is a common form: balance, transfer, allowance. That is why each wallet can show your token at once.","ERC-20 এক সাধারণ নিয়ম: balance, transfer, allowance। তাই সব wallet সাথে সাথে আপনার token দেখায়।","Voucher coins of a fair. All stands accept them, because they all have the same size.","মেলার voucher coin। এক মাপের বলে সব দোকান নেয়।",r`// === contracts/LoyaltyPoints.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

/// Points of several shops: collect in one, spend in the other.
contract LoyaltyPoints is ERC20, ERC20Permit, AccessControl {
    bytes32 public constant SHOP = keccak256("SHOP");
    uint256 public constant MAX = 1_000_000;
    error TooMany();

    constructor() ERC20("Bazar Points", "BZP") ERC20Permit("Bazar Points") { _grantRole(DEFAULT_ADMIN_ROLE, msg.sender); }

    function decimals() public pure override returns (uint8) { return 0; }

    function reward(address customer, uint256 points) external onlyRole(SHOP) {
        require(totalSupply() + points <= MAX, TooMany());
        _mint(customer, points);
    }

    function spend(address customer, uint256 points) external onlyRole(SHOP) {
        _spendAllowance(customer, msg.sender, points);               // the customer must have allowed it
        _burn(customer, points);
    }
}

// === scripts/try.js
import { network } from "hardhat";

const { ethers } = await network.create();
const [market, bakery, bookshop, asha, babul] = await ethers.getSigners();
const p = await ethers.deployContract("LoyaltyPoints");
const no = async (x) => { try { await x; return "worked"; } catch (e) { return "refused, " + /'(\w+)\(/.exec(e.message)?.[1]; } };
for (const shop of [bakery, bookshop]) await p.grantRole(await p.SHOP(), shop.address);

await p.connect(bakery).reward(asha.address, 120);
await p.connect(asha).transfer(babul.address, 20);
console.log(await p.symbol(), "Asha:", await p.balanceOf(asha), "Babul:", await p.balanceOf(babul));

console.log("bookshop takes 50 without asking:", await no(p.connect(bookshop).spend(asha.address, 50)));
await p.connect(asha).approve(bookshop.address, 50);
console.log("after Asha allowed 50:           ", await no(p.connect(bookshop).spend(asha.address, 50)));
console.log("Babul makes his own points:      ", await no(p.connect(babul).reward(babul.address, 9999)));
console.log("Asha:", await p.balanceOf(asha), "| all points:", await p.totalSupply());`,"Writing the code of the token yourself. Take OpenZeppelin, it has been checked by thousands.","Token-এর code নিজে লেখা। OpenZeppelin নিন, হাজার মানুষ যাচাই করেছে।","Is a token worth money?","Token-এর কি দাম আছে?","Not by itself. Anybody makes one in five minutes. Be careful with everyone who promises profit.","নিজে থেকে না। পাঁচ মিনিটে যে কেউ বানায়। লাভের কথা দেয় এমন সবার থেকে সাবধান।",{"lang": "javascript", "noTry": 1, "check": "from chain_lab import *\nscript()"}],
["NFTs: one of a kind · NFT: একটাই","In ERC-721 each token has its own number and exactly one owner: tickets, certificates, land papers, warranty.","ERC-721-এ প্রতি token-এর নিজের number আর ঠিক এক মালিক: টিকিট, certificate, জমির কাগজ, warranty।","A cinema ticket for row 5, seat 7. Two people cannot sit there.","5 সারি 7 আসনের cinema টিকিট। দুজন বসতে পারে না।",r`// === contracts/ConcertTicket.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

contract ConcertTicket is ERC721, Ownable {
    uint256 public constant SEATS = 100;
    uint256 public constant PRICE = 0.01 ether;
    uint256 public sold;
    mapping(uint256 => bool) public used;
    mapping(uint256 => uint256) public resalePrice;                       // 0: not for sale
    mapping(address => uint256) public credit;
    error WrongPrice(); error SoldOut(); error NotYours(); error AlreadyUsed(); error TooExpensive();

    constructor() ERC721("Concert in Dhaka", "CIDK") Ownable(msg.sender) {}

    function buy() external payable returns (uint256 seat) {
        require(msg.value == PRICE, WrongPrice());
        require(sold < SEATS, SoldOut());
        seat = ++sold;
        credit[owner()] += msg.value;
        _mint(msg.sender, seat);
    }
    function offer(uint256 seat, uint256 price) external {
        require(ownerOf(seat) == msg.sender, NotYours());
        require(price <= PRICE * 110 / 100, TooExpensive());              // at most 10 percent more: no black market
        resalePrice[seat] = price;
    }
    function buyFrom(uint256 seat) external payable {
        uint256 price = resalePrice[seat]; address seller = ownerOf(seat);
        require(price > 0 && msg.value == price, WrongPrice());
        delete resalePrice[seat];
        credit[seller] += price;
        _transfer(seller, msg.sender, seat);
    }
    function enter(uint256 seat, address guest) external onlyOwner {
        require(ownerOf(seat) == guest, NotYours());
        require(!used[seat], AlreadyUsed());
        used[seat] = true;
    }
    function tokenURI(uint256 seat) public view override returns (string memory) {
        ownerOf(seat);
        return string.concat("data:application/json;base64,", Base64.encode(bytes(string.concat('{"name":"Seat ', Strings.toString(seat), '","used":', used[seat] ? "true" : "false", "}"))));
    }
}

// === scripts/try.js
import { network } from "hardhat";

const { ethers } = await network.create();
const [hall, asha, babul] = await ethers.getSigners();
const t = await ethers.deployContract("ConcertTicket"), price = await t.PRICE();
const no = async (x) => { try { await x; return "ok"; } catch (e) { return "refused, " + /'(\w+)\(/.exec(e.message)?.[1]; } };

await t.connect(asha).buy({ value: price });
console.log("seat 1 belongs to Asha:", (await t.ownerOf(1)) === asha.address);
console.log("she wants five times the price:", await no(t.connect(asha).offer(1, price * 5n)));
console.log("she wants 5 percent more:      ", await no(t.connect(asha).offer(1, (price * 105n) / 100n)));
console.log("Babul buys it:                 ", await no(t.connect(babul).buyFrom(1, { value: (price * 105n) / 100n })));
console.log("Asha tries to enter anyway:    ", await no(t.enter(1, asha.address)));
console.log("Babul enters:                  ", await no(t.enter(1, babul.address)), "| a second time:", await no(t.enter(1, babul.address)));
console.log(atob((await t.tokenURI(1)).split(",")[1]), "| Asha may collect", ethers.formatEther(await t.credit(asha)));`,"Believing an NFT gives you the copyright of the picture. It is only an entry: number 7 belongs to this address.","NFT কিনলেই ছবির copyright পাওয়া যায় ভাবা। এটা শুধু লেখা: 7 নম্বর এই address-এর।","Where does the picture lie?","ছবি কোথায় থাকে?","Almost never on the chain, that would be too expensive. Usually on IPFS, and the token holds the address.","Chain-এ প্রায় কখনো না, খুব দামি। সাধারণত IPFS-এ, token-এ শুধু ঠিকানা।",{"lang": "javascript", "noTry": 1, "check": "from chain_lab import *\nscript()"}],
  ],
  adv: [
["Testing contracts · Contract test","A contract cannot be repaired after the release. So test every no, every border and every coin that must not be lost.","Release-এর পরে contract সারানো যায় না। তাই প্রতি \"না\", প্রতি সীমা, আর হারানো চলবে না এমন প্রতি coin test করুন।","A parachute. One checks it on the ground.","Parachute। মাটিতেই পরীক্ষা করতে হয়।",r`// === contracts/ClubBox.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

/// A club box: pay in, take out, one percent stays for the club.
contract ClubBox {
    mapping(address => uint256) public credit;
    uint256 public club;
    uint256 public owed;
    error NotEnough(); error Zero();

    function pay() external payable {
        require(msg.value > 0, Zero());
        uint256 fee = msg.value / 100;
        club += fee;
        credit[msg.sender] += msg.value - fee;
        owed += msg.value - fee;
    }
    function take(uint256 amount) external {
        require(amount > 0, Zero());
        require(credit[msg.sender] >= amount, NotEnough());
        credit[msg.sender] -= amount;
        owed -= amount;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok);
    }
}

// === test/ClubBox.test.js
import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("ClubBox", () => {
  let box, people;
  beforeEach(async () => { box = await ethers.deployContract("ClubBox"); people = (await ethers.getSigners()).slice(0, 4); });

  it("keeps one percent", async () => {
    await box.pay({ value: 1000 });
    expect(await box.credit(people[0])).to.equal(990);
    expect(await box.club()).to.equal(10);
  });

  it("rounds in favour of the member with tiny sums", async () => {
    await box.pay({ value: 99 });
    expect(await box.club()).to.equal(0);
  });

  it("says no to too much and to nothing", async () => {
    await expect(box.take(1)).to.be.revertedWithCustomError(box, "NotEnough");
    await expect(box.pay({ value: 0 })).to.be.revertedWithCustomError(box, "Zero");
  });

  it("300 random steps: never less inside than owed", async () => {
    let seed = 7;
    const random = (n) => (seed = (seed * 48271) % 2147483647) % n;
    for (let i = 0; i < 300; i++) {
      const p = box.connect(people[random(4)]);
      await (random(2) ? p.pay({ value: 1 + random(5000) }) : p.take(1 + random(5000))).catch((e) => expect(e.message).to.contain("NotEnough"));
      expect(await ethers.provider.getBalance(box)).to.equal((await box.owed()) + (await box.club()));
    }
  });
});`,"Testing only the good way. Attackers never take it.","শুধু ভালো পথ test করা। আক্রমণকারী সেই পথে যায় না।","What is an invariant?","Invariant কী?","A sentence that must be true always, for example: the box never holds less than it owes. Test it with thousands of random steps.","যে কথা সব সময় সত্যি থাকবে, যেমন: বাক্সে দেনার চেয়ে কম থাকবে না। হাজার random ধাপে test করুন।",{"lang": "javascript", "noTry": 1, "check": "from chain_lab import *\ntest(gas=True)"}],
["Chance, time and the world outside · ভাগ্য, সময় ও বাইরের দুনিয়া","A contract knows neither the weather nor real chance. Everything on the chain can be calculated in advance. Commit and reveal, and oracles, help.","Contract আবহাওয়াও জানে না, আসল ভাগ্যও না। Chain-এর সব আগেই হিসাব করা যায়। Commit-reveal আর oracle সাহায্য করে।","Rock, paper, scissors by letter. Both first send a closed envelope and open it only afterwards.","চিঠিতে পাথর-কাগজ-কাঁচি। দুজনেই আগে বন্ধ খাম পাঠায়, খোলে পরে।",r`// === contracts/FairDraw.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract FairDraw {
    uint256 public immutable closeAt; uint256 public immutable openUntil;
    mapping(address => bytes32) public envelope;
    address[] public opened; uint256 private mix;
    error Closed(); error TooEarly(); error WrongSecret();

    constructor() { closeAt = block.timestamp + 1 hours; openUntil = closeAt + 1 hours; }

    function join(bytes32 closed) external { require(block.timestamp < closeAt && envelope[msg.sender] == 0, Closed()); envelope[msg.sender] = closed; }

    function open(uint256 number, bytes32 salt) external {
        require(block.timestamp >= closeAt, TooEarly());                 // first everybody is fixed, then it is opened
        require(block.timestamp < openUntil, Closed());
        require(envelope[msg.sender] == keccak256(abi.encode(msg.sender, number, salt)), WrongSecret());
        delete envelope[msg.sender];
        opened.push(msg.sender);
        mix = uint256(keccak256(abi.encode(mix, number, salt)));
    }
    function winner() external view returns (address) { require(block.timestamp >= openUntil, TooEarly()); return opened[mix % opened.length]; }
}

// === contracts/Rate.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Rate {
    struct Report { uint128 value; uint64 time; }
    address[3] public reporters; mapping(address => Report) public last;
    error Stranger(); error Stale();
    constructor(address[3] memory r) { reporters = r; }

    function report(uint128 value) external {
        require(msg.sender == reporters[0] || msg.sender == reporters[1] || msg.sender == reporters[2], Stranger());
        last[msg.sender] = Report(value, uint64(block.timestamp));
    }
    function middle() external view returns (uint256) {
        uint256[3] memory v;
        for (uint256 i; i < 3; ++i) { Report memory r = last[reporters[i]]; require(block.timestamp - r.time < 1 hours, Stale()); v[i] = r.value; }
        if (v[0] > v[1]) (v[0], v[1]) = (v[1], v[0]);
        if (v[1] > v[2]) (v[1], v[2]) = (v[2], v[1]);
        return v[0] > v[1] ? v[0] : v[1];
    }
}

// === scripts/try.js
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
const [a, b, c] = await ethers.getSigners(), hour = 3600;
const no = async (p) => { try { return await p, "ok"; } catch (e) { return "refused, " + /'(\w+)\(/.exec(e.message)?.[1]; } };

const draw = await ethers.deployContract("FairDraw");
const cards = [[a, 11], [b, 42], [c, 7]].map(([who, n]) => ({ who, n, salt: ethers.id("secret of " + n) }));
for (const { who, n, salt } of cards) await draw.connect(who).join(ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(["address", "uint256", "bytes32"], [who.address, n, salt])));
console.log("open too early:   ", await no(draw.connect(a).open(11, cards[0].salt)));
await networkHelpers.time.increase(hour);
console.log("another number:   ", await no(draw.connect(a).open(99, cards[0].salt)));
for (const { who, n, salt } of cards) await draw.connect(who).open(n, salt);
await networkHelpers.time.increase(hour);
const winner = await draw.winner();
console.log("the winner is one of the three players:", [a, b, c].some((x) => x.address === winner));

const rate = await ethers.deployContract("Rate", [[a.address, b.address, c.address]]);
await rate.connect(a).report(11750); await rate.connect(b).report(11755); await rate.connect(c).report(999999);     // one of them lies
console.log("dollar rate:", Number(await rate.middle()) / 100, "taka, the liar did not matter");
await networkHelpers.time.increase(2 * hour);
console.log("two hours later:", await no(rate.middle()));`,"block.timestamp or blockhash as a dice. Whoever writes the block can influence them.","block.timestamp বা blockhash দিয়ে লুডু। যে block লেখে সে প্রভাব ফেলতে পারে।","What is an oracle?","Oracle কী?","A service that brings facts from outside onto the chain. Ask several and take the middle value.","বাইরের তথ্য chain-এ আনে এমন service। কয়েকটাকে জিজ্ঞেস করে মাঝের মান নিন।",{"lang": "javascript", "noTry": 1, "check": "from chain_lab import *\nscript()"}],
["Several keys and upgrades · কয়েক চাবি ও upgrade","One key can be lost or stolen. A multisig needs two of three. Upgrades need a waiting time that everybody sees.","এক চাবি হারায় বা চুরি যায়। Multisig-এ তিনটার দুইটা লাগে। Upgrade-এ সবার চোখের সামনে অপেক্ষার সময় লাগে।","The bank vault that opens only with two directors.","Bank-এর ভল্ট, দুই director ছাড়া খোলে না।",r`// === contracts/TwoOfThree.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract TwoOfThree {
    struct Order { address to; uint256 value; bytes data; uint64 readyAt; uint8 yes; bool done; }
    uint64 public constant WAIT = 2 days;
    mapping(address => bool) public isOwner; Order[] public orders; mapping(uint256 => mapping(address => bool)) public said;
    event Planned(uint256 id, address to, uint256 value);
    error NotOwner(); error Twice(); error NotReady(); error Failed();

    constructor(address[3] memory o) { for (uint256 i; i < 3; ++i) isOwner[o[i]] = true; }
    receive() external payable {}
    modifier only() { require(isOwner[msg.sender], NotOwner()); _; }

    function plan(address to, uint256 value, bytes calldata data) external only returns (uint256 id) {
        id = orders.length;
        orders.push(Order(to, value, data, 0, 0, false));
        emit Planned(id, to, value);
        agree(id);
    }
    function agree(uint256 id) public only {
        require(!said[id][msg.sender], Twice());
        said[id][msg.sender] = true;
        if (++orders[id].yes == 2) orders[id].readyAt = uint64(block.timestamp) + WAIT;      // now the clock runs, for all to see
    }
    function run(uint256 id) external only {
        Order storage o = orders[id];
        require(!o.done && o.readyAt != 0 && block.timestamp >= o.readyAt, NotReady());
        o.done = true;
        (bool ok, ) = o.to.call{value: o.value}(o.data);
        require(ok, Failed());
    }
}

// === contracts/Fee.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract Fee {
    address public immutable boss; uint256 public percent = 1; error NotBoss(); error TooHigh();
    constructor(address b) { boss = b; }
    function set(uint256 p) external { require(msg.sender == boss, NotBoss()); require(p <= 5, TooHigh()); percent = p; }
}

// === scripts/try.js
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
const [a, b, c, thief] = await ethers.getSigners();
const no = async (p) => { try { return await p, "ok"; } catch (e) { return "refused, " + /'(\w+)\(/.exec(e.message)?.[1]; } };
const safe = await ethers.deployContract("TwoOfThree", [[a.address, b.address, c.address]]);
const fee = await ethers.deployContract("Fee", [await safe.getAddress()]);
const change = fee.interface.encodeFunctionData("set", [3]);

console.log("one alone changes the fee:", await no(fee.connect(a).set(3)));
console.log("thief plans something:    ", await no(safe.connect(thief).plan(thief.address, 1, "0x")));
await safe.connect(a).plan(await fee.getAddress(), 0, change);
console.log("a agrees a second time:   ", await no(safe.connect(a).agree(0)));
await safe.connect(b).agree(0);
console.log("run at once:              ", await no(safe.connect(a).run(0)));
await networkHelpers.time.increase(2 * 86400);
console.log("after two days:           ", await no(safe.connect(a).run(0)), "| fee is now", Number(await fee.percent()), "percent");
console.log("run it again:             ", await no(safe.connect(a).run(0)));`,"\"Decentralised\", but one person may change everything overnight. Always look who is the owner.","\"Decentralised\", অথচ এক মানুষ রাতারাতি সব বদলাতে পারে। সব সময় দেখুন owner কে।","Why not simply write the perfect contract?","নিখুঁত contract লিখলেই তো হয়?","Try it, and keep it small. But nobody is perfect, so plan an emergency stop.","চেষ্টা করুন, আর ছোট রাখুন। কিন্তু কেউ নিখুঁত নয়, তাই emergency stop রাখুন।",{"lang": "javascript", "noTry": 1, "note": ["For real use take Safe and the OpenZeppelin contracts, this one is for understanding.", "আসল কাজে Safe আর OpenZeppelin contract নিন, এটা বোঝার জন্য।"], "check": "from chain_lab import *\nscript()"}],
["A market without a trader · বিক্রেতা ছাড়া বাজার","An automatic market holds two piles. The product of both must never fall. From this alone comes a price.","Automatic বাজারে দুই স্তূপ থাকে। দুটোর গুণফল কখনো কমে না। শুধু এতেই দাম তৈরি হয়।","A seesaw with sand on both sides. Whoever takes on the left must pour in on the right.","দুই পাশে বালুর ঢেঁকি। বাঁ থেকে নিলে ডানে ঢালতে হয়।",r`class Pool:
    def __init__(self, rice, taka, fee=.003): self.rice, self.taka, self.fee = rice, taka, fee
    price = property(lambda s: s.taka / s.rice)
    def buy_rice(self, taka, at_least=0):
        k = self.rice * self.taka
        out = self.rice - k / (self.taka + taka * (1 - self.fee))
        if out < at_least: raise ValueError(f"only {out:.2f} kg now, you wanted {at_least:.2f}: cancelled")
        self.taka += taka; self.rice -= out
        assert self.rice * self.taka >= k                              # the golden rule
        return out
    def sell_rice(self, rice):
        k = self.rice * self.taka
        out = self.taka - k / (self.rice + rice * (1 - self.fee)); self.rice += rice; self.taka -= out; return out

p = Pool(1000, 80_000)
print(f"price at the start: {p.price:.2f} taka")
for taka in (80, 8_000, 40_000):
    q = Pool(p.rice, p.taka); kg = q.buy_rice(taka)
    print(f"buy for {taka:>6,}: you pay {taka / kg:>6.2f} per kg, price afterwards {q.price:.2f}")

expected = Pool(p.rice, p.taka).buy_rice(8_000)
p.buy_rice(20_000)                                                      # somebody was quicker
try: p.buy_rice(8_000, at_least=expected * .99)
except ValueError as e: print("protected:", e)

p = Pool(1000, 80_000)                                                    # in the town rice now costs 100
while p.price < 100 * (1 - p.fee): p.buy_rice(100)                        # traders buy here cheaply until it is no longer worth it
have, kept = p.rice * 100 + p.taka, 1000 * 100 + 80_000
print(f"owner of the pool: {have:,.0f} taka | without the pool: {kept:,} | difference {have / kept - 1:.2%}")`,"Trading a large amount in a small pool. The price runs away from you while you buy.","ছোট pool-এ বড় কেনাবেচা। কেনার সময়ই দাম দৌড়ে পালায়।","Do the owners of the piles always earn?","স্তূপের মালিক কি সব সময় লাভ করে?","No. If the price changes strongly, simply keeping both would often have been better.","না। দাম বেশি বদলালে শুধু রেখে দেওয়াই প্রায়ই ভালো হতো।",{}],
["Layer 2 and proofs without secrets · Layer 2 ও গোপন না বলে প্রমাণ","The main chain is slow and dear. Rollups do the work next door and bring only a short summary. A zero-knowledge proof shows that something is right without showing it.","মূল chain ধীর আর দামি। Rollup পাশে কাজ করে শুধু ছোট সারাংশ আনে। Zero-knowledge proof না দেখিয়েই প্রমাণ করে যে ঠিক।","A class trip: one teacher brings the list of 200 children to the counter, not 200 children one by one.","শিক্ষাসফর: 200 শিশু একে একে নয়, এক শিক্ষক তালিকা নিয়ে counter-এ যান।",r`import hashlib, secrets

per_tx, summary = 21_000, 120_000                         # gas: one payment on the main chain, one bundle
for n in (1, 100, 5000): print(f"{n:>5} payments: alone {per_tx} gas each, bundled {summary // n + 40:>7,} gas each")

def state(accounts): return hashlib.sha256(repr(sorted(accounts.items())).encode()).hexdigest()[:12]
def play(accounts, txs):
    a = dict(accounts)
    for who, to, n in txs:
        if a.get(who, 0) >= n: a[who] -= n; a[to] = a.get(to, 0) + n
    return a
start = {"asha": 100, "babul": 50}
txs = [("asha", "babul", 30), ("babul", "chan", 70), ("chan", "asha", 5)]
claim = {"before": state(start), "txs": txs, "after": state(play(start, txs))}
lie = claim | {"after": state({"asha": 0, "babul": 0, "cheater": 150})}
watch = lambda c: "accepted after 7 days" if state(play(start, c["txs"])) == c["after"] else "FRAUD, deposit lost"
print("honest bundle:", watch(claim), "| lying bundle:", watch(lie))

# Zero knowledge (Schnorr): Asha proves that she knows x with g^x = y, and x stays secret
p = 2 ** 255 - 19; g = 2; order = p - 1
x = secrets.randbelow(order); y = pow(g, x, p)
def prove(x):
    r = secrets.randbelow(order); t = pow(g, r, p)
    c = int(hashlib.sha256(f"{g}{y}{t}".encode()).hexdigest(), 16)
    return t, (r + c * x) % order
def verify(t, s):
    c = int(hashlib.sha256(f"{g}{y}{t}".encode()).hexdigest(), 16)
    return pow(g, s, p) == t * pow(y, c, p) % p
print("Asha knows the secret:", verify(*prove(x)), "| Babul guesses:", verify(*prove(secrets.randbelow(order))))`,"Thinking a layer 2 is a chain of its own with its own safety. It borrows the safety from the chain below.","Layer 2-কে নিজস্ব নিরাপত্তার আলাদা chain ভাবা। নিরাপত্তা নিচের chain থেকে ধার নেয়।","Optimistic or ZK?","Optimistic, না ZK?","Optimistic: believed, unless somebody proves a mistake within days. ZK: a mathematical proof comes with it at once.","Optimistic: বিশ্বাস করা হয়, কয়েক দিনে কেউ ভুল প্রমাণ না করলে। ZK: সাথে সাথেই গাণিতিক প্রমাণ আসে।",{}],
  ],
  job: [
["Project: Clear Aid, the contract · Project: Clear Aid, contract","Donations for a well. The money goes out step by step, and only if the donors agree. Nobody can take the rest away.","কুয়ার জন্য দান। টাকা ধাপে ধাপে যায়, শুধু দাতারা রাজি হলে। বাকিটা কেউ সরাতে পারে না।","A builder is paid after each floor, not everything on the first day.","মিস্ত্রি প্রতি তলার পরে টাকা পান, প্রথম দিনে সব নয়।",r`// === contracts/ClearAid.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// Donations that everybody can follow. The money goes out step by step,
/// and only when the donors agree that the step before was really done.
contract ClearAid is ReentrancyGuard {
    enum State { Collecting, Running, Finished, Stopped }

    struct Step { string title; uint256 amount; bytes32 proof; uint64 voteEnds; uint256 yes; uint256 no; }

    address public immutable helper;                  // who does the work
    uint256 public immutable goal;
    uint64 public immutable deadline;
    uint64 public constant VOTE_TIME = 3 days;

    State public state;
    uint256 public collected;
    uint256 public paidOut;
    uint256 public current;                           // the step we are at
    uint256 private leftWhenStopped;
    Step[] public steps;
    mapping(address => uint256) public given;
    mapping(uint256 => mapping(address => bool)) public voted;

    event Donated(address indexed from, uint256 amount);
    event ProofShown(uint256 indexed step, bytes32 proof, string where);
    event Voted(uint256 indexed step, address indexed who, bool yes, uint256 weight);
    event PaidOut(uint256 indexed step, uint256 amount);
    event Changed(State state);

    error WrongState(); error NotHelper(); error NotDonor(); error AlreadyVoted(); error TooEarly(); error TooLate(); error Empty(); error NotSent();

    constructor(address helper_, uint64 daysToCollect, string[] memory titles, uint256[] memory amounts) {
        require(titles.length == amounts.length && titles.length > 0 && titles.length <= 10, Empty());
        helper = helper_;
        deadline = uint64(block.timestamp) + daysToCollect * 1 days;
        uint256 sum;
        for (uint256 i; i < titles.length; ++i) {
            steps.push(Step(titles[i], amounts[i], 0, 0, 0, 0));
            sum += amounts[i];
        }
        goal = sum;
    }

    modifier inState(State s) { require(state == s, WrongState()); _; }

    function donate() external payable inState(State.Collecting) {
        require(block.timestamp < deadline, TooLate());
        uint256 take = msg.value > goal - collected ? goal - collected : msg.value;      // never more than the goal
        require(take > 0, Empty());
        given[msg.sender] += take;
        collected += take;
        emit Donated(msg.sender, take);
        if (collected == goal) { _to(State.Running); _pay(); }                           // the first step is paid in advance
        if (msg.value > take) _send(msg.sender, msg.value - take);
    }

    /// The helper shows what was done with the current step: fingerprint of the receipts and where to read them.
    function showProof(bytes32 proof, string calldata where) external inState(State.Running) {
        require(msg.sender == helper, NotHelper());
        Step storage s = steps[current];
        require(s.voteEnds == 0 && proof != 0, WrongState());
        s.proof = proof;
        s.voteEnds = uint64(block.timestamp) + VOTE_TIME;
        emit ProofShown(current, proof, where);
    }

    function vote(bool yes) external inState(State.Running) {
        uint256 weight = given[msg.sender];
        require(weight > 0, NotDonor());
        Step storage s = steps[current];
        require(s.voteEnds != 0, TooEarly());
        require(block.timestamp < s.voteEnds, TooLate());
        require(!voted[current][msg.sender], AlreadyVoted());
        voted[current][msg.sender] = true;
        if (yes) s.yes += weight; else s.no += weight;
        emit Voted(current, msg.sender, yes, weight);
    }

    /// Anybody may press this after the vote. Silence counts as consent.
    function next() external nonReentrant inState(State.Running) {
        Step storage s = steps[current];
        require(s.voteEnds != 0 && block.timestamp >= s.voteEnds, TooEarly());
        if (s.no > s.yes) return _stop();
        if (++current == steps.length) return _to(State.Finished);
        _pay();
    }

    /// Goal not reached in time, or the helper shows nothing for 60 days: everybody can stop it.
    function stop() external {
        bool missed = state == State.Collecting && block.timestamp >= deadline;
        bool silent = state == State.Running && steps[current].voteEnds == 0 && block.timestamp >= lastPaid + 60 days;
        require(missed || silent, TooEarly());
        _stop();
    }

    /// Each donor fetches his share of what is left.
    function refund() external nonReentrant inState(State.Stopped) {
        uint256 share = leftWhenStopped * given[msg.sender] / collected;
        require(share > 0, Empty());
        given[msg.sender] = 0;
        _send(msg.sender, share);
    }

    uint64 private lastPaid;
    function _pay() private {
        uint256 amount = steps[current].amount;
        paidOut += amount;
        lastPaid = uint64(block.timestamp);
        emit PaidOut(current, amount);
        _send(helper, amount);
    }
    function _stop() private { leftWhenStopped = address(this).balance; _to(State.Stopped); }
    function _to(State s) private { state = s; emit Changed(s); }
    function _send(address to, uint256 amount) private { (bool ok, ) = to.call{value: amount}(""); require(ok, NotSent()); }
}
// === scripts/story.js
// Plays the whole story on a chain inside this computer and prints it from the events, like a public diary.
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
const eth = (n) => ethers.parseEther(String(n)), show = (x) => ethers.formatEther(x);
const [, helper, asha, babul] = await ethers.getSigners();
const names = new Map([[helper.address, "Helper"], [asha.address, "Asha"], [babul.address, "Babul"]]);
const aid = await ethers.deployContract("ClearAid", [helper.address, 30, ["Drill the well", "Buy the pump"], [eth(4), eth(6)]]);

await aid.connect(asha).donate({ value: eth(7) });
await aid.connect(babul).donate({ value: eth(3) });
await aid.connect(helper).showProof(ethers.id("receipt of the drilling firm"), "ipfs://well");
await aid.connect(asha).vote(true);
await networkHelpers.time.increase(3 * 86400);
await aid.next();
await aid.connect(helper).showProof(ethers.id("photo without a receipt"), "ipfs://pump");
await aid.connect(asha).vote(false);

const words = {
  Donated: (a) => ${"`"}${"$"}{names.get(a.from)} gives ${"$"}{show(a.amount)}${"`"},
  PaidOut: (a) => ${"`"}step ${"$"}{a.step + 1n}: ${"$"}{show(a.amount)} go to the helper${"`"},
  ProofShown: (a) => ${"`"}step ${"$"}{a.step + 1n}: helper shows ${"$"}{a.where}, fingerprint ${"$"}{a.proof.slice(0, 10)}${"`"},
  Voted: (a) => ${"`"}step ${"$"}{a.step + 1n}: ${"$"}{names.get(a.who)} says ${"$"}{a.yes ? "yes" : "NO"} with weight ${"$"}{show(a.weight)}${"`"},
  Changed: (a) => ${"`"}state is now ${"$"}{["collecting", "running", "finished", "stopped"][Number(a.state)]}${"`"},
};
for (const log of await aid.queryFilter("*")) console.log(${"`"}block ${"$"}{log.blockNumber}  ${"$"}{words[log.eventName](log.args)}${"`"});`,"Thinking the chain checks the well. It only checks votes and sums. Somebody must still go there and look.","Chain কুয়া যাচাই করে ভাবা। সে শুধু ভোট আর অঙ্ক দেখে। কাউকে গিয়ে দেখতেই হবে।","What if the majority of donors never votes?","বেশিরভাগ দাতা ভোট না দিলে?","Silence counts as consent here, otherwise work would stop for ever. Such rules must stand on the page in clear words.","এখানে চুপ থাকা মানে রাজি, না হলে কাজ চিরকাল আটকে থাকত। এমন নিয়ম পাতায় পরিষ্কার লেখা থাকতে হবে।",{"lang": "javascript", "noTry": 1, "note": ["The full project is on GitHub in samples/aid-chain. Only for learning, with invented coins.", "পুরো project GitHub-এ samples/aid-chain-এ। শুধু শেখার জন্য, বানানো coin দিয়ে।"], "check": "from chain_lab import *\nscript(\"scripts/story.js\", source=here.parent / \"samples/aid-chain\")"}],
["Project: seven tests · Project: সাত test","Each promise of the page becomes a test: too much, too little, a no, a silence, a stranger.","পাতার প্রতি কথা একটা test হয়: বেশি, কম, না, চুপ, অচেনা।","Before the bridge opens, trucks drive on it.","সেতু খোলার আগে উপরে truck চালানো হয়।",r`// === test/ClearAid.test.js
import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
const eth = (n) => ethers.parseEther(String(n));
const DAY = 86400, proof = ethers.id("receipts of the pump");

describe("ClearAid", () => {
  let helper, asha, babul, stranger, aid;

  beforeEach(async () => {
    [, helper, asha, babul, stranger] = await ethers.getSigners();
    aid = await ethers.deployContract("ClearAid", [helper.address, 30, ["Drill the well", "Buy the pump", "Train two people"], [eth(4), eth(4), eth(2)]]);
  });
  const full = async () => {
    await aid.connect(asha).donate({ value: eth(7) });
    await aid.connect(babul).donate({ value: eth(3) });
  };
  const inside = () => ethers.provider.getBalance(aid);

  it("pays the first step when the goal is reached", async () => {
    await aid.connect(asha).donate({ value: eth(7) });
    expect(await aid.paidOut()).to.equal(0);
    await expect(aid.connect(babul).donate({ value: eth(3) })).to.changeEtherBalance(ethers, helper, eth(4));
    expect(await inside()).to.equal(eth(6));
  });

  it("gives back what is more than the goal", async () => {
    await aid.connect(asha).donate({ value: eth(50) });
    expect(await aid.given(asha)).to.equal(eth(10));
    expect(await inside()).to.equal(eth(6));
  });

  it("goes through all steps and ends empty", async () => {
    await full();
    for (let i = 0; i < 3; i++) {
      await aid.connect(helper).showProof(proof, "ipfs://receipts");
      await aid.connect(asha).vote(true);
      await networkHelpers.time.increase(3 * DAY);
      await aid.next();
    }
    expect(await aid.state()).to.equal(2);
    expect(await inside()).to.equal(0);
    expect(await aid.paidOut()).to.equal(await aid.goal());
  });

  it("a no of the majority stops the money and shares the rest", async () => {
    await full();
    await aid.connect(helper).showProof(proof, "ipfs://strange-receipts");
    await aid.connect(asha).vote(false);
    await aid.connect(babul).vote(true);
    await networkHelpers.time.increase(3 * DAY);
    await aid.next();
    await expect(aid.connect(asha).refund()).to.changeEtherBalance(ethers, asha, eth("4.2"));
    await expect(aid.connect(babul).refund()).to.changeEtherBalance(ethers, babul, eth("1.8"));
    await expect(aid.connect(asha).refund()).to.be.revertedWithCustomError(aid, "Empty");
    expect(await inside()).to.equal(0);
  });

  it("goal missed: everybody gets everything back", async () => {
    await aid.connect(asha).donate({ value: eth(2) });
    await expect(aid.stop()).to.be.revertedWithCustomError(aid, "TooEarly");
    await networkHelpers.time.increase(31 * DAY);
    await aid.connect(stranger).stop();
    await expect(aid.connect(asha).refund()).to.changeEtherBalance(ethers, asha, eth(2));
  });

  it("a helper who falls silent can be stopped after 60 days", async () => {
    await full();
    await networkHelpers.time.increase(59 * DAY);
    await expect(aid.stop()).to.be.revertedWithCustomError(aid, "TooEarly");
    await networkHelpers.time.increase(2 * DAY);
    await aid.stop();
    expect(await aid.state()).to.equal(3);
  });

  it("refuses strangers, double votes and early steps", async () => {
    await full();
    await expect(aid.connect(asha).vote(true)).to.be.revertedWithCustomError(aid, "TooEarly");
    await expect(aid.connect(asha).showProof(proof, "x")).to.be.revertedWithCustomError(aid, "NotHelper");
    await aid.connect(helper).showProof(proof, "ipfs://receipts");
    await expect(aid.connect(stranger).vote(true)).to.be.revertedWithCustomError(aid, "NotDonor");
    await aid.connect(asha).vote(true);
    await expect(aid.connect(asha).vote(false)).to.be.revertedWithCustomError(aid, "AlreadyVoted");
    await expect(aid.next()).to.be.revertedWithCustomError(aid, "TooEarly");
  });
});`,"Letting real money in after your own tests. Real projects need an outside audit too.","নিজের test-এর পরেই আসল টাকা। আসল project-এ বাইরের audit-ও লাগে।","How do tests travel in time?","Test কীভাবে সময়ে এগোয়?","The lab chain can turn its clock forward. Three days pass in a millisecond.","Lab chain ঘড়ি এগিয়ে দিতে পারে। তিন দিন এক মিলিসেকেন্ডে যায়।",{"lang": "javascript", "noTry": 1, "check": "from chain_lab import *\ntest(here.parent / \"samples/aid-chain\")"}],
["Project: the website for it · Project: এর website","A page with two hundred lines and no server of your own. It reads the chain and lets the visitor sign.","দুইশো লাইনের পাতা, নিজের server নেই। Chain পড়ে আর visitor-কে সই করতে দেয়।","A shop window onto a safe made of glass.","কাচের সিন্দুকের সামনে দোকানের জানালা।",r`<!-- === web/index.html -->
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Clear Aid</title>
<style>
  body { font: 17px system-ui; margin: 0; background: #eef5f1; color: #1d3329 } header { background: #17694a; color: #fff; padding: 16px } main { padding: 14px; max-width: 640px; margin: auto }
  .card { background: #fff; border-radius: 12px; padding: 12px 14px; margin: 10px 0 } .bar { height: 14px; background: #d3e4db; border-radius: 7px } .bar i { display: block; height: 100%; background: #2ba673; border-radius: 7px }
  button { font: inherit; background: #17694a; color: #fff; border: 0; border-radius: 9px; padding: 9px 14px; margin: 4px 4px 4px 0 } button:disabled { opacity: .4 } small { color: #557065 } li { margin: 4px 0 }
</style>
<header><b>Water for the village</b></header>
<main>
  <div class="card"><div class="bar"><i id="bar"></i></div><p id="sum"></p>
    <button id="give">Give 2</button><button id="yes">Step is done</button><button id="no">Not done</button><p id="say" role="status"></p></div>
  <div class="card"><b>Steps</b><ol id="steps"></ol></div>
  <div class="card"><b>Public diary</b><ul id="diary"></ul></div>
</main>
<script type="module">
  import { ethers } from "./ethers.min.js";
  const $ = (id) => document.getElementById(id), show = (x) => ethers.formatEther(x).replace(/\.0$/, "");
  const { address, abi } = await (await fetch("contract.json")).json();
  // With MetaMask the visitor signs himself. Without it we read from the lab node, whose accounts are open to all.
  const provider = window.ethereum ? new ethers.BrowserProvider(window.ethereum) : new ethers.JsonRpcProvider("http://localhost:8545", undefined, { cacheTimeout: -1 });
  const me = await provider.getSigner(window.ethereum ? undefined : 3);
  const aid = new ethers.Contract(address, abi, me);

  async function draw() {
    const [state, collected, goal, current] = [Number(await aid.state()), await aid.collected(), await aid.goal(), Number(await aid.current())];
    $("bar").style.width = ${"`"}${"$"}{(Number(collected) / Number(goal)) * 100}%${"`"};
    $("sum").textContent = ${"`"}${"$"}{show(collected)} of ${"$"}{show(goal)}, ${"$"}{["collecting", "running", "finished", "stopped"][state]}${"`"};
    $("give").disabled = state !== 0;
    const steps = await Promise.all([0, 1, 2].map((i) => aid.steps(i)));
    $("yes").disabled = $("no").disabled = state !== 1 || !steps[current]?.voteEnds;
    $("steps").replaceChildren(...steps.map((s, i) => Object.assign(document.createElement("li"), { textContent: ${"`"}${"$"}{s.title}: ${"$"}{show(s.amount)}${"$"}{state > 0 && i <= current ? ", paid" : ""}${"`"} })));
    const logs = await aid.queryFilter("*");
    $("diary").replaceChildren(...logs.reverse().map((l) => Object.assign(document.createElement("li"), { textContent: ${"`"}${"$"}{l.eventName} ${"$"}{l.args.amount ? show(l.args.amount) : ""}${"`"} })));
  }
  const press = (id, action) => ($(id).onclick = async () => {
    try { $("say").textContent = "One moment ..."; await (await action()).wait(); $("say").textContent = "Thank you!"; }
    catch (e) { $("say").textContent = e.revert?.name ?? e.shortMessage ?? "That did not work"; }
    draw();
  });
  press("give", () => aid.donate({ value: ethers.parseEther("2") }));
  press("yes", () => aid.vote(true));
  press("no", () => aid.vote(false));
  draw();
</script>
</html>
// === scripts/deploy.js
// npx hardhat node   and in a second window:   npx hardhat run scripts/deploy.js --network localhost
import { writeFile } from "node:fs/promises";
import { artifacts, network } from "hardhat";

const { ethers } = await network.getOrCreate();
const [, helper, asha] = await ethers.getSigners();
const eth = (n) => ethers.parseEther(String(n));
const aid = await ethers.deployContract("ClearAid", [helper.address, 30, ["Drill the well", "Buy the pump", "Train two people"], [eth(4), eth(4), eth(2)]]);
await (await aid.connect(asha).donate({ value: eth(6) })).wait();
const { abi } = await artifacts.readArtifact("ClearAid");
await writeFile("web/contract.json", JSON.stringify({ address: await aid.getAddress(), abi }));
console.log("ClearAid lives, web/contract.json is written");`,"Asking visitors for their private key. Never. The wallet signs, the page never sees the key.","Visitor-এর private key চাওয়া। কখনো না। Wallet সই করে, পাতা key দেখে না।","Where do I host such a page?","এমন পাতা কোথায় রাখব?","Anywhere, for example on Vercel. The contract keeps working even if the page disappears.","যে কোনো জায়গায়, যেমন Vercel-এ। পাতা হারালেও contract চলে।",{"lang": "html", "noTry": 1, "check": "from chain_lab import *\naid_web()"}],
["Interview, and when not to use it · Interview, আর কখন নয়","Knowing when a blockchain is wrong impresses more than any buzzword.","কখন blockchain ভুল, তা জানা যে কোনো বড় শব্দের চেয়ে বেশি মুগ্ধ করে।","A good doctor also says: you need no medicine.","ভালো ডাক্তার এও বলেন: আপনার ওষুধ লাগবে না।",r`def fits(several_parties, no_common_boss, history_must_stay, public_ok, fast_and_secret=False):
    if fast_and_secret: return "No. A database"
    if not several_parties: return "No. One owner: a database with backups"
    if not no_common_boss: return "No. A database run by the one all trust, plus a signed log"
    if not public_ok: return "Perhaps a closed chain between the companies, or only fingerprints on a public one"
    return "Yes, worth a try" if history_must_stay else "No. Too dear for data that may change"

cases = {
    "Till of one shop":                  dict(several_parties=False, no_common_boss=False, history_must_stay=True, public_ok=False),
    "Certificates of 50 universities":   dict(several_parties=True, no_common_boss=True, history_must_stay=True, public_ok=True),
    "Letters of credit between 8 banks": dict(several_parties=True, no_common_boss=True, history_must_stay=True, public_ok=False),
    "Patient records":                   dict(several_parties=True, no_common_boss=True, history_must_stay=False, public_ok=False, fast_and_secret=True),
    "Donations with public steps":       dict(several_parties=True, no_common_boss=True, history_must_stay=True, public_ok=True),
}
for name, c in cases.items(): print(f"{name:<35} {fits(**c)}")

questions = {
    "What is gas?": "the price of calculating, paid even if the call fails",
    "storage, memory, calldata?": "for ever and dear / during the call / the input, read only",
    "tx.origin or msg.sender?": "msg.sender. tx.origin can be abused through a contract in between",
    "How do you prevent reentrancy?": "check, write down, send last, plus a guard",
    "What is a proxy?": "a fixed address that passes calls on to changeable code",
    "Why uint256 for money?": "no decimals: count the smallest unit, multiply before dividing",
    "Private data on the chain?": "none, not even in a private variable",
}
for q, a in questions.items(): print(f"\n{q}\n  {a}")`,"\"Everything on the blockchain.\" Hospital data, for example, may never stand there.","\"সব blockchain-এ।\" যেমন হাসপাতালের data কখনো সেখানে থাকতে পারে না।","Where are the jobs?","চাকরি কোথায়?","Banks with trade finance, supply chains, digital identity, auditing of contracts, and companies abroad working remotely.","Trade finance-এর bank, supply chain, digital identity, contract audit, আর বিদেশের remote company।",{}],
  ],
};
