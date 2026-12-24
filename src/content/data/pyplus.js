const r = String.raw;
export default {
  basic: [
["Comments, names and input · Comment, নাম ও input","Code is read more often than it is written. Good names say what a thing is, comments say why.","Code লেখার চেয়ে পড়া হয় বেশি। ভালো নাম বলে জিনিসটা কী, comment বলে কেন।","Jars in the kitchen: with labels everybody can cook here, not only you.","রান্নাঘরের বয়াম: label থাকলে সবাই রাঁধতে পারে, শুধু আপনি নন।",r`VAT = 0.15                          # capital letters: never changes


def price_with_vat(price):
    """Gives the price that the customer pays."""
    return round(price * (1 + VAT), 2)


typed = "250"                       # in real life: typed = input("Price? ")
price = float(typed)
print("You pay", price_with_vat(price), "taka")

first, last = "Asha Rahman".split()
print(f"{last}, {first[0]}.")
help(price_with_vat)`,"Calling everything x, a1 and data2. In a week you do not know it yourself.","সব কিছুর নাম x, a1, data2। এক সপ্তাহ পরে নিজেই জানবেন না।","What does input() always give back?","input() সব সময় কী ফেরত দেয়?","Text. For calculating turn it into a number with int() or float().","Text। হিসাবের জন্য int() বা float() দিয়ে সংখ্যা বানান।",{}],
["Loops with style: enumerate, zip, sorted · সুন্দর loop: enumerate, zip, sorted","Python has small helpers so that you almost never need a counter like i = i + 1.","Python-এর ছোট সাহায্যকারী আছে, তাই i = i + 1 প্রায় কখনো লাগে না।","Walking through a market with a friend: he counts, you look at the goods.","বন্ধুর সাথে বাজারে হাঁটা: সে গোনে, আপনি জিনিস দেখেন।",r`names = ["Rice", "Tea", "Milk"]
prices = [80, 60, 90]

for number, name in enumerate(names, start=1):
    print(number, name)

for name, price in zip(names, prices, strict=True):
    print(f"{name:<6}{price:>5} taka")

shop = dict(zip(names, prices))
print(sorted(shop, key=shop.get, reverse=True))
print(max(shop, key=shop.get), any(p > 85 for p in prices), all(p > 50 for p in prices))

numbers = [1, 2, 3, 4, 5, 6]
print(numbers[1:4], numbers[-2:], numbers[::-1])
first, *middle, last = numbers
print(first, middle, last)`,"for i in range(len(names)). It works, but nobody enjoys reading it.","for i in range(len(names))। চলে, কিন্তু পড়তে কারও ভালো লাগে না।","Two lists of different length in zip: what happens?","zip-এ দুই অসমান list: কী হয়?","It stops at the shorter one. With strict=True it complains instead.","ছোটটায় থামে। strict=True দিলে বদলে আপত্তি করে।",{}],
["Dates and times · তারিখ ও সময়","datetime calculates with days and hours, zoneinfo knows the time zones.","datetime দিন আর ঘণ্টা হিসাব করে, zoneinfo time zone জানে।","A wall with clocks in the bank: Dhaka, London, New York. The same moment, three hands.","Bank-এর দেয়ালে ঘড়ি: ঢাকা, London, New York। একই মুহূর্ত, তিন সময়।",r`from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

today = date(2026, 12, 24)                      # in real life: date.today()
exam = date(2027, 2, 15)
print((exam - today).days, "days left")
print("in two weeks:", today + timedelta(weeks=2))
print(exam.strftime("%A, %d %B %Y"))

moment = datetime(2026, 12, 24, 4, 30, tzinfo=timezone.utc)
for city in ["Asia/Dhaka", "Europe/London", "America/New_York"]:
    print(f"{city:<18}{moment.astimezone(ZoneInfo(city)):%H:%M}")

print(datetime.fromisoformat("2026-12-24T10:30:00+06:00") == moment)
print(datetime.strptime("24/12/2026", "%d/%m/%Y").date())`,"Saving the local time without a zone. Save in UTC and convert only for showing.","Zone ছাড়া স্থানীয় সময় রাখা। UTC-তে রাখুন, শুধু দেখানোর সময় বদলান।","How many days until the exam?","পরীক্ষার কত দিন বাকি?","Take one date from the other. The result is a timedelta with .days.","এক তারিখ থেকে আরেকটা বাদ দিন। ফল timedelta, তাতে .days।",{}],
["Find patterns: regular expressions · Pattern খোঁজা: regular expression","A regular expression describes how a text looks: three digits, then a dash, then letters.","Regular expression বলে লেখা দেখতে কেমন: তিন অঙ্ক, তারপর dash, তারপর অক্ষর।","A stencil that you push over a page until it fits.","ছাঁচ, পাতার উপর ঠেলে ঠেলে যেখানে মেলে।",r`import re

text = """Asha 01711-222333, paid 1,250 taka on 2026-12-24
Babul 01811222333, paid 90 taka on 2026-12-20"""

print(re.findall(r"01[3-9]\d{2}-?\d{6}", text))

line = re.compile(r"(?P<name>\w+) (?P<phone>[\d-]+), paid (?P<taka>[\d,]+) taka on (?P<day>[\d-]+)")
for m in line.finditer(text):
    print(m["name"], int(m["taka"].replace(",", "")), m["day"])

print(re.sub(r"(\d{3})\d{5}(\d{3})", r"\1*****\2", "01711222333"))
print(bool(re.fullmatch(r"[a-z0-9._]+@[a-z0-9-]+\.[a-z]{2,}", "asha@example.com")))`,"Forgetting the r in front. \"\\d\" may be understood wrongly, r\"\\d\" never.","সামনের r ভুলে যাওয়া। \"\\d\" ভুল বোঝা যেতে পারে, r\"\\d\" কখনো নয়।","When should you not use one?","কখন ব্যবহার করবেন না?","For HTML and JSON. There are finished readers for those.","HTML আর JSON-এ। সেগুলোর তৈরি reader আছে।",{}],
  ],
  mid: [
["Dataclasses and type hints · Dataclass ও type hint","A dataclass writes the boring part of a class for you. Type hints tell the editor what fits where.","Dataclass class-এর একঘেয়ে অংশ লিখে দেয়। Type hint editor-কে বলে কোথায় কী মানায়।","A form with printed boxes. You only fill it in.","ছাপা ঘরওয়ালা form। শুধু ভরেন।",r`from dataclasses import dataclass, field, replace


@dataclass(frozen=True)
class Item:
    name: str
    price: int
    count: int = 1

    @property
    def total(self) -> int:
        return self.price * self.count


@dataclass
class Order:
    customer: str
    items: list[Item] = field(default_factory=list)

    def add(self, item: Item) -> "Order":
        self.items.append(item)
        return self

    def total(self) -> int:
        return sum(i.total for i in self.items)


def find(orders: list[Order], name: str) -> Order | None:
    return next((o for o in orders if o.customer == name), None)


order = Order("Asha").add(Item("Rice", 80, 2)).add(Item("Tea", 60))
print(order)
print(order.total(), find([order], "Babul"))
print(replace(order.items[0], count=5).total)
try:
    order.items[0].price = 1
except Exception as e:
    print(type(e).__name__, e)`,"Believing Python checks the hints while running. It does not. The tool mypy or your editor does.","চলার সময় Python hint যাচাই করে ভাবা। করে না। mypy বা editor করে।","Why field(default_factory=list) and not = []?","= [] না লিখে field(default_factory=list) কেন?","Otherwise all orders would share the same list.","না হলে সব order একই list ভাগ করত।",{}],
["Classes that grow: inheritance and special methods · Class বড় হয়: inheritance ও special method","A child class takes over everything and changes only what is different. Special methods let your objects feel like built-in ones.","সন্তান class সব পায়, শুধু আলাদাটুকু বদলায়। Special method-এ আপনার object Python-এর নিজের মতো আচরণ করে।","A family recipe: grandmother's curry, only the daughter adds coconut.","পারিবারিক রেসিপি: দাদির তরকারি, মেয়ে শুধু নারকেল দেয়।",r`from abc import ABC, abstractmethod


class Payment(ABC):
    def __init__(self, taka):
        self.taka = taka

    @abstractmethod
    def fee(self): ...

    def total(self):
        return self.taka + self.fee()

    def __repr__(self):
        return f"{type(self).__name__}({self.taka})"

    def __lt__(self, other):
        return self.total() < other.total()


class Cash(Payment):
    def fee(self):
        return 0


class Mobile(Payment):
    def fee(self):
        return max(5, round(self.taka * 0.0185))


class Card(Mobile):
    def fee(self):
        return super().fee() + 10


payments = [Card(500), Cash(520), Mobile(1000)]
for p in sorted(payments):
    print(p, p.total())
try:
    Payment(10)
except TypeError as e:
    print("No:", e)`,"Five levels of inheritance. Two are enough. Otherwise put one object into the other.","পাঁচ স্তরের inheritance। দুই-ই যথেষ্ট। না হলে এক object-এর ভেতরে আরেকটা রাখুন।","What is an abstract class good for?","Abstract class কী কাজে?","It says what every child must be able to do. If one forgets it, Python refuses to make the object.","বলে প্রতি সন্তানকে কী পারতেই হবে। কেউ ভুললে Python object বানায় না।",{}],
["with: open and surely close · with: খোলা, আর নিশ্চিত বন্ধ","with takes care that something is tidied up at the end, also when an error comes in between.","with খেয়াল রাখে শেষে যেন গোছানো হয়, মাঝে error এলেও।","A door with a spring. It closes by itself, even when you run out.","Spring-ওয়ালা দরজা। দৌড়ে বেরোলেও নিজেই বন্ধ হয়।",r`import os
import tempfile
import time
from contextlib import contextmanager
from pathlib import Path


@contextmanager
def safe_write(path):
    """Writes to a new file first. The old one is only replaced if all went well."""
    new = Path(f"{path}.new")
    try:
        with open(new, "w", encoding="utf-8") as f:
            yield f
        os.replace(new, path)
    finally:
        new.unlink(missing_ok=True)


@contextmanager
def stopwatch(name):
    start = time.perf_counter()
    yield
    print(name, "was quick" if time.perf_counter() - start < 1 else "was slow")


folder = Path(tempfile.mkdtemp())
file = folder / "list.txt"
with safe_write(file) as f:
    f.write("rice\ntea\n")
try:
    with safe_write(file) as f, stopwatch("writing"):
        f.write("half a li")
        raise RuntimeError("power cut")
except RuntimeError as e:
    print("Error:", e)
print(file.read_text().split(), [p.name for p in folder.iterdir()])`,"open() without with. If an error comes, the file stays open and the last lines may be missing.","with ছাড়া open()। Error এলে file খোলা থাকে, শেষ লাইন হারাতে পারে।","Can you make your own?","নিজেরটা বানানো যায়?","Yes, with @contextmanager: what stands before yield opens, what stands after it closes.","হ্যাঁ, @contextmanager দিয়ে: yield-এর আগে যা খোলে, পরে যা বন্ধ করে।",{}],
["A database without a server: SQLite · Server ছাড়া database: SQLite","SQLite is built into Python: a complete database in one file.","SQLite Python-এর ভেতরেই আছে: এক file-এ পুরো database।","A filing cabinet that fits in your pocket.","পকেটে আঁটে এমন file-এর আলমারি।",r`import sqlite3

db = sqlite3.connect(":memory:")                 # or "shop.db"
db.row_factory = sqlite3.Row
db.executescript("""
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer INTEGER REFERENCES customers, taka INTEGER CHECK (taka > 0));
""")

with db:
    db.executemany("INSERT INTO customers(name) VALUES (?)", [("Asha",), ("O'Brien",), ("Chan",)])
    db.executemany("INSERT INTO orders(customer, taka) VALUES (?, ?)", [(1, 120), (1, 300), (2, 40)])

for r in db.execute("""
    SELECT name, count(o.id) AS n, coalesce(sum(taka), 0) AS taka
    FROM customers c LEFT JOIN orders o ON o.customer = c.id GROUP BY c.id ORDER BY taka DESC"""):
    print(f"{r['name']:<8}{r['n']} orders {r['taka']:>4} taka")

evil = "x' OR '1'='1"
print("found:", db.execute("SELECT * FROM customers WHERE name = ?", (evil,)).fetchall())

try:
    with db:
        db.execute("DELETE FROM orders")
        db.execute("INSERT INTO orders(customer, taka) VALUES (1, -5)")
except sqlite3.IntegrityError as e:
    print("taken back:", e)
print(db.execute("SELECT count(*) FROM orders").fetchone()[0], "orders are still there")`,"Building SQL with f-strings. Whoever types the name can then change your command. Use ? always.","f-string দিয়ে SQL বানানো। তখন যে নাম লেখে সে-ই আপনার command বদলাতে পারে। সব সময় ? দিন।","When is SQLite not enough?","SQLite কখন যথেষ্ট নয়?","When many people write at the same time from several servers. Then take PostgreSQL.","অনেক মানুষ কয়েক server থেকে একসাথে লিখলে। তখন PostgreSQL নিন।",{}],
["Logging instead of print · print-এর বদলে logging","A log says when, how important and what. Later you decide without changing code what you want to see.","Log বলে কখন, কত জরুরি, কী। পরে code না বদলেই ঠিক করেন কী দেখবেন।","The black box of an aeroplane. Nobody reads it on a good day.","বিমানের black box। ভালো দিনে কেউ পড়ে না।",r`import logging
import sys

logging.basicConfig(level=logging.INFO, stream=sys.stdout, format="%(levelname)-8s %(name)s: %(message)s")
log = logging.getLogger("shop.orders")


class HidePhones(logging.Filter):
    def filter(self, record):
        import re
        record.msg = re.sub(r"(01\d)\d{5}(\d{3})", r"\1*****\2", record.getMessage())
        record.args = ()
        return True


log.addFilter(HidePhones())


def sell(item, count, stock):
    log.debug("sell called with %s %s", item, count)
    if count > stock:
        log.warning("only %s of %s left, 01711222333 asked for %s", stock, item, count)
        return
    try:
        log.info("sold %s %s, %.1f each", count, item, 100 / count)
    except ZeroDivisionError:
        log.exception("strange order")


sell("Rice", 4, 10)
sell("Tea", 40, 10)
sell("Milk", 0, 10)`,"Writing passwords or card numbers into the log. It is read by more people than you think.","Log-এ password বা card number লেখা। আপনি যা ভাবেন তার চেয়ে বেশি মানুষ পড়ে।","Which level for what?","কোন level কীসের জন্য?","INFO: normal steps. WARNING: strange, but it goes on. ERROR: something did not work.","INFO: স্বাভাবিক ধাপ। WARNING: অদ্ভুত, তবু চলে। ERROR: কিছু একটা হয়নি।",{}],
  ],
  adv: [
["Many things at once: asyncio · একসাথে অনেক কিছু: asyncio","Waiting for ten servers one after the other is slow. With async all ten wait at the same time.","দশ server-এর জন্য একে একে অপেক্ষা ধীর। async-এ দশটাই একসাথে অপেক্ষা করে।","A waiter with ten tables. He does not stand at one until the food is ready.","দশ টেবিলের এক waiter। খাবার না হওয়া পর্যন্ত এক টেবিলে দাঁড়িয়ে থাকে না।",r`import asyncio
import time


async def ask(server, seconds, limit):
    async with limit:
        await asyncio.sleep(seconds)              # in real life: await client.get(url)
        if server == "s3":
            raise ConnectionError("s3 is down")
        return f"{server} ok"


async def main():
    limit = asyncio.Semaphore(5)                  # five at a time, be polite
    start = time.perf_counter()
    results = await asyncio.gather(*(ask(f"s{i}", 0.2, limit) for i in range(10)), return_exceptions=True)
    print([str(r) for r in results][:5], "...")
    print(f"10 servers of 0.2 s each took about {time.perf_counter() - start:.1f} s")

    try:
        async with asyncio.timeout(0.1):
            await ask("slow", 5, limit)
    except TimeoutError:
        print("too slow, we stop waiting")

    async with asyncio.TaskGroup() as group:      # all together, or none
        a = group.create_task(ask("a", 0.1, limit))
        b = group.create_task(ask("b", 0.1, limit))
    print(a.result(), b.result())


asyncio.run(main())`,"time.sleep() inside async. It stops everybody. Use await asyncio.sleep().","async-এর ভেতরে time.sleep()। সবাইকে থামায়। await asyncio.sleep() নিন।","Does async make calculating quicker?","async কি হিসাব দ্রুত করে?","No, only waiting. For calculating take several processes.","না, শুধু অপেক্ষা। হিসাবের জন্য কয়েক process নিন।",{"noTry": 1}],
["Threads and processes · Thread ও process","Threads are good for waiting with normal code. Processes use all cores of the computer for calculating.","সাধারণ code-এ অপেক্ষার জন্য thread ভালো। হিসাবের জন্য process computer-এর সব core ব্যবহার করে।","Threads: one cook with several pots. Processes: several cooks.","Thread: কয়েক হাঁড়ির এক বাবুর্চি। Process: কয়েক বাবুর্চি।",r`import threading
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor


def download(n):
    time.sleep(0.2)
    return n * n


def count_primes(limit):
    return sum(all(n % d for d in range(2, int(n**0.5) + 1)) for n in range(2, limit))


class Till:
    def __init__(self):
        self.taka, self.lock = 0, threading.Lock()

    def add(self, x):
        with self.lock:                           # only one at a time in here
            old = self.taka
            time.sleep(0)
            self.taka = old + x


if __name__ == "__main__":
    start = time.perf_counter()
    with ThreadPoolExecutor(8) as pool:
        print(list(pool.map(download, range(8))), f"in {time.perf_counter() - start:.1f} s")

    till = Till()
    with ThreadPoolExecutor(8) as pool:
        for _ in range(1000):
            pool.submit(till.add, 1)
    print("in the till:", till.taka)

    with ProcessPoolExecutor(2) as pool:
        print(list(pool.map(count_primes, [20_000, 30_000])))`,"Two threads changing the same number without a lock. Now and then one change is lost.","Lock ছাড়া দুই thread একই সংখ্যা বদলায়। মাঝে মাঝে এক বদল হারায়।","How do I choose?","কীভাবে বাছব?","Waiting: threads or asyncio. Calculating: processes. Not sure: measure.","অপেক্ষা: thread বা asyncio। হিসাব: process। নিশ্চিত না: মাপুন।",{"noTry": 1}],
["Check data at the border: Pydantic · সীমানায় data যাচাই: Pydantic","Data from outside can be anything. Pydantic checks it against your model and explains each mistake.","বাইরের data যা খুশি হতে পারে। Pydantic আপনার model-এর সাথে মেলায়, প্রতি ভুল বুঝিয়ে দেয়।","The guard at the gate checks the tickets. Inside nobody has to ask again.","Gate-এর পাহারাদার ticket দেখে। ভেতরে আর কাউকে জিজ্ঞেস করতে হয় না।",r`from datetime import date

from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator


class Item(BaseModel):
    name: str = Field(min_length=2)
    kg: float = Field(gt=0, le=50)


class Order(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    phone: str
    day: date
    items: list[Item] = Field(min_length=1)

    @field_validator("phone")
    @classmethod
    def bangladeshi(cls, v: str) -> str:
        if not (v.isdigit() and len(v) == 11 and v.startswith("01")):
            raise ValueError("11 digits, starts with 01")
        return v


good = Order.model_validate_json('{"phone": " 01711222333 ", "day": "2026-12-24", "items": [{"name": "Rice", "kg": "5"}]}')
print(good.items[0].kg + 1, good.day.year)
print(good.model_dump_json())

try:
    Order.model_validate({"phone": "123", "day": "soon", "items": [{"name": "Tea", "kg": -1}], "admin": True})
except ValidationError as e:
    for x in e.errors():
        print(".".join(map(str, x["loc"])), "->", x["msg"])`,"Checking with twenty ifs all over the code. One gets forgotten.","Code-এর সবখানে বিশটা if দিয়ে যাচাই। একটা বাদ পড়ে।","Dataclass or Pydantic?","Dataclass, না Pydantic?","Inside your program a dataclass. At the border, for JSON and forms, Pydantic.","Program-এর ভেতরে dataclass। সীমানায়, JSON আর form-এ, Pydantic।",{"noTry": 1}],
["Read web pages: scraping · Web পাতা পড়া: scraping","BeautifulSoup takes HTML apart. You say which boxes you want, and get texts and numbers.","BeautifulSoup HTML খোলে। কোন বাক্স চাই বলেন, লেখা আর সংখ্যা পান।","Cutting coupons out of a newspaper with scissors.","কাঁচি দিয়ে খবরের কাগজ থেকে coupon কাটা।",r`import csv
import io
from urllib.robotparser import RobotFileParser

from bs4 import BeautifulSoup

page = """<h1>Book shop</h1>
<div class="book"><h2>Python <b>Basics</b></h2><span class="price">৳ 450</span><a href="/b/1">more</a></div>
<div class="book"><h2>Clean Code</h2><span class="price">৳ 1,200</span><a href="/b/2">more</a></div>
<div class="book"><h2>Sold out book</h2></div>"""

rules = RobotFileParser()
rules.parse(["User-agent: *", "Disallow: /admin"])
print("may we?", rules.can_fetch("my-bot", "/books"), rules.can_fetch("my-bot", "/admin/users"))

books = []
for box in BeautifulSoup(page, "html.parser").select("div.book"):
    price = box.select_one(".price")
    books.append({
        "title": box.h2.get_text(" ", strip=True),
        "taka": int(price.text.strip("৳ ").replace(",", "")) if price else None,
        "link": box.a["href"] if box.a else "",
    })

out = io.StringIO()                               # or open("books.csv", "w", newline="", encoding="utf-8-sig")
w = csv.DictWriter(out, fieldnames=books[0])
w.writeheader()
w.writerows(books)
print(out.getvalue())`,"Scraping without asking. Read robots.txt and the rules of the site, go slowly, and take an API if there is one.","না জিজ্ঞেস করে scrape। robots.txt আর site-এর নিয়ম পড়ুন, আস্তে চলুন, API থাকলে সেটাই নিন।","The page is empty in Python, but full in the browser. Why?","Python-এ পাতা খালি, browser-এ ভরা। কেন?","JavaScript fills it later. Look for its API in the network tab, or use Playwright.","JavaScript পরে ভরে। Network tab-এ তার API খুঁজুন, বা Playwright নিন।",{"noTry": 1, "note": ["pip install beautifulsoup4 httpx. In real life: page = httpx.get(url, timeout=10).text", "pip install beautifulsoup4 httpx। আসল কাজে: page = httpx.get(url, timeout=10).text"]}],
  ],
  job: [
["Your own command line tool · নিজের command line tool","argparse makes commands, options and a help page. With pyproject.toml anybody can install your program.","argparse বানায় command, option আর help পাতা। pyproject.toml থাকলে যে কেউ আপনার program install করতে পারে।","A machine with labelled buttons instead of open wires.","খোলা তারের বদলে label-ওয়ালা button-এর যন্ত্র।",r`import argparse
import sys
import tempfile
from collections import defaultdict
from pathlib import Path

KINDS = {"pictures": {".jpg", ".png"}, "papers": {".pdf", ".docx", ".txt"}, "music": {".mp3"}}


def plan(folder: Path) -> dict[str, list[Path]]:
    out = defaultdict(list)
    for f in sorted(folder.iterdir()):
        if f.is_file():
            out[next((k for k, ends in KINDS.items() if f.suffix.lower() in ends), "other")].append(f)
    return out


def main(argv=None) -> int:
    p = argparse.ArgumentParser(prog="tidy", description="Sorts the files of a folder into sub-folders.")
    p.add_argument("folder", type=Path)
    p.add_argument("--really", action="store_true", help="move the files (without it: only show the plan)")
    a = p.parse_args(argv)
    if not a.folder.is_dir():
        print(f"tidy: {a.folder} is not a folder", file=sys.stderr)
        return 2
    for kind, files in plan(a.folder).items():
        print(f"{kind}: {', '.join(f.name for f in files)}")
        for f in files if a.really else []:
            (a.folder / kind).mkdir(exist_ok=True)
            target = a.folder / kind / f.name
            if not target.exists():
                f.rename(target)
    return 0


if __name__ == "__main__":
    d = Path(tempfile.mkdtemp())
    for n in ["a.JPG", "bill.pdf", "song.mp3", "x.zip"]:
        (d / n).touch()
    print("$ tidy downloads"); main([str(d)])
    print("$ tidy downloads --really"); main([str(d), "--really"])
    print(sorted(str(f.relative_to(d)) for f in d.rglob("*") if f.is_file()))
    print("exit code for nonsense:", main(["/no/such/folder"]))`,"Printing errors like normal text and always ending with 0. Other programs then think all is well.","Error সাধারণ লেখার মতো print, আর সব সময় 0 দিয়ে শেষ। অন্য program ভাবে সব ঠিক।","Why does main() get argv?","main() argv পায় কেন?","So that a test can call it with its own words.","যাতে test নিজের শব্দ দিয়ে ডাকতে পারে।",{"noTry": 1, "note": ["Next to it: pyproject.toml with [project.scripts] tidy = \"tidy:main\". Then pip install . gives you the command tidy.", "পাশে: pyproject.toml, তাতে [project.scripts] tidy = \"tidy:main\"। তারপর pip install . দিলে tidy command পান।"]}],
["A project like in a company · Company-র মতো project","Own environment, fixed versions, formatter, type check, tests. With uv and ruff this takes five minutes.","নিজের environment, স্থির version, formatter, type যাচাই, test। uv আর ruff দিয়ে পাঁচ মিনিট।","A clean workbench. Every tool has its place before the work begins.","পরিষ্কার কাজের টেবিল। কাজ শুরুর আগেই প্রতি যন্ত্রের জায়গা আছে।",r`uv init shop && cd shop          new project, makes pyproject.toml
uv add httpx pydantic            packages, versions are written into uv.lock
uv add --dev pytest ruff mypy    tools only for you
uv run python -m shop            runs in the right environment

shop/
  pyproject.toml      name, versions, settings of the tools
  uv.lock             exact versions, for everybody the same
  src/shop/           your code
    __init__.py
    __main__.py       python -m shop
    orders.py         rules, without web and database
    db.py  web.py     the edges
  tests/test_orders.py
  .env.example        which settings exist, without real passwords
  .github/workflows/check.yml

Before each commit
  uv run ruff format .      looks
  uv run ruff check --fix   mistakes and unused things
  uv run mypy src           do the types fit?
  uv run pytest             does it work?

Without uv, the classic way
  python -m venv .venv && source .venv/bin/activate      (Windows: .venv\Scripts\activate)
  pip install -r requirements.txt`,"pip install into the system Python. Two projects then fight about versions.","System Python-এ pip install। দুই project তখন version নিয়ে লড়ে।","Which files belong into Git, which not?","Git-এ কী যায়, কী যায় না?","Code, pyproject.toml and uv.lock yes. .venv, .env and __pycache__ no.","Code, pyproject.toml আর uv.lock যায়। .venv, .env আর __pycache__ নয়।",{"lang": "text"}],
["Project: a price watcher · Project: দামের পাহারাদার","Everything together: ask a shop, compare with yesterday in SQLite, report only the changes, and all of it with tests.","সব একসাথে: দোকানকে জিজ্ঞেস, SQLite-এ গতকালের সাথে তুলনা, শুধু বদল জানানো, আর সব test-সহ।","A friend who walks through the market each morning and only calls when something is cheaper.","যে বন্ধু রোজ সকালে বাজারে ঘোরে, কিছু সস্তা হলেই শুধু ফোন করে।",r`import sqlite3
from collections.abc import Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class Change:
    name: str
    old: int
    new: int

    def __str__(self):
        percent = (self.new - self.old) * 100 / self.old
        return f"{self.name}: {self.old} -> {self.new} taka ({percent:+.0f}%)"


class History:
    def __init__(self, path=":memory:"):
        self.db = sqlite3.connect(path)
        self.db.execute("CREATE TABLE IF NOT EXISTS prices (name TEXT, taka INTEGER, at TEXT DEFAULT CURRENT_TIMESTAMP)")

    def last(self, name) -> int | None:
        row = self.db.execute("SELECT taka FROM prices WHERE name = ? ORDER BY rowid DESC LIMIT 1", (name,)).fetchone()
        return row and row[0]

    def add(self, name, taka):
        with self.db:
            self.db.execute("INSERT INTO prices(name, taka) VALUES (?, ?)", (name, taka))


def watch(fetch: Callable[[], dict[str, int]], history: History, at_least=5) -> list[Change]:
    """Stores new prices and gives back the changes of at least 5 percent."""
    changes = []
    for name, taka in fetch().items():
        old = history.last(name)
        if old == taka:
            continue
        history.add(name, taka)
        if old and abs(taka - old) * 100 / old >= at_least:
            changes.append(Change(name, old, taka))
    return sorted(changes, key=lambda c: (c.new - c.old) / c.old)


def test_watch():
    h = History()
    assert watch(lambda: {"Rice": 80, "Tea": 60}, h) == []                 # first day: nothing to compare
    assert watch(lambda: {"Rice": 80, "Tea": 60}, h) == []
    assert [str(c) for c in watch(lambda: {"Rice": 72, "Tea": 61, "Egg": 12}, h)] == ["Rice: 80 -> 72 taka (-10%)"]
    assert h.db.execute("SELECT count(*) FROM prices").fetchone()[0] == 5  # only changes are stored


if __name__ == "__main__":
    test_watch()
    print("tests passed")
    history = History()
    days = [{"Rice": 80, "Oil": 200, "Tea": 60}, {"Rice": 80, "Oil": 170, "Tea": 62}, {"Rice": 96, "Oil": 170, "Tea": 62}]
    for number, shop in enumerate(days, 1):                                # in real life: fetch from the web once a day
        found = watch(lambda: shop, history)
        print(f"day {number}:", "; ".join(map(str, found)) or "nothing new")`,"Doing the fetching, comparing and sending in one function. Then nothing can be tested alone.","আনা, মেলানো, পাঠানো এক function-এ। তখন কিছুই আলাদা test করা যায় না।","How do you let it run every day?","রোজ চালাবেন কীভাবে?","cron on Linux, Task Scheduler on Windows, or a scheduled GitHub Action.","Linux-এ cron, Windows-এ Task Scheduler, বা সময় ধরা GitHub Action।",{"noTry": 1}],
["Interview: Python in twelve questions · Interview: বারো প্রশ্নে Python","Say your answer aloud first, then look. Behind each answer there should be an example from your own code.","আগে নিজের উত্তর জোরে বলুন, পরে দেখুন। প্রতি উত্তরের পেছনে নিজের code-এর উদাহরণ থাকুক।","A mirror before the wedding, not the wedding.","বিয়ের আগে আয়না, বিয়ে নয়।",r`#  1 list or tuple?          can change / cannot, so a tuple may be a key of a dict
#  2 is or ==?               the same object / the same value. Use is only for None
#  3 *args, **kwargs?        any number of values / of named values
#  4 What is the GIL?        one thread at a time runs Python code. Waiting threads do not mind
#  5 Generator?              gives values one by one, needs little memory
#  6 Decorator?              a function that wraps another one
#  7 Shallow or deep copy?   only the outer box / also everything inside
#  8 @staticmethod, @classmethod?   gets nothing / gets the class, good for other ways to build
#  9 How are dicts so quick?  a hash tells directly where to look
# 10 Virtual environment?    own packages for each project
# 11 try, except, else, finally?   else runs only without an error


def add(x, box=[]):                 # the famous trap
    box.append(x)
    return box


print(add(1), end=" then ")
print(add(2))


def add_right(x, box=None):
    box = [] if box is None else box
    box.append(x)
    return box


print(add_right(1), add_right(2))

fs = [lambda: i for i in range(3)]
print([f() for f in fs], [f() for f in [lambda i=i: i for i in range(3)]])

a = [[0] * 3] * 2
a[0][0] = 9
print(a)

# 12 the live task: the most frequent words
from collections import Counter
print(Counter("the cat and the dog and the bird".split()).most_common(2))`,"Reciting definitions without being able to write ten lines.","দশ লাইন লিখতে না পেরে সংজ্ঞা মুখস্থ বলা।","What does this famous function print? Guess before you look.","এই বিখ্যাত function কী print করে? দেখার আগে ভাবুন।","[1], then [1, 2]. The default list is made only once.","[1], তারপর [1, 2]। Default list একবারই বানানো হয়।",{}],
  ],
};
