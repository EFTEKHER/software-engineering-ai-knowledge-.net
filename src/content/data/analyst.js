const r = String.raw;
export default {
  basic: [
["What a data analyst does · Data analyst কী করে","An analyst turns data into an answer someone can use. The steps are: ask, get, clean, explore, explain.","Analyst data থেকে কাজে লাগার মতো উত্তর বের করে। ধাপ: প্রশ্ন, data আনা, পরিষ্কার, খোঁজা, বোঝানো।","A doctor asks what hurts, does tests, and then tells you in simple words what to do.","ডাক্তার জিজ্ঞেস করেন কোথায় ব্যথা, পরীক্ষা করেন, তারপর সহজ কথায় বলেন কী করবেন।",r`steps = [
    ("Ask", "Why did sales fall in May?"),
    ("Get", "orders table, January to May"),
    ("Clean", "remove test orders and repeats"),
    ("Explore", "split by city, product and week"),
    ("Explain", "One shop was closed for 9 days"),
]
for number, (step, example) in enumerate(steps, 1):
    print(f"{number}. {step:<8} {example}")`,"Starting with the data, not the question. You get many charts and no answer.","প্রশ্ন নয়, data দিয়ে শুরু করা। অনেক chart হয়, উত্তর হয় না।","What is the best first question to a manager?","Manager-কে প্রথম কোন প্রশ্ন করবেন?","What will you decide with this?","এটি দিয়ে কী সিদ্ধান্ত নেবেন?"],
["Load and look · Data আনা ও দেখা","First read the file, then look at its size, its first rows and its empty cells.","আগে file পড়ুন, তারপর কত বড়, প্রথম সারি ও খালি ঘর দেখুন।","Before you cook, you open the bag and see what is inside.","রান্নার আগে ব্যাগ খুলে দেখেন ভেতরে কী আছে।",r`import io
import pandas as pd

csv = """order_id,date,city,item,qty,price
1,2026-01-03,Dhaka,Tea,2,20
2,2026-01-04,Khulna,Cake,1,50
3,2026-01-04,Dhaka,Coffee,,80
4,2026-02-01,Sylhet,Tea,5,20
"""
df = pd.read_csv(io.StringIO(csv), parse_dates=["date"])

print(df.shape)
print(df.head(3))
print(df.isna().sum())`,"Trusting the data at once. Count the rows and compare with the source.","সাথে সাথে data-কে বিশ্বাস করা। সারি গুনে মূল উৎসের সাথে মিলান।","Which command shows types and empty cells together?","কোন command type ও খালি ঘর একসাথে দেখায়?","df.info()","df.info()"],
["Choose rows and columns · সারি ও column বাছা","Use a list of names for columns and a condition for rows. Join conditions with & and |.","Column-এর জন্য নামের তালিকা, সারির জন্য শর্ত দিন। শর্ত জুড়তে & ও |।","From a full class, call only the girls who play cricket.","পুরো ক্লাস থেকে শুধু cricket খেলা মেয়েদের ডাকুন।",r`import pandas as pd

df = pd.DataFrame({
    "name": ["Asha", "Rafi", "Nila", "Tanim"],
    "city": ["Dhaka", "Khulna", "Dhaka", "Sylhet"],
    "sales": [120, 80, 150, 95],
})
print(df[["name", "sales"]])
print(df[(df["city"] == "Dhaka") & (df["sales"] > 130)])
print(df.loc[df["sales"].idxmax(), "name"])
print(df.query("sales < 100")["name"].tolist())`,"Leaving out the brackets around each condition when you use &.","& দিলে প্রতিটি শর্তের চারপাশে বন্ধনী না দেওয়া।","How do you choose rows from a list of cities?","কয়েকটি শহরের সারি কীভাবে বাছবেন?","df[df['city'].isin(['Dhaka', 'Khulna'])]","df[df['city'].isin(['Dhaka', 'Khulna'])]"],
["Sort and make new columns · সাজানো ও নতুন column","Make a new column from old ones, then sort to see the top and the bottom.","পুরোনো column থেকে নতুন column বানান, তারপর সাজিয়ে সেরা ও খারাপ দেখুন।","You write the total on each bill and then put the biggest bill on top.","প্রতি bill-এ মোট লিখে সবচেয়ে বড়টি উপরে রাখেন।",r`import pandas as pd

df = pd.DataFrame({"item": ["Tea", "Cake", "Coffee"],
                   "price": [20, 50, 80], "cost": [8, 30, 35], "qty": [90, 20, 40]})

df["profit"] = (df["price"] - df["cost"]) * df["qty"]
df["share %"] = (df["profit"] / df["profit"].sum() * 100).round(1)
df["size"] = pd.cut(df["profit"], [0, 500, 1500, 10_000], labels=["small", "medium", "big"])

print(df.sort_values("profit", ascending=False))`,"Forgetting to save the sorted table. sort_values returns a new one.","সাজানো table না রাখা। sort_values নতুন table দেয়।","Which item earns the most?","কোন item সবচেয়ে বেশি আয় দেয়?","Coffee, although Tea sells more cups.","Coffee, যদিও চা বেশি বিক্রি হয়।"],
  ],
  mid: [
["Missing values · খালি ঘর","First ask why a value is missing. Then fill it, drop it or mark it.","আগে জানুন মান কেন নেই। তারপর ভরুন, বাদ দিন বা চিহ্ন দিন।","An empty chair can mean the guest is late, or was never invited.","ফাঁকা চেয়ার মানে অতিথি দেরি করছে, বা দাওয়াতই পায়নি।",r`import numpy as np
import pandas as pd

df = pd.DataFrame({"city": ["Dhaka", "Dhaka", "Khulna", "Khulna"],
                   "income": [40, np.nan, 20, 24],
                   "phone": ["017", None, None, "018"]})

df["income_was_missing"] = df["income"].isna()
df["income"] = df["income"].fillna(df.groupby("city")["income"].transform("median"))
df["phone"] = df["phone"].fillna("unknown")
print(df)`,"Filling with 0. A missing income is not zero income.","0 দিয়ে ভরা। আয় জানা নেই মানে আয় শূন্য নয়।","Why keep the 'was missing' column?","'was missing' column কেন রাখবেন?","Being missing can itself be useful information.","না থাকাটাও দরকারি তথ্য হতে পারে।"],
["Repeats and wrong types · একই সারি ও ভুল type","Remove repeated rows and make numbers and dates real numbers and dates.","একই সারি বাদ দিন, আর সংখ্যা ও তারিখকে আসল সংখ্যা ও তারিখ বানান।","The same guest signed the book twice, once in a messy hand.","একই অতিথি খাতায় দুবার নাম লিখেছেন, একবার হিজিবিজি করে।",r`import pandas as pd

df = pd.DataFrame({"id": [1, 2, 2, 3],
                   "city": ["dhaka ", "Khulna", "Khulna", "DHAKA"],
                   "amount": ["1,200", "300", "300", "n/a"],
                   "day": ["2026-01-05", "2026-01-06", "2026-01-06", "bad"]})

df = df.drop_duplicates()
df["city"] = df["city"].str.strip().str.title()
df["amount"] = pd.to_numeric(df["amount"].str.replace(",", ""), errors="coerce")
df["day"] = pd.to_datetime(df["day"], errors="coerce")
print(df)
print("could not read:", int(df["amount"].isna().sum()))`,"Using errors='coerce' and not counting what became empty.","errors='coerce' দিয়ে কয়টি খালি হলো তা না গোনা।","How do you drop repeats by id only?","শুধু id দেখে একই সারি বাদ দেবেন কীভাবে?","df.drop_duplicates(subset='id')","df.drop_duplicates(subset='id')"],
["Group and summarise · দল করে হিসাব","groupby splits the data into groups, does the maths on each, and joins the answers.","groupby data দলে ভাগ করে, প্রতি দলে হিসাব করে, উত্তর এক করে।","You sort letters by street, then count each pile.","চিঠি রাস্তা ধরে ভাগ করে প্রতি গাদা গোনেন।",r`import pandas as pd

df = pd.DataFrame({"city": ["Dhaka", "Dhaka", "Khulna", "Khulna", "Khulna"],
                   "customer": ["a", "b", "c", "c", "d"],
                   "amount": [100, 300, 50, 70, 90]})

out = df.groupby("city").agg(
    orders=("amount", "size"),
    customers=("customer", "nunique"),
    sales=("amount", "sum"),
    average=("amount", "mean"),
)
print(out)
df["share"] = (df["amount"] / df.groupby("city")["amount"].transform("sum")).round(2)
print(df)`,"Averaging averages. Add up the parts first, then divide.","গড়ের গড় করা। আগে সব যোগ করুন, তারপর ভাগ করুন।","size or count: which one skips empty cells?","size না count: কোনটি খালি ঘর বাদ দেয়?","count","count"],
["Join tables · Table জোড়া","merge joins two tables by a shared key, just like JOIN in SQL.","merge একই key দিয়ে দুই table জোড়ে, SQL-এর JOIN-এর মতো।","You match exam papers with the student list by roll number.","রোল নম্বর দিয়ে খাতা ও ছাত্রের তালিকা মিলান।",r`import pandas as pd

orders = pd.DataFrame({"cust_id": [1, 1, 2, 9], "amount": [100, 40, 70, 30]})
customers = pd.DataFrame({"cust_id": [1, 2, 3], "name": ["Asha", "Rafi", "Nila"]})

both = orders.merge(customers, on="cust_id", how="left",
                    validate="many_to_one", indicator=True)
print(both)
print("orders with no customer:", int((both["_merge"] == "left_only").sum()))
print("same total:", both["amount"].sum() == orders["amount"].sum())`,"Repeated keys in both tables. The rows multiply and the money grows. validate catches it.","দুই table-এই একই key বারবার থাকা। সারি বেড়ে টাকাও বাড়ে। validate তা ধরে।","How do you find customers who never ordered?","কখনো order করেনি এমন গ্রাহক কীভাবে খুঁজবেন?","Left join from customers and keep rows with no order.","customers থেকে left join করে order নেই এমন সারি রাখুন।"],
["Dates and time · তারিখ ও সময়","Group by month, compare with last month, and smooth daily jumps with a moving average.","মাস ধরে দল করুন, আগের মাসের সাথে তুলনা করুন, moving average দিয়ে রোজকার ওঠানামা মসৃণ করুন।","You weigh yourself every day but look at the weekly average.","রোজ ওজন মাপেন, কিন্তু সপ্তাহের গড় দেখেন।",r`import pandas as pd

days = pd.date_range("2026-01-01", periods=90, freq="D")
df = pd.DataFrame({"day": days, "sales": [100 + i % 7 * 10 + i for i in range(90)]})

monthly = df.groupby(df["day"].dt.to_period("M"))["sales"].sum().to_frame()
monthly["change %"] = (monthly["sales"].pct_change() * 100).round(1)
print(monthly)

df["avg7"] = df["sales"].rolling(7).mean()
print(df.tail(2))
print(df.groupby(df["day"].dt.day_name())["sales"].mean().idxmax())`,"Comparing a full month with a half month.","পুরো মাসের সাথে আধা মাস তুলনা করা।","Why is avg7 empty for the first 6 days?","প্রথম ৬ দিন avg7 খালি কেন?","It needs 7 days to make an average.","গড় করতে ৭ দিন লাগে।"],
["Pivot and reshape · Pivot ও আকার বদল","pivot_table makes a summary grid. melt turns wide columns back into rows.","pivot_table সারাংশের ছক বানায়। melt চওড়া column-কে আবার সারি বানায়।","You fold and unfold the same map.","একই মানচিত্র ভাঁজ করেন, আবার খোলেন।",r`import pandas as pd

df = pd.DataFrame({"month": ["Jan", "Jan", "Feb", "Feb"],
                   "city": ["Dhaka", "Khulna", "Dhaka", "Dhaka"],
                   "sales": [100, 60, 140, 10]})

wide = df.pivot_table(index="city", columns="month", values="sales",
                      aggfunc="sum", fill_value=0)
print(wide)

long = wide.reset_index().melt(id_vars="city", value_name="sales")
print(long)`,"Using pivot when a pair repeats. It stops with an error; use pivot_table.","একই জোড়া দুবার থাকলে pivot দেওয়া। Error আসে, pivot_table নিন।","Which shape do charts like best?","Chart কোন আকার পছন্দ করে?","Long: one row for each value.","Long: প্রতিটি মানের এক সারি।"],
  ],
  adv: [
["Charts that explain · বোঝানোর chart","Draw one idea in each chart. Put the finding in the title and colour only what matters.","প্রতি chart-এ একটি কথা। Title-এ মূল কথা, আর শুধু জরুরি অংশে রং।","You point your finger at the one tree you mean, not at the whole forest.","পুরো বন নয়, যে গাছের কথা বলছেন সেটিই আঙুল দিয়ে দেখান।",r`import matplotlib.pyplot as plt

months = ["Jan", "Feb", "Mar", "Apr", "May"]
sales = [120, 125, 131, 128, 92]
colors = ["lightgray"] * 4 + ["crimson"]

fig, ax = plt.subplots(figsize=(6, 3.5))
bars = ax.bar(months, sales, color=colors)
ax.bar_label(bars)
ax.set_title("Sales fell 28% in May", loc="left", fontweight="bold")
ax.spines[["top", "right"]].set_visible(False)
ax.set_yticks([])
plt.show()
print("change:", round((92 - 128) / 128 * 100), "%")`,"Bars that do not start at zero. A small gap looks huge.","Bar শূন্য থেকে শুরু না করা। ছোট ফারাক বিশাল দেখায়।","Which chart shows a trend over time?","সময়ের সাথে বদল কোন chart দেখায়?","A line chart.","Line chart।"],
["SQL for analysts · Analyst-এর SQL","Most company data lives in databases. Let SQL do the big summing and bring back a small result.","কোম্পানির বেশিরভাগ data database-এ। বড় হিসাব SQL-এ করুন, ছোট ফল আনুন।","You ask the shop to count the stock, and do not carry the whole stock home.","দোকানকেই মাল গুনতে বলেন, সব মাল বাড়ি আনেন না।",r`import sqlite3
import pandas as pd

con = sqlite3.connect(":memory:")
pd.DataFrame({"city": ["Dhaka", "Dhaka", "Khulna", "Khulna"],
              "rep": ["Asha", "Rafi", "Nila", "Tanim"],
              "sales": [120, 80, 150, 95]}).to_sql("sales", con, index=False)

query = """
WITH ranked AS (
  SELECT city, rep, sales,
         RANK() OVER (PARTITION BY city ORDER BY sales DESC) AS place
  FROM sales
)
SELECT city, rep, sales FROM ranked WHERE place = 1
"""
print(pd.read_sql(query, con))`,"SELECT * from a huge table into pandas. Your laptop runs out of memory.","বিশাল table থেকে SELECT * করে pandas-এ আনা। Laptop-এর memory শেষ হয়ে যায়।","WHERE or HAVING for a total?","মোট ছাঁকতে WHERE না HAVING?","HAVING","HAVING"],
["Cohorts and retention · কতজন ফিরে আসে","A cohort is a group that started together. Retention shows how many are still active later.","Cohort হলো একসাথে শুরু করা দল। Retention দেখায় পরে কতজন এখনো আছে।","From 30 children who joined in January, how many still come in March?","জানুয়ারিতে ভর্তি ৩০ শিশুর কতজন মার্চেও আসে?",r`import pandas as pd

df = pd.DataFrame({
    "user": [1, 1, 1, 2, 2, 3, 4, 4, 5],
    "month": pd.PeriodIndex(["2026-01", "2026-02", "2026-03", "2026-01", "2026-03",
                             "2026-01", "2026-02", "2026-03", "2026-02"], freq="M"),
})
df["start"] = df.groupby("user")["month"].transform("min")
df["age"] = [(m - s).n for m, s in zip(df["month"], df["start"])]

counts = df.pivot_table(index="start", columns="age", values="user", aggfunc="nunique")
print(counts)
print((counts.div(counts[0], axis=0) * 100).round(0))`,"Comparing a new group with an old one. The new group has had less time.","নতুন দলকে পুরোনো দলের সাথে তুলনা করা। নতুন দল কম সময় পেয়েছে।","Why are some cells empty?","কিছু ঘর খালি কেন?","That month has not happened yet for that group.","ওই দলের সেই মাস এখনো আসেনি।"],
["Funnel · কোথায় মানুষ হারায়","A funnel counts people at each step, so you see where most of them leave.","Funnel প্রতি ধাপে মানুষ গোনে, তাই কোথায় বেশি মানুষ চলে যায় দেখা যায়।","Water runs through a pipe with holes. Fix the biggest hole first.","ফুটো পাইপে পানি যাচ্ছে। সবচেয়ে বড় ফুটো আগে সারান।",r`import pandas as pd

funnel = pd.DataFrame({"step": ["visit", "add to cart", "checkout", "pay"],
                       "users": [10000, 3000, 1200, 1020]})
funnel["from last step %"] = (funnel["users"] / funnel["users"].shift() * 100).round(1)
funnel["from start %"] = (funnel["users"] / funnel["users"].iloc[0] * 100).round(1)
print(funnel)

worst = funnel["from last step %"].idxmin()
print("biggest loss at:", funnel.loc[worst, "step"])`,"Counting clicks, not people. One person can click ten times.","মানুষ নয়, click গোনা। একজন দশবার click করতে পারে।","Is the biggest drop always the best place to fix?","সবচেয়ে বড় কমতিই কি সবসময় আগে ঠিক করবেন?","Not always. Many visitors never planned to buy.","সবসময় না। অনেকে কেনার জন্য আসেইনি।"],
["RFM customer groups · গ্রাহকের দল","RFM groups customers by how recently they bought, how often, and how much.","RFM গ্রাহককে ভাগ করে: কত আগে কিনেছে, কতবার, কত টাকার।","A shopkeeper knows his regulars, and notices when one stops coming.","দোকানদার নিয়মিত ক্রেতা চেনেন, কেউ আসা বন্ধ করলে টের পান।",r`import pandas as pd

df = pd.DataFrame({"cust": ["a", "a", "a", "b", "c", "c", "d"],
                   "day": pd.to_datetime(["2026-03-01", "2026-03-20", "2026-03-28",
                                          "2025-10-02", "2025-11-01", "2025-12-01", "2026-03-25"]),
                   "amount": [100, 150, 200, 50, 400, 300, 40]})
today = pd.Timestamp("2026-04-01")

rfm = df.groupby("cust").agg(recency=("day", lambda d: (today - d.max()).days),
                             frequency=("day", "size"), money=("amount", "sum"))

def group(x):
    if x.recency <= 30:
        return "loyal" if x.frequency >= 3 else "new"
    return "win back" if x.money >= 500 else "lost"

rfm["group"] = rfm.apply(group, axis=1)
print(rfm)`,"Making groups that nobody acts on. Each group needs one clear action.","এমন দল বানানো যা দিয়ে কেউ কিছু করে না। প্রতি দলের একটি স্পষ্ট কাজ চাই।","What would you do for 'win back'?","'win back' দলের জন্য কী করবেন?","Send a personal offer soon.","দ্রুত ব্যক্তিগত অফার পাঠাব।"],
  ],
  job: [
["KPIs that matter · সঠিক KPI","A KPI is a number the team tries to move. Write exactly how it is counted.","KPI হলো এমন সংখ্যা যা team বদলাতে চায়। কীভাবে গোনা হয় স্পষ্ট লিখুন।","A car shows speed and fuel, not the colour of the seats.","গাড়ির meter গতি ও তেল দেখায়, সিটের রং নয়।",r`orders = [{"user": 1, "amount": 500, "status": "paid"},
          {"user": 1, "amount": 200, "status": "cancelled"},
          {"user": 2, "amount": 300, "status": "paid"}]
visitors = 50

paid = [o for o in orders if o["status"] == "paid"]
revenue = sum(o["amount"] for o in paid)
buyers = len({o["user"] for o in paid})

print("Revenue (paid only):", revenue)
print("Average order:", revenue / len(paid))
print("Conversion:", f"{buyers / visitors:.1%}")`,"Two teams use the same name for two different counts.","দুই team একই নামে দুই রকম হিসাব করে।","Is 'total app downloads' a good KPI?","'মোট app download' কি ভালো KPI?","Not really. It only goes up. Active users say more.","তেমন না। এটি শুধু বাড়ে। Active user বেশি কাজের।"],
["Telling the story · Report বলা","Say the answer first, then the proof, then what to do. Keep it to one page.","আগে উত্তর, তারপর প্রমাণ, তারপর কী করবেন। এক পাতায় রাখুন।","A news headline gives the main fact first. The details come after.","খবরের শিরোনাম আগে মূল কথা বলে, বিস্তারিত পরে।",r`report = {
    "Answer": "May sales fell 28%. The Khulna shop was closed for 9 days.",
    "Proof": ["Other cities changed less than 2%", "Khulna sales on open days were normal"],
    "Do next": "Send stock from Dhaka when a shop closes for more than 2 days.",
    "Not sure": "We do not know how many buyers went to another shop.",
}
for title, text in report.items():
    print(title.upper())
    for line in ([text] if isinstance(text, str) else text):
        print("  -", line)`,"Showing all your work. The reader wants the answer, not your journey.","নিজের সব কাজ দেখানো। পাঠক উত্তর চান, আপনার পথ নয়।","The manager has 10 seconds. What do you say?","Manager-এর হাতে ১০ সেকেন্ড। কী বলবেন?","The answer and the one thing to do.","উত্তর ও একটি করণীয়।"],
["Full project from start to end · পুরো project","This is a small real project: clean, check, join, summarise and advise. Put one like it in your portfolio.","ছোট একটি আসল project: পরিষ্কার, যাচাই, জোড়া, সারাংশ ও পরামর্শ। এমন একটি portfolio-তে রাখুন।","You cook a whole meal, not only cut the onions.","শুধু পেঁয়াজ কাটা নয়, পুরো রান্না।",r`import pandas as pd

orders = pd.DataFrame({
    "id": [1, 2, 2, 3, 4, 5, 6],
    "shop": ["D1", "K1", "K1", "D1", "K1", "S1", "D1"],
    "month": ["Apr", "Apr", "Apr", "May", "May", "May", "Apr"],
    "amount": [500, 400, 400, 520, 90, 300, None],
})
shops = pd.DataFrame({"shop": ["D1", "K1", "S1"], "city": ["Dhaka", "Khulna", "Sylhet"]})

rows = len(orders)
clean = orders.drop_duplicates("id").dropna(subset=["amount"])
print(f"kept {len(clean)} of {rows} rows")

data = clean.merge(shops, on="shop", how="left", validate="many_to_one")
assert data["city"].notna().all()

table = data.pivot_table(index="city", columns="month", values="amount",
                         aggfunc="sum", fill_value=0)
table["change"] = table["May"] - table["Apr"]
print(table)
print("Look first at:", table["change"].idxmin())`,"A portfolio with only the Titanic data. Use a question from your own life or city.","Portfolio-তে শুধু Titanic data। নিজের জীবন বা শহরের একটি প্রশ্ন নিন।","What must a project README say?","Project-এর README-তে কী থাকবে?","The question, the data, the answer and the limits.","প্রশ্ন, data, উত্তর ও সীমাবদ্ধতা।"],
["Power BI, Tableau or Looker · Dashboard tool","These tools make dashboards that update by themselves. Learn one well; the others are close.","এগুলো নিজে update হওয়া dashboard বানায়। একটি ভালো করে শিখুন, বাকিগুলো কাছাকাছি।","If you can ride one bicycle, you can ride most of them.","এক cycle চালাতে পারলে বেশিরভাগই পারেন।",r`-- Power BI measures (DAX)
Sales = SUM(Orders[Amount])

Sales Last Month = CALCULATE([Sales], DATEADD('Date'[Date], -1, MONTH))

Growth % = DIVIDE([Sales] - [Sales Last Month], [Sales Last Month])

Customers = DISTINCTCOUNT(Orders[CustomerId])`,"Joining everything into one flat table. Use one fact table in the middle and small tables around it (star schema).","সব এক table-এ মেশানো। মাঝে একটি fact table, চারপাশে ছোট table রাখুন (star schema)।","Which one is common in offices that use Microsoft?","Microsoft ব্যবহার করা অফিসে কোনটি বেশি?","Power BI.","Power BI।",{lang:"dax",note:["DIVIDE gives a blank instead of an error when last month is zero. DATEADD needs a proper Date table.","আগের মাস শূন্য হলে DIVIDE error না দিয়ে খালি রাখে। DATEADD-এর জন্য ঠিকমতো Date table লাগে।"]}],
["Interview practice · Interview অনুশীলন","You often get one SQL task, one 'why did it change?' question and one talk about your project.","সাধারণত একটি SQL, একটি 'কেন বদলাল?' প্রশ্ন, আর নিজের project নিয়ে কথা থাকে।","It is like a cooking show: they watch how you think, not only the dish.","রান্নার প্রতিযোগিতার মতো: শুধু খাবার নয়, ভাবনাও দেখে।",r`checks = [
    "Is the data complete? (late load, broken tracking)",
    "Did the definition of the number change?",
    "Is it a season, a holiday or a weekend?",
    "Which part fell? (city, device, product, new or old users)",
    "Did we change something? (price, release, advert)",
    "Did something happen outside? (rival, weather, news)",
]
print("Sales fell 20%. Check in this order:")
for i, c in enumerate(checks, 1):
    print(i, c)`,"Guessing a reason at once. First check that the drop is real.","সাথে সাথে কারণ অনুমান করা। আগে দেখুন কমাটা সত্যি কি না।","Revenue is up but orders are down. How?","আয় বেড়েছে, order কমেছে। কীভাবে?","The average order got bigger, for example after a price rise.","প্রতি order-এর গড় বেড়েছে, যেমন দাম বাড়ার পর।"],
  ],
};
