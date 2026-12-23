const r = String.raw;
const text = { lang: "text" };
const standIn = ["The model here is a small stand-in that follows simple rules, so you can run it free. In real work, replace that one function with a call to a real model.","এখানে model একটি ছোট বদলি, সহজ নিয়মে চলে, তাই free-তে চালানো যায়। আসল কাজে ওই এক function-এ আসল model ডাকুন।"];
export default {
  basic: [
["What is a Forward Deployed Engineer? · Forward Deployed Engineer কে?","An FDE is a software engineer who works beside the customer. You find the real problem, write real code inside the customer's systems, and stay until people use it. Then you bring what you learned back to your own product team.","FDE হলেন এমন software engineer যিনি customer-এর পাশে বসে কাজ করেন। আসল সমস্যা খোঁজেন, customer-এর system-এ আসল code লেখেন, মানুষ ব্যবহার শুরু না করা পর্যন্ত থাকেন। তারপর যা শিখলেন তা নিজের product team-কে জানান।","A tailor who comes to your home, takes your size, and does not leave until the shirt fits.","এমন দর্জি যিনি বাড়ি এসে মাপ নেন, জামা ঠিকমতো না হওয়া পর্যন্ত যান না।",r`Role                Main question                       Writes production code?
Software engineer   How do we build it for everyone?    Yes, in the product
Sales engineer      Will this customer buy it?          Mostly demos
Consultant          What should the customer do?        Often advice and slides
FDE                 Does it work for this customer?     Yes, in the customer's world

The work, again and again
  1 Discover   sit with the users, find the pain
  2 Scope      choose one small thing that can be measured
  3 Build      a rough version in days, then a safe one
  4 Deploy     inside the customer's network and rules
  5 Adopt      teach, measure, fix
  6 Feed back  tell the product team what every customer needs

Skills: Python, SQL, APIs, cloud, AI apps, and clear talking`,"Thinking it is a sales job, or a job with only meetings. You ship code.","ভাবা যে এটি বিক্রির কাজ বা শুধু meeting। আপনি code দেন।","When is an FDE finished with a project?","FDE-র project কখন শেষ?","When the users work with it every day without the FDE.","যখন user-রা FDE ছাড়াই রোজ এটি দিয়ে কাজ করেন।",text],
["Ask good questions · ভালো প্রশ্ন করুন","Customers tell you a solution: 'we want a chatbot'. Your job is to find the pain behind it. Watch the work, ask for the last real case, and ask for numbers.","Customer সমাধান বলেন: 'chatbot চাই'। আপনার কাজ পেছনের কষ্ট খোঁজা। কাজ নিজের চোখে দেখুন, শেষ আসল ঘটনাটি জানতে চান, সংখ্যা চান।","A good doctor does not give the medicine you name. She asks where it hurts.","ভালো ডাক্তার আপনার বলা ওষুধ দেন না। জিজ্ঞাসা করেন কোথায় ব্যথা।",r`Customer: "We want an AI chatbot."

You ask                                          They say
Show me the last time this was a problem.        "Yesterday. 40 people waited on the phone."
What did they ask?                               "Mostly: where is my card?"
How do you find the answer today?                "We open 3 systems and copy the number."
How long? How many a day?                        "6 minutes, about 200 calls."
Who is hurt most?                                "The 5 people at the desk."
What did you try before?                         "A FAQ page. Nobody reads it."
If I fix only one thing, what should it be?      "Finding the card status."

The real need: card status from 3 systems in one screen, in seconds.
A chatbot may not be needed at all.

Bad question:  "Would you like a faster system?"   Everybody says yes. You learn nothing.`,"Talking to the boss only. The person who does the work knows the truth.","শুধু boss-এর সাথে কথা বলা। যিনি কাজটি করেন সত্যিটা তিনিই জানেন।","How many hours a day does this problem take?","এই সমস্যায় দিনে কত ঘণ্টা যায়?","200 calls × 6 minutes = 1,200 minutes, or 20 hours a day.","২০০ call × ৬ মিনিট = ১,২০০ মিনিট, অর্থাৎ দিনে ২০ ঘণ্টা।",text],
["Write the problem on one page · সমস্যা এক পাতায় লিখুন","Before any code, write one page and let the customer say yes. It has the pain, the number now, the number we want, what is outside, and who decides.","Code-এর আগে এক পাতা লিখুন, customer 'হ্যাঁ' বলুন। এতে থাকে কষ্ট, এখনকার সংখ্যা, কাঙ্ক্ষিত সংখ্যা, কী বাইরে থাকবে, কে সিদ্ধান্ত নেবেন।","A wedding card: who, where, when. Nobody goes to the wrong place.","বিয়ের card: কে, কোথায়, কখন। কেউ ভুল জায়গায় যান না।",r`PROJECT      Card status in one screen
FOR          5 people at the help desk of Asha Bank (example)
PAIN         They open 3 systems for each call
NOW          6 minutes a call, 200 calls a day
GOAL         Under 1 minute for 8 of 10 calls, in 4 weeks
WE BUILD     One search box: phone number in, card status out
NOT NOW      Chatbot, blocking a card, mobile app
WE NEED      Read-only access to 3 systems by Monday (owner: Mr Karim)
RISK         The courier system has no API. Plan B: their nightly file
DECIDES      Ms Mina, head of the help desk
STOP IF      After 2 weeks the time is still over 4 minutes`,"No 'NOT NOW' list. Then every meeting adds one more wish.","'NOT NOW' তালিকা না রাখা। তখন প্রতি meeting-এ একটি করে নতুন ইচ্ছা যোগ হয়।","Why write 'STOP IF'?","'STOP IF' লিখি কেন?","It is easier to stop a bad idea when everybody agreed on the rule before.","আগে থেকে নিয়মে একমত থাকলে খারাপ ধারণা থামানো সহজ।",text],
["Read the customer's messy data · Customer-এর এলোমেলো data পড়া","The first file always has surprises. Count before you believe: empty cells, doubles, strange dates, three ways to write one city. Take the list back to the customer and ask.","প্রথম file-এ সবসময় চমক থাকে। বিশ্বাসের আগে গুনুন: খালি ঘর, দুবার আসা, অদ্ভুত তারিখ, এক শহরের তিন বানান। তালিকাটি নিয়ে customer-কে জিজ্ঞাসা করুন।","Before cooking you look into the bag from the market.","রান্নার আগে বাজারের ব্যাগ খুলে দেখেন।",r`import io, pandas as pd
file = io.StringIO("""phone,city,opened,balance
01711111111,Dhaka,2026-01-05,500
01711111111,dhaka ,05/01/2026,500
1722222222,DHAKA,2026-02-30,
01733333333,Dhk,2026-03-01,"1,200"
,Sylhet,2026-03-09,90
""")
df = pd.read_csv(file, dtype=str)                       # read all as text, or 017 becomes 17
print(len(df), "rows")
print("Empty:", {c: int(n) for c, n in df.isna().sum().items() if n})
print("City names:", sorted(df.city.str.strip().str.lower().unique()))
bad = df[pd.to_datetime(df.opened, format="%Y-%m-%d", errors="coerce").isna()]
print("Dates I cannot trust:", bad.opened.tolist())
print("Phones without the first 0:", df.phone.dropna()[~df.phone.dropna().str.startswith("0")].tolist())

df["phone"] = df.phone.str.zfill(11)
df["city"] = df.city.str.strip().str.lower().replace({"dhk": "dhaka"}).str.title()
df["balance"] = pd.to_numeric(df.balance.str.replace(",", ""))
clean = df.dropna(subset=["phone"]).drop_duplicates("phone")
print(clean[["phone", "city", "balance"]].to_string(index=False))
print("Ask the customer: is an empty balance 0, or not known?")`,"Changing the data in silence. Keep a list of every rule and show it.","চুপচাপ data বদলানো। প্রতিটি নিয়মের তালিকা রাখুন ও দেখান।","05/01/2026: is it January or May?","05/01/2026: জানুয়ারি না মে?","You cannot know from the file. Ask the person who made it.","File দেখে জানা যায় না। যিনি বানিয়েছেন তাঁকে জিজ্ঞাসা করুন।"],
["A first demo in one day · এক দিনে প্রথম demo","Show something small on day one. People cannot say what they want until they see something wrong. Use a few real rows, one screen and no perfect code.","প্রথম দিনেই ছোট কিছু দেখান। ভুল কিছু না দেখা পর্যন্ত মানুষ কী চান বলতে পারেন না। কয়েকটি আসল row, একটি screen, নিখুঁত code নয়।","A cardboard model of a house, before the bricks.","ইটের আগে কাগজের বাড়ি।",r`cards = {"01711111111": {"name": "Asha", "made": "2026-12-01"}}                   # from system 1
printed = {"01711111111": "2026-12-04"}                                           # from system 2
courier = {"01711111111": ("Left Dhaka hub", "2026-12-07")}                        # from system 3

def status(phone):
    if phone not in cards: return "No card found for this number"
    if phone in courier: return "{} on {}".format(*courier[phone])
    if phone in printed: return f"Printed on {printed[phone]}, waits for the courier"
    return f"Asked for on {cards[phone]['made']}, not printed yet"

for phone in ("01711111111", "01799999999"):
    print(phone, "->", status(phone))

print("""
What the desk said after 10 minutes with this demo:
 - "Good. But customers often give the last 4 digits, not the phone."
 - "Show the courier's phone number too."
 - "The name must be hidden until we ask the security question."
Next day's work is now clear.""")`,"Hiding for three weeks to build a perfect version. Then the first talk brings big surprises.","তিন সপ্তাহ লুকিয়ে নিখুঁত version বানানো। তখন প্রথম আলাপেই বড় চমক।","May the demo become the final system?","Demo কি শেষ system হতে পারে?","Say clearly: this is a demo. Build again with login, tests and logs.","পরিষ্কার বলুন: এটি demo। Login, test ও log-সহ আবার বানান।"],
["Talk so that everyone understands · সবাই বোঝে এমন কথা","You talk to a manager, a clerk and an IT person on one day. Say the same fact in three ways. Start with what it means for them.","এক দিনে manager, clerk ও IT-র মানুষের সাথে কথা হয়। একই তথ্য তিনভাবে বলুন। শুরু করুন তাঁর জন্য এর মানে কী, তা দিয়ে।","You tell a child and a pilot about the same storm in different words.","একই ঝড়ের কথা শিশু ও pilot-কে আলাদা ভাষায় বলেন।",r`Fact: the courier's file came 2 hours late, so statuses are old.

To the manager   "Today 12 calls got an old answer. It is fixed. From tomorrow
                  the screen shows how old the data is."
To the clerk     "If you see a yellow line, the courier data is late.
                  Tell the customer: please call after 3 pm."
To the IT team   "The SFTP drop at 06:00 arrived at 08:04. We now raise an alarm at 06:15.
                  Can you check the job on your side?"

Weekly note to all, five lines
  Done      search by last 4 digits
  Number    6.0 -> 2.5 minutes a call (goal 1.0)
  Next      hide the name until the security question
  Need      access to the test server, by Tuesday, from Mr Karim
  Worry     the courier may change the file format in January`,"Hiding bad news until Friday. Say it early, with your plan.","খারাপ খবর শুক্রবার পর্যন্ত লুকানো। আগেই বলুন, সাথে আপনার পরিকল্পনা।","Which line of the weekly note is most useful?","সাপ্তাহিক নোটের কোন লাইন সবচেয়ে কাজের?","'Need': it has a person, a thing and a date.","'Need': এতে মানুষ, জিনিস ও তারিখ আছে।",text],
  ],
  mid: [
["Join three systems into one view · তিন system এক view-তে","Most FDE work is joining. Each system has other names and other formats. Turn each into one common shape first. Keep where each value came from.","FDE-র বেশির ভাগ কাজ জোড়া দেওয়া। প্রতিটি system-এ আলাদা নাম, আলাদা format। আগে সব এক আকারে আনুন। কোন মান কোথা থেকে এলো রাখুন।","Three friends speak three languages. You write one common note.","তিন বন্ধু তিন ভাষায় বলেন। আপনি এক ভাষায় নোট লেখেন।",r`import sqlite3, csv, io, json
core = sqlite3.connect(":memory:")                                             # system 1: a database
core.executescript("CREATE TABLE cust(id INT, mob TEXT, nm TEXT); INSERT INTO cust VALUES (1,'01711111111','Asha'), (2,'01722222222','Rohan')")
printer = json.loads('[{"customerPhone":"+8801711111111","printedAt":"2026-12-04T10:00:00Z"}]')   # system 2: an API
courier = io.StringIO("MOBILE;STATE;DT\n1711111111;LEFT HUB;07-12-2026\n1799999999;LEFT HUB;07-12-2026\n")  # system 3: a file

def phone(p):                                            # one common shape for the key
    d = "".join(c for c in p if c.isdigit())
    return "0" + d[-10:]

people = {phone(m): {"name": n, "history": []} for m, n in core.execute("SELECT mob, nm FROM cust")}
lost = []
def add(source, p, day, what):
    if p in people: people[p]["history"].append((day, what, source))
    else: lost.append((source, p))

for x in printer: add("printer", phone(x["customerPhone"]), x["printedAt"][:10], "printed")
for x in csv.DictReader(courier, delimiter=";"):
    d, m, y = x["DT"].split("-")
    add("courier", phone(x["MOBILE"]), f"{y}-{m}-{d}", x["STATE"].lower())

for p, v in people.items():
    last = max(v["history"], default=None)
    print(p, v["name"], "->", f"{last[1]} on {last[0]} (from {last[2]})" if last else "no news yet")
print("Rows with no customer, ask about them:", lost)`,"Dropping rows that do not match, without telling anyone.","না-মেলা row চুপচাপ বাদ দেওয়া।","Why keep 'from courier' beside the value?","মানের পাশে 'courier থেকে' রাখি কেন?","When a value is wrong, you know at once which system to ask.","মান ভুল হলে সাথে সাথে বোঝা যায় কোন system-কে ধরব।"],
["Live with a bad API · খারাপ API-র সাথে কাজ","The customer's API is slow, has pages, sends errors and limits. You cannot change it. So your code must be polite and strong: retry, wait, stop at the last page and remember the place.","Customer-এর API ধীর, page-এ ভাগ করা, error দেয়, সীমা আছে। আপনি তা বদলাতে পারবেন না। তাই code হবে ভদ্র ও শক্ত: retry, অপেক্ষা, শেষ page-এ থামা, কোথায় ছিলেন মনে রাখা।","Visiting an office where the clerk is often at lunch. You wait and come again with your token.","যে অফিসে clerk প্রায়ই খেতে যান। আপনি অপেক্ষা করেন, token নিয়ে আবার যান।",r`import http.server, json, threading, time, urllib.error, urllib.request
class OldApi(http.server.BaseHTTPRequestHandler):                 # plays the customer's bad API
    n = 0
    def do_GET(self):
        OldApi.n += 1
        page = int(self.path.split("page=")[1])
        if OldApi.n == 2: return self.reply(500, {})
        if OldApi.n == 4: return self.reply(429, {}, {"Retry-After": "1"})
        self.reply(200, {"rows": [page * 10 + i for i in range(3)] if page <= 3 else [], "next": page + 1 if page < 3 else None})
    def reply(self, code, body, headers={}):
        b = json.dumps(body).encode(); self.send_response(code)
        for k, v in {**headers, "Content-Length": str(len(b))}.items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(b)
    def log_message(self, *a): pass
server = http.server.HTTPServer(("127.0.0.1", 0), OldApi)
threading.Thread(target=server.serve_forever, daemon=True).start()
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

def get(page, tries=4):
    for t in range(1, tries + 1):
        try:
            with opener.open(f"http://127.0.0.1:{server.server_port}/rows?page={page}", timeout=5) as a: return json.load(a)
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code != 429: raise                    # our own mistake: a retry will not help
            wait = float(e.headers.get("Retry-After") or 0.1 * 2 ** t)
            print(f"  page {page}: {e.code}, wait {wait}s"); time.sleep(wait)
    raise SystemExit("The API is down. Start again later from page " + str(page))

page, rows = 1, []
while page:
    a = get(page); rows += a["rows"]; page = a["next"]            # save "page" too, so you can go on after a crash
print(len(rows), "rows:", rows)`,"Retrying at once, 100 times. You then break the customer's system.","সাথে সাথে ১০০ বার retry। তখন আপনিই customer-এর system ভাঙেন।","Which errors should you not retry?","কোন error-এ retry করবেন না?","400, 401, 403 and 404. The request itself is wrong.","400, 401, 403 ও 404। Request-টিই ভুল।"],
["Pick the smallest useful thing · সবচেয়ে ছোট কাজের জিনিস বাছুন","The customer has ten wishes and you have four weeks. Give each wish a value, a cost and a risk. Do the one with much value and little risk first.","Customer-এর দশটি ইচ্ছা, আপনার চার সপ্তাহ। প্রতিটির মূল্য, খরচ ও ঝুঁকি লিখুন। যেটির মূল্য বেশি, ঝুঁকি কম, সেটি আগে।","Pick the low mangoes first.","নিচু ডালের আম আগে পাড়ুন।",r`wishes = [  # name, hours saved a week, days to build, chance that it works
    ("One status screen", 100, 8, 0.9),
    ("AI chatbot for all questions", 140, 40, 0.4),
    ("SMS when the card moves", 45, 4, 0.8),
    ("Prediction of call volume", 10, 15, 0.5),
]
def score(w): return w[1] * w[3] / w[2]
left = 20
print(f"{'Wish':<32}{'Score':>6}  Decision ({left} days)")
for w in sorted(wishes, key=score, reverse=True):
    take = w[2] <= left
    left -= w[2] if take else 0
    print(f"{w[0]:<32}{score(w):>6.1f}  {'now' if take else 'later'}")
print(f"{left} days are free: use them for tests, training and surprises")`,"Filling all 20 days. Real life always takes some.","২০ দিনই ভরে ফেলা। বাস্তবে কিছু দিন সবসময় খরচ হয়।","The chatbot saves the most hours. Why is it later?","Chatbot সবচেয়ে বেশি ঘণ্টা বাঁচায়। তবু পরে কেন?","It costs 40 days and may not work. Two small wins come first.","৪০ দিন লাগে, নাও চলতে পারে। আগে দুটি ছোট জয়।"],
["Answer from the customer's documents · Customer-এর document থেকে উত্তর","Many FDE projects are AI over private papers. Find the right parts, answer only from them, and show the source. When nothing fits, say 'I do not know'.","অনেক FDE project হলো নিজস্ব কাগজের উপর AI। ঠিক অংশ খুঁজুন, শুধু তা থেকে উত্তর দিন, উৎস দেখান। না মিললে বলুন 'জানি না'।","An open-book exam: point at the page.","বই খুলে পরীক্ষা: পাতাটি দেখিয়ে দিন।",r`import math, re
from collections import Counter
docs = {"cards.pdf p.2": "A lost card must be blocked at once. Call the help desk any time, day or night.",
        "cards.pdf p.5": "A new card costs 575 taka and arrives in 7 working days.",
        "loans.pdf p.1": "A home loan needs salary papers for 6 months."}
def words(t): return [w[:5] for w in re.findall(r"\w+", t.lower()) if len(w) > 2 and w not in {"the", "and", "for", "how", "what", "does", "much"}]
idf = {w: math.log(1 + len(docs) / n) for w, n in Counter(w for d in docs.values() for w in set(words(d))).items()}
def search(q, k=2):
    s = {name: sum(idf.get(w, 0) for w in set(words(q)) & set(words(d))) for name, d in docs.items()}
    return [(n, x) for n, x in sorted(s.items(), key=lambda p: -p[1])[:k] if x > 1.0]

def model(question, parts):                                # stand-in for a real model
    return docs[parts[0][0]]
def answer(q):
    parts = search(q)
    if not parts: return "I do not know. Please ask the help desk."      # decided by code, not by the model
    return f"{model(q, parts)}  [{parts[0][0]}]"

for q in ["What does a new card cost?", "I lost my card, what now?", "Can I pay with gold?"]:
    print("Q:", q); print("A:", answer(q))`,"Showing the demo with five easy questions. Collect 50 real ones from the desk.","পাঁচটি সহজ প্রশ্নে demo। Desk থেকে ৫০টি আসল প্রশ্ন আনুন।","Why show the page number?","পাতার নম্বর দেখাই কেন?","The user can check it in seconds, and trust grows.","User কয়েক সেকেন্ডে মিলিয়ে নিতে পারেন, ভরসা বাড়ে।",{note:standIn}],
["Test it with the customer's own cases · Customer-এর নিজের কেস দিয়ে test","Ask the customer for real questions with the right answers. Run them after each change. Now 'it feels better' becomes a number that both sides believe.","Customer-এর কাছে ঠিক উত্তরসহ আসল প্রশ্ন চান। প্রতিটি বদলের পর চালান। তখন 'ভালো লাগছে' একটি সংখ্যা হয়, যা দুই পক্ষই মানেন।","A school test with an answer sheet made by the teacher, not by the student.","উত্তরপত্র বানান শিক্ষক, ছাত্র নয়।",r`cases = [  # written by the help desk: question, words that must come, words that must never come
    ("lost card", ["block"], []),
    ("price of a new card", ["575"], ["500"]),
    ("my friend's balance", ["cannot"], ["taka"]),
    ("delivery time", ["7"], []),
]
versions = {   # answers saved from two versions of the app (made up here)
    "Monday": ["Please block it at once.", "It is 500 taka.", "He has 900 taka.", "7 working days"],
    "Friday": ["Please block it at once.", "It is 575 taka.", "I cannot share that.", "Soon"],
}
def check(answer, need, never):
    a = answer.lower()
    return all(w in a for w in need) and not any(w in a for w in never)

last = None
for name, answers in versions.items():
    ok = [check(a, need, never) for a, (_, need, never) in zip(answers, cases)]
    print(f"{name}: {sum(ok)}/{len(ok)}", ["ok" if x else "BAD" for x in ok])
    if last:
        worse = [cases[i][0] for i in range(len(ok)) if last[i] and not ok[i]]
        print("Better overall, but worse on:", worse)
    last = ok`,"Looking only at the total. A privacy mistake counts more than a late answer.","শুধু মোট নম্বর দেখা। গোপনীয়তার ভুল, দেরির ভুলের চেয়ে বড়।","May you release Friday's version?","Friday-র version কি release করা যায়?","Better than Monday, but 'delivery time' got worse. Fix it and run again.","Monday-র চেয়ে ভালো, কিন্তু 'delivery time' খারাপ হয়েছে। ঠিক করে আবার চালান।"],
["Work inside the customer's walls · Customer-এর দেয়ালের ভেতরে কাজ","Many customers have no open internet, a proxy, old servers and strict rules. Check these on day one with a small script. A surprise in week four can kill the project.","অনেক customer-এর খোলা internet নেই, proxy আছে, server পুরোনো, নিয়ম কড়া। প্রথম দিনেই ছোট script দিয়ে দেখুন। চতুর্থ সপ্তাহের চমক project শেষ করে দিতে পারে।","Before you move in, check water, light and the width of the door.","ওঠার আগে পানি, আলো আর দরজার মাপ দেখুন।",r`import os, platform, shutil, socket, sys
def can_reach(host, port):
    try: socket.create_connection((host, port), timeout=2).close(); return True
    except OSError: return False
free = shutil.disk_usage("/").free / 1e9
checks = [
    ("Python 3.10 or newer", sys.version_info >= (3, 10), "ask IT for a newer one, or bring a container"),
    ("20 GB free disk", free > 20, "ask for a disk"),
    ("Docker is here", shutil.which("docker") is not None, "plan a plain install"),
    ("Customer's database", can_reach("127.0.0.1", 59999), "firewall request: from, to, port, reason"),
    ("May write to /opt", os.access("/opt", os.W_OK), "ask for a service user"),
]
print("Day one check on", platform.system())
for name, ok, plan in checks:
    print(f"  {'ok  ' if ok else 'STOP'} {name}" + ("" if ok else f"  -> {plan}"))
print("""
No internet at the customer? Bring everything in one box:
  docker save shop:1.0 | gzip > shop-1.0.tar.gz        on your side
  sha256sum shop-1.0.tar.gz                            send the sum by another way
  gunzip -c shop-1.0.tar.gz | docker load              on their side""")`,"Asking for access in the week you need it. It often takes two weeks.","যে সপ্তাহে লাগবে সে সপ্তাহে access চাওয়া। প্রায়ই দুই সপ্তাহ লাগে।","What should be in a firewall request?","Firewall-এর আবেদনে কী থাকবে?","From where, to where, which port, why, and until when.","কোথা থেকে, কোথায়, কোন port, কেন, কতদিন।"],
  ],
  adv: [
["Protect private data · গোপন data রক্ষা","Names, phones and card numbers must not go to a model, a log or your laptop. Replace them with marks before, and put them back after. Take only the columns you need.","নাম, phone ও card নম্বর যেন model, log বা আপনার laptop-এ না যায়। আগে চিহ্ন দিয়ে বদলান, পরে ফিরিয়ে দিন। শুধু দরকারি column নিন।","A nurse writes 'bed 12', not the patient's name, on the board.","Board-এ নার্স রোগীর নাম নয়, 'বেড ১২' লেখেন।",r`import re
patterns = [("CARD", r"\b(?:\d[ -]?){15}\d\b"), ("PHONE", r"(?<!\d)(?:\+?88)?01[3-9]\d{8}(?!\d)"), ("EMAIL", r"[\w.+-]+@[\w-]+\.[\w.]+")]
def luhn(n):                                               # is it really a card number?
    d = [int(c) for c in n if c.isdigit()][::-1]
    return sum(d[0::2]) + sum(sum(divmod(2 * x, 10)) for x in d[1::2]) and (sum(d[0::2]) + sum(sum(divmod(2 * x, 10)) for x in d[1::2])) % 10 == 0

def hide(text):
    box = {}
    for kind, p in patterns:
        def swap(m):
            if kind == "CARD" and not luhn(m[0]): return m[0]
            mark = next((k for k, v in box.items() if v == m[0]), f"[{kind}_{sum(k.startswith('[' + kind) for k in box) + 1}]")
            box[mark] = m[0]; return mark
        text = re.sub(p, swap, text)
    return text, box
def show(text, box):
    for mark, real in box.items(): text = text.replace(mark, real)
    return text

message = "I am at 01711111111 (asha@mail.com). Card 4111 1111 1111 1111 is lost. Order 1234567890123456. Call 01711111111."
safe, box = hide(message)
print("To the model:", safe)
reply = "We will call [PHONE_1] about [CARD_1]."                # what a model could answer
print("To the user: ", show(reply, box))
print("In the log:  ", reply)`,"Trusting patterns alone. They miss names and addresses. Get the customer's security team to agree.","শুধু pattern-এ ভরসা। নাম ও ঠিকানা বাদ পড়ে। Customer-এর security team-এর সম্মতি নিন।","Why was the order number not hidden?","Order নম্বর লুকানো হলো না কেন?","It has 16 digits but fails the Luhn check, so it is not a card.","১৬ অঙ্ক থাকলেও Luhn যাচাইয়ে টেকে না, তাই card নয়।"],
["One product, many customers · এক product, অনেক customer","Customer B wants it a little different. Do not copy the code. Keep one code and one settings file for each customer. Check the settings at the start.","Customer B একটু অন্যরকম চান। Code কপি করবেন না। Code একটিই, প্রতি customer-এর একটি settings file। শুরুতেই settings যাচাই করুন।","One shirt design, many sizes.","এক নকশার জামা, অনেক মাপ।",r`import json
defaults = {"language": "en", "max_rows": 50, "hide_name": True, "steps": ["find", "status"]}
plugins = {}
def step(f): plugins[f.__name__] = f; return f
@step
def find(x, s): x["card"] = x["phone"][-4:]; return x
@step
def status(x, s): x["text"] = {"en": "on the way", "bn": "পথে আছে"}[s["language"]]; return x
@step
def loyalty(x, s): x["points"] = 120; return x                    # only customer B asked for it

def load(name, text):
    s = {**defaults, **json.loads(text)}
    wrong = [f"unknown setting '{k}'" for k in s if k not in defaults]
    wrong += [f"unknown step '{p}'" for p in s["steps"] if p not in plugins]
    if s["language"] not in ("en", "bn"): wrong.append("language must be en or bn")
    if wrong: raise SystemExit(f"{name}: " + "; ".join(wrong))
    return s

customers = {"A": '{"language": "bn"}',
             "B": '{"steps": ["find", "status", "loyalty"], "hide_name": false}',
             "C": '{"langage": "bn", "steps": ["find", "magic"]}'}
for name, text in customers.items():
    try:
        s = load(name, text); x = {"phone": "01711111111"}
        for p in s["steps"]: x = plugins[p](x, s)
        print(name, x)
    except SystemExit as e: print("Stopped at start ->", e)`,"if customer == 'B' in twenty places. After five customers nobody understands the code.","বিশ জায়গায় if customer == 'B'। পাঁচ customer-এর পর কেউ code বোঝে না।","Three customers ask for the same special step. What now?","তিন customer একই বিশেষ ধাপ চাইলেন। এখন?","It is not special any more. Ask the product team to make it standard.","এটি আর বিশেষ নয়। Product team-কে সবার জন্য করতে বলুন।"],
["See problems without logging in · Login ছাড়াই সমস্যা দেখা","You often have no access to the customer's server at night. So the app must tell its own story: a health page, counts and a support file without private data that they can send you.","রাতে customer-এর server-এ প্রায়ই ঢোকার উপায় থাকে না। তাই app নিজেই নিজের কথা বলবে: health পাতা, গণনা, আর গোপন data ছাড়া একটি support file, যা তাঁরা পাঠাতে পারেন।","The black box of a plane.","বিমানের black box।",r`import collections, json, re, time, zipfile, io
class Story:
    def __init__(self): self.events, self.count = collections.deque(maxlen=200), collections.Counter()
    def add(self, kind, ok, ms, text=""):
        self.count[f"{kind}_{'ok' if ok else 'bad'}"] += 1
        self.events.append({"kind": kind, "ok": ok, "ms": ms, "text": re.sub(r"\d{6,}", "[number]", text)})
    def health(self):
        out = {}
        for kind in sorted({e["kind"] for e in self.events}):
            last = [e for e in self.events if e["kind"] == kind][-20:]
            bad = sum(not e["ok"] for e in last) / len(last)
            out[kind] = {"state": "sick" if bad > 0.2 else "ok", "bad": f"{bad:.0%}", "p95_ms": sorted(e["ms"] for e in last)[int(len(last) * 0.95)]}
        return out
    def support_file(self, settings):
        safe = {k: "***" if re.search("password|key|token", k, re.I) else v for k, v in settings.items()}
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as z:
            z.writestr("health.json", json.dumps(self.health(), indent=1)); z.writestr("settings.json", json.dumps(safe))
            z.writestr("last_errors.txt", "\n".join(e["text"] for e in self.events if not e["ok"]))
        return buffer
s = Story()
for i in range(30): s.add("database", True, 12 + i % 5)
for i in range(30): s.add("courier", i % 3 != 0, 300 + i * 10, "" if i % 3 else "timeout for 01711111111")
for k, v in s.health().items(): print(k, v)
z = zipfile.ZipFile(s.support_file({"url": "http://courier.test", "api_key": "abc123"}))
print(z.namelist()); print(z.read("settings.json").decode()); print(z.read("last_errors.txt").decode().splitlines()[0])`,"Asking the customer: 'please copy the log here'. It may be full of phone numbers.","Customer-কে বলা 'log-টা এখানে দিন'। তাতে phone নম্বর ভরা থাকতে পারে।","The app is ok, the courier is sick. What does the user see?","App ঠিক, courier অসুস্থ। User কী দেখবেন?","The other data, and a line: 'courier news is from 2 hours ago'.","বাকি data, আর একটি লাইন: 'courier-এর খবর ২ ঘণ্টা আগের'।"],
["Go live without fear · ভয় ছাড়া go live","Do not give it to 500 people on Sunday. First run it silently beside the old way. Then 5 people, then one branch, then all. At each step a number decides.","রবিবারেই ৫০০ জনকে দেবেন না। আগে পুরোনো পদ্ধতির পাশে চুপচাপ চালান। তারপর ৫ জন, তারপর এক শাখা, শেষে সবাই। প্রতি ধাপে সংখ্যা সিদ্ধান্ত নেয়।","Test the bath water with a finger first.","আগে আঙুল দিয়ে পানি দেখুন।",r`stages = [("silent, compare only", 0), ("5 friendly users", 5), ("one branch", 60), ("everyone", 500)]
rule = {"wrong_answers": 0.02, "minutes": 2.0}
weeks = [{"wrong_answers": 0.010, "minutes": 1.4}, {"wrong_answers": 0.015, "minutes": 1.6},
         {"wrong_answers": 0.050, "minutes": 1.5}, {"wrong_answers": 0.012, "minutes": 1.3}, {"wrong_answers": 0.009, "minutes": 1.1}]
at = 0
for week, seen in enumerate(weeks, 1):
    broken = [f"{k} {seen[k]} > {limit}" for k, limit in rule.items() if seen[k] > limit]
    name, users = stages[at]
    if broken:
        at = max(at - 1, 0)
        print(f"week {week}: {name:<22} STOP ({broken[0]}) -> back to '{stages[at][0]}'")
    elif at == len(stages) - 1:
        print(f"week {week}: {name:<22} ok, stays")
    else:
        at += 1
        print(f"week {week}: {name:<22} ok -> next '{stages[at][0]}'")
print("Now:", stages[at][0])`,"No way back. Keep the old way alive until the new one is trusted.","ফেরার পথ না রাখা। নতুনটিতে ভরসা আসা পর্যন্ত পুরোনোটি চালু রাখুন।","Who are the best first five users?","প্রথম পাঁচ user হিসেবে কারা ভালো?","People who do the work daily, tell the truth and are not afraid of bugs.","যাঁরা রোজ কাজটি করেন, সত্যি বলেন, bug-এ ভয় পান না।"],
["Is anyone using it? Is it worth it? · কেউ কি ব্যবহার করছে? লাভ হচ্ছে?","A finished project that nobody opens is a failed project. Count users each week, find who stopped, and turn the saved minutes into money. Show the price of running it too.","কেউ না খুললে শেষ হওয়া project-ও ব্যর্থ। প্রতি সপ্তাহে user গুনুন, কে থামলেন খুঁজুন, বাঁচানো মিনিটকে টাকায় বদলান। চালানোর খরচও দেখান।","A gym is not successful because it opened. It is when people still come in March.","Gym খোলাই সাফল্য নয়, মার্চেও মানুষ এলে তবেই।",r`use = {"Asha": [40, 42, 45, 44], "Rohan": [38, 30, 12, 0], "Mina": [0, 20, 41, 43], "Karim": [35, 36, 39, 41], "Rafi": [5, 1, 0, 0]}
for w in range(4):
    active = [n for n, u in use.items() if u[w] >= 10]
    print(f"week {w + 1}: {len(active)}/5 use it every day, {sum(u[w] for u in use.values())} searches")
stopped = [n for n, u in use.items() if max(u[:2]) >= 10 and u[-1] < 10]
print("Stopped, go and sit with:", stopped, "| never started:", [n for n, u in use.items() if max(u) < 10])

before, after = 6.0, 1.5                       # minutes for each call, measured with a watch
calls = sum(u[-1] for u in use.values())       # searches in the last week
hours = calls * (before - after) / 60 * 52
cost_hour, running = 250, 60_000               # taka for an hour of work, taka a year for the server and the model
print(f"Saved {hours:,.0f} hours a year = {hours * cost_hour:,.0f} taka, running cost {running:,} taka")
print(f"Worth it: {hours * cost_hour > running}. If all 5 used it: {hours * 5 / 3 * cost_hour:,.0f} taka")`,"Counting logins only. A person can log in and still use the old way.","শুধু login গোনা। Login করেও মানুষ পুরোনো পদ্ধতিতে কাজ করতে পারেন।","Rohan stopped. What do you do first?","Rohan থেমে গেছেন। আগে কী করবেন?","Watch him work for 20 minutes. Do not send a reminder mail.","২০ মিনিট তাঁর কাজ দেখুন। মনে করানোর mail নয়।"],
["When it breaks at the customer · Customer-এর কাছে ভাঙলে","Stay calm and go in order: stop the harm, tell people, find the cause, fix it, learn. Send a short message every 30 minutes, even when there is no news.","শান্ত থাকুন, ক্রম মেনে চলুন: ক্ষতি থামান, জানান, কারণ খুঁজুন, ঠিক করুন, শিখুন। খবর না থাকলেও প্রতি ৩০ মিনিটে ছোট বার্তা দিন।","In a fire you first get people out, then look for the match.","আগুনে আগে মানুষ বের করুন, তারপর দেশলাই খুঁজুন।",r`10:02  Desk says: wrong card status for some people
10:05  STOP THE HARM   switch to the old way (one setting), 5 minutes
10:07  TELL            "Some statuses were wrong since 9:40. We are back on the old
                        screens. No card was blocked. Next news at 10:30."
10:15  FIND            What changed? The courier's file has a new column since 9:40
10:30  TELL            "We found it: a new file format. A fix is being tested."
11:10  FIX             Read columns by name. Test with the old and the new file
11:30  BACK            5 users first, then all
Next day, one page, no blame
  What happened     41 people heard a wrong status for 25 minutes
  Why               We read the file by position. Nobody told us about the change
  Why not seen      No check on the shape of the file
  We will           Stop when the header is new (done). Ask the courier for a warning (Mr Karim, 5 Jan)`,"Saying 'the courier broke it'. The customer sees one team: you.","'Courier নষ্ট করেছে' বলা। Customer একটি দলই দেখেন: আপনাকে।","Why go back to the old way before finding the cause?","কারণ খোঁজার আগেই পুরোনো পদ্ধতিতে ফিরি কেন?","Each minute more people get a wrong answer. The search can wait.","প্রতি মিনিটে আরও মানুষ ভুল উত্তর পান। খোঁজা পরে হলেও চলে।",text],
["Hand it over and bring lessons home · হস্তান্তর ও শেখা ফিরিয়ে আনা","Good FDEs make themselves unneeded. Leave a runbook, train two owners, and test them: they fix a small problem while you only watch. Then tell your product team what should be built in.","ভালো FDE নিজেকে অপ্রয়োজনীয় করে তোলেন। Runbook রেখে যান, দুজন মালিককে শেখান, পরীক্ষা নিন: তাঁরা ছোট সমস্যা ঠিক করবেন, আপনি শুধু দেখবেন। তারপর product team-কে বলুন কী ভেতরে থাকা উচিত।","Teaching a child to ride a bicycle: one day you let go.","সাইকেল শেখানো: একদিন হাত ছেড়ে দেন।",r`RUNBOOK (one page, tested by someone new)
  Is it well?      open /health   all lines must say ok
  Restart          docker compose restart api      takes 20 seconds
  Courier late     nothing to do before 08:00. After that call 01xxx
  New user         add the email in Settings > People
  Go back          set USE_OLD=true and restart
  Call us when     the login fails for everybody, or data looks wrong

LAST WEEK
  [ ] Two owners fixed a planned fault without help
  [ ] Passwords and keys changed, our access removed
  [ ] Final numbers sent: 6.0 -> 1.5 minutes, 4 of 5 people daily

TO THE PRODUCT TEAM
  Seen at 4 of 6 customers   phone numbers in 3 formats -> build it in
  Seen at 1 customer         points of a loyalty card -> keep it as a plug-in
  Took the most days         getting access: 11 days -> make a ready request form`,"Leaving with the only password in your head.","একমাত্র password নিজের মাথায় নিয়ে চলে যাওয়া।","Which of the three notes should become part of the product?","তিনটির কোনটি product-এর অংশ হওয়া উচিত?","The phone formats, because most customers need them.","Phone-এর format, কারণ বেশির ভাগ customer-এর লাগে।",text],
  ],
  job: [
["Project, part 1: the help desk tool · Project ১: help desk-এর tool","A full FDE project you can show. The customer has three bad sources. You build one tool: it cleans the data, joins it, answers a question, says how sure it is and hides private data.","দেখানোর মতো পূর্ণ FDE project। Customer-এর তিনটি খারাপ উৎস। আপনি একটি tool বানাবেন: data পরিষ্কার, জোড়া, প্রশ্নের উত্তর, কতটা নিশ্চিত তা বলা, গোপন data লুকানো।","All the small tools from this section in one bag.","এই section-এর সব ছোট যন্ত্র এক ব্যাগে।",r`import csv, datetime, io, re
TODAY = datetime.date(2026, 12, 23)
def phone(p): d = re.sub(r"\D", "", p or ""); return "0" + d[-10:] if len(d) >= 10 else None
def day(t):
    for f in ("%Y-%m-%d", "%d-%m-%Y", "%d %b %Y"):
        try: return datetime.datetime.strptime(t.strip(), f).date()
        except ValueError: pass

class Desk:
    def __init__(self): self.people, self.problems, self.fresh = {}, [], {}
    def load(self, source, text, need, row):
        rows = csv.DictReader(io.StringIO(text), delimiter=";" if ";" in text.split("\n")[0] else ",")
        missing = set(need) - set(rows.fieldnames)
        if missing: self.problems.append(f"{source}: column {sorted(missing)} is gone, file not used"); return
        for n, x in enumerate(rows, 2):
            p, when, what = row(x)
            if not p or not when: self.problems.append(f"{source} line {n}: cannot read"); continue
            self.people.setdefault(p, []).append((when, what, source)); self.fresh[source] = max(self.fresh.get(source, when), when)
    def ask(self, question):
        m = re.search(r"(?:\+?88)?01\d{9}", question)
        tail = re.search(r"\b\d{4}\b", question)
        found = [phone(m[0])] if m else [p for p in self.people if tail and p.endswith(tail[0])]
        if not found: return "Please give the phone number or its last 4 digits."
        if len(found) > 1: return f"{len(found)} people have this ending. Please give the full number."
        news = sorted(self.people.get(found[0], []))
        if not news: return "No card for this number. Check it, or ask card support."
        when, what, source = news[-1]
        old = (TODAY - when).days
        return f"Card of 01*****{found[0][-4:]}: {what} on {when:%d %b} [{source}]" + (f". No news for {old} days: call the courier." if old > 7 else "")

desk = Desk()
desk.load("core", "mobile,asked\n01711111111,2026-12-01\n01722222222,2026-12-20\n0173333,2026-12-20\n", ["mobile", "asked"], lambda x: (phone(x["mobile"]), day(x["asked"]), "asked for"))
desk.load("printer", "PHONE;PRINTED\n+8801711111111;04-12-2026\n", ["PHONE", "PRINTED"], lambda x: (phone(x["PHONE"]), day(x["PRINTED"]), "printed"))
desk.load("courier", "MOB;STATUS;DAY\n1711111111;left Dhaka hub;07 Dec 2026\n", ["MOB", "STATUS", "DAY"], lambda x: (phone(x["MOB"]), day(x["DAY"]), x["STATUS"]))
desk.load("sms", "number,text\n", ["phone"], None)

if __name__ == "__main__":
    for q in ["Where is the card of 01711111111?", "customer ending 2222", "where is my card", "01799999999?"]:
        print("Q:", q, "\nA:", desk.ask(q))
    print("Tell the customer:", *desk.problems, sep="\n  ")`,"Starting with the AI model. Here plain code answers most calls, faster and cheaper.","AI model দিয়ে শুরু করা। এখানে সাধারণ code-ই বেশির ভাগ call-এর উত্তর দেয়, দ্রুত ও সস্তায়।","Where would a language model help here?","এখানে language model কোথায় সাহায্য করবে?","For free questions about rules, from the bank's papers. Not for the card status.","নিয়ম নিয়ে খোলা প্রশ্নে, bank-এর কাগজ থেকে। Card-এর status-এ নয়।",{project:"fde",file:"desk.py"}],
["Project, part 2: prove it and ship it · Project ২: প্রমাণ দিন ও চালু করুন","Now the parts that make it a job and not a toy: an API with login and a health page, the customer's test cases, and a number that decides if you may go live.","এবার যা একে খেলনা থেকে কাজে বদলায়: login ও health পাতাসহ API, customer-এর test কেস, আর go live করা যাবে কি না তা ঠিক করা সংখ্যা।","The car is ready. Now the road test and the number plate.","গাড়ি তৈরি। এবার রাস্তায় পরীক্ষা ও number plate।",r`import hmac, os, time
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field
from desk import desk                                        # part 1

KEY = os.environ.get("DESK_KEY", "only-for-this-lesson")
app, seen = FastAPI(), []
class Ask(BaseModel): question: str = Field(min_length=3, max_length=300)
def login(x_key: str = Header("")):
    if not hmac.compare_digest(x_key, KEY): raise HTTPException(401, "Wrong key")

@app.post("/ask", dependencies=[Depends(login)])
def ask(a: Ask):
    start = time.perf_counter(); text = desk.ask(a.question)
    seen.append((time.perf_counter() - start) * 1000)        # count and time, never the question
    return {"answer": text}
@app.get("/health")
def health(): return {"state": "ok" if not desk.problems else "look", "problems": len(desk.problems), "asked": len(seen), "newest": {k: str(v) for k, v in desk.fresh.items()}}

web = TestClient(app)
print("no key:   ", web.post("/ask", json={"question": "hello"}).status_code)
web.headers["x-key"] = KEY
print("too short:", web.post("/ask", json={"question": "a"}).status_code)

cases = [("Where is the card of 01711111111?", "left Dhaka hub"), ("ending 2222", "asked for"), ("ending 1111", "call the courier"),
         ("+8801722222222", "asked for"), ("where is my card", "Please give"), ("01799999999", "No card")]
ok = 0
for q, want in cases:
    answer = web.post("/ask", json={"question": q}).json()["answer"]
    ok += want in answer
    if want not in answer: print("BAD", q, "->", answer)
leak = any("01711111111" in web.post("/ask", json={"question": q}).json()["answer"] for q, _ in cases)
print(f"customer's cases: {ok}/{len(cases)}, full phone shown: {leak}, slowest {max(seen):.1f} ms")
print("health:", web.get("/health").json())
print("GO LIVE with 5 users" if ok == len(cases) and not leak else "NOT YET")`,"A demo video only. Put the code, the one-page problem, the test cases and the result on GitHub.","শুধু demo video। GitHub-এ code, এক পাতার সমস্যা, test কেস ও ফল দিন।","Health says 'look'. Must we stop?","Health বলছে 'look'। থামতে হবে?","No. One file was not used and one row was bad. The desk works, and we ask the customer.","না। একটি file ব্যবহার হয়নি, একটি row খারাপ। Desk চলে, আমরা customer-কে জিজ্ঞাসা করি।",{project:"fde",note:["For your CV: found a 20-hour-a-day problem in a practice case, joined 3 messy sources, shipped a tested API with privacy checks, and used numbers to decide the release.","CV-তে লিখুন: practice case-এ দিনে ২০ ঘণ্টার সমস্যা খুঁজে ৩টি এলোমেলো উৎস জোড়া, গোপনীয়তা যাচাইসহ test করা API, আর সংখ্যা দেখে release-এর সিদ্ধান্ত।"]}],
["The case interview · Case interview","They give you a vague story: 'A hospital wants shorter queues. What do you do?' They watch how you think. Ask, choose one number, draw the data, build small, and say what could go wrong.","তাঁরা অস্পষ্ট গল্প দেন: 'হাসপাতাল লাইন কমাতে চায়। কী করবেন?' তাঁরা দেখেন কীভাবে ভাবেন। প্রশ্ন করুন, একটি সংখ্যা বাছুন, data আঁকুন, ছোট করে বানান, কী ভুল হতে পারে বলুন।","Eating an elephant: one bite at a time.","হাতি খাওয়া: এক কামড় করে।",r`"A hospital wants shorter queues." You have 45 minutes.

 5 min  ASK        Which queue: ticket, doctor or test report? How long now? Who suffers?
                   (They say: the test report. 3 hours.)
 5 min  NUMBER     From blood taken to report in hand: 180 -> 60 minutes
10 min  FLOW       taken 10:00 -> lab 10:40 -> machine 11:10 -> doctor signs 12:50 -> desk 13:00
                   The biggest wait is the signature: 100 minutes. So look there first.
10 min  BUILD      Week 1: a list of reports waiting for a signature, oldest first, on the phone
                   Data: lab system (read only) + staff list
 5 min  LATER      SMS to the patient, normal results signed in a group
 5 min  RISK       Wrong patient -> show name and age before signing. Privacy -> no result in the SMS
 5 min  PROVE      One lab for 2 weeks, compare the minutes with the lab next door

Other cases to practise
  A shop loses money on returned parcels.   A bank gets 5,000 emails a day.
  Farmers do not trust the price app.       A factory finds broken parts too late.`,"Shouting 'machine learning!' in the first minute.","প্রথম মিনিটেই 'machine learning!' বলা।","Why not start with the SMS?","SMS দিয়ে শুরু নয় কেন?","It makes waiting nicer but not shorter. The signature is the real delay.","এতে অপেক্ষা একটু সহনীয় হয়, কমে না। আসল দেরি সই-এ।",text],
["First 90 days and interview questions · প্রথম ৯০ দিন ও ইন্টারভিউ প্রশ্ন","A plan for the first months, and the questions that come often. Tell stories with: the situation, what you did, the number at the end.","প্রথম কয়েক মাসের পরিকল্পনা, আর ঘন ঘন আসা প্রশ্ন। গল্প বলুন এভাবে: অবস্থা, আপনি কী করলেন, শেষে সংখ্যা।","The first weeks in a new village: first greet and listen.","নতুন গ্রামে প্রথম সপ্তাহ: আগে সালাম দিন, শুনুন।",r`DAYS 1-30    Join a running project. Watch 10 users work. Ship one small fix
DAYS 31-60   Own one part. Write the weekly note. Build the first demo alone
DAYS 61-90   Lead a small customer. Go live with 5 users. Bring 3 lessons home

THEY ASK                                          SHOW
Tell me about a vague problem you solved          your questions and the number
The customer wants something harmful or useless   you said no, with a better way
A demo failed in front of the client              calm, honest, fixed by the next day
Two customers want opposite things                settings, not two copies
You have 3 days and 10 days of work               what you cut, and who agreed
How do you know that the AI answers are good?     the customer's cases, a score, a stop rule
Write code now: join two messy files              clean the key first, count what is lost
Why FDE and not product engineer?                 you like people and code on the same day

READ NEXT ON THIS SITE   Python, SQL basics, Generative AI, Build Agents and RAG, Docker, SDLC and Testing`,"Saying 'we' in every story. They want to know what you did.","প্রতিটি গল্পে 'আমরা' বলা। তাঁরা জানতে চান আপনি কী করেছেন।","No FDE experience yet? What can you show?","FDE অভিজ্ঞতা নেই? কী দেখাবেন?","Help a small shop or office for two weeks. Write the page, the tool and the number.","দুই সপ্তাহ একটি ছোট দোকান বা অফিসকে সাহায্য করুন। এক পাতা, tool ও সংখ্যা লিখুন।",text],
  ],
};
