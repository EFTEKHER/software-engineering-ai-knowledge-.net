const r = String.raw;
// The small table that most lessons use, for the reader and for the Python check.
const rows = [
  ["2026-01-05", "Tea", "Dhaka", 10, 20], ["2026-01-20", "Cake", "Khulna", 4, 50],
  ["2026-02-03", "Tea", "Dhaka", 20, 20], ["2026-02-14", "Coffee", "Dhaka", 5, 80],
  ["2026-02-25", "Tea", "Khulna", 15, 20], ["2026-03-08", "Cake", "Dhaka", 6, 50],
  ["2026-03-19", "Coffee", "Khulna", 10, 80], ["2026-03-30", "Tea", "Dhaka", 25, 20],
];
const grid = [["Date", "Item", "City", "Qty", "Price"], ...rows];
const sales = `import pandas as pd
import matplotlib.pyplot as plt
s = pd.DataFrame(${JSON.stringify(rows)}, columns=["Date","Item","City","Qty","Price"])
s["Date"] = pd.to_datetime(s["Date"]); s["Amount"] = s.Qty * s.Price
s["Month"] = s.Date.dt.strftime("%b")
def show(t): print(t.to_string(index=False))
`;
const dax = (check, more) => ({ lang: "dax", check: sales + check, grid, ...more });
const view = { grid };
const steps = (en, bn, more) => ({ lang: "text", steps: en, stepsBn: bn, ...more });
export default {
  basic: [
["What is Power BI? · Power BI কী?","Power BI turns data into live reports. Desktop is the free Windows program where you build. The Service is the website where people open the report.","Power BI data থেকে live report বানায়। Desktop হলো বিনামূল্যের Windows program, সেখানে বানান। Service হলো website, সেখানে মানুষ দেখে।","Desktop is the kitchen. The Service is the table where guests eat.","Desktop রান্নাঘর। Service হলো টেবিল, যেখানে অতিথি খান।","","Starting with pretty charts. First ask what the reader must decide.","সুন্দর chart দিয়ে শুরু। আগে জানুন পাঠক কী সিদ্ধান্ত নেবেন।","Excel or Power BI for a report that 50 people open every day?","৫০ জন প্রতিদিন দেখেন এমন report, Excel না Power BI?","Power BI. Everyone sees one version, and it refreshes by itself.","Power BI। সবাই একই version দেখেন, নিজে refresh হয়।",steps(["Install Power BI Desktop from the Microsoft Store.","Get data: open a file or a database.","Clean it in Power Query.","Join the tables in Model view.","Write measures with DAX.","Add visuals in Report view.","Publish to the Power BI Service and share."],["Microsoft Store থেকে Power BI Desktop নিন।","Get data: file বা database খুলুন।","Power Query-তে পরিষ্কার করুন।","Model view-এ টেবিল জোড়া দিন।","DAX দিয়ে measure লিখুন।","Report view-এ visual বসান।","Power BI Service-এ publish করে share করুন।"],{note:["Power BI Desktop runs only on Windows. On a Mac, use the website or a Windows virtual machine.","Power BI Desktop শুধু Windows-এ চলে। Mac-এ website বা Windows virtual machine নিন।"]})],
["Bring in your first data · প্রথম data আনা","Get data reads Excel, CSV, SQL Server and many more. Choose Transform Data to look before you load.","Get data দিয়ে Excel, CSV, SQL Server-সহ অনেক কিছু পড়া যায়। Load-এর আগে দেখতে Transform Data চাপুন।","Open the shopping bag on the kitchen floor before you fill the fridge.","Fridge-এ ঢোকানোর আগে বাজারের ব্যাগ খুলে দেখুন।","","Loading from your own C: drive. Others cannot refresh it. Use SharePoint, OneDrive or a database.","নিজের C: drive থেকে আনা। অন্যরা refresh করতে পারে না। SharePoint, OneDrive বা database নিন।","Import or DirectQuery: which one is faster for most reports?","বেশির ভাগ report-এ কোনটি দ্রুত, Import না DirectQuery?","Import. The data is kept inside the file.","Import। Data file-এর ভেতরে থাকে।",steps(["Home > Get data > Text/CSV (or Excel workbook).","Choose the file. A preview opens.","Press Transform Data, not Load.","Check that Date is a date and Qty is a number.","Press Close & Apply.","Look at the table in Table view."],["Home > Get data > Text/CSV (বা Excel workbook)।","File বাছুন। Preview খুলবে।","Load নয়, Transform Data চাপুন।","Date তারিখ কি না, Qty সংখ্যা কি না দেখুন।","Close & Apply চাপুন।","Table view-এ টেবিলটি দেখুন।"],view)],
["Clean with Power Query · Power Query দিয়ে পরিষ্কার","Power Query remembers each cleaning step. Next month you press Refresh and all steps run again. The steps are written in a language called M.","Power Query প্রতিটি ধাপ মনে রাখে। পরের মাসে Refresh চাপলেই সব আবার চলে। ধাপগুলো M ভাষায় লেখা থাকে।","A washing machine program: set it once, press start each week.","Washing machine-এর program: একবার ঠিক করুন, প্রতি সপ্তাহে start।",r`let
    Source  = Csv.Document(File.Contents("C:\data\sales.csv"), [Delimiter = ","]),
    Headers = Table.PromoteHeaders(Source),
    Trimmed = Table.TransformColumns(Headers, {{"City", each Text.Proper(Text.Trim(_))}}),
    Typed   = Table.TransformColumnTypes(Trimmed, {{"Qty", Int64.Type}}),
    NoError = Table.RemoveRowsWithErrors(Typed, {"Qty"}),
    Clean   = Table.Distinct(NoError)
in
    Clean`,"Cleaning the file by hand in Excel first. Next month you must do it again.","আগে Excel-এ হাতে পরিষ্কার করা। পরের মাসে আবার করতে হবে।","Do these steps change your CSV file?","ধাপগুলো কি আপনার CSV file বদলায়?","No. The original file stays the same.","না। মূল file একই থাকে।",{lang:"powerquery",grid:[["Item","City","Qty"],["Tea"," dhaka","10"],["Cake","KHULNA ","4"],["Cake","KHULNA ","4"],["Coffee","Dhaka","n/a"]],check:r`import pandas as pd
t = pd.DataFrame([["Tea"," dhaka","10"],["Cake","KHULNA ","4"],["Cake","KHULNA ","4"],["Coffee","Dhaka","n/a"]], columns=["Item","City","Qty"])
t["City"] = t.City.str.strip().str.title()
t["Qty"] = pd.to_numeric(t.Qty, errors="coerce")
print(t.dropna().drop_duplicates().astype({"Qty": int}).to_string(index=False))`,note:["Removing error rows can hide a problem. Count them first and ask why they are there.","Error সারি বাদ দিলে সমস্যা লুকাতে পারে। আগে গুনুন, কারণ জানুন।"]}],
["Your first visuals · প্রথম visual","Tick a field or drag it onto the page. A bar compares, a line shows time, a card shows one number.","Field-এ টিক দিন বা page-এ টানুন। Bar তুলনা, line সময়, card একটি সংখ্যা দেখায়।","Choose shoes for the place: slippers at home, boots in mud.","জায়গা বুঝে জুতা: ঘরে স্যান্ডেল, কাদায় বুট।","","A pie chart with ten slices. Nobody can compare them. Use a sorted bar chart.","দশ টুকরার pie chart। তুলনা করা যায় না। সাজানো bar chart নিন।","Which visual shows sales by month best?","মাস ধরে বিক্রি কোন visual-এ ভালো দেখায়?","A line chart or a column chart.","Line chart বা column chart।",steps(["Click an empty place on the page.","Choose Clustered bar chart in the Visualizations pane.","Drag Item to Y-axis and Amount to X-axis.","Press the three dots (...) and sort by Amount.","Add a Card and drag Amount to it.","Write a title that says the message, such as 'Tea sells the most'."],["Page-এর ফাঁকা জায়গায় click করুন।","Visualizations থেকে Clustered bar chart বাছুন।","Item টানুন Y-axis-এ, Amount টানুন X-axis-এ।","তিন ফোঁটা (...) চেপে Amount দিয়ে sort করুন।","একটি Card যোগ করে Amount দিন।","বার্তা দিয়ে title লিখুন, যেমন 'চা সবচেয়ে বেশি বিক্রি'।"],{check:sales+r`
t = s.groupby("Item").Amount.sum().sort_values()
fig, ax = plt.subplots(figsize=(6.4, 2.6))
ax.barh(t.index, t.values, color="#17694f")
for i, v in enumerate(t.values): ax.text(v + 15, i, f"{v:,}", va="center")
ax.set_title(f"Tea sells the most   (total {t.sum():,} taka)", loc="left")
ax.spines[["top", "right", "bottom"]].set_visible(False); ax.set_xticks([])
plt.show()`})],
["Slicers and filters · Slicer ও filter","A slicer is a button for the reader. Click a city and the whole page changes. The Filters pane sets rules for a visual, a page or the full report.","Slicer পাঠকের button। একটি শহরে click করলে পুরো page বদলায়। Filters pane একটি visual, page বা পুরো report-এ নিয়ম দেয়।","A TV remote: one press changes what everyone in the room sees.","TV-র remote: এক চাপে ঘরের সবার দৃশ্য বদলায়।","","Ten slicers on one page. Keep two or three and put the rest in the Filters pane.","এক page-এ দশটি slicer। দুই-তিনটি রাখুন, বাকিগুলো Filters pane-এ।","One chart must not change with the slicer. How?","একটি chart slicer-এ বদলাবে না। কীভাবে?","Format > Edit interactions, then choose None for that chart.","Format > Edit interactions, তারপর ওই chart-এ None।",steps(["Add a Slicer and drag City to it.","In Format, set Style to Tile so it looks like buttons.","Click Dhaka and watch every visual change.","Hold Ctrl to choose two cities.","For a second page: View > Sync slicers."],["Slicer যোগ করে City দিন।","Format-এ Style করুন Tile, button-এর মতো দেখাবে।","Dhaka-তে click করে সব visual-এর বদল দেখুন।","দুই শহর নিতে Ctrl চেপে রাখুন।","দ্বিতীয় page-এ: View > Sync slicers।"],{check:sales+r`
show(pd.DataFrame({"Slicer": ["All", "Dhaka", "Khulna"],
  "Total Sales": [s.Amount.sum()] + [s[s.City == c].Amount.sum() for c in ("Dhaka", "Khulna")]}))`,grid})],
  ],
  mid: [
["Star schema · Star schema","Keep what happened in one long table (fact) and the descriptions in small tables around it (dimensions). It is easier and faster.","যা ঘটেছে তা এক লম্বা টেবিলে (fact), আর বিবরণ চারপাশের ছোট টেবিলে (dimension)। সহজ ও দ্রুত হয়।","A shop's sales khata in the middle, with a price list, a customer list and a calendar around it.","মাঝে বিক্রির খাতা, চারপাশে দামের তালিকা, customer তালিকা ও calendar।",r`            Date
             |
 Product -- Sales -- Customer
             |
           Branch

 Sales      DateKey, ProductId, CustomerId, BranchId, Qty, Amount
 Product    ProductId, Item, Category, Price
 Customer   CustomerId, Name, City
 Branch     BranchId, Branch, District
 Date       Date, Month, Quarter, Year`,"One huge flat table with everything. It repeats text and slows the report.","সব কিছু দিয়ে এক বিশাল টেবিল। একই লেখা বারবার থাকে, report ধীর হয়।","Is 'Price list' a fact or a dimension?","'দামের তালিকা' fact না dimension?","A dimension. Facts are events, such as a sale.","Dimension। Fact হলো ঘটনা, যেমন বিক্রি।",{lang:"text"}],
["Relationships · টেবিলের সম্পর্ক","A relationship joins two tables by a key. The one side has each key once. Filters flow from the one side to the many side.","Relationship key দিয়ে দুই টেবিল জোড়ে। এক পাশে প্রতি key একবার থাকে। Filter এক পাশ থেকে অনেকের পাশে যায়।","Water flows down from the tank to many taps, not back up.","পানি tank থেকে অনেক কলে নামে, উল্টো ওঠে না।","","Turning on 'Both' for the filter direction to fix a problem. It gives slow and strange results.","সমস্যা ঠিক করতে filter direction 'Both' করা। ধীর ও অদ্ভুত ফল দেয়।","A sale has a product id that is not in Product. What do you see?","বিক্রির product id Product টেবিলে নেই। কী দেখবেন?","A (Blank) row in the visual.","Visual-এ (Blank) সারি।",steps(["Open Model view.","Drag ProductId from Product onto ProductId in Sales.","Check the line: 1 at Product and * at Sales.","Keep the filter direction as Single.","Hide the id columns, because readers do not need them."],["Model view খুলুন।","Product-এর ProductId টেনে Sales-এর ProductId-তে ছাড়ুন।","লাইনে দেখুন: Product-এ 1, Sales-এ *।","Filter direction Single রাখুন।","id column লুকান, পাঠকের লাগে না।"])],
["Column or measure? · Column না measure?","A calculated column makes one value for every row and is stored. A measure is counted when someone looks, for whatever they chose.","Calculated column প্রতি সারিতে মান বানিয়ে রাখে। Measure কেউ দেখার সময় হিসাব হয়, তাঁর বাছাই অনুযায়ী।","A price sticker on each box is a column. The total at the counter is a measure.","প্রতি বাক্সের দামের sticker হলো column। Counter-এর মোট হলো measure।",r`-- calculated column (one value in each row of Sales)
Amount = Sales[Qty] * Sales[Price]

-- measure (one value for each place in a visual)
Total Sales = SUM ( Sales[Amount] )`,"Making a column for a total or a percent. Those must be measures.","মোট বা শতাংশের জন্য column বানানো। এগুলো measure হবে।","You want to put it on a slicer. Column or measure?","Slicer-এ দিতে চান। Column না measure?","A column. Slicers need values that are stored.","Column। Slicer-এ রাখা মান লাগে।",dax(r`
print("Total Sales by City")
show(s.groupby("City", as_index=False).Amount.sum().rename(columns={"Amount": "Total Sales"}))
print("Total", s.Amount.sum())`)],
["SUM, COUNTROWS and DIVIDE · SUM, COUNTROWS ও DIVIDE","Start with small measures and build new ones from them. DIVIDE is safe when the bottom number is 0.","ছোট measure দিয়ে শুরু করে তা থেকে নতুন বানান। নিচের সংখ্যা 0 হলেও DIVIDE নিরাপদ।","Bricks first, then the wall.","আগে ইট, পরে দেয়াল।",r`Total Sales = SUM ( Sales[Amount] )
Orders      = COUNTROWS ( Sales )
Cups        = SUM ( Sales[Qty] )
Per Order   = DIVIDE ( [Total Sales], [Orders] )
Cities      = DISTINCTCOUNT ( Sales[City] )`,"Averaging averages. Divide the total by the total.","গড়ের গড় করা। মোটকে মোট দিয়ে ভাগ করুন।","What does DIVIDE give when Orders is 0?","Orders 0 হলে DIVIDE কী দেয়?","Blank, not an error.","Blank, error নয়।",dax(r`
t = s.groupby("Item").agg(Sales=("Amount","sum"), Orders=("Amount","size"), Cups=("Qty","sum"), Cities=("City","nunique")).reset_index()
t["Per Order"] = (t.Sales / t.Orders).round(1)
show(t)
print(f"Total: {s.Amount.sum()} sales, {len(s)} orders, {s.Amount.sum()/len(s)} per order")`)],
["CALCULATE: change the filter · CALCULATE: filter বদলানো","CALCULATE does a measure under a different filter. It is the most important function in DAX.","CALCULATE অন্য filter-এ measure হিসাব করে। DAX-এর সবচেয়ে দরকারি function।","The same camera with a different lens.","একই camera, আলাদা lens।",r`Dhaka Sales = CALCULATE ( [Total Sales], Sales[City] = "Dhaka" )

Dhaka % = DIVIDE ( [Dhaka Sales], [Total Sales] )

Big Orders =
CALCULATE ( [Orders], Sales[Amount] >= 400 )`,"Using FILTER ( Sales, ... ) for a simple rule. Give the column rule alone, it is faster.","সহজ নিয়মে FILTER ( Sales, ... ) দেওয়া। শুধু column-এর নিয়ম দিন, দ্রুত হয়।","The slicer says Khulna. What does Dhaka Sales show?","Slicer-এ Khulna। Dhaka Sales কী দেখাবে?","Still Dhaka. CALCULATE replaces the city filter.","তবু Dhaka। CALCULATE city filter বদলে দেয়।",dax(r`
def row(name, d):
    dh = d[d.City == "Dhaka"].Amount.sum()
    return [name, d.Amount.sum(), dh, f"{dh/d.Amount.sum():.0%}", int((d.Amount >= 400).sum())]
show(pd.DataFrame([row(i, d) for i, d in s.groupby("Item")] + [row("Total", s)],
     columns=["Item", "Total Sales", "Dhaka Sales", "Dhaka %", "Big Orders"]))`)],
["A date table · Date টেবিল","Time measures need a table with every day of the year, with no gaps. Make it once and mark it as a date table.","সময়ের measure-এ বছরের প্রতিটি দিন আছে এমন টেবিল লাগে, ফাঁক ছাড়া। একবার বানিয়ে date table হিসেবে mark করুন।","A wall calendar shows all days, also the days when the shop was closed.","দেয়ালের calendar-এ সব দিন থাকে, দোকান বন্ধের দিনও।",r`Date =
ADDCOLUMNS (
    CALENDAR ( DATE ( 2026, 1, 1 ), DATE ( 2026, 12, 31 ) ),
    "Year",     YEAR ( [Date] ),
    "Month No", MONTH ( [Date] ),
    "Month",    FORMAT ( [Date], "MMM" ),
    "Quarter",  "Q" & QUARTER ( [Date] )
)`,"Months in the order Apr, Aug, Dec. Sort Month by Month No.","মাস Apr, Aug, Dec ক্রমে আসা। Month-কে Month No দিয়ে sort করুন।","Why not use the dates in the Sales table?","Sales টেবিলের তারিখ কেন নয়?","Days with no sales are missing there.","বিক্রি না হওয়া দিন সেখানে নেই।",{lang:"dax",check:sales+r`
d = pd.DataFrame({"Date": pd.date_range("2026-01-01", "2026-12-31")})
d["Year"] = d.Date.dt.year; d["Month No"] = d.Date.dt.month
d["Month"] = d.Date.dt.strftime("%b"); d["Quarter"] = "Q" + d.Date.dt.quarter.astype(str)
show(d.iloc[[0, 1, 90, 364]]); print(len(d), "rows")`}],
["This year and last year · এ বছর ও গত বছর","Time functions move the date filter. TOTALYTD adds from January to now. SAMEPERIODLASTYEAR looks at the same days one year before.","Time function তারিখের filter সরায়। TOTALYTD জানুয়ারি থেকে এখন পর্যন্ত যোগ করে। SAMEPERIODLASTYEAR এক বছর আগের একই দিন দেখে।","Marks on a door to see how much a child grew since last birthday.","দরজায় দাগ দিয়ে দেখা, গত জন্মদিনের পর শিশু কত লম্বা হলো।",r`Sales YTD =
TOTALYTD ( [Total Sales], 'Date'[Date] )

Sales LY =
CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )

Growth % =
DIVIDE ( [Total Sales] - [Sales LY], [Sales LY] )`,"Comparing a half-finished month with a full month of last year.","অর্ধেক মাসকে গত বছরের পুরো মাসের সাথে তুলনা।","The fiscal year ends on 30 June. What do you add to TOTALYTD?","অর্থবছর শেষ ৩০ জুন। TOTALYTD-তে কী যোগ করবেন?","\"6/30\" as the last input.","শেষ input হিসেবে \"6/30\"।",{lang:"dax",grid:[["Month","2025","2026"],["Jan",350,400],["Feb",1000,1100],["Mar",1250,1600]],check:r`import pandas as pd
t = pd.DataFrame({"Month": ["Jan","Feb","Mar"], "Sales LY": [350,1000,1250], "Total Sales": [400,1100,1600]})
t["Sales YTD"] = t["Total Sales"].cumsum()
t["Growth %"] = ((t["Total Sales"] - t["Sales LY"]) / t["Sales LY"]).map("{:.1%}".format)
print(t[["Month","Total Sales","Sales YTD","Sales LY","Growth %"]].to_string(index=False))`}],
  ],
  adv: [
["Filter context · Filter context","The same measure gives a different number in each cell, because each cell has its own filters: its row, its column, the slicers and the page.","একই measure প্রতি ঘরে আলাদা সংখ্যা দেয়, কারণ প্রতি ঘরের নিজের filter আছে: সারি, column, slicer ও page।","Ask 'how many people?' in the kitchen, then in the whole house. Same question, different answer.","'কতজন আছেন?' রান্নাঘরে ও পুরো বাড়িতে জিজ্ঞেস করুন। একই প্রশ্ন, আলাদা উত্তর।",r`Total Sales = SUM ( Sales[Amount] )

-- Matrix: Item on rows, City on columns
-- Cell (Tea, Dhaka) means:
--   keep rows where Item = "Tea" and City = "Dhaka", then add`,"Thinking the total row adds the rows above. It does the measure again with fewer filters.","মোট সারি উপরের সারি যোগ করে ভাবা। আসলে কম filter-এ measure আবার হিসাব হয়।","How many rows of the table are in the cell (Tea, Dhaka)?","(Tea, Dhaka) ঘরে টেবিলের কয়টি সারি?","3 rows: 10, 20 and 25 cups.","৩টি সারি: ১০, ২০ ও ২৫ কাপ।",dax(r`
print(s.pivot_table(index="Item", columns="City", values="Amount", aggfunc="sum", margins=True, margins_name="Total").to_string())`)],
["Variables in DAX · DAX-এ variable","VAR gives a name to a step. The measure is easier to read, and each step is counted only once.","VAR একটি ধাপের নাম দেয়। Measure পড়া সহজ হয়, প্রতি ধাপ একবারই হিসাব হয়।","Write the small sums on the side of the page, then use them.","খাতার পাশে ছোট হিসাব লিখে পরে ব্যবহার করা।",r`Bonus =
VAR ThisSales = [Total Sales]
VAR Target    = 1000
VAR Extra     = ThisSales - Target
RETURN
    IF ( Extra > 0, Extra * 0.05, 0 )`,"Expecting a VAR to change later. It is fixed where you wrote it, so CALCULATE does not change it.","VAR পরে বদলাবে ভাবা। যেখানে লেখা সেখানেই স্থির, CALCULATE বদলাতে পারে না।","How do you test one step of a long measure?","লম্বা measure-এর এক ধাপ কীভাবে test করবেন?","Put that variable after RETURN for a moment.","কিছুক্ষণের জন্য RETURN-এর পরে ওই variable দিন।",dax(r`
t = s.groupby("Item").Amount.sum().reset_index(name="Total Sales")
t["Bonus"] = (t["Total Sales"] - 1000).clip(lower=0) * 0.05
show(t)`)],
["SUMX: row by row · SUMX: সারি ধরে ধরে","SUMX goes to each row, does a small sum, and adds the results. Then you do not need an extra column.","SUMX প্রতি সারিতে ছোট হিসাব করে সব যোগ করে। আলাদা column লাগে না।","The cashier takes each item, does price times number, and adds it to the bill.","Cashier প্রতিটি জিনিসে দাম গুণ সংখ্যা করে bill-এ যোগ করেন।",r`Sales No Column =
SUMX ( Sales, Sales[Qty] * Sales[Price] )

With Discount =
SUMX (
    Sales,
    VAR Amount = Sales[Qty] * Sales[Price]
    RETURN IF ( Sales[Qty] >= 20, Amount * 0.9, Amount )
)`,"SUM(Qty) * SUM(Price). It gives a huge wrong number.","SUM(Qty) * SUM(Price)। বিশাল ভুল সংখ্যা আসে।","Which rows get the 10% discount?","কোন সারি 10% ছাড় পায়?","The two Tea rows with 20 and 25 cups.","২০ ও ২৫ কাপের দুটি Tea সারি।",dax(r`
a = s.Amount
print("Sales No Column:", a.sum())
print("With Discount:  ", a.where(s.Qty < 20, a * 0.9).sum())
print("wrong way, SUM(Qty) * SUM(Price):", s.Qty.sum() * s.Price.sum())`)],
["Share of the total · মোটের কত ভাগ","REMOVEFILTERS takes a filter away, so you can divide a part by the whole. ALLSELECTED keeps what the reader chose in the slicers.","REMOVEFILTERS filter তুলে দেয়, তাই অংশকে মোট দিয়ে ভাগ করা যায়। ALLSELECTED slicer-এর বাছাই রেখে দেয়।","Your slice of the cake. You must see the full cake to say how big it is.","Cake-এর আপনার টুকরা। কত বড় বলতে পুরো cake দেখতে হয়।",r`% of All =
DIVIDE (
    [Total Sales],
    CALCULATE ( [Total Sales], REMOVEFILTERS ( Sales[Item] ) )
)`,"Removing every filter in the model by mistake. Name the column you want to free.","ভুলে সব filter তুলে দেওয়া। যে column ছাড়তে চান তার নাম দিন।","The slicer has only Tea and Cake. You want them to add to 100%. What do you use?","Slicer-এ শুধু Tea ও Cake। দুটির যোগফল 100% চান। কী নেবেন?","ALLSELECTED ( Sales[Item] )","ALLSELECTED ( Sales[Item] )",dax(r`
t = s.groupby("Item").Amount.sum().reset_index(name="Total Sales")
t["% of All"] = (t["Total Sales"] / t["Total Sales"].sum()).map("{:.1%}".format)
show(t)`)],
["Rank and Top N · Rank ও Top N","RANKX gives a place: 1st, 2nd, 3rd. TOPN keeps only the best ones.","RANKX স্থান দেয়: ১ম, ২য়, ৩য়। TOPN শুধু সেরাগুলো রাখে।","Medals in a race.","দৌড়ে পদক।",r`Item Rank =
RANKX ( ALLSELECTED ( Sales[Item] ), [Total Sales] )

Top 2 Sales =
CALCULATE (
    [Total Sales],
    TOPN ( 2, ALLSELECTED ( Sales[Item] ), [Total Sales] )
)`,"RANKX without ALLSELECTED. Every item gets 1, because each row sees only itself.","ALLSELECTED ছাড়া RANKX। সবাই ১ পায়, কারণ প্রতি সারি শুধু নিজেকে দেখে।","How do you show only the top 5 without any DAX?","DAX ছাড়া শুধু সেরা ৫ কীভাবে দেখাবেন?","Filters pane > Item > Top N.","Filters pane > Item > Top N।",dax(r`
t = s.groupby("Item").Amount.sum().sort_values(ascending=False).reset_index(name="Total Sales")
t["Item Rank"] = t["Total Sales"].rank(ascending=False).astype(int)
show(t); print("Top 2 Sales:", t["Total Sales"].head(2).sum())`)],
["Visual calculations · Visual calculation","A visual calculation is written on the visual itself and works on the rows you see. It is the easy way to a running total or a change from the row before.","Visual calculation visual-এর উপরেই লেখা হয়, যে সারি দেখছেন তার উপর চলে। Running total বা আগের সারির সাথে পার্থক্যের সহজ পথ।","Writing a small sum beside the printed bill.","ছাপা bill-এর পাশে হাতে ছোট হিসাব লেখা।",r`-- select the visual > New visual calculation
Running Total = RUNNINGSUM ( [Total Sales] )

Change = [Total Sales] - PREVIOUS ( [Total Sales] )

Average of 2 = MOVINGAVERAGE ( [Total Sales], 2 )`,"Using one when many pages need the same number. Then a measure is better.","অনেক page-এ একই সংখ্যা লাগলেও এটি ব্যবহার। তখন measure ভালো।","Can another visual use this result?","অন্য visual কি এই ফল ব্যবহার করতে পারে?","No. It lives only in its own visual.","না। এটি শুধু নিজের visual-এ থাকে।",dax(r`
t = s.groupby(s.Date.dt.month).agg(Month=("Month","first"), T=("Amount","sum")).reset_index(drop=True).rename(columns={"T":"Total Sales"})
t["Running Total"] = t["Total Sales"].cumsum()
t["Change"] = t["Total Sales"] - t["Total Sales"].shift(fill_value=0)
t["Average of 2"] = t["Total Sales"].rolling(2, min_periods=1).mean()
show(t)`,{note:["Visual calculations became generally available in the May 2026 update of Power BI.","Power BI-এর মে ২০২৬ update থেকে visual calculation সবার জন্য চালু।"]})],
["Each person sees their own data · যার data, সে দেখে","Row-level security (RLS) filters rows by who is logged in. One report works for all branches and each manager sees only their own.","Row-level security (RLS) কে login করেছেন দেখে সারি filter করে। এক report সব শাখায় চলে, প্রত্যেক manager শুধু নিজের শাখা দেখেন।","One hotel, many rooms. Your card opens only your room.","এক hotel, অনেক ঘর। আপনার card শুধু আপনার ঘর খোলে।",r`-- Modeling > Manage roles > New role "Branch manager"
-- table: Branch, filter rule:
Branch[ManagerEmail] = USERPRINCIPALNAME ()

-- Then: Modeling > View as > Branch manager
-- After publishing: Semantic model > Security > add people to the role`,"Only hiding a page. A hidden page is not security.","শুধু page লুকানো। লুকানো page নিরাপত্তা নয়।","A workspace Admin opens the report. Does RLS stop them?","Workspace Admin report খুললে RLS কি আটকায়?","No. RLS works for people with the Viewer role.","না। RLS কাজ করে Viewer role-এর মানুষের উপর।",{lang:"dax",grid:[["Branch","ManagerEmail","Sales"],["Dhaka","asha@bank.test",1800],["Khulna","rafi@bank.test",1300]],check:r`import pandas as pd
b = pd.DataFrame([["Dhaka","asha@bank.test",1800],["Khulna","rafi@bank.test",1300]], columns=["Branch","ManagerEmail","Sales"])
for who in ("asha@bank.test", "rafi@bank.test", "nila@bank.test"):
    t = b[b.ManagerEmail == who]
    print(who, "sees", dict(zip(t.Branch, t.Sales)) or "nothing")`}],
["Make a slow report fast · ধীর report দ্রুত করা","First measure, then fix. Most slow reports have too many columns, too many visuals or one heavy measure.","আগে মাপুন, পরে ঠিক করুন। বেশির ভাগ ধীর report-এ অতিরিক্ত column, অতিরিক্ত visual বা একটি ভারী measure থাকে।","An old bag that is too heavy: take out what you never use.","ভারী পুরোনো ব্যাগ: যা লাগে না বের করুন।","","Buying more capacity first. Clean the model first, it is free.","আগেই বেশি capacity কেনা। আগে model পরিষ্কার করুন, এটি বিনামূল্যে।","Which kind of column makes a file biggest?","কোন ধরনের column file সবচেয়ে বড় করে?","One where almost every value is different, such as an id or a date with seconds.","যেখানে প্রায় সব মান আলাদা, যেমন id বা second-সহ তারিখ।",steps(["Optimize > Performance analyzer > Start recording > Refresh visuals.","Find the slowest visual and see if DAX or the drawing is slow.","Delete columns nobody uses, in Power Query.","Split date and time into two columns.","Turn off Auto date/time in Options.","Keep fewer than about 8 visuals on a page.","For very big tables, set up incremental refresh."],["Optimize > Performance analyzer > Start recording > Refresh visuals।","সবচেয়ে ধীর visual খুঁজুন, DAX না আঁকা কোনটি ধীর দেখুন।","যে column লাগে না, Power Query-তে বাদ দিন।","তারিখ ও সময় দুই column-এ ভাগ করুন।","Options-এ Auto date/time বন্ধ করুন।","এক page-এ প্রায় ৮টির কম visual রাখুন।","খুব বড় টেবিলে incremental refresh দিন।"])],
  ],
  job: [
["Design a page people understand · সহজে বোঝা যায় এমন page","Put the answer at the top, the reasons in the middle and the details at the bottom. Use one main colour.","উপরে উত্তর, মাঝে কারণ, নিচে বিস্তারিত। একটি প্রধান রং ব্যবহার করুন।","A newspaper page: headline, story, then small print.","খবরের কাগজ: শিরোনাম, খবর, তারপর ছোট লেখা।","","Many colours and 3D effects. The eye does not know where to go.","অনেক রং ও 3D। চোখ কোথায় যাবে বোঝে না।","What is the 5-second test?","৫ সেকেন্ডের test কী?","Show the page for 5 seconds and ask what the main message was.","৫ সেকেন্ড page দেখিয়ে জিজ্ঞেস করুন মূল কথা কী ছিল।",steps(["Write the reader's question at the top of a paper.","Put 3 or 4 cards in the top row: sales, growth, orders.","Add one line chart for time and one bar chart for groups.","Use grey for normal bars and one colour for the important bar.","Write titles that say the message.","Check the Mobile layout: View > Mobile layout.","Show it to one person and watch them, without helping."],["কাগজের উপরে পাঠকের প্রশ্ন লিখুন।","প্রথম সারিতে ৩-৪টি card: বিক্রি, বৃদ্ধি, order।","সময়ের জন্য একটি line, দলের জন্য একটি bar chart দিন।","সাধারণ bar ধূসর, দরকারি bar এক রঙে।","বার্তা দিয়ে title লিখুন।","Mobile layout দেখুন: View > Mobile layout।","একজনকে দেখান, সাহায্য না করে লক্ষ্য করুন।"],{check:sales+r`
m = s.groupby(s.Date.dt.month).Amount.sum(); c = s.groupby("City").Amount.sum().sort_values()
fig = plt.figure(figsize=(7.2, 4.4)); fig.suptitle("March was the best month", x=0.06, ha="left", fontsize=15, weight="bold")
for i, (n, v) in enumerate([("Sales", f"{s.Amount.sum():,}"), ("Orders", len(s)), ("Per order", f"{s.Amount.mean():.0f}")]):
    fig.text(0.07 + i * 0.31, 0.78, n, color="#52636f"); fig.text(0.07 + i * 0.31, 0.68, v, fontsize=20, weight="bold")
a = fig.add_axes([0.07, 0.1, 0.5, 0.44]); a.plot(["Jan", "Feb", "Mar"], m.values, color="#17694f", lw=2.5, marker="o"); a.set_ylim(0, 1900); a.set_title("Sales by month", loc="left", fontsize=10)
for x, v in enumerate(m.values): a.text(x, v + 110, f"{v:,}", ha="center")
b = fig.add_axes([0.72, 0.1, 0.25, 0.44]); b.barh(c.index, c.values, color=["#b8c4cc", "#17694f"]); b.set_xticks([]); b.set_title("Sales by city", loc="left", fontsize=10)
for y, v in enumerate(c.values): b.text(v - 60, y, f"{v:,}", ha="right", va="center", color=["#14202b", "white"][y])
for x in (a, b): x.spines[["top", "right"]].set_visible(False)
a.set_yticks([]); plt.show()`})],
["Publish, refresh and share · Publish, refresh ও share","Publish sends the report to a workspace. A schedule refreshes the data. For files inside your office network you need a gateway.","Publish report-কে workspace-এ পাঠায়। Schedule data refresh করে। অফিসের ভেতরের file বা database-এ gateway লাগে।","A daily newspaper: written once, printed and sent every morning.","দৈনিক কাগজ: প্রতিদিন সকালে ছেপে পৌঁছে যায়।","","'Publish to web' for company data. It makes the report public for everyone on the internet.","কোম্পানির data-তে 'Publish to web'। Internet-এর সবাই দেখতে পায়।","The refresh failed in the night. Where do you look first?","রাতে refresh fail করেছে। আগে কোথায় দেখবেন?","Semantic model > Refresh history. Often a password or a column name has changed.","Semantic model > Refresh history। প্রায়ই password বা column-এর নাম বদলায়।",steps(["Home > Publish, then choose a workspace (not My workspace).","On the website open the semantic model > Settings.","Add the login for the data source, and a gateway for office data.","Turn on Scheduled refresh and choose the times.","Turn on failure emails.","Create an app from the workspace and give it to the readers.","Open it as a reader and test."],["Home > Publish, তারপর workspace বাছুন (My workspace নয়)।","Website-এ semantic model > Settings খুলুন।","Data source-এর login দিন, অফিসের data-তে gateway।","Scheduled refresh চালু করে সময় দিন।","Fail হলে email আসা চালু করুন।","Workspace থেকে app বানিয়ে পাঠকদের দিন।","পাঠক হিসেবে খুলে test করুন।"],{note:["Sharing usually needs a paid licence for you and for the readers. Prices change, so check the Microsoft page.","Share করতে সাধারণত আপনার ও পাঠকের paid licence লাগে। দাম বদলায়, Microsoft-এর page দেখুন।"]})],
["Full project: shop dashboard · পুরো project: দোকানের dashboard","Do the full job from the raw file to the message. Try it with your own shop or bank branch data, with names removed.","কাঁচা file থেকে বার্তা পর্যন্ত পুরো কাজ করুন। নিজের দোকান বা শাখার data দিয়ে করুন, নাম বাদ দিয়ে।","A full match, after many days of practice.","অনেক দিনের practice শেষে পুরো ম্যাচ।",r`Total Sales = SUM ( Sales[Amount] )

Target = 1200

Target Met =
IF ( [Total Sales] >= [Target], "Yes", "No" )

Best Item =
VAR Best = TOPN ( 1, VALUES ( Sales[Item] ), [Total Sales] )
RETURN CONCATENATEX ( Best, Sales[Item], ", " )

Message =
[Best Item] & " brought " & FORMAT ( [Total Sales], "#,0" ) & " taka in total sales"`,"A message that says something wrong. Read the Message measure again: is it true?","ভুল কথা বলা বার্তা। Message measure আবার পড়ুন: কথাটি কি সত্যি?","What is wrong with the Message measure?","Message measure-এ ভুল কী?","It gives the best item the sales of all items. Use CALCULATE with the best item.","সেরা item-এর নামে সব item-এর বিক্রি দেখায়। সেরা item দিয়ে CALCULATE নিন।",dax(r`
t = s.groupby([s.Date.dt.month, "Month"]).apply(lambda d: pd.Series({"Total Sales": d.Amount.sum(), "Target Met": "Yes" if d.Amount.sum() >= 1200 else "No", "Best Item": ", ".join((lambda g: g[g == g.max()].index)(d.groupby("Item").Amount.sum()))}), include_groups=False).reset_index(level=0, drop=True).reset_index()
show(t)`,{steps:["Clean the file in Power Query.","Build a star: Sales, Product, Date, Branch.","Write 6 to 8 measures and check two of them by hand.","Make one overview page and one detail page.","Add RLS if managers see only their branch.","Publish, schedule the refresh and write a half-page guide."],stepsBn:["Power Query-তে file পরিষ্কার করুন।","Star বানান: Sales, Product, Date, Branch।","৬-৮টি measure লিখে দুটি হাতে মিলান।","একটি overview ও একটি detail page বানান।","Manager শুধু নিজের শাখা দেখলে RLS দিন।","Publish, refresh schedule ও আধা পাতার guide লিখুন।"],note:["In January Tea and Cake both sold 200. TOPN keeps both when there is a tie.","জানুয়ারিতে Tea ও Cake দুটিই ২০০। সমান হলে TOPN দুটিই রাখে।"]})],
["Power BI interview practice · Power BI interview অনুশীলন","Interviewers often give you a file and one hour. Talk about the question first, then the model, then the visuals.","Interview-এ প্রায়ই একটি file ও এক ঘণ্টা দেয়। আগে প্রশ্ন, পরে model, তারপর visual নিয়ে বলুন।","A driving test: they watch how you drive, not only where you arrive.","Driving test: শুধু পৌঁছানো নয়, কীভাবে চালান তা দেখা হয়।",r`1. Measure or calculated column?
   Measure for totals and percents. Column for slicers and row labels.
2. What is a star schema?
   One fact table in the middle, small description tables around it.
3. What does CALCULATE do?
   It does a measure under a changed filter.
4. SUM or SUMX?
   SUM adds a column. SUMX works out each row first, then adds.
5. Import or DirectQuery?
   Import is fast and needs refresh. DirectQuery is live and slower.
6. ALL or ALLSELECTED?
   ALL ignores the slicers. ALLSELECTED respects them.
7. How do you make a report faster?
   Measure it, drop columns, use fewer visuals, simplify the slow measure.
8. How does each manager see only one branch?
   Row-level security with USERPRINCIPALNAME.`,"Building ten pages in the test. One clear page is better.","Test-এ দশ page বানানো। একটি পরিষ্কার page ভালো।","The total in your report is different from the finance team. What do you do?","আপনার মোট finance দলের সাথে মেলে না। কী করবেন?","Compare the filters and the definition of 'sales', then check a few rows together.","Filter ও 'বিক্রি'-র সংজ্ঞা মেলান, তারপর কয়েকটি সারি একসাথে দেখুন।",{lang:"text"}],
  ],
};
