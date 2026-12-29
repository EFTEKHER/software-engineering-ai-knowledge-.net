const r = String.raw;
// Made by scripts/add-lessons.py. Every lesson with a check runs for real; the first line of the check names its lab in scripts/.
export default {
  basic: [
["What scaffolding is, and the two kinds · Scaffolding কী, আর তার দুই ধরন",
"Scaffolding means: a tool writes the first code for you. There are two kinds. The first reads an existing database and writes the C# models and the DbContext. The second takes a model and writes the controller and the pages. This course does both, on SQL Server and on Oracle.",
"Scaffolding মানে: প্রথম code যন্ত্র লিখে দেয়। দুই ধরন আছে। প্রথমটা তৈরি database পড়ে C# model আর DbContext লেখে। দ্বিতীয়টা model নিয়ে controller আর page লেখে। এই course-এ দুটোই, SQL Server আর Oracle-এ।",
"A tailor takes your old shirt, measures it, and draws the pattern from it.",
"দর্জি পুরোনো শার্ট মেপে তা থেকে নকশা আঁকে।",
r`KIND 1  database  ->  C# models and DbContext          command: dotnet ef dbcontext scaffold
        also called: DB first, reverse engineering
        lessons 1 to 12

KIND 2  C# model  ->  controller, pages, API           command: dotnet aspnet-codegenerator
        lesson 13

DB FIRST OR CODE FIRST?
  the database is there, other programs use it too     DB first
  a DBA team owns the tables                           DB first
  a new program, only your team                        code first, with migrations
  old database, but from now on it is yours            DB first once, then migrations (lesson 12)

WHAT DIFFERS                 SQL SERVER                                ORACLE
  package                    Microsoft.EntityFrameworkCore.SqlServer   Oracle.EntityFrameworkCore
  in Program.cs              UseSqlServer(...)                         UseOracle(...)
  who holds the tables       a schema in a database: dbo.Employees     a user is the schema: SHOP.EMPLOYEES
  names                      as you wrote them                         BIG LETTERS, if not in quotes
  whole number               INT, BIGINT, BIT                          NUMBER(p), and p decides (lesson 5)
  empty text ''              is not null                               is null
  next number                IDENTITY                                  IDENTITY, or a SEQUENCE in old systems

WHAT IT DOES NOT BRING
  stored procedures, functions, triggers, packages. You call them by hand (lesson 10)`,
"Writing 200 model classes by hand from an Excel list of columns. One command does it in seconds, without typing mistakes.",
"Excel-এর column list দেখে হাতে 200 model লেখা। এক command কয়েক সেকেন্ডে করে, টাইপের ভুল ছাড়া।",
"Is the made code good enough for production?",
"তৈরি code কি production-এ চলে?",
"Yes, but read it once. Look at keys, number types and relations. Lessons 5 and 15 show what to look for.",
"হ্যাঁ, তবে একবার পড়ে নিন। Key, সংখ্যার type আর সম্পর্ক দেখুন। কী দেখবেন তা lesson 5 ও 15-এ।",
{ lang: "text" }],
["Install the tools for both databases · দুই database-এর যন্ত্র বসানো",
"You need three things: the command dotnet ef, the package of your database, and the Design package that does the work while you develop. The first number of all versions must fit together: .NET 10 with EF Core 10 and Oracle 10.",
"লাগে তিন জিনিস: dotnet ef command, আপনার database-এর package, আর Design package, যা development-এর সময় কাজটা করে। সব version-এর প্রথম সংখ্যা মিলতে হবে: .NET 10-এর সাথে EF Core 10 আর Oracle 10।",
"Plug and socket must be of the same kind.",
"Plug আর socket একই ধরনের হতে হয়।",
r`# === commands.sh
# 1  The command, once for your computer
dotnet tool install --global dotnet-ef --version 10.0.16

# 2  A project
dotnet new webapi -n ShopApi --use-controllers
cd ShopApi

# 3a  For SQL Server
dotnet add package Microsoft.EntityFrameworkCore.SqlServer --version 10.0.16

# 3b  For Oracle
dotnet add package Oracle.EntityFrameworkCore --version 10.23.26400

# 4  For both: the part that writes the code
dotnet add package Microsoft.EntityFrameworkCore.Design --version 10.0.16

# 5  Look: are all there, and do the first numbers fit?
dotnet ef --version
dotnet list package

# Visual Studio, Package Manager Console: the same with other words
#   Install-Package Microsoft.EntityFrameworkCore.Tools
#   Scaffold-DbContext "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -OutputDir Data`,
"Taking the newest number of each package. EF Core 11 with an Oracle package for 10 does not build or fails while running.",
"প্রতিটার সবচেয়ে নতুন version নেওয়া। Oracle-এর 10-এর package-এর সাথে EF Core 11 build হয় না, বা চলার সময় ভাঙে।",
"The command dotnet ef is not found. Why?",
"dotnet ef command পাওয়া যায় না। কেন?",
"Open a new terminal after the install. If it still fails, the folder .dotnet/tools is not in your PATH.",
"Install-এর পর নতুন terminal খুলুন। তবু না হলে .dotnet/tools folder PATH-এ নেই।",
{ lang: "bash", check: r`from scaffold_lab import *
import tempfile
d = pathlib.Path(tempfile.mkdtemp())
subprocess.run("dotnet new webapi -n ShopApi --use-controllers", shell=True, cwd=d, env=env, check=True, capture_output=True)
for l in parts["commands.sh"].splitlines():
    if l.startswith("dotnet add"):
        r = subprocess.run(l, shell=True, cwd=d / "ShopApi", env=env, capture_output=True, text=True)
        if r.returncode: sys.exit(r.stdout)
for c in ("dotnet ef --version", "dotnet list package"):
    r = subprocess.run(c, shell=True, cwd=d / "ShopApi", env=env, capture_output=True, text=True)
    print("$ " + c); print("\n".join(re.sub(r"\s{3,}", "   ", x) for x in r.stdout.splitlines() if x.strip()))` }],
["SQL Server: from tables to models · SQL Server: table থেকে model",
"Here is a small shop database with three tables that know each other. One command reads it. Look at the result: each table is a class, each column a property, and each foreign key becomes two doors, one on each side.",
"এখানে ছোট এক shop database, তিন table একে অন্যকে চেনে। এক command সেটা পড়ে। ফল দেখুন: প্রতি table একটা class, প্রতি column একটা property, আর প্রতি foreign key দুই দিকে দুই দরজা।",
"A photo of the family: who is there, and who belongs to whom.",
"পরিবারের ছবি: কে আছে, কে কার।",
r`-- === mssql.sql
CREATE TABLE Customers (
  Id INT IDENTITY PRIMARY KEY, FullName NVARCHAR(100) NOT NULL, Phone VARCHAR(20) NULL);
CREATE TABLE Orders (
  Id INT IDENTITY PRIMARY KEY, OrderDate DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CustomerId INT NOT NULL REFERENCES Customers(Id));
CREATE TABLE OrderItems (
  OrderId INT NOT NULL REFERENCES Orders(Id), LineNumber INT NOT NULL, Product NVARCHAR(50) NOT NULL,
  Price DECIMAL(10,2) NOT NULL, Quantity INT NOT NULL,
  PRIMARY KEY (OrderId, LineNumber));
GO

-- === appsettings.Development.json
{ "ConnectionStrings": { "Sql": "Server=localhost;Database=Shop;User Id=sa;Password=...;TrustServerCertificate=True" } }

-- === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer --output-dir Data --context ShopDb --no-onconfiguring --force`,
"Scaffolding from the live database with the sa user. Use a copy or a test database and a login that may only read.",
"sa user দিয়ে live database থেকে scaffold। Copy বা test database আর শুধু পড়তে পারে এমন login নিন।",
"What is \"null!\" in the class?",
"Class-এ \"null!\" কী?",
"It tells the compiler: this is never empty, the database promises it. For a NOT NULL column that is right.",
"Compiler-কে বলে: এটা কখনো খালি না, database কথা দিয়েছে। NOT NULL column-এ সেটা ঠিক।",
{ lang: "sql", check: r`from scaffold_lab import *
new(); databases(); commands()
files("Data"); show("Data/Order.cs"); show("Data/OrderItem.cs", "class|public"); show("Data/ShopDb.cs", "DbSet|HasKey|HasOne|HasForeignKey")` }],
["Oracle: from tables to models · Oracle: table থেকে model",
"The same shop, now in Oracle. Three things are different: the address, the package name, and the big letters. EF turns FULL_NAME into FullName and remembers the real name in the context. The C# you get looks just like the one from SQL Server.",
"একই shop, এবার Oracle-এ। তিন জিনিস আলাদা: ঠিকানা, package-এর নাম, আর বড় হাতের অক্ষর। EF FULL_NAME-কে FullName বানায়, আসল নাম context-এ মনে রাখে। পাওয়া C# দেখতে SQL Server-এরটার মতোই।",
"Another shop, another counter, the same bread in your bag.",
"অন্য দোকান, অন্য counter, ব্যাগে একই রুটি।",
r`-- === oracle.sql
-- you are logged in as the user SHOP, so all tables belong to SHOP
CREATE TABLE customers (
  id NUMBER(9) GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, full_name VARCHAR2(100) NOT NULL, phone VARCHAR2(20));
CREATE TABLE orders (
  id NUMBER(9) GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, order_date DATE DEFAULT SYSDATE NOT NULL,
  customer_id NUMBER(9) NOT NULL REFERENCES customers);
CREATE TABLE order_items (
  order_id NUMBER(9) NOT NULL REFERENCES orders, line_number NUMBER(4) NOT NULL, product VARCHAR2(50) NOT NULL,
  price NUMBER(10,2) NOT NULL, quantity NUMBER(6) NOT NULL,
  PRIMARY KEY (order_id, line_number));

-- === appsettings.Development.json
{ "ConnectionStrings": { "Ora": "User Id=shop;Password=...;Data Source=localhost:1521/FREEPDB1" } }

-- === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore --output-dir OraData --context OraDb --no-onconfiguring --force`,
"Giving the connection the user SYSTEM. Then the scaffold looks at the wrong tables. Log in as the owner of the tables, or name the schema (lesson 6).",
"SYSTEM user দিয়ে connect করা। তখন scaffold ভুল table দেখে। Table-এর মালিক হয়ে login করুন, বা schema-র নাম দিন (lesson 6)।",
"My company has an old Oracle, 11g or 12c. Does it work?",
"আমার company-তে পুরোনো Oracle, 11g বা 12c। চলবে?",
"New versions of the driver support 19c and later. Ask for your exact version, and read the table of supported versions at Oracle before you start.",
"Driver-এর নতুন version 19c বা পরেরগুলো ধরে। নিজের version জেনে শুরুর আগে Oracle-এর supported version-এর table দেখুন।",
{ lang: "sql", check: r`from scaffold_lab import *
new(); databases(); commands()
files("OraData"); show("OraData/Order.cs"); show("OraData/OrderItem.cs", "class|public"); show("OraData/OraDb.cs", "DefaultSchema|ToTable|HasColumnName..FULL")` }],
  ],
  mid: [
["Which column becomes which C# type? The Oracle number trap · কোন column কোন C# type হয়? Oracle-এর সংখ্যার ফাঁদ",
"Read the table in the output, it comes from the real tools. SQL Server is simple. In Oracle every number is NUMBER, and the digits decide the C# type. Here is a trap: NUMBER(4) can hold 9999 but becomes a byte, which ends at 255. The last part of the run shows the crash.",
"Output-এর table পড়ুন, আসল যন্ত্র থেকে আসা। SQL Server সোজা। Oracle-এ সব সংখ্যাই NUMBER, আর কত digit তা দিয়ে C# type ঠিক হয়। এখানে ফাঁদ: NUMBER(4)-এ 9999 ধরে, কিন্তু হয় byte, যার শেষ 255। Run-এর শেষে দেখুন কীভাবে ভাঙে।",
"You pour a jug into a tea cup.",
"জগের পানি চায়ের কাপে ঢালছেন।",
r`-- === mssql.sql
CREATE TABLE AllTypes (Id INT PRIMARY KEY, Big BIGINT NOT NULL, Small SMALLINT NOT NULL, Tiny TINYINT NOT NULL,
  Yes BIT NOT NULL, Price DECIMAL(10,2) NOT NULL, Cash MONEY NOT NULL, Rate FLOAT NOT NULL,
  Moment DATETIME2 NOT NULL, OnlyDay DATE NOT NULL, OnlyTime TIME NOT NULL, Zone DATETIMEOFFSET NOT NULL,
  Text NVARCHAR(50) NOT NULL, Photo VARBINARY(MAX) NOT NULL, Code UNIQUEIDENTIFIER NOT NULL, Version ROWVERSION);
GO
-- === oracle.sql
CREATE TABLE all_types (id NUMBER(9) PRIMARY KEY, n1 NUMBER(1) NOT NULL, n4 NUMBER(4) NOT NULL, n5 NUMBER(5) NOT NULL,
  n10 NUMBER(10) NOT NULL, n18 NUMBER(18) NOT NULL, any_n NUMBER NOT NULL, price NUMBER(10,2) NOT NULL, rate BINARY_DOUBLE NOT NULL,
  moment DATE NOT NULL, stamp TIMESTAMP NOT NULL, zone TIMESTAMP WITH TIME ZONE NOT NULL,
  text VARCHAR2(50) NOT NULL, long_text CLOB NOT NULL, photo BLOB NOT NULL, code RAW(16) NOT NULL);
CREATE TABLE shelves (id NUMBER(9) PRIMARY KEY, boxes NUMBER(4) NOT NULL);
INSERT INTO shelves VALUES (1, 200);
INSERT INTO shelves VALUES (2, 300);
COMMIT;

-- === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Sql -c SqlDb --no-onconfiguring --force
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Ora -c OraDb --no-onconfiguring --force

// === Program.cs
using app.Ora;
using Microsoft.EntityFrameworkCore;

var address = new ConfigurationBuilder().AddEnvironmentVariables().Build().GetConnectionString("Ora");
using var db = new OraDb(new DbContextOptionsBuilder<OraDb>().UseOracle(address).Options);

foreach (int id in new[] { 1, 2 })
    try { Console.WriteLine($"shelf {id}: {db.Shelves.Single(s => s.Id == id).Boxes} boxes"); }
    catch (Exception e) { Console.WriteLine($"shelf {id}: {e.GetBaseException().GetType().Name}"); }`,
"Thinking NUMBER(1) is always yes or no. It becomes bool. If the column holds a status 0 to 9, then 2 and 5 both turn into true.",
"ভাবা NUMBER(1) মানেই হ্যাঁ বা না। এটা bool হয়। Column-এ status 0 থেকে 9 থাকলে 2 আর 5 দুটোই true হয়ে যায়।",
"How do I repair the types?",
"Type ঠিক করব কীভাবে?",
"Open the class and write int, or long, instead of byte or int. The column settings in the context stay. Only NUMBER(1) as int needs one more step. Lesson 11 does all of it for every table.",
"Class খুলে byte বা int-এর বদলে int বা long লিখুন। Context-এর column setting থাকবে। শুধু NUMBER(1)-কে int করলে আরেকটা ধাপ লাগে। Lesson 11-এ সব table-এর জন্য পুরোটা আছে।",
{ lang: "sql", check: r`from scaffold_lab import *
new(); databases(); commands(show=False)
def table(sql, cs, name):
    cols = [re.match(r"\s*(\w+) (.+?)( NOT NULL| PRIMARY KEY|$)", c).groups()[:2] for c in re.split(r",(?![^(]*\))", re.search(r"CREATE TABLE \w+ \(([\s\S]*?)\);", sql)[1])]
    have = dict((m[2].lower(), m[1]) for m in re.finditer(r"public (\S+) (\w+) \{", (app / cs).read_text()))
    print(name); [print(f"  {t.strip():26} -> {have[c.replace('_', '').lower()]}") for c, t in cols]
table(parts["mssql.sql"], "Sql/AllType.cs", "SQL SERVER"); table(parts["oracle.sql"], "Ora/AllType.cs", "ORACLE")
write(); run()` }],
["Only the tables you need · শুধু দরকারি table",
"A bank database has thousands of tables. Take only yours. In SQL Server you name a schema or a table. In Oracle a schema is a user, and you need the right to read the tables of the other user.",
"ব্যাংকের database-এ হাজার হাজার table। শুধু নিজেরগুলো নিন। SQL Server-এ schema বা table-এর নাম দেন। Oracle-এ schema মানেই user, আর অন্য user-এর table পড়তে অধিকার লাগে।",
"From the library you take three books, not the building.",
"Library থেকে তিনটা বই নেন, পুরো ভবন না।",
r`-- === mssql.sql
CREATE SCHEMA hr;
GO
CREATE SCHEMA sales;
GO
CREATE TABLE hr.Employees (Id INT PRIMARY KEY, Name NVARCHAR(50) NOT NULL);
CREATE TABLE hr.Salaries (Id INT PRIMARY KEY, EmployeeId INT NOT NULL REFERENCES hr.Employees(Id), Amount DECIMAL(10,2) NOT NULL);
CREATE TABLE sales.Invoices (Id INT PRIMARY KEY, Total DECIMAL(10,2) NOT NULL);
CREATE TABLE dbo.OldBackup2009 (X INT);
GO
-- === oracle-dba.sql
-- the DBA does this: another user owns the tables, SHOP may read them
CREATE USER hr_app IDENTIFIED BY "Hr12345678" QUOTA UNLIMITED ON users;
CREATE TABLE hr_app.employees (id NUMBER(9) PRIMARY KEY, name VARCHAR2(50) NOT NULL);
CREATE TABLE hr_app.secrets (id NUMBER(9) PRIMARY KEY);
GRANT SELECT, INSERT, UPDATE ON hr_app.employees TO shop;

-- === commands.sh
# SQL Server: one whole schema
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Hr -c HrDb --schema hr --no-onconfiguring --force
# SQL Server: single tables
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Two -c TwoDb --table hr.Employees --table sales.Invoices --no-onconfiguring --force
# Oracle: tables of another user. The name in BIG letters
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o OraHr -c OraHrDb --schema HR_APP --table EMPLOYEES --no-onconfiguring --force`,
"Two parts of a company in one giant context with 900 tables. The program starts slowly and nobody finds anything. One context for each part.",
"Company-র দুই অংশ এক বিশাল context-এ, 900 table। Program ধীরে শুরু হয়, কেউ কিছু খুঁজে পায় না। প্রতি অংশে এক context।",
"Can two contexts live in one project?",
"এক project-এ দুই context থাকতে পারে?",
"Yes. Give each its own folder and name, as here. For later commands add --context HrDb.",
"হ্যাঁ। এখানকার মতো আলাদা folder ও নাম দিন। পরের command-এ --context HrDb যোগ করুন।",
{ lang: "sql", check: r`from scaffold_lab import *
new(); databases(); oracle("SELECT 1 FROM dual;", True); ora_admin("DROP USER IF EXISTS hr_app CASCADE;\n" + parts["oracle-dba.sql"])
commands(show=False)
for f in ("Hr", "Two", "OraHr"): files(f)
show("OraHr/OraHrDb.cs", "ToTable|DefaultSchema")` }],
["Ugly table names: get good class names · বিশ্রী table-এর নাম: ভালো class-এর নাম",
"Old databases have names like CUST_MASTER or tblEmp. The tool makes clean C# names from them. Four options change how: keep the names, do not make plurals, put the settings into the class, and choose the namespace. We run the same table four ways.",
"পুরোনো database-এ নাম থাকে CUST_MASTER বা tblEmp। যন্ত্র সেগুলো থেকে পরিষ্কার C# নাম বানায়। চার option তা বদলায়: নাম যেমন আছে রাখা, plural না করা, setting class-এর ভেতরে রাখা, আর namespace বাছা। একই table চারভাবে চালাই।",
"The passport says \"MD. ABDUR RAHIM\". Friends say Rahim. Both mean one man.",
"Passport-এ \"MD. ABDUR RAHIM\"। বন্ধুরা ডাকে Rahim। মানুষ একজনই।",
r`-- === oracle.sql
CREATE TABLE cust_master (
  cust_no NUMBER(9) PRIMARY KEY, cust_nm VARCHAR2(60) NOT NULL, mob_no VARCHAR2(11));

-- === commands.sh
# A  as it is
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o A -c ADb --no-onconfiguring --force
# B  keep the database names
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o B -c BDb --use-database-names --no-onconfiguring --force
# C  no plural for the DbSet
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o C -c CDb --no-pluralize --no-onconfiguring --force
# D  settings as attributes in the class, own namespace, context in another folder
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o D -c DDb --context-dir D/Context --data-annotations --namespace Shop.Models --no-onconfiguring --force`,
"Renaming CustNm to Name in the made class. The next run brings CustNm back. Give the nice name in your DTO instead.",
"তৈরি class-এ CustNm বদলে Name করা। পরের run-এ CustNm ফিরে আসে। সুন্দর নাম DTO-তে দিন।",
"Which option do most teams use?",
"বেশির ভাগ দল কোনটা নেয়?",
"A, the normal way, plus --no-onconfiguring. Choose once and write the command in the README, so everybody gets the same files.",
"A, স্বাভাবিকটা, সাথে --no-onconfiguring। একবার বেছে command-টা README-তে লিখুন, যাতে সবাই একই file পায়।",
{ lang: "sql", check: r`from scaffold_lab import *
new(); databases(); commands(show=False)
for f, c in (("A", "CustMaster"), ("B", "CUST_MASTER"), ("C", "CustMaster")):
    show(f"{f}/{f}Db.cs", "DbSet"); show(f"{f}/{c}.cs", "NM|Nm|class")
show("D/CustMaster.cs")` }],
["Use the made model: one C#, two kinds of SQL · তৈরি model ব্যবহার: এক C#, দুই ধরনের SQL",
"Now read, add, change and delete with both models. Your LINQ is the same. EF writes different SQL for each database, and the output shows both. For an Oracle older than 23 there is one line that you must not forget.",
"এবার দুই model দিয়ে পড়া, যোগ, বদল, মোছা। আপনার LINQ একই। EF প্রতি database-এর জন্য আলাদা SQL লেখে, output-এ দুটোই আছে। 23-এর আগের Oracle হলে একটা লাইন ভুললে চলবে না।",
"You speak Bangla. One translator speaks English for you, the other Arabic.",
"আপনি বলেন বাংলা। এক অনুবাদক বলে English, অন্যজন Arabic।",
r`-- === mssql.sql
CREATE TABLE Products (Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(50) NOT NULL, Price DECIMAL(10,2) NOT NULL);
GO
-- === oracle.sql
CREATE TABLE products (id NUMBER(9) GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, name VARCHAR2(50) NOT NULL, price NUMBER(10,2) NOT NULL);

-- === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Sql -c SqlDb --no-onconfiguring --force
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Ora -c OraDb --no-onconfiguring --force

// === Program.cs
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<app.Sql.SqlDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("Sql")));
builder.Services.AddDbContext<app.Ora.OraDb>(o => o.UseOracle(builder.Configuration.GetConnectionString("Ora"),
    x => x.UseOracleSQLCompatibility(OracleSQLCompatibility.DatabaseVersion19)));      // for Oracle 19c
var web = builder.Build();

using var scope = web.Services.CreateScope();
var sql = scope.ServiceProvider.GetRequiredService<app.Sql.SqlDb>();
var ora = scope.ServiceProvider.GetRequiredService<app.Ora.OraDb>();

await Work(sql, sql.Products, () => new app.Sql.Product { Name = "Rice", Price = 70 }, p => p.Id, p => p.Price += 5);
await Work(ora, ora.Products, () => new app.Ora.Product { Name = "Rice", Price = 70 }, p => p.Id, p => p.Price += 5);

static async Task Work<T>(DbContext db, DbSet<T> table, Func<T> make, Func<T, int> id, Action<T> change) where T : class
{
    Console.WriteLine($"== {db.Database.ProviderName}");
    var item = make();
    table.Add(item);
    await db.SaveChangesAsync();                                        // CREATE: the database gives the id
    Console.WriteLine($"new id {id(item)}");

    change(item);
    await db.SaveChangesAsync();                                        // UPDATE: only the changed column

    var page = table.OrderBy(p => EF.Property<decimal>(p, "Price")).Skip(0).Take(10);
    Console.WriteLine(page.ToQueryString());                            // READ: a page of ten
    Console.WriteLine($"rows: {(await page.AsNoTracking().ToListAsync()).Count}");

    table.Remove(item);
    await db.SaveChangesAsync();                                        // DELETE
    Console.WriteLine($"left: {await table.CountAsync()}");
}`,
"Writing the password into appsettings.json and sending it to Git. On your computer use dotnet user-secrets, on the server an environment variable or a vault.",
"appsettings.json-এ password লিখে Git-এ পাঠানো। নিজের computer-এ dotnet user-secrets, server-এ environment variable বা vault।",
"One set of model classes for both databases?",
"দুই database-এর জন্য এক সেট model?",
"Possible if both have the same tables. Then write the classes once and only change UseSqlServer or UseOracle by a setting. With scaffolded models from two different databases keep them apart.",
"দুটোতে একই table থাকলে সম্ভব। তখন class একবার লিখে setting দিয়ে UseSqlServer বা UseOracle বদলান। আলাদা database থেকে scaffold হলে আলাদা রাখুন।",
{ lang: "csharp", check: r`from scaffold_lab import *
new(); databases(); commands(show=False); write(); run()` }],
  ],
  adv: [
["Views and tables without a key · View আর key ছাড়া table",
"Views come too, and so do old tables with no primary key. EF marks them with HasNoKey: you may read, but not save. If you know which column is unique, you can say it yourself in a second file, and then you may also find and change rows.",
"View-ও আসে, primary key ছাড়া পুরোনো table-ও। EF এদের HasNoKey দাগ দেয়: পড়া যায়, save করা যায় না। কোন column আলাদা করে তা জানলে দ্বিতীয় file-এ নিজে বলে দিন, তখন খোঁজা ও বদলানোও যায়।",
"A list of guests without seat numbers. You can read it, but you cannot say \"move number 7\".",
"Seat নম্বর ছাড়া guest list। পড়া যায়, কিন্তু \"7 নম্বরকে সরাও\" বলা যায় না।",
r`-- === oracle.sql
-- this old table has no primary key
CREATE TABLE branches (code VARCHAR2(5) NOT NULL, city VARCHAR2(30) NOT NULL);
INSERT INTO branches VALUES ('DHK', 'Dhaka');
INSERT INTO branches VALUES ('BOG', 'Bogra');
CREATE TABLE loans (id NUMBER(9) PRIMARY KEY, branch VARCHAR2(5) NOT NULL, amount NUMBER(12,2) NOT NULL);
INSERT INTO loans VALUES (1, 'DHK', 500);
INSERT INTO loans VALUES (2, 'DHK', 300);
INSERT INTO loans VALUES (3, 'BOG', 900);
CREATE VIEW v_branch_total AS SELECT branch, COUNT(*) AS loans, SUM(amount) AS total FROM loans GROUP BY branch;
COMMIT;

-- === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Data -c BankDb --no-onconfiguring --force

// === Data/BankDb.Mine.cs
using Microsoft.EntityFrameworkCore;
namespace app.Data;

public partial class BankDb                                       // your file, the tool never touches it
{
    partial void OnModelCreatingPartial(ModelBuilder b) =>
        b.Entity<Branch>().HasKey(x => x.Code);                   // we know: the code is unique
}

// === Program.cs
using app.Data;
using Microsoft.EntityFrameworkCore;

var address = new ConfigurationBuilder().AddEnvironmentVariables().Build().GetConnectionString("Ora");
using var db = new BankDb(new DbContextOptionsBuilder<BankDb>().UseOracle(address).Options);

foreach (var v in db.VBranchTotals.OrderByDescending(v => v.Total))
    Console.WriteLine($"{v.Branch}: {v.Loans} loans, {v.Total}");

try { db.VBranchTotals.Add(new VBranchTotal { Branch = "X" }); }
catch (InvalidOperationException e) { Console.WriteLine("view: " + e.Message.Split(". ")[0]); }

var bogura = db.Branches.Find("BOG")!;                            // works only because of our HasKey
bogura.City = "Bogura";
db.SaveChanges();
Console.WriteLine(string.Join(", ", db.Branches.Select(b => b.City)));`,
"Choosing a key that is not really unique. EF then mixes two rows into one object, without any error.",
"আসলে unique না এমন key বাছা। EF তখন দুই row এক object বানিয়ে ফেলে, কোনো error ছাড়া।",
"Can I turn off the views?",
"View বাদ দেওয়া যায়?",
"There is no switch only for views. Name the tables you want with --table, or delete the made files that you do not need.",
"শুধু view-এর জন্য আলাদা switch নেই। --table দিয়ে দরকারি table-এর নাম দিন।",
{ lang: "csharp", check: r`from scaffold_lab import *
new(); databases(); commands(show=False)
show("Data/BankDb.cs", "HasNoKey|ToView|ToTable"); write(); run()` }],
["Stored procedures, functions and sequences by hand · Stored procedure, function ও sequence, হাতে",
"Scaffold does not read procedures. In banks half of the logic sits there. You write one small method for each, in your own partial file. SQL Server gives rows back directly. Oracle gives them back through a cursor, an extra parameter.",
"Scaffold procedure পড়ে না। ব্যাংকে অর্ধেক logic সেখানেই থাকে। প্রতিটার জন্য নিজের partial file-এ ছোট এক method লিখুন। SQL Server সরাসরি row দেয়। Oracle দেয় cursor দিয়ে, মানে এক বাড়তি parameter।",
"The map shows the houses. For the secret door you ask the old owner.",
"Map-এ বাড়ি দেখা যায়। গোপন দরজার কথা পুরোনো মালিককে জিজ্ঞেস করতে হয়।",
r`-- === mssql.sql
CREATE TABLE Loans (Id INT IDENTITY PRIMARY KEY, Branch VARCHAR(5) NOT NULL, Amount DECIMAL(12,2) NOT NULL);
INSERT INTO Loans (Branch, Amount) VALUES ('DHK', 500), ('DHK', 300), ('BOG', 900);
GO
CREATE PROCEDURE BigLoans @min DECIMAL(12,2) AS SELECT * FROM Loans WHERE Amount >= @min ORDER BY Id;
GO
-- === oracle.sql
CREATE TABLE loans (id NUMBER(9) PRIMARY KEY, branch VARCHAR2(5) NOT NULL, amount NUMBER(12,2) NOT NULL);
CREATE SEQUENCE seq_loan;
INSERT INTO loans SELECT seq_loan.NEXTVAL, b, a FROM (SELECT 'DHK' b, 500 a FROM dual UNION ALL SELECT 'DHK', 300 FROM dual UNION ALL SELECT 'BOG', 900 FROM dual);
COMMIT;
CREATE PROCEDURE big_loans (p_min IN NUMBER, p_rows OUT SYS_REFCURSOR) AS
BEGIN OPEN p_rows FOR SELECT * FROM loans WHERE amount >= p_min ORDER BY id; END;
/
CREATE FUNCTION branch_total (p_branch VARCHAR2) RETURN NUMBER AS t NUMBER;
BEGIN SELECT NVL(SUM(amount), 0) INTO t FROM loans WHERE branch = p_branch; RETURN t; END;
/

-- === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Sql -c SqlDb --no-onconfiguring --force
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Ora -c OraDb --no-onconfiguring --force

// === Sql/SqlDb.Mine.cs
using Microsoft.EntityFrameworkCore;
namespace app.Sql;

public partial class SqlDb
{
    public Task<List<Loan>> BigLoans(decimal min) =>
        Loans.FromSql($"EXEC BigLoans {min}").ToListAsync();                    // {min} becomes a safe parameter
}

// === Ora/OraDb.Mine.cs
using System.Data;
using Microsoft.EntityFrameworkCore;
using Oracle.ManagedDataAccess.Client;
namespace app.Ora;

public partial class OraDb
{
    public Task<List<Loan>> BigLoans(decimal min) =>
        Loans.FromSqlRaw("BEGIN big_loans(:p_min, :p_rows); END;",
            new OracleParameter("p_min", min),
            new OracleParameter("p_rows", OracleDbType.RefCursor, ParameterDirection.Output)).ToListAsync();

    public async Task<decimal> BranchTotal(string branch) =>
        (await Database.SqlQuery<decimal>($"SELECT branch_total({branch}) AS \"Value\" FROM dual").ToListAsync())[0];

    public async Task<int> NextLoanId() =>
        (await Database.SqlQuery<int>($"SELECT seq_loan.NEXTVAL AS \"Value\" FROM dual").ToListAsync())[0];
}

// === Program.cs
using Microsoft.EntityFrameworkCore;

var c = new ConfigurationBuilder().AddEnvironmentVariables().Build();
using var sql = new app.Sql.SqlDb(new DbContextOptionsBuilder<app.Sql.SqlDb>().UseSqlServer(c.GetConnectionString("Sql")).Options);
using var ora = new app.Ora.OraDb(new DbContextOptionsBuilder<app.Ora.OraDb>().UseOracle(c.GetConnectionString("Ora")).Options);

Console.WriteLine("SQL Server procedure: " + string.Join(", ", (await sql.BigLoans(400)).Select(l => l.Amount)));
Console.WriteLine("Oracle procedure:     " + string.Join(", ", (await ora.BigLoans(400)).Select(l => l.Amount)));
Console.WriteLine("Oracle function:      " + await ora.BranchTotal("DHK"));

ora.Loans.Add(new app.Ora.Loan { Id = await ora.NextLoanId(), Branch = "BOG", Amount = 50 });
await ora.SaveChangesAsync();
Console.WriteLine("Oracle sequence:      last id " + await ora.Loans.MaxAsync(l => l.Id));`,
"FromSqlRaw with $\"... {min}\". The Raw one glues the text, and that is the open door for SQL injection. Take FromSql, or real parameters.",
"FromSqlRaw-এ $\"... {min}\" লেখা। Raw লেখা জোড়া দেয়, আর সেটাই SQL injection-এর খোলা দরজা। FromSql বা আসল parameter নিন।",
"The procedure returns columns that fit no table.",
"Procedure এমন column দেয় যা কোনো table-এর সাথে মেলে না।",
"Make a small record with the same names and use Database.SqlQuery<MyRow>. No DbSet is needed.",
"একই নামের ছোট record বানিয়ে Database.SqlQuery<MyRow> ব্যবহার করুন। DbSet লাগে না।",
{ lang: "csharp", check: r`from scaffold_lab import *
new(); databases(); commands(show=False); write(); run()` }],
["Your own rules: repair the Oracle numbers for all tables · নিজের নিয়ম: সব table-এ Oracle-এর সংখ্যা ঠিক করা",
"The tool writes the classes from a template, and you may change the template. Two small edits and one short loop cure the number trap of lesson 5 in every table and for every later run. It is a text file in your project, so the whole team gets the same rule.",
"যন্ত্র class লেখে একটা template থেকে, আর সেটা আপনি বদলাতে পারেন। ছোট দুই বদল আর এক ছোট loop-এ lesson 5-এর সংখ্যার ফাঁদ সব table-এ, পরের সব run-এ ঠিক হয়ে যায়। এটা project-এর একটা text file, তাই পুরো দল একই নিয়ম পায়।",
"Repair the mould, not each cake.",
"প্রতিটা cake না, ছাঁচটা ঠিক করুন।",
r`-- === oracle.sql
CREATE TABLE shelves (id NUMBER(9) PRIMARY KEY, boxes NUMBER(4) NOT NULL, state NUMBER(1) NOT NULL,
                      owner_phone NUMBER(10), code NUMBER(5));
INSERT INTO shelves VALUES (1, 300, 5, 9900000001, 70);
COMMIT;

# === once.sh
dotnet new install Microsoft.EntityFrameworkCore.Templates@10.0.16
dotnet new ef-templates

# === THE TWO EDITS in CodeTemplates/EFCore/EntityType.t4
FIND     code.Reference(property.ClrType)
WRITE    code.Reference(Wide(property))
AT THE END OF THE FILE ADD
<#+
    // small Oracle numbers -> int, 10 digits -> long, everything else as before
    static Type Wide(Microsoft.EntityFrameworkCore.Metadata.IProperty p)
    {
        var plain = Nullable.GetUnderlyingType(p.ClrType) ?? p.ClrType;
        var better = plain == typeof(byte) || plain == typeof(short) || plain == typeof(bool) ? typeof(int)
                   : plain == typeof(int) && p.GetPrecision() == 10 ? typeof(long)
                   : plain;
        return p.IsNullable && better.IsValueType ? typeof(Nullable<>).MakeGenericType(better) : better;
    }
#>

# === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Data -c StoreDb --no-onconfiguring --force

// === Data/StoreDb.Mine.cs
using Microsoft.EntityFrameworkCore;
namespace app.Data;

public partial class StoreDb
{
    partial void OnModelCreatingPartial(ModelBuilder b)              // NUMBER(1) as int: the driver must hear it too
    {
        foreach (var p in b.Model.GetEntityTypes().SelectMany(e => e.GetProperties()))
            if (p.GetColumnType() == "NUMBER(1)" && (Nullable.GetUnderlyingType(p.ClrType) ?? p.ClrType) == typeof(int))
                p.SetColumnType("NUMBER(9)");
    }
}

// === Program.cs
using app.Data;
using Microsoft.EntityFrameworkCore;

var address = new ConfigurationBuilder().AddEnvironmentVariables().Build().GetConnectionString("Ora");
using var db = new StoreDb(new DbContextOptionsBuilder<StoreDb>().UseOracle(address).Options);
var s = db.Shelves.First();
Console.WriteLine($"boxes {s.Boxes}, state {s.State}, phone {s.OwnerPhone}, code {s.Code}");`,
"Repairing the types by hand after each run. One day somebody forgets, and a shelf with 300 boxes breaks the page.",
"প্রতি run-এর পর হাতে type ঠিক করা। একদিন কেউ ভুলে যায়, আর 300 বাক্সের shelf page ভেঙে দেয়।",
"What else can a template do?",
"Template দিয়ে আর কী করা যায়?",
"Add an interface to every entity, leave out columns like PASSWORD, or write your company header. Change little, because with a new EF version you must compare the file again.",
"সব entity-তে interface বসানো, PASSWORD-এর মতো column বাদ দেওয়া, company-র header লেখা। কম বদলান, কারণ EF-এর নতুন version-এ file আবার মেলাতে হয়।",
{ lang: "text", check: r`from scaffold_lab import *
new(); databases(); commands(show=False); show("Data/Shelf.cs", "public (?!par)")
sh("dotnet new install Microsoft.EntityFrameworkCore.Templates@10.0.16", show=False, ok=False); sh("dotnet new ef-templates --force", show=False)
edits = LESSON_TEXT[LESSON_TEXT.index("FIND "):LESSON_TEXT.index("# === commands.sh")]
find, put = re.search(r"FIND\s+(.+)", edits)[1].strip(), re.search(r"WRITE\s+(.+)", edits)[1].strip()
t4 = app / "CodeTemplates/EFCore/EntityType.t4"; t = t4.read_text(); assert t.count(find) == 1, t.count(find)
t4.write_text(t.replace(find, put).rstrip() + "\n" + edits[edits.index("<#+"):].strip() + "\n")
print("... after the two edits"); commands(show=False); show("Data/Shelf.cs", "public (?!par)")
write(); run()` }],
["The table changes: run again, or take over with migrations · Table বদলাল: আবার চালান, না migration-এ যান",
"Two ways of life. If the DBA owns the tables: he changes them, you run the scaffold again with --force. If the database is now yours: make one empty first migration, a baseline, and from then on change the C# and let EF change the tables. Never mix both.",
"দুই রকম জীবন। Table DBA-র হলে: তিনি বদলান, আপনি --force দিয়ে আবার scaffold চালান। Database এখন আপনার হলে: একটা খালি প্রথম migration বানান, নাম baseline, এরপর C# বদলান আর table বদলাক EF। দুটো কখনো মেশাবেন না।",
"One cook in the kitchen. Two cooks salt the soup twice.",
"রান্নাঘরে এক রাঁধুনি। দুজন হলে লবণ দুবার পড়ে।",
r`-- === mssql.sql
CREATE TABLE Customers (Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(50) NOT NULL);
INSERT INTO Customers (Name) VALUES (N'Rina');
GO

# === commands.sh
# WAY 1: the DBA owns it. Run this again after each change (keep it in a file in Git)
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Data -c ShopDb --no-onconfiguring --force

# WAY 2: from now on it is yours. After the last scaffold:
dotnet ef migrations add Baseline
#   open the new file, delete everything inside Up() and Down(): the tables are there already
dotnet ef database update
#   now add a property to Customer.cs, here: public string? Phone { get; set; }
dotnet ef migrations add CustomerPhone
dotnet ef migrations script Baseline CustomerPhone
dotnet ef database update

// === Program.cs
using app.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("Sql")));
builder.Build().Run();`,
"Way 1 on Monday and way 2 on Tuesday. The scaffold writes over the classes, and the migrations no longer fit.",
"সোমবার এক পথ, মঙ্গলবার অন্য পথ। Scaffold class-এর উপর লেখে, আর migration আর মেলে না।",
"Does way 2 work on Oracle too?",
"দ্বিতীয় পথ কি Oracle-এও চলে?",
"Yes, the same commands with UseOracle. The user needs the right to create tables, and Oracle saves each table change at once, so a broken migration may stop half done. Test it on a copy.",
"হ্যাঁ, UseOracle দিয়ে একই command। User-এর table বানানোর অধিকার লাগে, আর Oracle প্রতি table বদল সাথে সাথে পাকা করে, তাই ভাঙা migration অর্ধেক হয়ে থামতে পারে। আগে copy-তে দেখুন।",
{ lang: "csharp", check: r`from scaffold_lab import *
new(); databases()
c = [l for l in parts["commands.sh"].splitlines() if l.startswith("dotnet ef")]
sh(c[0], show=False); write()
sh(c[1], show=False)
f = next((app / "Migrations").glob("*_Baseline.cs"))
t = re.sub(r"(void (?:Up|Down)\(MigrationBuilder migrationBuilder\)\s*\{)[\s\S]*?(\n        \})", r"\1\2", f.read_text()); f.write_text(t)
sh(c[2], show=False); print("after Baseline:  ", mssql("SELECT COUNT(*) FROM Customers; SELECT MigrationId FROM __EFMigrationsHistory"))
p = app / "Data/Customer.cs"; p.write_text(p.read_text().replace("public string Name", "public string? Phone { get; set; }\n\n    public string Name", 1))
sh(c[3], show=False); out = sh(c[4], show=False); print("$ " + c[4]); print("\n".join(x for x in out if re.search("ALTER|INSERT|VALUES", x)))
sh(c[5], show=False); print("after the change:", mssql("SELECT * FROM Customers"))` }],
  ],
  job: [
["Kind 2: the tool writes the controller and the pages · দ্বিতীয় ধরন: controller আর page যন্ত্র লেখে",
"You have the model. Now a second tool writes list, details, add, change and delete: as an API, or as pages. Visual Studio does the same with right click, Add, New Scaffolded Item. Here the model comes from Oracle, and the made API answers at once.",
"Model আছে। এবার দ্বিতীয় যন্ত্র লেখে list, details, add, change, delete: API হিসেবে, বা page হিসেবে। Visual Studio-তে একই কাজ right click, Add, New Scaffolded Item। এখানে model Oracle থেকে, আর তৈরি API সাথে সাথে উত্তর দেয়।",
"First the plan of the house, then a machine puts up the walls. You choose the paint.",
"আগে বাড়ির নকশা, পরে যন্ত্র দেয়াল তোলে। রং বাছেন আপনি।",
r`-- === oracle.sql
CREATE TABLE customers (id NUMBER(9) GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, name VARCHAR2(50) NOT NULL, phone VARCHAR2(11));
INSERT INTO customers (name, phone) VALUES ('Rina', '01712345678');
COMMIT;

# === once.sh
dotnet tool install --global dotnet-aspnet-codegenerator --version 10.0.3
dotnet add package Microsoft.VisualStudio.Web.CodeGeneration.Design --version 10.0.3
dotnet add package Microsoft.EntityFrameworkCore.Tools --version 10.0.16
dotnet add package Microsoft.EntityFrameworkCore.SqlServer --version 10.0.16     # yes, for Oracle too

# === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Models -c ShopDb --no-onconfiguring --force

# an API controller
dotnet aspnet-codegenerator controller -name CustomersController -api -m Customer -dc ShopDb -outDir Controllers

# a controller with pages: Index, Details, Create, Edit, Delete
dotnet aspnet-codegenerator controller -name CustomerPagesController -m Customer -dc ShopDb -outDir Controllers --useDefaultLayout

// === Program.cs
using app.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddDbContext<ShopDb>(o => o.UseOracle(builder.Configuration.GetConnectionString("Ora")));

var web = builder.Build();
web.MapControllers();
web.MapDefaultControllerRoute();
web.Run();`,
"Going live with the made controller. It has no login, no paging, and shows the entity with every column. Add [Authorize], a DTO, and Take(50) first.",
"তৈরি controller-ই live করা। এতে login নেই, paging নেই, entity-র সব column দেখায়। আগে [Authorize], DTO আর Take(50) যোগ করুন।",
"Why not use it for every table?",
"সব table-এ এটা দিই না কেন?",
"It is great for inner admin pages and for learning. For real business steps, like \"approve a loan\", write your own endpoint with the rules.",
"ভেতরের admin page আর শেখার জন্য দারুণ। \"Loan approve\"-এর মতো আসল কাজে নিয়মসহ নিজের endpoint লিখুন।",
{ lang: "csharp", check: r`from scaffold_lab import *
new(Microsoft_VisualStudio_Web_CodeGeneration_Design="10.0.3", Microsoft_EntityFrameworkCore_Tools="10.0.16"); databases()
subprocess.run("dotnet tool install -g dotnet-aspnet-codegenerator --version 10.0.3", shell=True, env=env, capture_output=True)
commands(show=False); (app / "Program.cs").write_text(parts["Program.cs"])
commands(only="dotnet aspnet", show=False)
files("Controllers"); files("Views/CustomerPages"); show("Controllers/CustomersController.cs", r"\[Http|public async")
u = "http://127.0.0.1:5077/api/Customers"; (app / "Program.cs").write_text(parts["Program.cs"])
serve(f"GET /api/Customers #! curl -s {u}", f"POST /api/Customers Karim #! curl -s -o /dev/null -w '%{{http_code}}' -H 'content-type: application/json' -d '{{\"name\":\"Karim\"}}' {u}", f"DELETE /api/Customers/1 #! curl -s -o /dev/null -w '%{{http_code}}' -X DELETE {u}/1", f"GET /api/Customers #! curl -s {u}")` }],
["Project: one API over an old SQL Server and an old Oracle · Project: পুরোনো SQL Server ও পুরোনো Oracle-এর উপর এক API",
"A real bank scene. Customers live in SQL Server, loans live in Oracle. You may change neither. We scaffold both, keep two contexts, and build one small API: see a customer with his loans, and give a new loan only if the customer exists and stays under his limit.",
"ব্যাংকের আসল দৃশ্য। Customer থাকে SQL Server-এ, loan Oracle-এ। কোনোটাই বদলাতে পারবেন না। দুটোই scaffold করি, দুই context রাখি, আর ছোট এক API বানাই: customer-কে তার loan-সহ দেখা, আর customer থাকলে ও সীমার ভেতরে হলে তবেই নতুন loan।",
"Two old shops with two old books, and one new counter in front.",
"পুরোনো দুই দোকানের দুই খাতা, সামনে এক নতুন counter।",
r`-- === mssql.sql
CREATE TABLE TBL_CUSTOMER (CUST_NO INT PRIMARY KEY, CUST_NM NVARCHAR(60) NOT NULL, LOAN_LIMIT DECIMAL(12,2) NOT NULL, SECRET_NOTE NVARCHAR(200) NULL);
INSERT INTO TBL_CUSTOMER VALUES (101, N'Rina', 1000, N'boss is her uncle'), (102, N'Karim', 500, NULL);
GO
-- === oracle.sql
CREATE TABLE loan_account (loan_no NUMBER(9) GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  cust_no NUMBER(9) NOT NULL, amount NUMBER(12,2) NOT NULL, open_date DATE DEFAULT SYSDATE NOT NULL);
CREATE INDEX ix_loan_cust ON loan_account (cust_no);
INSERT INTO loan_account (cust_no, amount) VALUES (101, 700);
COMMIT;

# === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Crm -c CrmDb --table TBL_CUSTOMER --no-onconfiguring --force
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Loans -c LoanDb --table LOAN_ACCOUNT --no-onconfiguring --force

// === Program.cs
using app.Crm;
using app.Loans;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
builder.Services.AddDbContext<CrmDb>(o => o.UseSqlServer(config.GetConnectionString("Sql"), x => x.EnableRetryOnFailure()));
builder.Services.AddDbContext<LoanDb>(o => o.UseOracle(config.GetConnectionString("Ora"),
    x => x.UseOracleSQLCompatibility(OracleSQLCompatibility.DatabaseVersion19)));
builder.Services.AddScoped<LoanDesk>();

var web = builder.Build();

web.MapGet("/customers/{no:int}", async (int no, LoanDesk desk, CancellationToken stop) =>
    await desk.Find(no, stop) is { } c ? Results.Ok(c) : Results.NotFound());

web.MapPost("/customers/{no:int}/loans", async (int no, NewLoan input, LoanDesk desk, CancellationToken stop) =>
    await desk.Give(no, input.Amount, stop) switch
    {
        (int loan, null) => Results.Created($"/loans/{loan}", new { loan }),
        (_, var why) => Results.Problem(why, statusCode: 400)
    });
web.Run();

public record NewLoan(decimal Amount);
public record LoanView(int No, decimal Amount);
public record CustomerView(int No, string Name, decimal Limit, decimal Used, List<LoanView> Loans);

public class LoanDesk(CrmDb crm, LoanDb loans)
{
    public async Task<CustomerView?> Find(int no, CancellationToken stop)
    {
        var c = await crm.TblCustomers.AsNoTracking().Where(x => x.CustNo == no)
            .Select(x => new { x.CustNm, x.LoanLimit }).SingleOrDefaultAsync(stop);          // SQL Server
        if (c is null) return null;

        var list = await loans.LoanAccounts.AsNoTracking().Where(l => l.CustNo == no)
            .OrderBy(l => l.LoanNo).Select(l => new LoanView(l.LoanNo, l.Amount)).ToListAsync(stop);   // Oracle
        return new(no, c.CustNm, c.LoanLimit, list.Sum(l => l.Amount), list);
    }

    public async Task<(int, string?)> Give(int no, decimal amount, CancellationToken stop)
    {
        if (amount <= 0) return (0, "The amount must be more than zero");
        await using var tx = await loans.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable, stop);
        var c = await Find(no, stop);
        if (c is null) return (0, "No such customer");
        if (c.Used + amount > c.Limit) return (0, $"Only {c.Limit - c.Used:0.##} left");

        var loan = new LoanAccount { CustNo = no, Amount = amount, OpenDate = DateTime.Now };
        loans.LoanAccounts.Add(loan);
        await loans.SaveChangesAsync(stop);
        await tx.CommitAsync(stop);
        return (loan.LoanNo, null);
    }
}`,
"One TransactionScope over both databases. It needs special services and breaks easily. Write to one database in each step, and send the rest with an outbox message.",
"দুই database-এর উপর এক TransactionScope। বিশেষ service লাগে, সহজেই ভাঙে। প্রতি ধাপে এক database-এ লিখুন, বাকিটা outbox message দিয়ে পাঠান।",
"What would you add for real life?",
"আসল কাজের জন্য কী যোগ করবেন?",
"Login, a health check for both databases, a retry for the Oracle error ORA-08177, a log of who gave the loan, and tests with real containers.",
"Login, দুই database-এর health check, Oracle error ORA-08177-এ আবার চেষ্টা, কে loan দিল তার log, আর আসল container দিয়ে test।",
{ lang: "csharp", check: r`from scaffold_lab import *
new(); databases(); commands(show=False); write()
b = "http://127.0.0.1:5077/customers"; post = lambda n, a: f"POST /customers/{n}/loans {a} #! curl -s -w ' (%{{http_code}})' -H 'content-type: application/json' -d '{{\"amount\":{a}}}' {b}/{n}/loans | sed -E 's/\"type\":\"[^\"]*\",//; s/,\"traceId\":\"[^\"]*\"//'"
serve(f"GET /customers/101 #! curl -s {b}/101", post(101, 200), post(101, 200), post(999, 10), f"GET /customers/101 #! curl -s {b}/101")` }],
["Errors you will meet, and what to do · যেসব error পাবেন, আর কী করবেন",
"We made these mistakes on purpose, on real databases, and wrote down the first useful line. Find your line, then read the cure. Most of them are the address, the package, or the name in small letters.",
"এই ভুলগুলো ইচ্ছা করে আসল database-এ করেছি, আর প্রথম কাজের লাইনটা লিখে রেখেছি। নিজের লাইন খুঁজুন, পরে সমাধান পড়ুন। বেশির ভাগের কারণ ঠিকানা, package বা ছোট হাতের নাম।",
"A doctor's list: this pain, this pill.",
"ডাক্তারের list: এই ব্যথা, এই ওষুধ।",
r`# === commands.sh
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Nothing" Oracle.EntityFrameworkCore -o X
dotnet ef dbcontext scaffold "User Id=shop;Password=wrong;Data Source=localhost:1521/FREEPDB1" Oracle.EntityFrameworkCore -o X
dotnet ef dbcontext scaffold "User Id=shop;Password=Shop12345;Data Source=localhost:1521/ORCL" Oracle.EntityFrameworkCore -o X
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o X -c XDb --table customers
dotnet ef dbcontext scaffold "Server=localhost;Database=Shop;User Id=sa;Password=Str0ng!Pass" Microsoft.EntityFrameworkCore.SqlServer -o X
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Oracle.EntityFramework -o X

# === THE CURE
no connection string named         the name in appsettings is different, or you are in the wrong folder
ORA-01017                          wrong user or password. Oracle passwords know big and small letters
ORA-50201 with ORA-12514 below     wrong service name. Ask the DBA, or: SELECT name FROM v$services
ORA-50201 with ORA-50232 below     nobody listens there: host, port or firewall
selected table could not be found  write it in BIG letters: --table CUSTOMERS. Or you have no right to see it
certificate name mismatch          on your own computer: TrustServerCertificate=True. On the server: a real certificate
Unable to find provider assembly   the package is missing, or its name is wrong
Build failed                       your project must build first. Run: dotnet build
files already exist                add --force
no DbSet, empty context            you logged in as another user. Oracle: add --schema OWNER

# === LOOK AT THE RESULT, 6 CHECKS
1 every table there?      2 keys right?            3 Oracle numbers: byte, bool, int (lesson 5)
4 foreign keys missing?   5 no password in code?   6 secret columns not in your DTO?`,
"Reading the last line of a long error. The cause is nearly always the first line that has a code such as ORA- or CS.",
"লম্বা error-এর শেষ লাইন পড়া। কারণ থাকে প্রায় সব সময় প্রথম লাইনে, যেখানে ORA- বা CS-এর মতো code আছে।",
"I want to see more.",
"আরও বিস্তারিত দেখতে চাই।",
"Add --verbose. It shows each table that was found, and each column it could not understand.",
"--verbose যোগ করুন। কোন কোন table পেয়েছে, কোন column বোঝেনি, সব দেখায়।",
{ lang: "text", check: r`from scaffold_lab import *
new(); oracle("CREATE TABLE customers (id NUMBER(9) PRIMARY KEY);", True); mssql("SELECT 1", True)
for l in parts["commands.sh"].splitlines():
    if l.startswith("dotnet ef"):
        out = sh(l + " --no-onconfiguring --force", show=False, ok=False)
        hit = [x for x in out if re.search(r"ORA-\d|named connection|connection string|Unable to find|Could not|certificate|provider assembly|Unable to|could not be found", x) and not re.search(r"^\s+at |docs.oracle|^\s*--", x)]
        print("$ " + re.sub(r"dotnet ef dbcontext scaffold|-o X.*?(?= --table|$)", "", l).strip()); print("   " + (re.sub(r"^[\d:. -]+ThreadID.*?Exception \(\w+\): |^System\.\w+: ", "", hit[0]) if hit else "??? " + " / ".join(out[:3])).strip()[:150])` }],
["One page to keep, and interview questions · রাখার মতো এক পাতা, আর interview প্রশ্ন",
"Copy the commands you need. Then say the answers aloud, each with one example from your own work.",
"দরকারি command copy করুন। তারপর উত্তরগুলো মুখে বলুন, প্রতিটার সাথে নিজের কাজের একটা উদাহরণ।",
"The recipe card on the kitchen wall.",
"রান্নাঘরের দেয়ালে recipe card।",
r`SQL SERVER
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Sql" Microsoft.EntityFrameworkCore.SqlServer -o Data -c ShopDb --no-onconfiguring --force

ORACLE
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Ora" Oracle.EntityFrameworkCore -o Data -c ShopDb --no-onconfiguring --force

ADD WHAT YOU NEED
  --table hr.Employees      one table, write it again for more. Oracle: BIG letters
  --schema hr               one schema. Oracle: the owner of the tables
  --data-annotations        settings as [Key], [StringLength]
  --use-database-names      keep CUST_NM
  --no-pluralize            DbSet<Customer> Customer
  --context-dir Db          the context in another folder
  --namespace Shop.Models   your own namespace

CONTROLLER
dotnet aspnet-codegenerator controller -name CustomersController -api -m Customer -dc ShopDb -outDir Controllers

INTERVIEW
Q What is DB first?
A The tables exist. A tool reads them and writes the entities and the DbContext.
Q The table got a new column. What do you do?
A Run the same command with --force. My own code is in partial classes, so nothing is lost.
Q What does scaffold not bring?
A Procedures, functions, triggers. I call them with FromSql, in Oracle with a RefCursor parameter.
Q Why --no-onconfiguring?
A Else the connection string with the password is written into the code.
Q SQL Server and Oracle: what is different for you?
A Package, UseOracle, schema is a user, big letters, NUMBER types, '' is null, sequences.
Q NUMBER(4) came as byte. Is that a problem?
A Yes, 300 breaks it. I make it int, best in the template for all tables.
Q Can you join a SQL Server table with an Oracle table in LINQ?
A No. Two queries, joined in C#. Or a database link that the DBA makes.
Q A view has no key. Can you update it?
A Not with EF as it comes: it is HasNoKey, read only. I update the table behind it.
Q From DB first to migrations: how?
A Scaffold once, add an empty baseline migration, then only migrations.`,
"Saying \"I click in Visual Studio\". Know the command too: it works on every computer and in a build script.",
"\"Visual Studio-তে click করি\" বলা। Command-ও জানুন: সব computer আর build script-এ চলে।",
"Is there a tool with a window?",
"Window-সহ কোনো tool আছে?",
"Yes, EF Core Power Tools, a free extension for Visual Studio. It uses the same engine, and you can tick the tables.",
"হ্যাঁ, EF Core Power Tools, Visual Studio-র ফ্রি extension। একই engine, table-এ tick দিয়ে বাছা যায়।",
{ lang: "text" }],
  ],
};
