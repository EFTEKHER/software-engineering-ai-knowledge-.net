// Each lesson: [title, meaning en, bn, story en, bn, code, mistake en, bn, question en, bn, answer en, bn, options]
const r = String.raw;
export default {
  basic: [
["Your first program · প্রথম program","print shows text on the screen. Python runs your lines from top to bottom.","print পর্দায় লেখা দেখায়। Python উপর থেকে নিচে একটি একটি লাইন চালায়।","You give a helper a list of jobs. The helper does the first, then the second, and so on.","সহকারীকে কাজের তালিকা দিলেন। সে প্রথমটি করে, তারপর দ্বিতীয়টি।",r`print("Hello, Dhaka!")
print("I am learning Python")
print(2 + 3)`,"Forgetting the quotes. print(Hello) looks for something named Hello.","Quote ভুলে যাওয়া। print(Hello) দিলে Python Hello নামের কিছু খোঁজে।","What does print(\"2 + 3\") show?","print(\"2 + 3\") কী দেখায়?","It shows 2 + 3, because text in quotes is not calculated.","2 + 3 দেখায়, কারণ quote-এর ভেতরের লেখা হিসাব হয় না।"],
["Variables and types · Variable ও type","A variable is a name for a value. Python has text (str), whole numbers (int), decimals (float) and True/False (bool).","Variable হলো মানের নাম। Python-এ আছে লেখা (str), পূর্ণসংখ্যা (int), দশমিক (float) আর True/False (bool)।","It is a jar with a label. The label says 'sugar'; the jar holds the sugar.","এটি লেবেল লাগানো বয়াম। লেবেলে লেখা 'চিনি', ভেতরে চিনি।",r`name = "Rafi"
age = 21
height = 5.7
is_student = True

print(name, age, height, is_student)
print(type(age), type(height))`,"Using = to compare. One = stores a value; two == compare.","তুলনা করতে = দেওয়া। একটি = মান রাখে, দুটি == তুলনা করে।","What type is \"21\"?","\"21\" কোন type?","It is str, because it has quotes.","str, কারণ quote আছে।"],
["Numbers and maths · সংখ্যা ও হিসাব","Use + - * and / for maths. // drops the decimal part, % gives what is left, and ** is power.","হিসাবে + - * ও / দিন। // দশমিক বাদ দেয়, % ভাগশেষ দেয়, ** মানে ঘাত।","Share 7 sweets between 2 children: each gets 3 (//) and 1 is left (%).","৭টি মিষ্টি ২ জনকে দিলে প্রত্যেকে ৩টি (//), বাকি ১টি (%)।",r`print(7 / 2)
print(7 // 2)
print(7 % 2)
print(2 ** 5)
print(round(10 / 3, 2))`,"Expecting / to give a whole number. In Python, 6 / 2 is 3.0.","/ দিয়ে পূর্ণসংখ্যা আশা করা। Python-এ 6 / 2 হলো 3.0।","How do you check if n is even?","n জোড় কি না কীভাবে দেখবেন?","n % 2 == 0","n % 2 == 0"],
["Working with text · লেখা নিয়ে কাজ","Text is called a string. An f-string puts values inside text: f\"Hi {name}\".","লেখাকে string বলে। f-string লেখার ভেতরে মান বসায়: f\"Hi {name}\"।","It is a wedding card with a blank for the name. You fill in the blank for each guest.","বিয়ের কার্ডে নামের জায়গা ফাঁকা। প্রতি অতিথির জন্য নাম বসান।",r`name = "  asha khan "
clean = name.strip().title()

print(f"Hello, {clean}!")
print(clean.upper())
print(clean[0], clean[-1])
print(clean.replace("Khan", "Roy"))
print(len(clean))`,"Thinking name.strip() changes name. It returns new text, so you must save it.","name.strip() দিলে name বদলায় ভাবা। এটি নতুন লেখা দেয়, সেটি রাখতে হয়।","What is \"Python\"[0:2]?","\"Python\"[0:2] কী?","Py. The end position is not included.","Py। শেষের জায়গাটি ধরা হয় না।"],
["Making decisions · সিদ্ধান্ত নেওয়া","if runs code only when a condition is true. elif checks another one. else is for everything left.","শর্ত সত্য হলে if-এর code চলে। elif আরেকটি শর্ত দেখে। বাকি সবের জন্য else।","If it rains, take an umbrella. If it is sunny, take a cap. Else, just go.","বৃষ্টি হলে ছাতা, রোদ হলে টুপি, না হলে এমনিই যান।",r`marks = 72

if marks >= 80:
    grade = "A+"
elif marks >= 60:
    grade = "A"
elif marks >= 40:
    grade = "Pass"
else:
    grade = "Fail"

print(marks, "->", grade)`,"Wrong spaces. Python uses the spaces at the start of a line to know what is inside the if.","ভুল ফাঁকা জায়গা। লাইনের শুরুর space দেখেই Python বোঝে কোনটি if-এর ভেতরে।","If marks = 85, how many branches run?","marks = 85 হলে কয়টি অংশ চলে?","Only one: the first true one.","একটিই: প্রথম সত্যটি।"],
["Loops · বারবার করা","for repeats work for each item. while repeats as long as a condition is true.","for প্রতিটি জিনিসের জন্য কাজ করে। while শর্ত সত্য থাকা পর্যন্ত করে।","for: greet each guest in the line. while: keep stirring until the tea is ready.","for: লাইনের প্রত্যেক অতিথিকে সালাম। while: চা না হওয়া পর্যন্ত নাড়া।",r`for day in ["Sat", "Sun", "Mon"]:
    print("Study on", day)

total = 0
for n in range(1, 6):
    total += n
print("Sum 1 to 5 =", total)

water = 3
while water > 0:
    print("glass", water)
    water -= 1`,"range(1, 5) stops at 4, not 5. The end is not included.","range(1, 5) শেষ হয় 4-এ, 5-এ নয়। শেষ সংখ্যা ধরা হয় না।","What happens if you forget water -= 1?","water -= 1 ভুলে গেলে কী হয়?","The loop never ends.","Loop আর থামে না।"],
["Functions · Function","A function is a named piece of work. You give it values, and return gives back the answer.","Function হলো নাম দেওয়া কাজ। মান দেন, return উত্তর ফেরত দেয়।","It is a juice machine: put fruit in, get juice out, as many times as you like.","জুসের মেশিন: ফল দিন, জুস নিন, যতবার খুশি।",r`def total_price(price, qty=1, discount=0):
    total = price * qty
    return total - total * discount / 100

print(total_price(50))
print(total_price(50, 3))
print(total_price(50, qty=3, discount=10))`,"Using print instead of return. Then the answer is shown but cannot be used later.","return-এর বদলে print দেওয়া। উত্তর দেখা যায়, কিন্তু পরে ব্যবহার করা যায় না।","What does a function give if it has no return?","return না থাকলে function কী দেয়?","None","None"],
  ],
  mid: [
["Lists · List","A list keeps many items in order. You can add, remove and change items. Counting starts at 0.","List অনেক জিনিস ক্রমে রাখে। যোগ, বাদ ও বদল করা যায়। গোনা শুরু 0 থেকে।","It is a shopping list on paper. You can add a line or cross one out.","কাগজে লেখা বাজারের ফর্দ। লাইন যোগ করেন, কেটেও দেন।",r`prices = [120, 45, 300]
prices.append(80)
prices.remove(45)
prices[0] = 110

print(prices)
print(sorted(prices))
print(prices[-1], prices[0:2])
print(sum(prices) / len(prices))`,"b = a does not copy a list. Both names show the same list. Use a.copy().","b = a দিলে list কপি হয় না, দুই নাম একই list দেখায়। a.copy() দিন।","What is the index of the last item?","শেষ জিনিসের index কত?","-1, or len(list) - 1.","-1, অথবা len(list) - 1।"],
["Dictionaries · Dictionary","A dictionary finds a value by its key, like a name and a phone number.","Dictionary key দিয়ে মান খোঁজে, যেমন নাম দিয়ে ফোন নম্বর।","It is a phone book. You look for the name, not the page number.","এটি ফোন বই। পাতার নম্বর নয়, নাম দিয়ে খোঁজেন।",r`stock = {"rice": 10, "oil": 4}
stock["egg"] = 30
stock["oil"] -= 1

for item, qty in stock.items():
    print(item, qty)

print(stock.get("milk", 0))
print("rice" in stock)`,"stock[\"milk\"] stops with KeyError when the key is missing. Use .get().","Key না থাকলে stock[\"milk\"] KeyError দেয়। .get() নিন।","Can two items have the same key?","দুটি জিনিসের key এক হতে পারে?","No. The new value replaces the old one.","না। নতুন মান পুরোনোটি বদলে দেয়।"],
["Tuples and sets · Tuple ও set","A tuple is a list you cannot change. A set keeps each item only once.","Tuple হলো এমন list যা বদলানো যায় না। Set প্রতিটি জিনিস একবারই রাখে।","A tuple is a printed date of birth. A set is a guest list with no repeated names.","Tuple হলো ছাপা জন্মতারিখ। Set হলো অতিথির তালিকা, নাম দুবার থাকে না।",r`point = (23.8, 90.4)
lat, lon = point
print(lat, lon)

morning = {"Rafi", "Asha", "Rafi"}
evening = {"Asha", "Nila"}
print(len(morning))
print(sorted(morning & evening))
print(sorted(morning | evening))`,"Expecting a set to keep order. It does not.","Set ক্রম রাখে ভাবা। রাখে না।","How do you remove repeats from a list quickly?","List থেকে দ্রুত একই জিনিস বাদ দেবেন কীভাবে?","list(set(items))","list(set(items))"],
["Comprehensions · এক লাইনে list","A list comprehension builds a new list in one line. You can also add a condition.","List comprehension এক লাইনে নতুন list বানায়। শর্তও দেওয়া যায়।","From a basket, take only the ripe mangoes and wash each one, in one go.","ঝুড়ি থেকে শুধু পাকা আম নিয়ে ধুয়ে ফেলুন, একবারেই।",r`prices = [120, 45, 300, 80]

with_vat = [round(p * 1.15) for p in prices]
cheap = [p for p in prices if p < 100]
sizes = {word: len(word) for word in ["tea", "sugar"]}

print(with_vat)
print(cheap)
print(sizes)`,"Making it too long. If it is hard to read, use a normal loop.","খুব লম্বা করা। পড়তে কষ্ট হলে সাধারণ loop নিন।","What does [n*n for n in range(4)] give?","[n*n for n in range(4)] কী দেয়?","[0, 1, 4, 9]","[0, 1, 4, 9]"],
["Files · File পড়া ও লেখা","open lets you read or write a file. with closes the file for you.","open দিয়ে file পড়া বা লেখা যায়। with file নিজে বন্ধ করে।","Open the notebook, write a line, close it. 'with' never forgets to close it.","খাতা খুলুন, লিখুন, বন্ধ করুন। 'with' বন্ধ করতে ভোলে না।",r`with open("sales.txt", "w") as f:
    f.write("tea,20\n")
    f.write("cake,50\n")

total = 0
with open("sales.txt") as f:
    for line in f:
        item, price = line.strip().split(",")
        total += int(price)

print("Total:", total)`,"Mode \"w\" deletes the old text. Use \"a\" to add at the end.","\"w\" পুরোনো লেখা মুছে দেয়। শেষে যোগ করতে \"a\" দিন।","Why do we use strip()?","strip() কেন দিই?","To remove the line break at the end.","লাইনের শেষের নতুন-লাইন চিহ্ন সরাতে।"],
["Handling errors · Error সামলানো","try runs risky code. If it fails, except runs, so the program does not stop.","try ঝুঁকির code চালায়। ভুল হলে except চলে, program থামে না।","You carry eggs with a tray below. If one falls, the tray catches it.","ডিম নিচ্ছেন, নিচে ট্রে। পড়লে ট্রে ধরে ফেলে।",r`def to_number(text):
    try:
        return int(text)
    except ValueError:
        print("Not a number:", text)
        return 0

values = ["12", "abc", "30"]
print(sum(to_number(v) for v in values))`,"Writing except with no error name. It hides every bug, even your typing mistakes.","Error-এর নাম ছাড়া except লেখা। সব ভুল লুকিয়ে যায়, টাইপের ভুলও।","Which error comes from 10 / 0?","10 / 0 দিলে কোন error আসে?","ZeroDivisionError","ZeroDivisionError"],
["Modules · Module","A module is ready code you can bring in with import. Python has many, and pip installs more.","Module হলো তৈরি code, import দিয়ে আনেন। Python-এ অনেক আছে, pip দিয়ে আরও আনা যায়।","You do not make your own hammer. You borrow one from the toolbox.","হাতুড়ি নিজে বানান না, toolbox থেকে নেন।",r`import math
import random
from datetime import date, timedelta

print(math.sqrt(144))
random.seed(1)
print(random.randint(1, 6) in range(1, 7))
exam = date(2026, 3, 10)
print(exam - timedelta(days=30))
print(exam.strftime("%A"))`,"Naming your own file random.py. Then import random opens your file, not Python's.","নিজের file-এর নাম random.py রাখা। তখন import random আপনার file খোলে।","How do you install pandas?","pandas কীভাবে install করবেন?","pip install pandas","pip install pandas"],
  ],
  adv: [
["Classes · Class","A class is a plan for objects. An object keeps its own data and has functions, called methods.","Class হলো object-এর নকশা। Object নিজের data রাখে ও তার function (method) থাকে।","The class is a form for a bank account. Each customer's filled form is an object.","Class হলো bank account-এর ফাঁকা form। প্রতি গ্রাহকের পূরণ করা form একটি object।",r`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Not enough money")
        self.balance -= amount
        return self.balance

acc = Account("Rafi", 500)
print(acc.withdraw(200))
try:
    acc.withdraw(1000)
except ValueError as e:
    print("Error:", e)`,"Forgetting self as the first parameter of a method.","Method-এর প্রথম parameter self দিতে ভোলা।","When does __init__ run?","__init__ কখন চলে?","When you make a new object.","নতুন object বানালে।"],
["Generators · Generator","A generator gives one value at a time with yield. It does not keep everything in memory.","Generator yield দিয়ে একবারে একটি মান দেয়। সব memory-তে রাখে না।","A tea seller makes one cup when you ask, not a thousand cups in the morning.","চাওয়ালা চাইলে এক কাপ বানান, সকালে হাজার কাপ নয়।",r`def read_in_parts(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]

for part in read_in_parts([1, 2, 3, 4, 5], 2):
    print(part)

big_sum = sum(n * n for n in range(1_000_000))
print(big_sum)`,"Using a generator twice. After one loop it is empty.","Generator দুবার ব্যবহার করা। একবার loop হলে খালি হয়ে যায়।","Why use one for a 10 GB file?","10 GB file-এ এটি কেন নেবেন?","It reads a little at a time, so memory stays low.","অল্প অল্প পড়ে, তাই memory কম লাগে।"],
["Decorators · Decorator","A decorator adds extra work around a function without changing the function.","Decorator function না বদলে তার আগে-পরে বাড়তি কাজ যোগ করে।","You put a gift in wrapping paper. The gift is the same; it just has something around it.","উপহার কাগজে মোড়ানো। উপহার একই, শুধু চারপাশে কিছু যোগ হলো।",r`import functools

def log(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print("start", func.__name__)
        result = func(*args, **kwargs)
        print("end", func.__name__)
        return result
    return wrapper

@log
def add(a, b):
    return a + b

print(add(2, 3))`,"Forgetting to return the result from the wrapper. Then you always get None.","wrapper থেকে ফল return না করা। তখন সবসময় None আসে।","What does @log above a function mean?","Function-এর উপরে @log মানে কী?","add = log(add)","add = log(add)"],
["NumPy arrays · NumPy","NumPy does maths on many numbers at once. It is much faster than a loop.","NumPy একসাথে অনেক সংখ্যার হিসাব করে। Loop-এর চেয়ে অনেক দ্রুত।","Instead of stamping letters one by one, you stamp the whole sheet at once.","একটি একটি চিঠিতে সিল না দিয়ে পুরো পাতায় একবারে সিল।",r`import numpy as np

prices = np.array([100, 200, 300])
qty = np.array([2, 1, 4])

print(prices * qty)
print((prices * qty).sum())
print(prices[prices > 150])

table = np.arange(6).reshape(2, 3)
print(table)
print(table.mean(axis=0))`,"Mixing up axis. axis=0 goes down the columns; axis=1 goes across the rows.","axis গুলিয়ে ফেলা। axis=0 column ধরে নিচে যায়, axis=1 সারি ধরে পাশে।","What is np.array([1,2]) * 3?","np.array([1,2]) * 3 কী?","[3 6]","[3 6]"],
["pandas tables · pandas","pandas works with tables, like Excel in code. A table is called a DataFrame.","pandas table নিয়ে কাজ করে, code-এ Excel-এর মতো। Table-কে DataFrame বলে।","It is an Excel sheet that listens to written commands.","এটি এমন Excel sheet যা লেখা আদেশ শোনে।",r`import pandas as pd

df = pd.DataFrame({
    "item": ["tea", "cake", "tea"],
    "price": [20, 50, 20],
    "qty": [3, 1, 5],
})
df["total"] = df["price"] * df["qty"]

print(df)
print(df.groupby("item")["total"].sum())`,"Looping over the rows. Work with whole columns; it is shorter and faster.","সারি ধরে loop করা। পুরো column নিয়ে কাজ করুন, ছোট ও দ্রুত।","How do you see the first 5 rows?","প্রথম ৫ সারি কীভাবে দেখবেন?","df.head()","df.head()"],
  ],
  job: [
["Testing your code · Code test করা","A test runs your function and checks the answer. If you break something later, the test tells you.","Test আপনার function চালিয়ে উত্তর মিলায়। পরে কিছু ভাঙলে test জানিয়ে দেয়।","You taste the soup before you serve it to guests.","অতিথিকে দেওয়ার আগে স্যুপ চেখে দেখেন।",r`def discount(price, percent):
    if not 0 <= percent <= 100:
        raise ValueError("percent must be 0 to 100")
    return price * (100 - percent) / 100

def test_discount():
    assert discount(200, 10) == 180
    assert discount(200, 0) == 200
    try:
        discount(200, 150)
        assert False
    except ValueError:
        pass

test_discount()
print("All tests passed")`,"Testing only the easy case. Also test zero, empty and wrong values.","শুধু সহজ case test করা। শূন্য, খালি ও ভুল মানও দেখুন।","Which tool runs tests at most companies?","বেশিরভাগ কোম্পানিতে test কী দিয়ে চালায়?","pytest. It finds functions that start with test_.","pytest। test_ দিয়ে শুরু function খুঁজে চালায়।"],
["Clean project setup · Project সাজানো","Each project gets its own box of libraries, called a virtual environment. requirements.txt lists them.","প্রতি project-এর library-র আলাদা বাক্স থাকে, নাম virtual environment। তালিকা থাকে requirements.txt-এ।","Every kitchen has its own spice box, so one cook does not finish another's salt.","প্রতি রান্নাঘরের নিজের মসলার বাক্স, তাই একজন আরেকজনের লবণ শেষ করে না।",r`python -m venv .venv
source .venv/bin/activate
pip install pandas scikit-learn
pip freeze > requirements.txt

# A clean project
# my_project/
#   data/           raw files, never edited
#   src/            your code
#   tests/          your tests
#   requirements.txt
#   README.md`,"Putting the .venv folder in Git. Add it to .gitignore.",".venv folder Git-এ দেওয়া। .gitignore-এ লিখুন।","How does a teammate get the same libraries?","সহকর্মী একই library কীভাবে পাবে?","pip install -r requirements.txt","pip install -r requirements.txt",{lang:"bash",note:["On Windows, use .venv\\Scripts\\activate for the second line.","Windows-এ দ্বিতীয় লাইনে .venv\\Scripts\\activate দিন।"]}],
["JSON and APIs · JSON ও API","Web services send data as JSON. json.loads turns that text into a Python dictionary.","Web service data পাঠায় JSON হিসেবে। json.loads সেই লেখাকে Python dictionary বানায়।","A parcel arrives flat-packed. You open it and build the chair.","Parcel ভাঁজ করা অবস্থায় আসে। খুলে চেয়ার বানান।",r`import json

# With a real API: requests.get(url, timeout=10).text
text = '{"city": "Dhaka", "days": [{"d": "Sat", "t": 31}, {"d": "Sun", "t": 33}]}'

data = json.loads(text)
print(data["city"])
hottest = max(data["days"], key=lambda x: x["t"])
print(hottest["d"], hottest["t"])
print(json.dumps({"ok": True}))`,"Calling an API with no timeout. Your program can wait forever.","timeout ছাড়া API ডাকা। Program অনন্তকাল বসে থাকতে পারে।","What does status code 200 mean?","Status code 200 মানে কী?","The request worked.","Request ঠিকমতো হয়েছে।"],
["Mini project: sales report · ছোট project","Join what you know: read data, clean it, group it and print a report. This is daily work in many jobs.","যা শিখেছেন জোড়া দিন: data পড়ুন, পরিষ্কার করুন, দল করুন, report দিন। অনেক চাকরির রোজকার কাজ এটাই।","You sort a messy drawer into boxes and write what is in each box.","এলোমেলো drawer গুছিয়ে বাক্সে রাখেন, গায়ে লিখে দেন কী আছে।",r`import csv, io
from collections import defaultdict

raw = """date,item,amount
2026-01-01,Tea,120
2026-01-01,cake,
2026-01-02,tea,200
2026-01-02,Cake,150
"""

totals = defaultdict(int)
skipped = 0
for row in csv.DictReader(io.StringIO(raw)):
    if not row["amount"]:
        skipped += 1
        continue
    totals[row["item"].lower()] += int(row["amount"])

for item, total in sorted(totals.items(), key=lambda x: -x[1]):
    print(f"{item:<6}{total:>6}")
print("rows skipped:", skipped)`,"Skipping bad rows silently. Always count and report them.","ভুল সারি চুপচাপ বাদ দেওয়া। কয়টি বাদ গেল সবসময় জানান।","Why use lower() on the item?","item-এ lower() কেন?","So Tea and tea count as one item.","যাতে Tea ও tea একই ধরা হয়।"],
["Interview practice · Interview অনুশীলন","Interviewers often ask small problems. Say your idea first, then write simple code, then test it.","Interview-এ প্রায়ই ছোট সমস্যা দেয়। আগে ভাবনা বলুন, তারপর সহজ code লিখুন, তারপর test করুন।","A driving examiner watches how you drive, not only whether you arrive.","Driving পরীক্ষক শুধু পৌঁছানো নয়, কীভাবে চালান তাও দেখেন।",r`from collections import Counter

def first_unique(text):
    counts = Counter(text)
    for ch in text:
        if counts[ch] == 1:
            return ch
    return None

def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return seen[target - n], i
        seen[n] = i

print(first_unique("programming"))
print(two_sum([2, 7, 11, 15], 9))`,"Writing code at once without asking about empty input or repeats.","খালি input বা একই মান নিয়ে না জিজ্ঞেস করেই code শুরু করা।","List or tuple: which one can be a dictionary key?","List না tuple: কোনটি dictionary-র key হতে পারে?","A tuple, because it cannot change.","Tuple, কারণ এটি বদলায় না।"],
  ],
};
