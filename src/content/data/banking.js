const r = String.raw;
export default {
  basic: [
["What a bank system does · Bank-এর software কী করে","The core banking system (CBS) keeps every customer, account and taka. All other systems, such as the app and the ATM, talk to it.","Core banking system (CBS) প্রতিটি customer, account ও টাকার হিসাব রাখে। App, ATM-সহ অন্য সব system এর সাথে কথা বলে।","The CBS is the main khata of a shop. Many helpers bring slips, but only one khata is true.","CBS হলো দোকানের মূল খাতা। অনেকে slip আনে, কিন্তু আসল খাতা একটাই।",r`systems = {
    "Core banking (CBS)": "customers, accounts, ledger",
    "Internet and mobile app": "the customer's own window",
    "Card and ATM system": "cards, PIN, ATM and POS",
    "Payment gateway": "BEFTN, RTGS, NPSB, cheques",
    "Loan system": "apply, approve, collect",
    "Reports": "daily reports for managers and Bangladesh Bank",
}
for name, job in systems.items():
    print(f"{name:<25} {job}")`,"Letting another system change a balance by itself. Only the ledger may do that.","অন্য system-কে নিজে নিজে balance বদলাতে দেওয়া। শুধু ledger তা করবে।","Where is the true balance kept?","আসল balance কোথায় থাকে?","In the ledger of the core banking system.","Core banking system-এর ledger-এ।"],
["Debit and credit · ডেবিট ও ক্রেডিট","Every money movement is written twice: one debit and one credit of the same amount. The two sides must always be equal.","টাকার প্রতিটি নড়াচড়া দুবার লেখা হয়: সমান অঙ্কের একটি debit, একটি credit। দুই পাশ সব সময় সমান হবে।","Water moved between two glasses. What leaves one glass must arrive in the other.","এক গ্লাস থেকে আরেক গ্লাসে পানি ঢালা। একটি থেকে যা কমে, অন্যটিতে ঠিক তা-ই বাড়ে।",r`# Asha deposits 5000 taka in cash
entry = [
    ("Cash in hand",   "debit",  5000),   # the bank has more cash
    ("Asha's savings", "credit", 5000),   # the bank owes Asha more
]
debit = sum(a for _, side, a in entry if side == "debit")
credit = sum(a for _, side, a in entry if side == "credit")

for account, side, amount in entry:
    print(f"{account:<15} {side:<6} {amount:>6}")
print("balanced:", debit == credit)`,"Thinking credit always means plus. A customer deposit is money the bank owes, so it grows with credit.","Credit মানেই যোগ ভাবা। Customer-এর জমা টাকা bank-এর দেনা, তাই তা credit-এ বাড়ে।","Asha takes out 1000 in cash. Which account is debited?","Asha ১০০০ টাকা তুললেন। কোন account debit হবে?","Asha's savings. Cash in hand is credited.","Asha-র savings। Cash in hand credit হবে।"],
["The general ledger · জেনারেল লেজার (GL)","GL accounts are the bank's own boxes: assets, liabilities, income and expense. A trial balance checks that all debits equal all credits.","GL account হলো bank-এর নিজের খোপ: asset, liability, income, expense। Trial balance দেখে সব debit ও credit সমান কি না।","A cupboard with four drawers. At night you check that nothing is in the wrong drawer.","চার drawer-এর আলমারি। রাতে দেখেন সব ঠিক drawer-এ আছে কি না।",r`postings = [
    ("Cash in hand", "asset", 5000, 0), ("Customer deposits", "liability", 0, 5000),
    ("Loans given",  "asset", 3000, 0), ("Cash in hand",      "asset",     0, 3000),
    ("Cash in hand", "asset",  150, 0), ("Interest income",   "income",    0, 150),
]
total = {}
for name, kind, debit, credit in postings:
    total[name, kind] = total.get((name, kind), 0) + debit - credit

for (name, kind), value in total.items():
    side = "debit" if value >= 0 else "credit"
    print(f"{name:<18} {kind:<10} {abs(value):>6} {side}")
print("trial balance difference:", sum(total.values()))`,"Fixing a difference by typing a number in. Find the missing entry.","পার্থক্য মেলাতে নিজে সংখ্যা বসানো। হারানো entry খুঁজুন।","The difference is not 0. What does it mean?","পার্থক্য 0 নয়। মানে কী?","One side of some entry is missing or wrong.","কোনো entry-র এক পাশ নেই বা ভুল।"],
["Money is not a float · টাকা float-এ রাখবেন না","A float cannot store 0.10 exactly. Use Decimal, or count whole paisa. In SQL Server use DECIMAL(18,2) and in C# use decimal.","Float 0.10 ঠিকভাবে রাখতে পারে না। Decimal নিন, বা পুরো paisa গুনুন। SQL Server-এ DECIMAL(18,2), C#-এ decimal।","A cracked cup loses one drop each time. After a million cups, a bucket is gone.","ফাটা কাপে প্রতিবার এক ফোঁটা পড়ে। দশ লাখ বারে এক বালতি শেষ।",r`from decimal import Decimal, ROUND_HALF_UP

print("float:  ", 0.1 + 0.2)
print("Decimal:", Decimal("0.1") + Decimal("0.2"))

total = 0.0
for _ in range(1_000_000):
    total += 0.1
print("a million times 0.1:", total)

interest = Decimal("1234.565")
print("rounded:", interest.quantize(Decimal("0.01"), ROUND_HALF_UP))`,"Writing Decimal(0.1). The number is already wrong. Write Decimal('0.1').","Decimal(0.1) লেখা। সংখ্যা আগেই ভুল হয়ে গেছে। Decimal('0.1') লিখুন।","Which C# type do you use for money?","C#-এ টাকার জন্য কোন type?","decimal","decimal"],
["Customer, KYC and account · Customer, KYC ও account","KYC means 'know your customer'. The bank checks who you are before it opens an account. Each account has a type and a status.","KYC মানে 'customer-কে চিনুন'। Account খোলার আগে bank পরিচয় যাচাই করে। প্রতি account-এর ধরন ও status থাকে।","A library checks your card before it gives you a book.","Library বই দেওয়ার আগে আপনার card দেখে।",r`def problems(c):
    found = []
    if not c.get("nid"):           found.append("NID is missing")
    if c.get("age", 0) < 18:       found.append("needs a guardian")
    if not c.get("nominee"):       found.append("nominee is missing")
    if c.get("on_sanction_list"):  found.append("stop: name is on a sanction list")
    return found

people = [
    {"name": "Asha", "nid": "test-1", "age": 30, "nominee": "Rafi"},
    {"name": "Tanim", "nid": "", "age": 16, "nominee": "Nila"},
]
for p in people:
    bad = problems(p)
    print(p["name"], "->", "ACTIVE" if not bad else bad)

can_withdraw = {"ACTIVE": True, "DORMANT": False, "FROZEN": False, "CLOSED": False}
print(can_withdraw)`,"Using real NID or account numbers in test data. Always use made-up ones.","Test data-তে আসল NID বা account নম্বর ব্যবহার। সব সময় বানানো নম্বর নিন।","Money comes to a closed account. What should happen?","বন্ধ account-এ টাকা এলে কী হবে?","Reject it and send the money back.","ফিরিয়ে দিন, টাকা ফেরত পাঠান।"],
["Deposit, withdraw, transfer · জমা, তোলা, পাঠানো","Check first, then post. A transfer must do both sides or do nothing.","আগে যাচাই, পরে posting। Transfer-এ দুই পাশই হবে, নয়তো কিছুই হবে না।","Passing a parcel by hand: you let go only when the other person holds it.","হাতে হাতে parcel দেওয়া: অন্যজন ধরলে তবেই আপনি ছাড়েন।",r`accounts = {"Asha": 5000, "Rafi": 200}

def transfer(sender, receiver, amount):
    if amount <= 0:
        return "amount must be more than 0"
    if receiver not in accounts:
        return "no such receiver"
    if accounts[sender] < amount:
        return "not enough balance"
    accounts[sender] -= amount
    accounts[receiver] += amount
    return "done"

print(transfer("Asha", "Rafi", 1500), accounts)
print(transfer("Rafi", "Asha", 9000), accounts)
print(transfer("Asha", "Nila", 10), accounts)
print(transfer("Asha", "Rafi", -50), accounts)`,"Forgetting to refuse a minus amount. It would pull money from the receiver.","ঋণাত্মক অঙ্ক না ঠেকানো। তাতে উল্টো প্রাপকের টাকা চলে আসবে।","Why check everything before changing a balance?","Balance বদলানোর আগে সব যাচাই কেন?","So a refused transfer changes nothing.","যাতে বাতিল transfer-এ কিছু না বদলায়।"],
  ],
  mid: [
["The ledger table · Ledger টেবিল","Never store only a balance. Store every entry, and never edit one. The balance is the sum of the entries.","শুধু balance রাখবেন না। প্রতিটি entry রাখুন, কখনো বদলাবেন না। Balance হলো সব entry-র যোগফল।","A diary written in pen. A mistake is fixed with a new line, not an eraser.","কলমে লেখা ডায়েরি। ভুল হলে নতুন লাইন লেখেন, মোছেন না।",r`import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE ledger (
    id INTEGER PRIMARY KEY, txn TEXT, account TEXT, amount INTEGER)""")

def post(txn, lines):
    if sum(a for _, a in lines) != 0:
        raise ValueError("entry is not balanced")
    with db:      # all lines are saved, or none
        db.executemany("INSERT INTO ledger(txn, account, amount) VALUES (?, ?, ?)",
                       [(txn, acc, a) for acc, a in lines])

# amounts in paisa: customer accounts go up with +, cash is the other side
post("T1", [("asha", 500000), ("cash", -500000)])
post("T2", [("asha", -150000), ("rafi", 150000)])
try:
    post("T3", [("asha", -100)])
except ValueError as e:
    print("refused:", e)

for name, paisa in db.execute("SELECT account, SUM(amount) FROM ledger GROUP BY account"):
    print(f"{name:<5} {paisa / 100:>10.2f}")`,"UPDATE or DELETE on a ledger row. The history and the audit are lost.","Ledger সারিতে UPDATE বা DELETE। ইতিহাস ও audit হারিয়ে যায়।","How do you cancel a wrong entry?","ভুল entry কীভাবে বাতিল করবেন?","Post a new entry with the opposite signs (a reversal).","উল্টো চিহ্নের নতুন entry (reversal) দিন।"],
["Two taps at the same time · একই সময়ে দুটি চাপ","Two requests can read the same balance together. Check and subtract in one database command, so only one can win.","দুটি request একসাথে একই balance পড়তে পারে। যাচাই ও বিয়োগ এক command-এ করুন, তাহলে একটিই জিতবে।","Two people see one seat left on the bus. Only the one who sits first has it.","বাসে একটি সিট খালি, দুজন দেখলেন। যিনি আগে বসেন, সিট তাঁর।",r`import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE account(id TEXT PRIMARY KEY, balance INTEGER)")
db.execute("INSERT INTO account VALUES ('asha', 1000)")

# WRONG: both requests read first, then both write
a = b = db.execute("SELECT balance FROM account").fetchone()[0]
paid = 0
for seen in (a, b):
    if seen >= 800:
        db.execute("UPDATE account SET balance = ?", (seen - 800,))
        paid += 800
print("wrong way: paid out", paid, "from 1000")

# RIGHT: check and subtract in one command
db.execute("UPDATE account SET balance = 1000")
for request in ("first", "second"):
    changed = db.execute("""UPDATE account SET balance = balance - 800
                            WHERE id = 'asha' AND balance >= 800""").rowcount
    print("right way:", request, "->", "paid" if changed else "refused")`,"Checking the balance in the app only. The check must be inside the database transaction.","শুধু app-এ balance যাচাই। যাচাই database transaction-এর ভেতরে হতে হবে।","What does rowcount 0 tell you here?","এখানে rowcount 0 মানে কী?","The balance was too low, so nothing changed.","Balance কম ছিল, তাই কিছু বদলায়নি।"],
["Never pay twice · একই টাকা দুবার নয়","Networks fail and phones send again. Give every payment one unique key. The same key returns the old answer and moves no money.","Network যায়, phone আবার পাঠায়। প্রতি payment-এ একটি আলাদা key দিন। একই key এলে পুরোনো উত্তর দিন, টাকা নড়বে না।","A cinema tears your ticket once. The same ticket cannot enter again.","Cinema একবারই ticket ছেঁড়ে। একই ticket-এ দ্বিতীয়বার ঢোকা যায় না।",r`import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE payment(key TEXT PRIMARY KEY, amount INTEGER, answer TEXT)")
balance = 5000

def pay(key, amount):
    global balance
    old = db.execute("SELECT amount, answer FROM payment WHERE key = ?", (key,)).fetchone()
    if old:
        return "error: same key, other amount" if old[0] != amount else old[1] + " (repeat)"
    balance -= amount
    answer = f"paid {amount}"
    db.execute("INSERT INTO payment VALUES (?, ?, ?)", (key, amount, answer))
    return answer

print(pay("k-101", 700), "| balance", balance)
print(pay("k-101", 700), "| balance", balance)
print(pay("k-101", 900), "| balance", balance)
print(pay("k-102", 700), "| balance", balance)`,"Making the key on the server. The phone must create it before the first try.","Key server-এ বানানো। প্রথম চেষ্টার আগেই phone-কে তা বানাতে হবে।","Two real payments of 700 in one minute. How do we know both are real?","এক মিনিটে ৭০০ টাকার দুটি payment। দুটিই আসল, বুঝব কীভাবে?","They have different keys.","দুটির key আলাদা।"],
["Daily interest · প্রতিদিনের সুদ","Interest is counted on each day's closing balance, kept aside, and paid later. This is called accrual.","প্রতিদিনের শেষ balance-এর উপর সুদ হিসাব হয়, আলাদা রাখা হয়, পরে দেওয়া হয়। এর নাম accrual।","A water tank fills drop by drop all month, and you open the tap at the end.","সারা মাস ফোঁটা ফোঁটা পানি জমে, শেষে কল খোলেন।",r`from decimal import Decimal as D, ROUND_HALF_UP

rate = D("0.04")                # 4% a year
balances = [D(50_000)] * 10 + [D(49_000)] * 20     # 30 days

accrued = sum(b * rate / 365 for b in balances)
interest = accrued.quantize(D("0.01"), ROUND_HALF_UP)
tax = (interest * D("0.10")).quantize(D("0.01"), ROUND_HALF_UP)

print("saved up each day, then rounded:", interest)
print("tax cut at 10%:                 ", tax)
print("paid to the customer:           ", interest - tax)

rounded_daily = sum((b * rate / 365).quantize(D("1"), ROUND_HALF_UP) for b in balances)
print("if rounded every day:           ", rounded_daily)`,"Rounding every day. Keep many decimals and round once, when you pay.","প্রতিদিন round করা। দশমিক রেখে দিন, দেওয়ার সময় একবার round করুন।","Why use the closing balance of each day?","প্রতিদিনের শেষ balance কেন?","The balance changes, so each day earns its own interest.","Balance বদলায়, তাই প্রতিদিনের সুদ আলাদা।"],
["Loan and EMI · ঋণ ও কিস্তি (EMI)","An EMI is the same payment every month. At first most of it is interest. Later most of it is the loan itself.","EMI মানে প্রতি মাসে একই অঙ্ক। শুরুতে বেশির ভাগ সুদ, পরে বেশির ভাগ আসল।","Pushing a heavy cart: the first pushes are hard, later it moves easily.","ভারী ঠেলাগাড়ি: শুরুতে জোর বেশি লাগে, পরে সহজে চলে।",r`loan, yearly, months = 500_000, 0.12, 24
i = yearly / 12
emi = loan * i * (1 + i) ** months / ((1 + i) ** months - 1)
print(f"EMI: {emi:,.2f}")

left, total_interest = loan, 0
for m in range(1, months + 1):
    interest = left * i
    principal = emi - interest
    left -= principal
    total_interest += interest
    if m in (1, 2, 12, 24):
        print(f"month {m:>2}: interest {interest:>8,.2f}  loan part {principal:>9,.2f}  left {max(left, 0):>10,.2f}")
print(f"total interest: {total_interest:,.2f}")`,"Taking 12% of the full loan for every year. Interest is only on what is left.","প্রতি বছর পুরো ঋণের 12% ধরা। সুদ শুধু বাকি টাকার উপর।","What happens to the last payment because of rounding?","Round-এর কারণে শেষ কিস্তির কী হয়?","It is a little different, so the loan ends at exactly 0.","একটু আলাদা হয়, যাতে ঋণ ঠিক 0-তে শেষ হয়।"],
["Cheque clearing and routing number · চেক clearing ও routing নম্বর","BACH clears cheques between banks. The image travels, not the paper. A 9-digit routing number says which bank and branch.","BACH এক bank-এর চেক অন্য bank-এ clear করে। কাগজ নয়, ছবি যায়। ৯ অঙ্কের routing নম্বর bank ও branch চেনায়।","The routing number is a postcode for a bank branch.","Routing নম্বর হলো bank শাখার postcode।",r`def read_routing(number):
    if len(number) != 9 or not number.isdigit():
        return "must be 9 digits"
    return {"bank": number[:3], "district": number[3:5],
            "branch": number[5:8], "check digit": number[8]}

def clearing_type(amount):
    return "High Value" if amount >= 500_000 else "Regular Value"

print(read_routing("999261234"))       # made-up number
print(read_routing("99926"))
for amount in (25_000, 499_999, 500_000):
    print(f"{amount:>8,} -> {clearing_type(amount)}")`,"Storing the routing number as a number. A zero at the front disappears. Store text.","Routing নম্বর সংখ্যা হিসেবে রাখা। শুরুর শূন্য হারায়। Text হিসেবে রাখুন।","A cheque comes back unpaid. What must your system do?","চেক টাকা না হয়ে ফেরত এলে system কী করবে?","Reverse the credit and tell the customer the reason.","Credit উল্টে দিন ও customer-কে কারণ জানান।",{note:["Tk 5 lakh and above is High Value, from the Bangladesh Bank payment systems page (December 2026).","৫ লাখ ও তার বেশি High Value, Bangladesh Bank-এর payment systems পাতা থেকে (ডিসেম্বর ২০২৬)।"]}],
["BEFTN, NPSB or RTGS? · BEFTN, NPSB না RTGS?","BEFTN sends many payments in groups a few times a day. NPSB sends one small payment at once. RTGS sends one large payment at once in bank hours.","BEFTN দিনে কয়েকবার দলে দলে পাঠায়। NPSB ছোট টাকা সাথে সাথে পাঠায়। RTGS বড় টাকা bank-এর সময়ে সাথে সাথে পাঠায়।","A bus, a rickshaw and a private car. All reach the place, but for different needs.","বাস, রিকশা ও private car। সবাই পৌঁছায়, প্রয়োজন আলাদা।",r`RULES = {                       # keep these in a settings table, not in code
    "npsb_max": 300_000,        # one person, one transfer
    "npsb_day_max": 1_000_000,  # one person, one day
    "rtgs_min": 100_000,
}
def choose(amount, urgent, bank_hours, sent_today=0):
    fits = amount <= RULES["npsb_max"] and sent_today + amount <= RULES["npsb_day_max"]
    if urgent and fits:
        return "NPSB"
    if urgent and bank_hours and amount >= RULES["rtgs_min"]:
        return "RTGS"
    return "BEFTN"

print("rent 20,000 now        ->", choose(20_000, True, False))
print("land 25,00,000 now     ->", choose(2_500_000, True, True))
print("land, at night         ->", choose(2_500_000, True, False))
print("salary of 500 people   ->", choose(40_000, False, True))
print("daily limit is used up ->", choose(50_000, True, False, sent_today=980_000))`,"Writing limits inside the code. Bangladesh Bank changes them, and then you need a new release.","Limit code-এর ভেতরে লেখা। Bangladesh Bank বদলালে নতুন release লাগে।","Which one is best for paying 500 salaries?","৫০০ জনের বেতনে কোনটি ভালো?","BEFTN","BEFTN",{note:["Limits are from the Bangladesh Bank payment systems page (December 2026). Your bank can set lower ones. Always check the latest circular.","সীমাগুলো Bangladesh Bank-এর payment systems পাতা থেকে (ডিসেম্বর ২০২৬)। আপনার bank কম সীমা দিতে পারে। সব সময় নতুন circular দেখুন।"]}],
["Maker and checker · Maker ও checker","One person enters a payment and another person approves it. Nobody may approve their own work.","একজন payment লেখেন, আরেকজন অনুমোদন করেন। নিজের কাজ নিজে অনুমোদন করা যাবে না।","Two keys for one locker. One person alone cannot open it.","এক locker-এ দুই চাবি। একা কেউ খুলতে পারে না।",r`LIMIT = {"officer": 100_000, "manager": 1_000_000}

def approve(payment, user, role):
    if payment["status"] != "WAITING":
        return "already " + payment["status"]
    if user == payment["maker"]:
        return "refused: maker cannot be checker"
    if payment["amount"] > LIMIT.get(role, 0):
        return f"refused: over the {role} limit"
    payment["status"], payment["checker"] = "APPROVED", user
    return "approved by " + user

p = {"maker": "rafi", "amount": 250_000, "status": "WAITING"}
print(approve(p, "rafi", "manager"))
print(approve(p, "nila", "officer"))
print(approve(p, "asha", "manager"))
print(approve(p, "tanim", "manager"))`,"Only hiding the Approve button. Check the rule on the server too.","শুধু Approve button লুকানো। নিয়মটি server-এও যাচাই করুন।","The maker edits the amount after approval. What now?","অনুমোদনের পর maker অঙ্ক বদলালেন। এখন কী?","The status must go back to WAITING.","Status আবার WAITING হবে।"],
  ],
  adv: [
["Card messages: ISO 8583 · Card বার্তা: ISO 8583","ATMs and card machines speak ISO 8583. A message has a type (0200 = please pay), a bitmap that says which fields are present, and then the fields.","ATM ও card machine ISO 8583-এ কথা বলে। বার্তায় থাকে type (0200 = টাকা দিন), কোন field আছে তার bitmap, তারপর field গুলো।","A form with tick boxes on top. The ticks tell you which boxes below are filled.","উপরে টিক দেওয়া form। টিক দেখে বোঝেন নিচের কোন ঘর পূরণ করা।",r`FIELDS = {3: ("processing code", 6), 4: ("amount", 12), 11: ("trace number", 6),
          39: ("response code", 2), 41: ("terminal", 8), 49: ("currency", 3)}

def build(mti, values):
    bits = "".join("1" if n in values else "0" for n in range(1, 65))
    bitmap = f"{int(bits, 2):016X}"
    return mti + bitmap + "".join(values[n] for n in sorted(values))

def read(message):
    mti, bitmap, body = message[:4], message[4:20], message[20:]
    bits, out = f"{int(bitmap, 16):064b}", {}
    for n in range(1, 65):
        if bits[n - 1] == "1":
            name, size = FIELDS[n]
            out[name], body = body[:size], body[size:]
    return mti, out

ask = build("0200", {3: "010000", 4: "000000250000", 11: "000123", 41: "ATM00001", 49: "050"})
print(ask)
mti, data = read(ask)
print(mti, data)
print("taka:", int(data["amount"]) / 100)
print(read(build("0210", {11: "000123", 39: "00"})))`,"Logging the whole message. Card numbers and PIN data must never be in a log.","পুরো বার্তা log করা। Card নম্বর ও PIN data কখনো log-এ থাকবে না।","The ATM gets no answer. Which message does it send?","ATM উত্তর পেল না। কোন বার্তা পাঠায়?","A reversal (0400 or 0420).","Reversal (0400 বা 0420)।",{note:["This is a small teaching version. Real messages have many more fields, and each network has its own rules. 050 is the code for taka.","এটি শেখার ছোট রূপ। আসল বার্তায় অনেক বেশি field, আর প্রতি network-এর নিজের নিয়ম আছে। 050 হলো টাকার code।"]}],
["Payment messages: ISO 20022 · Payment বার্তা: ISO 20022","ISO 20022 messages are XML with clear names. pacs.008 carries a customer payment between banks. It took the place of the old SWIFT MT103.","ISO 20022 বার্তা হলো পরিষ্কার নামের XML। pacs.008 দুই bank-এর মধ্যে customer payment নেয়। এটি পুরোনো SWIFT MT103-এর জায়গায় এসেছে।","The old message was a short telegram. The new one is a full letter with labels.","পুরোনো বার্তা ছিল ছোট telegram। নতুনটি label-সহ পুরো চিঠি।",r`import xml.etree.ElementTree as ET

xml = """<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
 <FIToFICstmrCdtTrf><CdtTrfTxInf>
  <PmtId><EndToEndId>INV-2026-77</EndToEndId></PmtId>
  <IntrBkSttlmAmt Ccy="USD">1500.00</IntrBkSttlmAmt>
  <Dbtr><Nm>Asha Traders</Nm></Dbtr>
  <Cdtr><Nm>Blue Paper Ltd</Nm></Cdtr>
  <RmtInf><Ustrd>Paper order 77</Ustrd></RmtInf>
 </CdtTrfTxInf></FIToFICstmrCdtTrf></Document>"""

ns = {"p": "urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08"}
tx = ET.fromstring(xml).find(".//p:CdtTrfTxInf", ns)
get = lambda path: tx.find(path, ns).text

print("from:  ", get("p:Dbtr/p:Nm"))
print("to:    ", get("p:Cdtr/p:Nm"))
print("amount:", get("p:IntrBkSttlmAmt"), tx.find("p:IntrBkSttlmAmt", ns).get("Ccy"))
print("ref:   ", get("p:PmtId/p:EndToEndId"))
print("for:   ", get("p:RmtInf/p:Ustrd"))`,"Building XML by joining text. A name with & breaks it. Use an XML library and check it with the XSD.","Text জুড়ে XML বানানো। নামে & থাকলে ভাঙে। XML library নিন, XSD দিয়ে যাচাই করুন।","Which field lets both sides find the same payment?","কোন field দিয়ে দুই পক্ষ একই payment খুঁজে পায়?","EndToEndId","EndToEndId",{note:["This is a cut-down sample. A real pacs.008 needs more parts, such as a header and bank codes. SWIFT ended MT payment instructions between banks in November 2025.","এটি ছোট করা নমুনা। আসল pacs.008-এ header, bank code-সহ আরও অংশ লাগে। Bank থেকে bank-এ MT payment নির্দেশ SWIFT নভেম্বর ২০২৫-এ বন্ধ করেছে।"]}],
["Inside a Bangla QR · Bangla QR-এর ভেতরে","A payment QR is only text. Each piece is: 2-digit name, 2-digit length, value. The last piece is a check code that finds damage.","Payment QR আসলে শুধু লেখা। প্রতি টুকরা: ২ অঙ্কের নাম, ২ অঙ্কের দৈর্ঘ্য, মান। শেষ টুকরা ভুল ধরার check code।","A train where each wagon has a label and says how long it is.","একটি train, প্রতি বগিতে নাম ও কত লম্বা তা লেখা।",r`def crc16(text):
    crc = 0xFFFF
    for byte in text.encode():
        crc ^= byte << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1021 if crc & 0x8000 else crc << 1) & 0xFFFF
    return f"{crc:04X}"

piece = lambda tag, value: f"{tag}{len(value):02}{value}"
def make(shop, city, amount):
    body = (piece("00", "01") + piece("53", "050") + piece("54", amount)
            + piece("58", "BD") + piece("59", shop) + piece("60", city) + "6304")
    return body + crc16(body)

def read(qr):
    if crc16(qr[:-4]) != qr[-4:]:
        return "damaged or changed"
    out, i = {}, 0
    while i < len(qr):
        size = int(qr[i + 2:i + 4])
        out[qr[i:i + 2]], i = qr[i + 4:i + 4 + size], i + 4 + size
    return out

qr = make("Asha Tea", "Dhaka", "120.00")
print(qr)
print(read(qr))
print(read(qr.replace("120.00", "020.00")))`,"Trusting the check code for safety. It finds damage, but anyone can make a new one.","Check code-কে নিরাপত্তা ভাবা। এটি নষ্ট হওয়া ধরে, কিন্তু যে কেউ নতুন বানাতে পারে।","What should the app show before paying?","Payment-এর আগে app কী দেখাবে?","The shop name and the amount, so the customer can check.","দোকানের নাম ও অঙ্ক, যাতে customer মিলিয়ে নেন।",{note:["Bangla QR follows the EMV merchant QR layout. This sample leaves out the merchant account piece. Bangla QR became compulsory at shops from July 2026.","Bangla QR চলে EMV merchant QR নিয়মে। এই নমুনায় দোকানের account টুকরা নেই। জুলাই ২০২৬ থেকে দোকানে Bangla QR বাধ্যতামূলক।"]}],
["Card number check and masking · Card নম্বর যাচাই ও ঢাকা","The Luhn check finds typing mistakes in a card number. Show only the last 4 digits, and store a token, not the number.","Luhn check card নম্বরের লেখার ভুল ধরে। শুধু শেষ ৪ অঙ্ক দেখান, আর নম্বর নয়, token রাখুন।","A cloakroom keeps your coat and gives you a small numbered tag.","Cloakroom আপনার coat রাখে, আপনাকে ছোট নম্বরের tag দেয়।",r`import secrets

def luhn_ok(number):
    total = 0
    for i, ch in enumerate(reversed(number)):
        d = int(ch)
        if i % 2 == 1:
            d = d * 2 - 9 if d * 2 > 9 else d * 2
        total += d
    return total % 10 == 0

mask = lambda number: "**** **** **** " + number[-4:]

test_card = "4111111111111111"        # public test number, not a real card
print("correct:       ", luhn_ok(test_card))
print("one digit wrong:", luhn_ok("4111111111111112"))
print("on the screen: ", mask(test_card))
print("token length:  ", len(secrets.token_hex(16)))`,"Thinking Luhn means the card is real. It only means the digits fit together.","Luhn মিললেই card আসল ভাবা। এটি শুধু বলে অঙ্কগুলো মেলে।","May you store the CVV?","CVV কি রাখা যাবে?","No, never after the payment is approved.","না, payment অনুমোদনের পর কখনো নয়।"],
["End of day (EOD) · দিন শেষের কাজ (EOD)","Every night the bank closes the day: stop posting, count interest, move due payments, check the totals and open the next date. A failed step must be able to run again.","প্রতি রাতে bank দিন বন্ধ করে: posting থামায়, সুদ হিসাব করে, পাওনা কাটে, মোট মিলায়, নতুন তারিখ খোলে। কোনো ধাপ fail করলে আবার চালানো যায়।","Closing a shop: shut the door, count the cash, write the khata, then sleep.","দোকান বন্ধ: দরজা লাগান, টাকা গুনুন, খাতা লিখুন, তারপর ঘুম।",r`done = set()                     # a real bank keeps this in a table

def run_day(day, steps, broken=None):
    for name in steps:
        if (day, name) in done:
            print("  skip ", name); continue
        if name == broken:
            print("  FAIL ", name, "-> stop and call support"); return False
        done.add((day, name))
        print("  ok   ", name)
    return True

steps = ["stop new postings", "count interest", "collect loan payments",
         "check trial balance", "make reports", "open next date"]

print("first run")
run_day("2026-12-23", steps, broken="check trial balance")
print("second run, after the fix")
print("day closed:", run_day("2026-12-23", steps))`,"Starting again from step 1. Interest would be added twice.","আবার প্রথম ধাপ থেকে শুরু। সুদ দুবার যোগ হবে।","Why does a bank have its own 'business date'?","Bank-এর নিজের 'business date' কেন?","After EOD the bank can be on the next date before midnight, or stay on a holiday date.","EOD-এর পর মাঝরাতের আগেই পরের তারিখ হতে পারে, বা ছুটিতে একই তারিখ থাকে।"],
["Reconciliation · হিসাব মেলানো","Compare your list with the other side's list, such as the switch or Bangladesh Bank. Every row must match, or someone must explain it.","নিজের তালিকা অন্য পক্ষের (switch বা Bangladesh Bank) তালিকার সাথে মেলান। প্রতি সারি মিলবে, নয়তো কারণ বের করতে হবে।","Two friends compare what each wrote about shared costs after a trip.","ভ্রমণ শেষে দুই বন্ধু খরচের দুই তালিকা মেলান।",r`import pandas as pd

ours = pd.DataFrame({"ref": ["A1", "A2", "A3", "A4"], "amount": [500, 1200, 80, 300]})
switch = pd.DataFrame({"ref": ["A1", "A2", "A4", "A5"], "amount": [500, 1250, 300, 60]})

both = ours.merge(switch, on="ref", how="outer", suffixes=("_ours", "_switch"), indicator=True)

def result(row):
    if row["_merge"] == "left_only":  return "only in our books"
    if row["_merge"] == "right_only": return "only at the switch"
    return "match" if row["amount_ours"] == row["amount_switch"] else "different amount"

both["result"] = both.apply(result, axis=1)
print(both.drop(columns="_merge").to_string(index=False))
print(both["result"].value_counts().to_string())`,"Matching only the totals. Two mistakes can hide each other.","শুধু মোট মেলানো। দুটি ভুল একে অন্যকে ঢেকে দিতে পারে।","A row is only at the switch. What is the likely story?","একটি সারি শুধু switch-এ আছে। সম্ভাব্য কারণ?","Our system timed out after the switch had paid.","Switch টাকা দেওয়ার পর আমাদের system time out হয়েছে।"],
["Bad loans and provision · খারাপ ঋণ ও provision","A late loan moves to a worse class as months pass. The bank must put aside more money for a worse class.","কিস্তি যত মাস বাকি, ঋণ তত খারাপ ধাপে যায়। খারাপ ধাপে bank-কে বেশি টাকা আলাদা রাখতে হয়।","The longer a friend does not pay back, the less you count on that money.","বন্ধু যত দেরি করে, আপনি সেই টাকার আশা তত কমান।",r`STEPS = [(12, "Bad / Loss", 100), (6, "Doubtful", 50), (3, "Sub-standard", 20),
         (2, "Special Mention", 5), (0, "Standard", 1)]

def classify(months_late):
    for limit, name, percent in STEPS:
        if months_late >= limit:
            return name, percent

loans = [("Asha", 400_000, 0), ("Rafi", 250_000, 2.5), ("Nila", 900_000, 4),
         ("Tanim", 120_000, 8), ("Mitu", 300_000, 15)]
total = 0
for name, base, late in loans:
    group, percent = classify(late)
    keep = base * percent / 100
    total += keep
    print(f"{name:<6} {late:>4} months  {group:<16} {percent:>3}%  {keep:>9,.0f}")
print(f"money to put aside: {total:,.0f}")

classified = sum(b for _, b, late in loans if late >= 3)
print(f"classified loans: {classified / sum(b for _, b, _ in loans):.0%}")`,"Taking the percent of the full loan always. For classified loans the rules first subtract some items, such as allowed security.","সব সময় পুরো ঋণের শতাংশ ধরা। Classified ঋণে আগে কিছু অংশ (যেমন অনুমোদিত জামানত) বাদ যায়।","From how many months late is a loan 'classified'?","কত মাস দেরি হলে ঋণ 'classified'?","3 months","৩ মাস",{note:["Month limits and percents are from BRPD Circular 15/2024. Some farm and small-business loans have a lower rate until 31 December 2026. Check the newest circular before you build.","মাস ও শতাংশ BRPD Circular 15/2024 থেকে। কিছু কৃষি ও ছোট ব্যবসার ঋণে ৩১ ডিসেম্বর ২০২৬ পর্যন্ত হার কম। বানানোর আগে নতুন circular দেখুন।"]}],
["Fraud and money laundering alerts · Fraud ও money laundering সতর্কতা","Simple rules find strange activity: very large cash, many small deposits just under the limit, or a new device at night. A person then checks the alert.","সহজ নিয়মে অদ্ভুত কাজ ধরা পড়ে: খুব বড় নগদ, সীমার একটু নিচে বারবার জমা, রাতে নতুন device। তারপর মানুষ যাচাই করেন।","A guard does not arrest everyone. He notices what is unusual and asks.","দারোয়ান সবাইকে ধরেন না। অস্বাভাবিক কিছু দেখলে জিজ্ঞেস করেন।",r`import pandas as pd

LIMIT = 1_000_000       # daily cash report limit, kept in settings
cash = pd.DataFrame([
    ("Asha", "12-01", 40_000), ("Rafi", "12-01", 1_200_000),
    ("Tanim", "12-01", 950_000), ("Tanim", "12-02", 970_000), ("Tanim", "12-03", 940_000),
    ("Nila", "12-02", 600_000), ("Nila", "12-02", 500_000),
], columns=["who", "day", "amount"])

daily = cash.groupby(["who", "day"], as_index=False)["amount"].sum()
print("report large cash:")
print(daily[daily["amount"] >= LIMIT].to_string(index=False))

near = daily[daily["amount"].between(LIMIT * 0.9, LIMIT - 1)]
count = near.groupby("who").size()
print("check, often just under the limit:", count[count >= 3].index.tolist())`,"Telling the customer about the alert. This is called tipping off and it is against the law.","Customer-কে alert-এর কথা বলা। একে tipping off বলে, আইনে নিষেধ।","Why add up the whole day first?","আগে সারা দিনের যোগফল কেন?","Someone can split one large deposit into two, like Nila.","কেউ বড় জমা দুভাগ করতে পারে, যেমন Nila।",{note:["Tk 10 lakh a day is the usual cash report limit in Bangladesh. The compliance team gives the exact rules.","বাংলাদেশে নগদ রিপোর্টের প্রচলিত সীমা দিনে ১০ লাখ টাকা। ঠিক নিয়ম compliance দল দেয়।"]}],
["Audit trail nobody can change · Audit trail যা বদলানো যায় না","Write who did what and when. Each line carries a code made from the line before it, so a changed line is found at once.","কে, কী, কখন করেছে লিখুন। প্রতি লাইনে আগের লাইন থেকে বানানো code থাকে, তাই কেউ বদলালে সাথে সাথে ধরা পড়ে।","Pages of a khata stitched together. If one page is torn out, it shows.","সেলাই করা খাতা। এক পাতা ছিঁড়লে বোঝা যায়।",r`import hashlib, json

log = []
def write(user, action, data):
    before = log[-1]["code"] if log else "start"
    row = {"n": len(log) + 1, "user": user, "action": action, "data": data, "before": before}
    row["code"] = hashlib.sha256(json.dumps(row, sort_keys=True).encode()).hexdigest()[:16]
    log.append(row)

def first_problem():
    before = "start"
    for row in log:
        body = {k: v for k, v in row.items() if k != "code"}
        code = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:16]
        if row["before"] != before or row["code"] != code:
            return f"line {row['n']} was changed"
        before = row["code"]
    return "all good"

write("rafi", "create payment", {"amount": 5000})
write("asha", "approve payment", {"amount": 5000})
write("rafi", "print report", {})
print(first_problem())
log[0]["data"]["amount"] = 50
print(first_problem())`,"Letting admins delete the log. Send a copy to a place they cannot change.","Admin-কে log মুছতে দেওয়া। এমন জায়গায় copy রাখুন যা তাঁরা বদলাতে পারেন না।","What should never be in the log?","Log-এ কী কখনো থাকবে না?","Passwords, PINs and full card numbers.","Password, PIN ও পুরো card নম্বর।"],
  ],
  job: [
["Safe transfer in C# and SQL Server · C# ও SQL Server-এ নিরাপদ transfer","This is the same idea in the tools banks here use. One transaction holds the key, the check, both entries and the commit.","একই ধারণা, এখানকার bank যে tool ব্যবহার করে তাতে। এক transaction-এ key, যাচাই, দুই entry ও commit।","One envelope holds all the papers. You post the full envelope or you post nothing.","এক খামে সব কাগজ। পুরো খাম পাঠান, নয়তো কিছুই না।",r`public async Task<string> TransferAsync(Guid key, long from, long to, decimal amount)
{
    if (amount <= 0 || from == to) return "Bad request";

    await using var db = new SqlConnection(_connectionString);
    await db.OpenAsync();
    await using var tx = (SqlTransaction)await db.BeginTransactionAsync();
    try
    {
        // Payment.RequestKey is UNIQUE, so the same request fails here
        await db.ExecuteAsync(
            "INSERT INTO Payment(RequestKey, Amount) VALUES (@key, @amount)",
            new { key, amount }, tx);

        var changed = await db.ExecuteAsync(
            @"UPDATE Account SET Balance = Balance - @amount
              WHERE Id = @from AND Status = 'ACTIVE' AND Balance >= @amount",
            new { from, amount }, tx);
        if (changed == 0) { await tx.RollbackAsync(); return "Not enough balance"; }

        changed = await db.ExecuteAsync(
            "UPDATE Account SET Balance = Balance + @amount WHERE Id = @to AND Status = 'ACTIVE'",
            new { to, amount }, tx);
        if (changed == 0) { await tx.RollbackAsync(); return "Receiver is not active"; }

        await db.ExecuteAsync(
            @"INSERT INTO Ledger(RequestKey, AccountId, Amount)
              VALUES (@key, @from, -@amount), (@key, @to, @amount)",
            new { key, from, to, amount }, tx);

        await tx.CommitAsync();
        return "Done";
    }
    catch (SqlException e) when (e.Number is 2627 or 2601)
    {
        return "Already received";      // same key: no money moved now
    }
}`,"Calling another bank's API inside the open transaction. Rows stay locked while you wait.","খোলা transaction-এর ভেতরে অন্য bank-এর API ডাকা। অপেক্ষার সময় সারি lock থাকে।","Two transfers wait for each other for ever. How do you avoid this deadlock?","দুই transfer একে অন্যের জন্য আটকে আছে। এই deadlock কীভাবে এড়াবেন?","Always update the account with the smaller Id first, and try again if it still happens.","সব সময় ছোট Id-র account আগে update করুন, তবু হলে আবার চেষ্টা করুন।",{lang:"csharp",note:["ExecuteAsync comes from the Dapper package. This code is for reading. It was not run on this site.","ExecuteAsync আসে Dapper package থেকে। এই code পড়ার জন্য, এই site-এ চালানো হয়নি।"]}],
["When money is stuck · টাকা মাঝপথে আটকে গেলে","A timeout does not mean the payment failed. Ask for the status first. Reverse only when you know the money did not arrive.","Timeout মানে payment fail নয়। আগে status জানুন। টাকা পৌঁছায়নি নিশ্চিত হলে তবেই ফেরত দিন।","A letter has no reply. Before you send another one, ask the post office.","চিঠির উত্তর নেই। আবার পাঠানোর আগে ডাকঘরে খোঁজ নিন।",r`def next_step(status_from_switch, tries):
    if status_from_switch == "SUCCESS":
        return "mark as paid"
    if status_from_switch == "FAILED":
        return "post a reversal, tell the customer"
    if tries < 3:
        return "ask the status again later"
    return "keep on hold, send to the reconciliation team"

cases = [("SUCCESS", 1), ("FAILED", 1), ("NO ANSWER", 1), ("NO ANSWER", 3)]
for status, tries in cases:
    print(f"{status:<10} try {tries} -> {next_step(status, tries)}")

ledger = [("P9", "asha", -2000), ("P9", "suspense", 2000)]        # money waits here
ledger += [("P9-REV", "suspense", -2000), ("P9-REV", "asha", 2000)]
print("asha:", sum(a for _, who, a in ledger if who == "asha"),
      "| suspense:", sum(a for _, who, a in ledger if who == "suspense"))`,"Refunding at once after a timeout. If the first payment did work, the bank pays twice.","Timeout-এর পরেই refund। প্রথম payment সফল হয়ে থাকলে bank দুবার টাকা দেয়।","What is a suspense account?","Suspense account কী?","A bank account that holds money until its place is clear.","যে account-এ টাকা থাকে, যত দিন না ঠিক জায়গা জানা যায়।"],
["Full project: a small bank · পুরো project: ছোট bank","This joins the ideas: a balanced ledger, keys against double payment, a safe check and a daily trial balance.","সব ধারণা একসাথে: সমান ledger, দুবার payment ঠেকানোর key, নিরাপদ যাচাই ও দৈনিক trial balance।","You learned to cut, to fry and to spice. Now you cook the whole meal.","কাটা, ভাজা, মসলা শিখেছেন। এবার পুরো রান্না।",r`import sqlite3

class Bank:
    def __init__(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript("""
            CREATE TABLE txn(key TEXT PRIMARY KEY, note TEXT);
            CREATE TABLE ledger(key TEXT REFERENCES txn, account TEXT, paisa INTEGER);""")

    def balance(self, account):
        q = "SELECT COALESCE(SUM(paisa), 0) FROM ledger WHERE account = ?"
        return self.db.execute(q, (account,)).fetchone()[0]

    def post(self, key, note, lines):
        assert sum(p for _, p in lines) == 0, "not balanced"
        try:
            with self.db:
                self.db.execute("INSERT INTO txn VALUES (?, ?)", (key, note))
                for account, paisa in lines:
                    self.db.execute("INSERT INTO ledger VALUES (?, ?, ?)", (key, account, paisa))
                    if account.startswith("cust:") and self.balance(account) < 0:
                        raise ValueError("not enough balance")
            return "ok"
        except sqlite3.IntegrityError:
            return "already done"
        except ValueError as e:
            return str(e)

    def deposit(self, key, who, taka):
        return self.post(key, "deposit", [("cash", -taka * 100), ("cust:" + who, taka * 100)])

    def transfer(self, key, a, b, taka, fee=5):
        return self.post(key, "transfer", [("cust:" + a, -(taka + fee) * 100),
                                           ("cust:" + b, taka * 100), ("fee income", fee * 100)])

bank = Bank()
print("deposit: ", bank.deposit("d1", "asha", 1000))
print("send 600:", bank.transfer("t1", "asha", "rafi", 600))
print("repeat:  ", bank.transfer("t1", "asha", "rafi", 600))
print("send 600:", bank.transfer("t2", "asha", "rafi", 600))
for account in ("cust:asha", "cust:rafi", "fee income", "cash"):
    print(f"{account:<11} {bank.balance(account) / 100:>9.2f}")
print("trial balance:", bank.db.execute("SELECT SUM(paisa) FROM ledger").fetchone()[0])`,"Testing only the happy path. Test the repeat, the low balance and the crash too.","শুধু সফল পথ test করা। একই request, কম balance ও crash-ও test করুন।","Why did the failed transfer leave nothing behind?","ব্যর্থ transfer কিছু রেখে যায়নি কেন?","The transaction was rolled back.","Transaction rollback হয়েছে।"],
["Banking interview practice · Banking interview অনুশীলন","Bank interviews ask about safe money movement, SQL locks and what you do when something fails. Answer with a small example.","Bank interview-এ আসে নিরাপদ লেনদেন, SQL lock ও সমস্যা হলে কী করবেন। ছোট উদাহরণ দিয়ে উত্তর দিন।","A pilot is asked about bad weather, not about sunny days.","Pilot-কে রোদের দিন নয়, খারাপ আবহাওয়া নিয়ে প্রশ্ন করা হয়।",r`cards = [
    ("Why double entry?", "Money cannot appear or vanish. Both sides must be equal."),
    ("Same request comes twice?", "A unique key. The second one returns the first answer."),
    ("Timeout from the switch?", "Unknown, not failed. Ask the status, then reverse or confirm."),
    ("How do you fix a wrong posting?", "A reversal entry. Never update or delete."),
    ("BEFTN or RTGS?", "Groups a few times a day, or one large payment at once."),
    ("Why decimal, not float?", "Float cannot hold 0.10 exactly."),
    ("What is maker-checker?", "Two different people for one payment."),
    ("Books do not match the switch?", "Compare by reference, find each row, then post the fix."),
]
for n, (question, answer) in enumerate(cards, 1):
    print(f"{n}. {question}\n   {answer}")`,"Learning the words but not the reason. The next question is always 'why?'.","শব্দ মুখস্থ, কারণ নয়। পরের প্রশ্ন সব সময় 'কেন?'।","A customer says 'money cut, but not received'. What do you look at first?","Customer বললেন 'টাকা কেটেছে, পৌঁছায়নি'। আগে কী দেখবেন?","The payment status and its ledger entries, using the reference number.","Reference নম্বর দিয়ে payment status ও ledger entry।"],
  ],
};
