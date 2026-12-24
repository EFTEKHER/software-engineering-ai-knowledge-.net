import { addLessons } from "./index.js";
import more from "./webapiMore.js";
import extra from "./extra/webapi.js";
const r = String.raw;
// Every lesson runs on .NET 10. Dapper lessons use a real SQL Server 2022, the mail lessons a real SMTP server (scripts/dotnet_lab.py).
const DP = '("Dapper@2.1.100", "Microsoft.Data.SqlClient@8.0.0")';
const JW = '("Microsoft.AspNetCore.Authentication.JwtBearer@10.0.16",)';
const cs = (check, more) => ({ lang: "csharp", check: "from dotnet_lab import *\nimport json\n" + check, ...more });
const text = { lang: "text" };
const lessons = {
  basic: [
["Why do we need an API? · API কেন লাগে?","The mobile app, the website and the ATM all need the balance. If each one talks to the database, the rules are written three times. With an API, there is one door with one set of rules, and everybody gets JSON.","Mobile app, website ও ATM সবার balance লাগে। প্রত্যেকে database-এ গেলে নিয়ম তিনবার লেখা হয়। API থাকলে এক দরজা, এক নিয়ম, সবাই JSON পায়।","One bank counter for all customers. Nobody walks into the vault.","সব গ্রাহকের জন্য এক counter। Vault-এ কেউ ঢোকে না।",r`Mobile app --+
Website    --+--> Web API --> database
ATM        --+     rules, login, logs

A REQUEST                                  AN ANSWER
 POST /api/accounts/101/transfers           201 Created
 Authorization: Bearer eyJhbGci...          Location: /api/transfers/9
 { "to": 202, "amount": 500 }               { "id": 9, "status": "done" }

THE METHODS                      SAFE TO REPEAT?
 GET     read                     yes
 POST    make new                 no  (send an Idempotency-Key)
 PUT     replace all of it        yes
 PATCH   change a part            depends
 DELETE  remove                   yes

THE NUMBERS YOU MUST KNOW
 200 ok         201 made        202 accepted, still working     204 ok, nothing to say
 400 bad input  401 who are you?  403 you may not   404 not there   409 conflict   429 too many
 500 our mistake                  503 not now

GOOD ADDRESSES: names, not actions
 /api/employees/5          yes
 /api/getEmployeeById?id=5 no`,"Answering 200 with { error: true }. Tools, logs and other teams then think that all is fine.","ভুল হলেও 200 দিয়ে { error: true } পাঠানো। Tool, log ও অন্য team ভাবে সব ঠিক।","401 or 403?","401 নাকি 403?","401: I do not know you, log in. 403: I know you, but you may not.","401: আপনাকে চিনি না, login করুন। 403: চিনি, কিন্তু অনুমতি নেই।",text],
["C# bits you need: ref, out, in, ternary, do-while · দরকারি C#: ref, out, in, ternary, do-while","A number is copied when you give it to a method. With ref the method changes your own box. With out it must fill the box. With in it may only look. An object is different: the method gets the address, so it can change what is inside.","Method-এ সংখ্যা দিলে copy যায়। ref দিলে method আপনার বাক্সই বদলায়। out দিলে তাকে ভরতেই হবে। in দিলে শুধু দেখতে পারে। Object আলাদা: method address পায়, তাই ভিতরের জিনিস বদলাতে পারে।","Copy: I give you a photo of my note. ref: I give you the note and a pen.","Copy: চিরকুটের ছবি দিলাম। ref: চিরকুট ও কলম দুটোই দিলাম।",r`int balance = 100;
AddCopy(balance);        Console.WriteLine($"copy: {balance}");
AddRef(ref balance);     Console.WriteLine($"ref:  {balance}");

if (TryTax("500", out decimal tax)) Console.WriteLine($"out:  tax {tax}");         // like int.TryParse
Console.WriteLine($"in:   {Show(in balance)}");

var account = new Account { Balance = 100 };
Change(account);         Console.WriteLine($"object: {account.Balance}");
Replace(account);        Console.WriteLine($"new object inside: {account.Balance}");

string level = balance >= 100 ? "gold" : "normal";       // ternary: a short if / else
string? name = null;     Console.WriteLine($"{level}, {name ?? "no name"}, letters: {name?.Length ?? 0}");

int tries = 0;
do { tries++; } while (tries < 3 && !Login(tries));       // runs at least once
Console.WriteLine($"do-while: {tries} tries");

Action<string> log = m => Console.WriteLine("Action (gives nothing back): " + m);
Func<int, int, int> add = (a, b) => a + b;                // the last type is the answer
Predicate<int> even = n => n % 2 == 0;
log($"add = {add(2, 3)}, even = {even(4)}");

static void AddCopy(int x) => x += 50;
static void AddRef(ref int x) => x += 50;
static string Show(in int x) => $"I may only read {x}";
static bool TryTax(string text, out decimal tax) { bool ok = decimal.TryParse(text, out var n); tax = n * 0.1m; return ok; }
static void Change(Account a) => a.Balance = 999;
static void Replace(Account a) => a = new Account { Balance = 1 };       // only the local name points to the new one
static bool Login(int n) => n == 2;
class Account { public decimal Balance { get; set; } }`,"Using ref to give back three values. Return a tuple or a record. It is easier to read.","তিনটি মান ফেরত দিতে ref ব্যবহার। Tuple বা record ফেরত দিন, পড়তে সহজ।","Why did Replace not change the account?","Replace account বদলাল না কেন?","The address itself was copied. With 'ref Account a' it would change.","Address-টাই copy হয়েছে। 'ref Account a' দিলে বদলাত।",cs("console()")],
["Your first Web API: all five actions · প্রথম Web API: পাঁচটি কাজ","List, read one, make, change, delete. This is called CRUD. Look at the answer numbers: 201 with the new address after making, 204 after a change, 404 when it is not there.","List, একটি পড়া, বানানো, বদলানো, মোছা। একে CRUD বলে। উত্তরের নম্বর দেখুন: বানানোর পর নতুন address সহ 201, বদলের পর 204, না থাকলে 404।","A phone book: look at all, find one, write, correct, cross out.","Phone book: সব দেখা, একটি খোঁজা, লেখা, ঠিক করা, কেটে দেওয়া।",r`// dotnet new webapi --use-controllers -o Staff.Api
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

public record Employee(int Id, string Name, string Department, decimal Salary);
public record SaveEmployee([Required, StringLength(100)] string Name, [Required] string Department, [Range(1, 1_000_000)] decimal Salary);

[ApiController, Route("api/employees")]                        // ApiController: bad input = 400 by itself
public class EmployeesController : ControllerBase
{
    static readonly List<Employee> all = [new(1, "Rahim", "IT", 50000), new(2, "Salma", "Loan", 60000)];

    [HttpGet] public IEnumerable<Employee> List(string? department) => all.Where(e => department is null || e.Department == department);

    [HttpGet("{id:int}")] public ActionResult<Employee> One(int id) => all.Find(e => e.Id == id) is { } e ? e : NotFound();

    [HttpPost] public ActionResult<Employee> Create(SaveEmployee body)
    {
        var e = new Employee(all.Max(x => x.Id) + 1, body.Name, body.Department, body.Salary);
        all.Add(e);
        return CreatedAtAction(nameof(One), new { id = e.Id }, e);
    }
    [HttpPut("{id:int}")] public IActionResult Update(int id, SaveEmployee body)
    {
        int i = all.FindIndex(e => e.Id == id); if (i < 0) return NotFound();
        all[i] = new(id, body.Name, body.Department, body.Salary); return NoContent();
    }
    [HttpDelete("{id:int}")] public IActionResult Delete(int id) => all.RemoveAll(e => e.Id == id) > 0 ? NoContent() : NotFound();
}`,"Giving the database entity to the world. Tomorrow you add PasswordHash to it, and it goes out too.","Database entity সরাসরি বাইরে দেওয়া। কাল তাতে PasswordHash যোগ করলেন, সেটিও বের হয়ে যায়।","A static List with many users at once: is it safe?","অনেক user একসঙ্গে এলে static List কি নিরাপদ?","No. It is only for learning. The next lessons use a real database.","না। শুধু শেখার জন্য। পরের lesson-এ আসল database।",cs(`c = "curl -s -w ' (%{http_code})' 127.0.0.1:5000/api/employees"; J = " -H 'Content-Type: application/json' -d "
b = lambda n, s: "'" + json.dumps(dict(name=n, department="IT", salary=s)) + "'"
site("GET /api/employees?department=IT #! " + c + "?department=IT", "POST /api/employees #! curl -si 127.0.0.1:5000/api/employees" + J + b("Karim", 45000) + " | grep -E 'HTTP|Location|name'", "POST with salary 0 #! " + c + J + b("X", 0) + " | sed -E 's/.*(errors.*).,.traceId.*/400 \\\\1/'", "PUT /api/employees/3 #! " + c + "/3 -X PUT" + J + b("Karim", 48000), "GET /api/employees/3 #! " + c + "/3", "DELETE /api/employees/3 #! " + c + "/3 -X DELETE", "DELETE /api/employees/3 again #! curl -s -o /dev/null -w '(%{http_code})' -X DELETE 127.0.0.1:5000/api/employees/3")`)],
["Try your API: Postman, .http file, OpenAPI · API পরীক্ষা: Postman, .http file, OpenAPI","A browser address can only do GET. To send POST with JSON you need a tool. Postman is an app with buttons. A .http file lives in your project and goes to Git, so the whole team has it. The OpenAPI page lists all addresses.","Browser-এর address দিয়ে শুধু GET হয়। JSON সহ POST করতে tool লাগে। Postman হলো button-ওয়ালা app। .http file project-এ থাকে, Git-এ যায়, তাই পুরো team পায়। OpenAPI page সব address দেখায়।","Before you sell a torch, you press the button.","Torch বিক্রির আগে button চেপে দেখেন।",r`// dotnet add package Microsoft.AspNetCore.OpenApi
// dotnet add package Scalar.AspNetCore                  a nice page to try the API: /scalar
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
var app = builder.Build();
if (app.Environment.IsDevelopment()) app.MapOpenApi();              // /openapi/v1.json     add app.MapScalarApiReference() for the page

app.MapPost("/api/login", (Login l) => new { token = "abc-" + l.Email }).WithSummary("Log in and get a token");
app.MapGet("/api/me", (HttpRequest r) => r.Headers.Authorization == "Bearer abc-rahim@mail.com" ? Results.Ok("Rahim") : Results.Unauthorized());
app.Run();
record Login(string Email, string Password);

/* FILE staff.http     open it in Visual Studio or VS Code (REST Client) and press "Send request"

@host = http://localhost:5000

### 1. log in
# @name login
POST {{host}}/api/login
Content-Type: application/json

{ "email": "rahim@mail.com", "password": "biryani-123" }

### 2. use the token from request 1
GET {{host}}/api/me
Authorization: Bearer {{login.response.body.$.token}}

POSTMAN, the same thing
1. New -> HTTP. Method POST. Address http://localhost:5000/api/login
2. Body -> raw -> JSON -> write the JSON -> Send
3. Scripts -> Post-response:   pm.environment.set("token", pm.response.json().token)
4. Next request -> Authorization -> Bearer Token -> {{token}}
5. Save all in a Collection. "Run collection" tests everything in one click                     */`,"Real passwords inside a shared Postman collection. Use an environment that stays on your computer.","Shared Postman collection-এ আসল password। নিজের computer-এ থাকা environment ব্যবহার করুন।","Is this enough testing?","এটুকু test কি যথেষ্ট?","For trying by hand, yes. For every push write tests with WebApplicationFactory.","হাতে দেখার জন্য হ্যাঁ। প্রতি push-এর জন্য WebApplicationFactory দিয়ে test লিখুন।",cs(`pathlib.Path("/tmp/dotnet-lab/oa.py").write_text("import json,sys\\nfor p, x in json.load(sys.stdin)['paths'].items():\\n    for m, o in x.items(): print(m.upper(), p, o.get('summary', ''))\\n")
site("request 1: POST /api/login #! curl -s 127.0.0.1:5000/api/login -H 'Content-Type: application/json' -d '{\\"email\\":\\"rahim@mail.com\\",\\"password\\":\\"x\\"}'", "request 2: GET /api/me with the token #! curl -s 127.0.0.1:5000/api/me -H 'Authorization: Bearer abc-rahim@mail.com'", "without the token #! curl -s -o /dev/null -w '%{http_code}' 127.0.0.1:5000/api/me", "the addresses in /openapi/v1.json #! curl -s 127.0.0.1:5000/openapi/v1.json | python3 /tmp/dotnet-lab/oa.py", environment="Development", packages=("Microsoft.AspNetCore.OpenApi@10.0.16",))`)],
["Class or record? · Class নাকি record?","Two class objects are equal only if they are the same object. Two records are equal if their values are equal. Records are short and do not change, so they are perfect for DTOs. Entities that live and change should be classes.","দুই class object সমান শুধু একই object হলে। দুই record সমান, মান সমান হলে। Record ছোট, বদলায় না, তাই DTO-র জন্য দারুণ। যে entity বেঁচে থাকে ও বদলায় তা class।","Two 100-taka notes are equal for you (record). Two persons named Rahim are not the same man (class).","দুটি ১০০ টাকার নোট আপনার কাছে সমান (record)। রহিম নামের দুজন এক মানুষ নয় (class)।",r`var a = new MoneyRecord(100, "BDT"); var b = new MoneyRecord(100, "BDT");
var c = new MoneyClass { Amount = 100 }; var d = new MoneyClass { Amount = 100 };
Console.WriteLine($"record equal: {a == b}");
Console.WriteLine($"class equal:  {c == d}");
Console.WriteLine($"record text:  {a}");
Console.WriteLine($"class text:   {c}");

var more = a with { Amount = 250 };                          // a copy with one change
Console.WriteLine($"with:         {more}, the old one is still {a.Amount}");

var (amount, currency) = more;                               // take it apart
Console.WriteLine($"parts:        {amount} and {currency}");

var team = new Team("IT", ["Rahim"]); var copy = team with { };
copy.Members.Add("Salma");                                   // careful: the list inside is shared
Console.WriteLine($"shared list:  {string.Join(", ", team.Members)}");

public record MoneyRecord(decimal Amount, string Currency);  // DTO, event, message, value object
public class MoneyClass { public decimal Amount { get; set; } }      // entity, service
public record Team(string Name, List<string> Members);

/*  USE A RECORD                      USE A CLASS
    request and answer DTOs           EF Core entities
    events for RabbitMQ               services, controllers
    settings, value objects           things with a long life that change
    readonly record struct: very small values like Money, used in big numbers     */`,"Records as EF Core entities. EF needs one object per row, but records compare by values, and that confuses it.","EF Core entity হিসেবে record। EF-এর প্রতি row-তে একটি object লাগে, আর record মান দিয়ে তুলনা করে, তাতে গোলমাল হয়।","What does 'init' mean?","'init' মানে কী?","You may set it only while making the object, never after.","শুধু object বানানোর সময় দেওয়া যায়, পরে নয়।",cs("console()")],
["JSON names and small settings · JSON-এর নাম ও ছোট setting","C# writes FullName, JSON wants fullName. ASP.NET does this by itself. When another company needs a strange name like full_name, use [JsonPropertyName]. [JsonIgnore] hides a field. Enums as words are easier to read than numbers.","C#-এ FullName, JSON-এ fullName। ASP.NET নিজেই করে। অন্য company full_name-এর মতো অন্য নাম চাইলে [JsonPropertyName] নিন। [JsonIgnore] field লুকায়। Enum সংখ্যার চেয়ে শব্দে পড়তে সহজ।","The same person has one name at home and one on the office card.","একই মানুষের বাড়িতে এক নাম, অফিসের card-এ আরেক।",r`using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o =>                     // for controllers: AddControllers().AddJsonOptions(...)
{
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
    o.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
});
var app = builder.Build();
app.MapGet("/customer", () => new Customer { FullName = "Rahim Uddin", NationalId = "1990...", Level = Level.Gold, Pin = "1234" });
app.MapPost("/customer", (Customer c) => $"I read: {c.FullName}, {c.NationalId}, {c.Level}");
app.Run();

public enum Level { Normal, Gold }
public class Customer
{
    public string FullName { get; set; } = "";
    [JsonPropertyName("nid_no")] public string NationalId { get; set; } = "";       // the name that the other side wants
    public Level Level { get; set; }
    public string? Note { get; set; }                                               // null: not written at all
    [JsonIgnore] public string Pin { get; set; } = "";                              // never leaves the server
}`,"Changing a JSON name later. Old mobile apps still ask for the old name and stop working.","পরে JSON-এর নাম বদলানো। পুরনো mobile app আগের নাম চায়, বন্ধ হয়ে যায়।","Is [JsonIgnore] a good way to hide a password hash?","Password hash লুকাতে [JsonIgnore] কি ভালো উপায়?","It works, but a DTO without that field is safer. You cannot forget what is not there.","কাজ করে, তবে field-ছাড়া DTO বেশি নিরাপদ। যা নেই তা ভুলে বের হয় না।",cs(`site("GET /customer #! curl -s 127.0.0.1:5000/customer", "POST /customer #! curl -s 127.0.0.1:5000/customer -H 'Content-Type: application/json' -d '{\\"fullName\\":\\"Salma\\",\\"nid_no\\":\\"77\\",\\"level\\":\\"Gold\\"}'")`)],
["Set up clean architecture · Clean architecture সাজানো","Four projects. Domain has the rules and knows nobody. Application has the use cases and interfaces. Infrastructure has the database and email. Api has the controllers. The arrows point inside, so you can change the database without touching the rules.","চারটি project। Domain-এ নিয়ম, সে কাউকে চেনে না। Application-এ use case ও interface। Infrastructure-এ database ও email। Api-তে controller। তীর ভিতরের দিকে, তাই নিয়ম না ছুঁয়ে database বদলানো যায়।","An onion. The heart does not know the skin.","পেঁয়াজ। ভিতরের অংশ খোসা চেনে না।",r`mkdir Ems && cd Ems
dotnet new sln -n Ems
dotnet new classlib -o Ems.Domain
dotnet new classlib -o Ems.Application
dotnet new classlib -o Ems.Infrastructure
dotnet new webapi --use-controllers -o Ems.Api
dotnet sln add Ems.Domain Ems.Application Ems.Infrastructure Ems.Api

# who may know whom (the arrows point inside)
dotnet add Ems.Application reference Ems.Domain
dotnet add Ems.Infrastructure reference Ems.Application
dotnet add Ems.Api reference Ems.Application Ems.Infrastructure

dotnet build
dotnet list Ems.Api reference
dotnet list Ems.Application reference

# WHAT GOES WHERE
#  Ems.Domain          Employee, Salary rules
#  Ems.Application     IEmployeeRepository, IEmailSender, EmployeeService, DTOs, validators
#  Ems.Infrastructure  EmployeeRepository (Dapper), SmtpEmailSender
#  Ems.Api             controllers, Program.cs, login`,"Four projects for a tool with two pages. For small work, one project with good folders is right.","দুই page-এর tool-এ চার project। ছোট কাজে ভালো folder-সহ এক project-ই ঠিক।","Api knows Infrastructure. Is that not wrong?","Api তো Infrastructure চেনে। এটা কি ভুল নয়?","Only Program.cs uses it, to connect interface and class. The controllers use only Application.","শুধু Program.cs ব্যবহার করে, interface ও class জুড়তে। Controller শুধু Application চেনে।",{lang:"bash",check:`from dotnet_lab import *
import tempfile
t = tempfile.mkdtemp(); at = t
for line in open(os.environ["LESSON"]):
    line = line.strip()
    if line.startswith("mkdir"): os.mkdir(t + "/Ems"); at = t + "/Ems"
    elif line.startswith("dotnet list"): run(line, at)
    elif line == "dotnet build": out = run(line, at, quiet=True); print("$ dotnet build"); print("\\n".join(l.strip() for l in out.splitlines() if "Build succeeded" in l or "Error(s)" in l))
    elif line.startswith("dotnet"): run(line, at, quiet=True)`}],
  ],
  mid: [
["DB first: the database is already there · DB first: database আগে থেকেই আছে","In a bank the tables are often 15 years old. You do not write the classes by hand. One command reads the database and writes the entities and the DbContext for you.","ব্যাংকে table অনেক সময় ১৫ বছরের পুরনো। হাতে class লিখতে হয় না। এক command database পড়ে entity ও DbContext লিখে দেয়।","The house is built. Now you draw the map of it.","বাড়ি তৈরি। এবার তার map আঁকছেন।",r`-- === setup.sql
CREATE TABLE Departments (Id INT IDENTITY PRIMARY KEY, Name NVARCHAR(50) NOT NULL UNIQUE);
CREATE TABLE Employees (
  Id INT IDENTITY PRIMARY KEY, FullName NVARCHAR(100) NOT NULL, Email VARCHAR(100) NULL,
  Salary DECIMAL(10,2) NOT NULL, DepartmentId INT NOT NULL REFERENCES Departments(Id));
GO
-- === commands.sh
dotnet add package Microsoft.EntityFrameworkCore.SqlServer
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet ef dbcontext scaffold "Name=ConnectionStrings:Db" Microsoft.EntityFrameworkCore.SqlServer \
    --output-dir Data --context EmsDb --no-onconfiguring --force
#   Name=...            reads the address from settings, so no password in the code
#   --no-onconfiguring  same reason
#   --force             write over the old files when the tables changed
#   --table Employees   only this table (a big bank database has thousands)`,"Changing the made classes by hand. The next --force deletes your change. Put your code in another file with 'partial class'.","তৈরি class হাতে বদলানো। পরের --force তা মুছে দেয়। নিজের code 'partial class' দিয়ে আলাদা file-এ রাখুন।","Code first or DB first?","Code first নাকি DB first?","New system that your team owns: code first. Old database, or a DBA team owns it: DB first.","নিজের team-এর নতুন system: code first। পুরনো database, বা DBA team-এর হাতে: DB first।",{lang:"sql",check:`from dotnet_lab import *
import dotnet_lab as L, shutil
setup_sql(); L.project(("Microsoft.EntityFrameworkCore.SqlServer@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16")); a = L.app; L.env.update(SQL)
(a / "Program.cs").write_text("WebApplication.CreateBuilder(args).Build().Run();"); shutil.rmtree(a / "Data", ignore_errors=True)
run(os.path.expanduser("~/.dotnet/tools/dotnet-ef") + ' dbcontext scaffold "Name=ConnectionStrings:Db" Microsoft.EntityFrameworkCore.SqlServer --output-dir Data --context EmsDb --no-onconfiguring --force', a, quiet=True)
print("$ dotnet ef dbcontext scaffold ..."); print("Data/: " + ", ".join(sorted(x.name for x in (a / "Data").iterdir())))
print("--- Data/Employee.cs"); print("\\n".join(l for l in (a / "Data/Employee.cs").read_text().replace("\\ufeff", "").splitlines() if l.strip() and not l.startswith("using")))`}],
["Dapper: you write SQL, it fills the objects · Dapper: SQL আপনার, object ভরা তার","Dapper is a small, very fast library. You write the SQL and it turns rows into C# objects. Always send values as parameters (@id), never glue text. It is loved in banks, where the queries are long.","Dapper ছোট ও খুব দ্রুত library। আপনি SQL লেখেন, সে row-কে C# object বানায়। মান সবসময় parameter (@id) দিয়ে পাঠান, লেখা জোড়া দেবেন না। ব্যাংকে query লম্বা, তাই সেখানে জনপ্রিয়।","EF Core is an automatic car. Dapper is manual: more work, more control.","EF Core automatic গাড়ি। Dapper manual: কাজ বেশি, নিয়ন্ত্রণও বেশি।",r`// dotnet add package Dapper
// dotnet add package Microsoft.Data.SqlClient
using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<IDbConnection>(sp => new SqlConnection(builder.Configuration.GetConnectionString("Db")));
var app = builder.Build();

app.MapGet("/tour", async (IDbConnection db) =>
{
    var list = await db.QueryAsync<Employee>("SELECT Id, FullName, Salary FROM Employees WHERE Salary >= @min ORDER BY Id", new { min = 50000 });
    var one = await db.QuerySingleOrDefaultAsync<Employee>("SELECT Id, FullName, Salary FROM Employees WHERE Id = @id", new { id = 99 });
    int count = await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM Employees");
    int newId = await db.QuerySingleAsync<int>("INSERT INTO Employees (FullName, Salary) OUTPUT INSERTED.Id VALUES (@FullName, @Salary)", new { FullName = "Mina", Salary = 45000 });
    int changed = await db.ExecuteAsync("UPDATE Employees SET Salary = Salary + 1000 WHERE Id IN @ids", new { ids = new[] { 1, 2 } });      // a list works too

    using var two = await db.QueryMultipleAsync("SELECT COUNT(*) FROM Employees; SELECT TOP 2 FullName FROM Employees ORDER BY Salary DESC");      // two answers, one trip
    return new { list, one, count, newId, changed, total = await two.ReadSingleAsync<int>(), top = await two.ReadAsync<string>() };
});

app.MapGet("/bad", (string name, IDbConnection db) => db.QueryAsync<string>($"SELECT FullName FROM Employees WHERE FullName = '{name}'"));   // NEVER
app.MapGet("/good", (string name, IDbConnection db) => db.QueryAsync<string>("SELECT FullName FROM Employees WHERE FullName = @name", new { name }));
app.Run();
public record Employee(int Id, string FullName, decimal Salary);
// === setup.sql
CREATE TABLE Employees (Id INT IDENTITY PRIMARY KEY, FullName NVARCHAR(100) NOT NULL, Salary DECIMAL(10,2) NOT NULL);
INSERT INTO Employees VALUES (N'Rahim', 50000), (N'Salma', 60000), (N'Karim', 30000);
GO`,"$\"... '{name}'\" in SQL. Look at the result: a bad user reads the whole table. This is SQL injection.","SQL-এ $\"... '{name}'\"। ফল দেখুন: খারাপ user পুরো table পড়ে ফেলে। এটিই SQL injection।","EF Core or Dapper?","EF Core নাকি Dapper?","Both. EF Core for normal save and change, Dapper for big reports and stored procedures. They can share one project.","দুটোই। সাধারণ save-বদলে EF Core, বড় report ও stored procedure-এ Dapper। এক project-এ দুটোই চলে।",cs(`setup_sql()
pathlib.Path("/tmp/dotnet-lab/kv.py").write_text("import json,sys\\nfor k, v in json.load(sys.stdin).items(): print(k, '=', json.dumps(v))\\n")
q = ''' --data-urlencode "name=x' OR '1'='1"'''
site("GET /tour #! curl -s 127.0.0.1:5000/tour | python3 /tmp/dotnet-lab/kv.py", "GET /good?name=x' OR '1'='1 #! curl -s -G 127.0.0.1:5000/good" + q, "GET /bad?name=x' OR '1'='1 #! curl -s -G 127.0.0.1:5000/bad" + q, packages=${DP}, settings=SQL)`)],
["Call a stored procedure with Dapper · Dapper দিয়ে stored procedure","In many banks the app may only call procedures, not tables. Give the name and CommandType.StoredProcedure. An OUTPUT parameter and a RETURN value come back through DynamicParameters.","অনেক ব্যাংকে app শুধু procedure ডাকতে পারে, table নয়। নাম ও CommandType.StoredProcedure দিন। OUTPUT parameter ও RETURN মান আসে DynamicParameters দিয়ে।","You press button 5 on the coffee machine. You do not touch the inside.","Coffee machine-এর ৫ নম্বর button চাপেন, ভিতরে হাত দেন না।",r`using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;

var app = WebApplication.CreateBuilder(args).Build();
string address = app.Configuration.GetConnectionString("Db")!;

app.MapGet("/employees", async (string department) =>
{
    await using var db = new SqlConnection(address);
    return await db.QueryAsync<Employee>("dbo.EmployeesByDepartment", new { department }, commandType: CommandType.StoredProcedure);
});
app.MapPost("/raise/{id:int}/{percent:decimal}", async (int id, decimal percent) =>
{
    await using var db = new SqlConnection(address);
    var p = new DynamicParameters(new { id, percent });
    p.Add("newSalary", dbType: DbType.Decimal, direction: ParameterDirection.Output, precision: 10, scale: 2);
    p.Add("result", dbType: DbType.Int32, direction: ParameterDirection.ReturnValue);
    await db.ExecuteAsync("dbo.RaiseSalary", p, commandType: CommandType.StoredProcedure);
    return p.Get<int>("result") switch
    {
        0 => Results.Ok(new { id, newSalary = p.Get<decimal>("newSalary") }),
        1 => Results.NotFound(new { message = "No such employee" }),
        _ => Results.Conflict(new { message = "20 percent is the limit" })
    };
});
app.Run();
public record Employee(int Id, string FullName, decimal Salary);
// === setup.sql
CREATE TABLE Employees (Id INT IDENTITY PRIMARY KEY, FullName NVARCHAR(100) NOT NULL, Department VARCHAR(30) NOT NULL, Salary DECIMAL(10,2) NOT NULL);
INSERT INTO Employees VALUES (N'Rahim', 'IT', 50000), (N'Salma', 'Loan', 60000);
GO
CREATE PROCEDURE dbo.EmployeesByDepartment @department VARCHAR(30) AS
BEGIN
  SET NOCOUNT ON;
  SELECT Id, FullName, Salary FROM Employees WHERE Department = @department ORDER BY FullName;
END
GO
CREATE PROCEDURE dbo.RaiseSalary @id INT, @percent DECIMAL(5,2), @newSalary DECIMAL(10,2) OUTPUT AS
BEGIN
  SET NOCOUNT ON;
  IF @percent > 20 RETURN 2;
  UPDATE Employees SET @newSalary = Salary = Salary * (1 + @percent / 100) WHERE Id = @id;
  IF @@ROWCOUNT = 0 RETURN 1;
  RETURN 0;
END
GO`,"All business rules in procedures and also in C#. Then they are different after a year. Choose one home for each rule.","সব নিয়ম procedure-এও, C#-এও। এক বছর পর দুটি আলাদা হয়ে যায়। প্রতি নিয়মের এক ঠিকানা ঠিক করুন।","Is a stored procedure safe from SQL injection?","Stored procedure কি SQL injection থেকে নিরাপদ?","Yes with parameters. No if it builds text inside and runs it with EXEC.","Parameter থাকলে হ্যাঁ। ভিতরে লেখা জুড়ে EXEC করলে না।",cs(`setup_sql()
P = "curl -s -w ' (%{http_code})' -X POST 127.0.0.1:5000/raise/"
site("GET /employees?department=IT #! curl -s '127.0.0.1:5000/employees?department=IT'", "POST /raise/1/10 #! " + P + "1/10", "POST /raise/9/10 #! " + P + "9/10", "POST /raise/1/50 #! " + P + "1/50", packages=${DP}, settings=SQL)`)],
["Dapper: joins and transactions · Dapper: join ও transaction","A JOIN gives one row with two objects in it. Dapper splits the row where you say. For money use a transaction: all steps, or none. Forget the Commit and everything goes back.","JOIN এক row-তে দুটি object দেয়। যেখানে বলেন Dapper সেখানে ভাগ করে। টাকার কাজে transaction: সব ধাপ, নয়তো কিছুই না। Commit না দিলে সব ফেরত যায়।","You move a sofa with a friend. Either both lift, or the sofa stays.","বন্ধুর সঙ্গে sofa সরানো। দুজনেই তুলবে, নয়তো sofa জায়গায় থাকবে।",r`using Dapper;
using Microsoft.Data.SqlClient;

var app = WebApplication.CreateBuilder(args).Build();
string address = app.Configuration.GetConnectionString("Db")!;

app.MapGet("/accounts", async () =>
{
    await using var db = new SqlConnection(address);
    return await db.QueryAsync<Account, Branch, Account>("""
        SELECT a.Id, a.Owner, a.Balance, b.Id, b.Name
        FROM Accounts a JOIN Branches b ON b.Id = a.BranchId ORDER BY a.Id
        """, (account, branch) => { account.Branch = branch; return account; }, splitOn: "Id");      // a new object starts at the second "Id"
});

app.MapPost("/transfer", async (Transfer t) =>
{
    await using var db = new SqlConnection(address);
    await db.OpenAsync();
    await using var tx = await db.BeginTransactionAsync();
    int took = await db.ExecuteAsync("UPDATE Accounts SET Balance = Balance - @Amount WHERE Id = @From AND Balance >= @Amount", t, tx);
    if (took == 0) return Results.Conflict("Not enough money");
    int gave = await db.ExecuteAsync("UPDATE Accounts SET Balance = Balance + @Amount WHERE Id = @To", t, tx);
    if (gave == 0) return Results.NotFound("The other account does not exist");       // no Commit: the first step goes back too
    await tx.CommitAsync();
    return Results.Ok("done");
});
app.Run();
public record Transfer(int From, int To, decimal Amount);                             // real life: also check Amount > 0
public class Branch { public int Id { get; set; } public string Name { get; set; } = ""; }
public class Account { public int Id { get; set; } public string Owner { get; set; } = ""; public decimal Balance { get; set; } public Branch? Branch { get; set; } }
// === setup.sql
CREATE TABLE Branches (Id INT PRIMARY KEY, Name NVARCHAR(50));
CREATE TABLE Accounts (Id INT PRIMARY KEY, Owner NVARCHAR(50), Balance DECIMAL(12,2), BranchId INT REFERENCES Branches(Id));
INSERT INTO Branches VALUES (1, N'Motijheel'), (2, N'Sylhet');
INSERT INTO Accounts VALUES (101, N'Rahim', 1000, 1), (202, N'Salma', 50, 2);
GO`,"No check that Amount is more than 0. With -500 the thief takes money from the other person.","Amount ০-এর বেশি কি না check না করা। -500 দিলে চোর অন্যজনের টাকা নিয়ে নেয়।","Why 'AND Balance >= @Amount' inside the UPDATE?","UPDATE-এর ভিতরে 'AND Balance >= @Amount' কেন?","Two withdrawals at the same moment cannot both pass. A check before the UPDATE could be too old.","একই মুহূর্তে দুই withdraw একসঙ্গে পাস হতে পারে না। UPDATE-এর আগের check পুরনো হয়ে যেতে পারে।",cs(`setup_sql()
pathlib.Path("/tmp/dotnet-lab/bal.py").write_text("import json,sys\\nfor a in json.load(sys.stdin): print(a['id'], a['balance'])\\n")
T = lambda a, c, d: "curl -s -w ' (%{http_code})' 127.0.0.1:5000/transfer -H 'Content-Type: application/json' -d '" + json.dumps({"from": a, "to": c, "amount": d}) + "'"
A = "curl -s 127.0.0.1:5000/accounts"
site("GET /accounts #! " + A, "101 -> 202, 300 taka #! " + T(101, 202, 300), "101 -> 202, 9000 taka #! " + T(101, 202, 9000), "101 -> 999, 100 taka #! " + T(101, 999, 100), "balances now #! " + A + " | python3 /tmp/dotnet-lab/bal.py", packages=${DP}, settings=SQL)`)],
["One shape for every answer · সব উত্তরের এক চেহারা","Many teams put each answer in a box: success, message, data. The mobile team likes it. .NET also has a standard box for errors: ProblemDetails. Know both. Whatever you choose, keep the right status code.","অনেক team প্রতিটি উত্তর এক বাক্সে দেয়: success, message, data। Mobile team পছন্দ করে। .NET-এ error-এর standard বাক্সও আছে: ProblemDetails। দুটোই জানুন। যেটাই নিন, সঠিক status code রাখুন।","All parcels in the same size of box are easier to stack.","একই মাপের বাক্সের parcel সাজানো সহজ।",r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
var app = builder.Build();

string[] names = ["Rahim", "Salma", "Karim"];

// 1. the box that many companies use
app.MapGet("/a/employees/{id:int}", (int id) => id >= 1 && id <= names.Length
    ? Results.Ok(ApiResponse<string>.Good(names[id - 1]))
    : Results.Json(ApiResponse<string>.Bad("No such employee"), statusCode: 404));          // still a real 404!

app.MapGet("/a/employees", (int page = 1, int size = 2) =>
    ApiResponse<Paged<string>>.Good(new(names.Skip((page - 1) * size).Take(size).ToList(), page, size, names.Length)));

// 2. the standard: plain data, and ProblemDetails (RFC 9457) for errors
app.MapGet("/b/employees/{id:int}", (int id) => id >= 1 && id <= names.Length
    ? Results.Ok(names[id - 1])
    : Results.Problem(title: "No such employee", statusCode: 404, extensions: new Dictionary<string, object?> { ["code"] = "EMP-404" }));
app.Run();

public record Paged<T>(List<T> Items, int Page, int Size, int Total);
public record ApiResponse<T>(bool Success, string Message, T? Data)
{
    public static ApiResponse<T> Good(T data, string message = "ok") => new(true, message, data);
    public static ApiResponse<T> Bad(string message) => new(false, message, default);
}`,"Status 200 for everything because 'Success: false' is inside. Retries, caches and alarms look only at the status.","ভিতরে 'Success: false' আছে বলে সব সময় 200। Retry, cache ও alarm শুধু status দেখে।","Which one for a new API?","নতুন API-তে কোনটি?","ProblemDetails for errors. .NET tools and most clients understand it already. In an old company follow their box.","Error-এ ProblemDetails। .NET-এর tool ও বেশিরভাগ client আগে থেকেই বোঝে। পুরনো company-তে তাদের বাক্স মানুন।",cs(`c = "curl -s -w ' (%{http_code})' "
site("GET /a/employees/1 #! " + c + "127.0.0.1:5000/a/employees/1", "GET /a/employees/9 #! " + c + "127.0.0.1:5000/a/employees/9", "GET /a/employees?page=2 #! " + c + "'127.0.0.1:5000/a/employees?page=2'", "GET /b/employees/9 #! " + c + "127.0.0.1:5000/b/employees/9 | sed -E 's/,.traceId.:.[^,}]*//'")`)],
["Status codes and one place for errors · Status code ও error-এর এক জায়গা","Beginner: try/catch in each action. Senior: the code only throws its own small exceptions, and one handler turns them into the right answer. The user gets a short text and a number, you get the full error in the log.","Beginner: প্রতি action-এ try/catch। Senior: code শুধু নিজের ছোট exception ছোঁড়ে, আর একটি handler সেগুলোকে সঠিক উত্তর বানায়। User পায় ছোট লেখা ও নম্বর, আপনি log-এ পান পুরো error।","One complaint desk for the whole shop, not one behind each shelf.","পুরো দোকানে এক অভিযোগ desk, প্রতি তাকের পিছনে নয়।",r`using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ErrorHandler>();
var app = builder.Build();
app.UseExceptionHandler();
app.UseStatusCodePages();                                      // an empty 404 gets a body too

app.MapPost("/loans/{amount:int}", (int amount) => amount switch
{
    <= 0 => throw new InputException("The amount must be more than 0"),
    > 500_000 => throw new RuleException("Your limit is 500,000 taka"),
    13 => throw new InvalidOperationException("Login failed for user 'sa', password 'secret'"),      // a real accident
    _ => Results.Created($"/loans/7", new { id = 7, amount })
});
app.MapGet("/loans/{id:int}", (int id) => id == 7 ? "loan 7" : throw new MissingException("Loan " + id));
app.Run();

public abstract class AppException(string message, int status) : Exception(message) { public int Status => status; }
public class InputException(string m) : AppException(m, 400);
public class MissingException(string what) : AppException(what + " does not exist", 404);
public class RuleException(string m) : AppException(m, 409);

public class ErrorHandler(IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception error, CancellationToken stop)
    {
        string number = Guid.NewGuid().ToString()[..8];
        var known = error as AppException;
        if (known is null) Console.WriteLine($"LOG {number}: {error.GetType().Name}: {error.Message}");              // real life: ILogger
        http.Response.StatusCode = known?.Status ?? 500;
        return await problems.TryWriteAsync(new() { HttpContext = http, ProblemDetails = new ProblemDetails
        {
            Status = http.Response.StatusCode,
            Title = known?.Message ?? $"Something went wrong. Tell the help desk number {number}"
        }});
    }
}`,"catch (Exception ex) { return BadRequest(ex.Message); }. It tells the world your server names, and says 'your fault' for our mistake.","catch (Exception ex) { return BadRequest(ex.Message); }। এতে server-এর গোপন কথা বের হয়, আর আমাদের ভুলকে 'আপনার ভুল' বলা হয়।","Are exceptions slow?","Exception কি ধীর?","A little. For things that happen all the time (like wrong password), return a result. For rare cases an exception is fine.","একটু। বারবার ঘটে এমন ক্ষেত্রে (যেমন ভুল password) result ফেরত দিন। কদাচিৎ হলে exception ঠিক আছে।",cs(`e = " | sed -E 's/,.traceId.:.[^,}]*//; s/.type.:.[^,]*,//'"
site("POST /loans/1000 #! curl -s -X POST 127.0.0.1:5000/loans/1000", *[f"POST /loans/{n} #! curl -s -X POST 127.0.0.1:5000/loans/{n}" + e for n in (0, 900000, 13)], "GET /loans/5 #! curl -s 127.0.0.1:5000/loans/5" + e)`)],
["Validation: by hand, then FluentValidation · Validation: হাতে, তারপর FluentValidation","Small rules fit in attributes. Rules between fields, or with the database, become ugly there. FluentValidation puts them in one class that reads like a sentence and is easy to test. It is free (Apache 2.0).","ছোট নিয়ম attribute-এ হয়। এক field-এর সঙ্গে আরেক field, বা database লাগলে সেখানে বাজে দেখায়। FluentValidation নিয়মগুলো এক class-এ রাখে, পড়তে বাক্যের মতো, test করা সহজ। এটি free (Apache 2.0)।","A check list at the door, written in plain words.","দরজায় সহজ ভাষায় লেখা check list।",r`// dotnet add package FluentValidation.DependencyInjectionExtensions
using FluentValidation;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidatorsFromAssemblyContaining<Program>();          // finds all validators
builder.Services.AddSingleton<Emails>();
var app = builder.Build();

// 1. by hand: clear for two rules, a mess for ten
app.MapPost("/hand", (NewLoan l) =>
{
    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(l.Name)) errors["name"] = ["Write a name"];
    if (l.Amount <= 0) errors["amount"] = ["More than 0"];
    return errors.Count > 0 ? Results.ValidationProblem(errors) : Results.Ok("saved");
});
// 2. FluentValidation, as a filter: one line for each endpoint
app.MapPost("/fluent", (NewLoan l) => "saved").AddEndpointFilter<Check<NewLoan>>();
app.Run();

public record NewLoan(string Name, string Email, decimal Amount, int Months, string? Guarantor);

public class NewLoanValidator : AbstractValidator<NewLoan>
{
    public NewLoanValidator(Emails emails)
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Email).Cascade(CascadeMode.Stop).EmailAddress()
            .MustAsync(async (email, stop) => !await emails.IsUsed(email)).WithMessage("This email has a loan already");
        RuleFor(x => x.Amount).InclusiveBetween(5_000, 1_000_000);
        RuleFor(x => x.Months).Must(m => m % 6 == 0).WithMessage("6, 12, 18 ... months");
        RuleFor(x => x.Guarantor).NotEmpty().WithMessage("Above 100,000 taka you need a guarantor").When(x => x.Amount > 100_000);      // one field decides about another
    }
}
public class Emails { public Task<bool> IsUsed(string email) => Task.FromResult(email == "rahim@mail.com"); }

public class Check<T>(IValidator<T> validator) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext c, EndpointFilterDelegate next)
    {
        var result = await validator.ValidateAsync(c.Arguments.OfType<T>().Single(), c.HttpContext.RequestAborted);
        return result.IsValid ? await next(c) : Results.ValidationProblem(result.ToDictionary());
    }
}`,"The old package FluentValidation.AspNetCore with automatic checks. It is not supported any more. Call the validator yourself, as here.","পুরনো package FluentValidation.AspNetCore-এর automatic check। এটি আর support পায় না। এখানকার মতো নিজে validator ডাকুন।","And AutoMapper to copy DTOs?","DTO copy করতে AutoMapper?","Newer versions need a commercial licence for many companies. Mapping by hand is a few lines and the compiler checks it.","নতুন version-এ অনেক company-র commercial licence লাগে। হাতে mapping কয়েক লাইন, compiler-ও যাচাই করে।",cs(`pathlib.Path("/tmp/dotnet-lab/err.py").write_text("import json,sys\\nt = sys.stdin.read()\\nd = json.loads(t) if t[:1] == '{' else t\\nif isinstance(d, str): print(d)\\nelse:\\n    for k, v in d['errors'].items(): print('  ' + k + ': ' + v[0])\\n")
S = lambda w, **k: "curl -s 127.0.0.1:5000/" + w + " -H 'Content-Type: application/json' -d '" + json.dumps(k) + "' | python3 /tmp/dotnet-lab/err.py"
site("POST /hand  (bad) #! " + S("hand", name="", email="x", amount=0, months=7), "POST /fluent  (bad) #! " + S("fluent", name="", email="rahim@mail.com", amount=200000, months=7), "POST /fluent  (good) #! " + S("fluent", name="Salma", email="s@mail.com", amount=200000, months=12, guarantor="Karim"), packages=("FluentValidation.DependencyInjectionExtensions@12.2.0",))`)],
  ],
  adv: [
["Register, login and JWT · Register, login ও JWT","The API saves a hash, checks it at login and gives a token. The token has three parts: header, data and signature. Anybody can read the data, but nobody can change it without the key. So never put secrets in it.","API hash save করে, login-এ মেলায়, একটি token দেয়। Token-এর তিন অংশ: header, data, signature। Data যে কেউ পড়তে পারে, কিন্তু key ছাড়া কেউ বদলাতে পারে না। তাই গোপন কিছু রাখবেন না।","A concert ticket with a stamp. Everybody can read the seat number. Nobody can copy the stamp.","Stamp দেওয়া concert-এর টিকিট। আসন নম্বর সবাই পড়ে, stamp কেউ নকল করতে পারে না।",r`// dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!));       // 32 letters or more, from a secret store
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new() { ValidIssuer = "ems", ValidAudience = "ems-app", IssuerSigningKey = key, NameClaimType = "sub", RoleClaimType = "role", ClockSkew = TimeSpan.FromSeconds(30) };
});
builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();

var users = new System.Collections.Concurrent.ConcurrentDictionary<string, User>();                    // real life: a table
var hasher = new PasswordHasher<User>();

app.MapPost("/register", (Login l) =>
{
    var u = new User(l.Email.Trim().ToLowerInvariant()); u.Hash = hasher.HashPassword(u, l.Password);
    return users.TryAdd(u.Email, u) ? Results.Created() : Results.Conflict("This email has an account");
});
app.MapPost("/login", (Login l) =>
{
    if (!users.TryGetValue(l.Email.Trim().ToLowerInvariant(), out var u) || hasher.VerifyHashedPassword(u, u.Hash, l.Password) == PasswordVerificationResult.Failed)
        return Results.Problem("Wrong email or password", statusCode: 401);
    string token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
    {
        Issuer = "ems", Audience = "ems-app", Expires = DateTime.UtcNow.AddMinutes(15),                 // short life
        Subject = new ClaimsIdentity([new("sub", u.Email), new("role", "staff")]),
        SigningCredentials = new(key, SecurityAlgorithms.HmacSha256)
    });
    return Results.Ok(new { token });
});
app.MapGet("/me", (ClaimsPrincipal me) => $"Hello {me.Identity!.Name}").RequireAuthorization();
app.Run();

record Login(string Email, string Password);
class User(string email) { public string Email => email; public string Hash { get; set; } = ""; }`,"The key in the code or in Git. Who has the key can make a token for any user, also an admin.","Key code বা Git-এ রাখা। Key যার কাছে, সে যেকোনো user-এর token বানাতে পারে, admin-এরও।","How do I log somebody out before the 15 minutes end?","১৫ মিনিট শেষের আগে কাউকে বের করব কীভাবে?","A JWT cannot be taken back. Keep it short, and delete the refresh token in the database. For a hard stop, check a version number per user.","JWT ফেরত নেওয়া যায় না। মেয়াদ ছোট রাখুন, database-এর refresh token মুছুন। এখনই থামাতে user-প্রতি version নম্বর দেখুন।",cs(`pathlib.Path("/tmp/dotnet-lab/jwt.py").write_text("import sys,base64,json\\nt = sys.stdin.read().split('.')[1]\\nd = json.loads(base64.urlsafe_b64decode(t + '=' * (-len(t) % 4)))\\nprint({k: d[k] for k in ('sub', 'role', 'iss', 'aud')}, 'lives', (d['exp'] - d['iat']) // 60, 'minutes')\\n")
H = " -H 'Content-Type: application/json' -d "; b = lambda p: "'" + json.dumps(dict(email="rahim@mail.com", password=p)) + "'"; W = " -w ' (%{http_code})' "
G = "T=$(curl -s 127.0.0.1:5000/login" + H + b("biryani-123") + " | cut -d'\\"' -f4); "
site("POST /register #! curl -s" + W + "127.0.0.1:5000/register" + H + b("biryani-123"), "POST /login, wrong password #! curl -s -o /dev/null" + W + "127.0.0.1:5000/login" + H + b("x"),
 "the data inside the token (anybody can read it) #! " + G + "echo $T | python3 /tmp/dotnet-lab/jwt.py",
 "GET /me with the token #! " + G + 'curl -s 127.0.0.1:5000/me -H "Authorization: Bearer $T"', "GET /me, the data changed a little #! " + G + 'curl -s -o /dev/null -w "%{http_code}" 127.0.0.1:5000/me -H "Authorization: Bearer $(echo $T | sed "s/[.]eyJ/.eyK/")"',
 packages=${JW}, settings={"Jwt__Key": "only-for-this-lesson-0123456789-0123456789"})`)],
["Why was my token refused? JWT events · Token কেন নিল না? JWT events","401 alone tells nothing. Events let you look inside: the token is expired, the signature is wrong, or there is no token. Log the reason, and give the app a small hint so it knows when to refresh.","শুধু 401 কিছু বলে না। Event দিয়ে ভিতরে দেখা যায়: মেয়াদ শেষ, signature ভুল, নাকি token-ই নেই। কারণ log করুন, আর app-কে ছোট ইশারা দিন যেন সে জানে কখন refresh করতে হবে।","The guard says 'no'. A good guard adds: 'your card is from last year'.","দারোয়ান বলে 'না'। ভালো দারোয়ান যোগ করে: 'আপনার card গত বছরের'।",r`using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("only-for-this-lesson-0123456789-0123456789"));
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.TokenValidationParameters = new()
    {
        ValidateIssuer = true, ValidIssuer = "ems", ValidateAudience = true, ValidAudience = "ems-app",      // who made it, for whom
        ValidateLifetime = true, ClockSkew = TimeSpan.Zero, IssuerSigningKey = key                            // default skew is 5 minutes!
    };
    o.Events = new JwtBearerEvents
    {
        OnMessageReceived = c => { c.Token ??= c.Request.Cookies["token"]; return Task.CompletedTask; },      // also from an HttpOnly cookie (MVC site)
        OnTokenValidated = c =>
        {
            if (c.Principal!.FindFirstValue("version") != "2") c.Fail("old version");                         // this user pressed "log out everywhere"
            return Task.CompletedTask;
        },
        OnAuthenticationFailed = c => { Console.WriteLine($"LOG: {c.Exception.GetType().Name}"); return Task.CompletedTask; },
        OnChallenge = c =>                                                                                    // just before the 401 goes out
        {
            c.Response.Headers["X-Token-Error"] = c.AuthenticateFailure switch { null => "missing", SecurityTokenExpiredException => "expired", _ => "invalid" };
            return Task.CompletedTask;
        }
    };
});
builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();
app.MapGet("/me", () => "welcome").RequireAuthorization();
app.MapGet("/make/{kind}", (string kind) => new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor      // only for the lesson
{
    Issuer = kind == "issuer" ? "somebody" : "ems", Audience = "ems-app",
    NotBefore = DateTime.UtcNow.AddHours(-2), Expires = DateTime.UtcNow.AddMinutes(kind == "expired" ? -1 : 10),
    Subject = new ClaimsIdentity([new("sub", "rahim"), new("version", kind == "version" ? "1" : "2")]),
    SigningCredentials = new(kind == "key" ? new SymmetricSecurityKey(new byte[32]) : key, SecurityAlgorithms.HmacSha256)
}));
app.Run();`,"Telling the caller every detail, like 'wrong key'. A thief learns from it. 'expired' is enough, the rest goes to the log.","Caller-কে সব খুলে বলা, যেমন 'wrong key'। চোর তা থেকে শেখে। 'expired' যথেষ্ট, বাকি log-এ।","JWT in a cookie for an MVC site: what else do I need?","MVC site-এ cookie-তে JWT: আর কী লাগে?","The antiforgery token. The browser sends cookies by itself, also when another site sends the form.","Antiforgery token। Browser নিজে থেকেই cookie পাঠায়, অন্য site form পাঠালেও।",cs(`g = lambda k: 'curl -si 127.0.0.1:5000/me -H "Authorization: Bearer $(curl -s 127.0.0.1:5000/make/' + k + ')" | grep -E "HTTP|X-Token|welcome"'
site("good token #! " + g("good"), "good token in a cookie #! curl -s 127.0.0.1:5000/me -b token=$(curl -s 127.0.0.1:5000/make/good)", "no token #! curl -si 127.0.0.1:5000/me | grep -E 'HTTP|X-Token'", *[t + " #! " + g(k) for t, k in (("expired", "expired"), ("made with another key", "key"), ("from another company", "issuer"), ("after 'log out everywhere'", "version"))], packages=${JW})`)],
["Roles and policies · Role ও policy","A role is a group: staff, manager. A policy is a rule with a name: 'may see all salaries'. Use roles for simple doors and policies for real rules. Checks about one record need the record itself.","Role হলো দল: staff, manager। Policy হলো নামসহ নিয়ম: 'সব salary দেখতে পারে'। সহজ দরজায় role, আসল নিয়মে policy। একটি নির্দিষ্ট record নিয়ে নিয়ম হলে record-টিই লাগে।","'Teacher' is a role. 'May open the exam room before 9' is a policy.","'শিক্ষক' একটি role। '৯টার আগে পরীক্ষার ঘর খুলতে পারেন' একটি policy।",r`using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication("demo").AddScheme<AuthenticationSchemeOptions, DemoLogin>("demo", null);        // real life: the JWT lesson
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())                         // forgot [Authorize]? still closed
    .AddPolicy("HeadOffice", p => p.RequireRole("manager").RequireClaim("branch", "head-office"))
    .AddPolicy("SameBranch", p => p.AddRequirements(new SameBranch()));
builder.Services.AddSingleton<IAuthorizationHandler, SameBranchHandler>();
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();

app.MapGet("/public", () => "rates").AllowAnonymous();
app.MapGet("/staff", () => "staff page");                                                                           // the fallback protects it
app.MapGet("/salaries", () => "all salaries").RequireAuthorization("HeadOffice");
app.MapGet("/loans/{id:int}", async (int id, ClaimsPrincipal me, IAuthorizationService auth) =>
{
    var loan = new Loan(id, id == 1 ? "dhaka" : "sylhet");
    return (await auth.AuthorizeAsync(me, loan, "SameBranch")).Succeeded ? Results.Ok(loan) : Results.NotFound();    // do not even say that it exists
});
app.Run();

public record Loan(int Id, string Branch);
public class SameBranch : IAuthorizationRequirement;
public class SameBranchHandler : AuthorizationHandler<SameBranch, Loan>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext c, SameBranch need, Loan loan)
    {
        if (c.User.HasClaim("branch", loan.Branch) || c.User.HasClaim("branch", "head-office")) c.Succeed(need);
        return Task.CompletedTask;
    }
}
public class DemoLogin(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e) : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var p = Request.Headers["X-Demo"].ToString().Split('/');                                                     // role/branch
        if (p.Length != 2) return Task.FromResult(AuthenticateResult.NoResult());
        var id = new ClaimsIdentity([new(ClaimTypes.Role, p[0]), new("branch", p[1])], "demo");
        return Task.FromResult(AuthenticateResult.Success(new(new ClaimsPrincipal(id), "demo")));
    }
}`,"Hiding the button in the app and not checking on the server. The address still works for everybody who knows it.","App-এ button লুকিয়ে server-এ check না করা। Address জানা যে কারও জন্য তখনো কাজ করে।","50 roles in the company. Is that fine?","Company-তে ৫০টি role। ঠিক আছে?","It becomes a mess. Give permissions like 'loan.approve' to roles, and check the permission.","জগাখিচুড়ি হয়। Role-কে 'loan.approve'-এর মতো permission দিন, আর permission দেখুন।",cs(`g = lambda w, p: f"{p}  as {w or 'nobody'} #! curl -s -w ' (%{{http_code}})' 127.0.0.1:5000{p}" + (f" -H 'X-Demo: {w}'" if w else "")
site(g("", "/public"), g("", "/staff"), g("staff/dhaka", "/staff"), g("staff/dhaka", "/salaries"), g("manager/dhaka", "/salaries"), g("manager/head-office", "/salaries"), g("staff/dhaka", "/loans/1"), g("staff/dhaka", "/loans/2"))`)],
["Options pattern: settings with a type · Options pattern: type সহ settings","Do not write config[\"Smtp:Port\"] everywhere. Make a small class, bind it once, and let .NET check it when the app starts. A wrong setting then stops the app at once, not at 2 at night.","সব জায়গায় config[\"Smtp:Port\"] লিখবেন না। ছোট class বানান, একবার bind করুন, app চালুর সময় .NET-কে যাচাই করতে দিন। ভুল setting তখনই app থামায়, রাত ২টায় নয়।","Check the ticket at the door, not in the middle of the film.","টিকিট দরজায় দেখুন, ছবির মাঝখানে নয়।",r`using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOptions<SmtpOptions>().BindConfiguration("Smtp")
    .ValidateDataAnnotations()
    .Validate(o => o.Port != 25 || !o.UseLogin, "Port 25 has no safe login. Use 587")
    .ValidateOnStart();                                       // check now, not at the first use
var app = builder.Build();
app.MapGet("/", (IOptions<SmtpOptions> fix, IOptionsSnapshot<SmtpOptions> perRequest) => new { fix.Value.Host, fix.Value.Port, perRequest.Value.From });
try { app.Run(); }
catch (OptionsValidationException e) { Console.WriteLine("THE APP DOES NOT START:"); foreach (var f in e.Failures) Console.WriteLine(" - " + f); }

public class SmtpOptions
{
    [Required] public string Host { get; set; } = "";
    [Range(1, 65535)] public int Port { get; set; } = 587;
    [Required, EmailAddress] public string From { get; set; } = "";
    public bool UseLogin { get; set; } = true;
}
/*  IOptions<T>          read once, the same until the restart          singleton services
    IOptionsSnapshot<T>  fresh for each request                         controllers, scoped services
    IOptionsMonitor<T>   always the newest, tells you about a change    BackgroundService      */
// === appsettings.json
{ "Smtp": { "Host": "smtp.bank.local", "Port": 587, "From": "info@bank.local" } }`,"No ValidateOnStart. The app looks healthy, and the first customer who needs an email finds the mistake.","ValidateOnStart না দেওয়া। App সুস্থ দেখায়, আর প্রথম যে customer-এর email লাগে সে-ই ভুলটি পায়।","Where does the SMTP password go?","SMTP password কোথায় রাখব?","The same class, but the value comes from an environment variable: Smtp__Password.","একই class, তবে মান আসে environment variable থেকে: Smtp__Password।",cs(`import dotnet_lab as L
site("GET / #! curl -s 127.0.0.1:5000")
print("--- with bad settings: Smtp__From=nobody  Smtp__Port=25")
r = subprocess.run(["dotnet", str(next((L.app / "bin/Release").glob("net*/app.dll")))], cwd=L.app, env={**L.env, "ASPNETCORE_URLS": "http://127.0.0.1:5000", "Logging__LogLevel__Default": "None", "Smtp__From": "nobody", "Smtp__Port": "25"}, capture_output=True, text=True, timeout=30)
print(r.stdout.strip()); (L.app / "appsettings.json").write_text("{}")`)],
["Call another company: IHttpClientFactory · অন্য company-কে call: IHttpClientFactory","Your API needs the dollar rate from another API. Do not write 'new HttpClient()' for each call: the open sockets run out. Register a typed client. The factory cares for the connections, and one more line adds retry and time limits.","আপনার API-র অন্য API থেকে dollar rate লাগে। প্রতি call-এ 'new HttpClient()' নয়: খোলা socket শেষ হয়ে যায়। Typed client register করুন। Factory connection সামলায়, আরেক লাইনে retry ও সময়সীমা আসে।","The office has one good phone line and a phone book, not a new phone for each call.","অফিসে একটি ভালো phone লাইন ও phone book, প্রতি call-এ নতুন phone নয়।",r`// dotnet add package Microsoft.Extensions.Http.Resilience
using Polly;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddTransient<AddKey>();
builder.Services.AddHttpClient<RateClient>(c =>
{
    c.BaseAddress = new("http://127.0.0.1:5000/other-company/");               // from settings in real life. The last / is important
    c.DefaultRequestHeaders.Add("Accept", "application/json");
})
.AddHttpMessageHandler<AddKey>()                                                // our middleware for calls that go OUT
.AddStandardResilienceHandler(o =>
{
    o.Retry.MaxRetryAttempts = 3; o.Retry.Delay = TimeSpan.FromMilliseconds(200); o.Retry.BackoffType = DelayBackoffType.Exponential;
    o.AttemptTimeout.Timeout = TimeSpan.FromSeconds(2);                         // one try
    o.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(8);                    // all tries together
});
var app = builder.Build();
app.MapGet("/dollar", async (RateClient rates, CancellationToken stop) => new { taka = await rates.Get("USD", stop) });

// ---- the other company (in the same app only for the lesson). It fails two times, then works ----
int calls = 0;
app.MapGet("/other-company/rates/{code}", (string code, HttpRequest r) =>
{
    calls++; Console.WriteLine($"other company: call {calls}, key {(r.Headers["X-Api-Key"] == "k-123" ? "ok" : "missing")}");
    return calls <= 2 ? Results.StatusCode(503) : Results.Ok(new { code, rate = 122.5 });
});
app.Run();

public class RateClient(HttpClient http)
{
    record RateAnswer(string Code, decimal Rate);
    public async Task<decimal> Get(string code, CancellationToken stop) => (await http.GetFromJsonAsync<RateAnswer>($"rates/{code}", stop))!.Rate;
}
public class AddKey(IConfiguration config) : DelegatingHandler
{
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken stop)
    {
        request.Headers.Add("X-Api-Key", config["RateKey"] ?? "k-123");
        return base.SendAsync(request, stop);
    }
}`,"Retrying a payment POST. The first call may have worked. Retry only GET, or send an Idempotency-Key.","Payment-এর POST retry করা। প্রথম call হয়তো কাজ করেছে। শুধু GET retry করুন, বা Idempotency-Key পাঠান।","Why not one static HttpClient for ever?","চিরকাল একটি static HttpClient নয় কেন?","It does not look up the address (DNS) again. If the other company moves its server, you call the old one.","সে address (DNS) আর খোঁজে না। অন্য company server সরালে আপনি পুরনোটিতেই call করেন।",cs(`site("GET /dollar #! curl -s 127.0.0.1:5000/dollar", packages=("Microsoft.Extensions.Http.Resilience@10.11.1",))`)],
["Handle what the other company sends · অন্য company যা পাঠায় তা সামলানো","Another company can send 200 with an error inside, HTML in place of JSON, or nothing at all. Do not let that break your API. Read carefully, give your own clear result, and write their raw answer in the log.","অন্য company 200 দিয়ে ভিতরে error, JSON-এর বদলে HTML, বা কিছুই না পাঠাতে পারে। তাতে আপনার API যেন না ভাঙে। সাবধানে পড়ুন, নিজের পরিষ্কার ফল দিন, তাদের আসল উত্তর log-এ রাখুন।","A parcel comes. Open it, look, then sign.","Parcel এলে খুলুন, দেখুন, তারপর সই করুন।",r`using System.Net;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient<SmsCompany>(c => { c.BaseAddress = new("http://127.0.0.1:5000/sms-company/"); c.Timeout = TimeSpan.FromSeconds(1); });
var app = builder.Build();

app.MapPost("/send/{phone}", async (string phone, SmsCompany sms, CancellationToken stop) => await sms.Send(phone, stop) switch
{
    { Ok: true, Id: var id } => Results.Ok(new { id }),
    { CanRetry: true } r => Results.Problem(r.Problem, statusCode: 503),              // their trouble: try later
    var r => Results.Problem(r.Problem, statusCode: 422)                              // it will never work with this phone
});

// ---- the other company with all its moods (only for the lesson) ----
app.MapPost("/sms-company/{phone}", async (string phone) => phone switch
{
    "good" => Results.Json(new { status = "SENT", id = "m-77" }),
    "wrong" => Results.Json(new { status = "ERROR", error = "INVALID_MSISDN" }),      // 200, but it is an error!
    "html" => Results.Content("<html>Maintenance</html>", "text/html"),
    "busy" => Results.StatusCode(429),
    _ => await Slow()
});
app.Run();
static async Task<IResult> Slow() { await Task.Delay(3000); return Results.Ok(); }

public record SmsResult(bool Ok, string? Id = null, string? Problem = null, bool CanRetry = false);
public class SmsCompany(HttpClient http)
{
    record Answer(string? Status, string? Id, string? Error);
    public async Task<SmsResult> Send(string phone, CancellationToken stop)
    {
        try
        {
            using var response = await http.PostAsync(phone, null, stop);
            string body = await response.Content.ReadAsStringAsync(stop);
            if (response.StatusCode == HttpStatusCode.TooManyRequests || (int)response.StatusCode >= 500) return Later($"status {(int)response.StatusCode}");
            Answer? a;
            try { a = JsonSerializer.Deserialize<Answer>(body, JsonSerializerOptions.Web); }
            catch (JsonException) { return Later("not JSON: " + body[..Math.Min(body.Length, 40)]); }
            return a switch
            {
                { Status: "SENT", Id: { } id } => new(true, id),
                { Error: "INVALID_MSISDN" } => new(false, Problem: "The phone number is not valid"),       // their code -> our words
                _ => Later("unknown answer: " + body)
            };
        }
        catch (HttpRequestException e) { return Later(e.Message); }
        catch (TaskCanceledException) when (!stop.IsCancellationRequested) { return Later("no answer in 1 second"); }
    }
    static SmsResult Later(string log) { Console.WriteLine("LOG sms company: " + log); return new(false, Problem: "SMS does not work now, please try later", CanRetry: true); }
}`,"EnsureSuccessStatusCode() and nothing else. One strange answer from them becomes a 500 of yours.","শুধু EnsureSuccessStatusCode()। তাদের একটি অদ্ভুত উত্তর আপনার 500 হয়ে যায়।","Should their error text go to my user?","তাদের error লেখা কি আমার user-কে দেখাব?","No. It can show secrets, and the user does not understand it. Translate it.","না। গোপন কিছু থাকতে পারে, user বোঝেও না। নিজের ভাষায় বলুন।",cs(`pathlib.Path("/tmp/dotnet-lab/st.py").write_text("import json,sys\\nd = json.load(sys.stdin); print(d.get('status', 200), d.get('detail', d.get('id')))\\n")
site(*[f"POST /send/{p} #! curl -s -X POST 127.0.0.1:5000/send/{p} | python3 /tmp/dotnet-lab/st.py" for p in ("good", "wrong", "html", "busy", "slow")])`)],
["SOAP: how the old systems talk · SOAP: পুরনো system কীভাবে কথা বলে","SOAP sends XML in an envelope, always with POST. A file called WSDL describes every method and type, so tools can write the C# code for you. Banks, insurance and government still use it. An error comes back as a 'Fault'.","SOAP খামের ভিতরে XML পাঠায়, সবসময় POST দিয়ে। WSDL নামের file প্রতিটি method ও type বলে দেয়, তাই tool আপনার C# code লিখে দেয়। ব্যাংক, insurance ও সরকারি অফিসে এখনো চলে। Error আসে 'Fault' হয়ে।","An official letter: envelope, fixed form, stamp. REST is a short chat message.","সরকারি চিঠি: খাম, নির্দিষ্ট form, সিল। REST হলো ছোট chat message।",r`// server: dotnet add package SoapCore                    client: dotnet add package System.ServiceModel.Http
using System.Runtime.Serialization;
using System.ServiceModel;
using SoapCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSoapCore().AddSingleton<IBankService, BankService>();
var app = builder.Build();
((IApplicationBuilder)app).UseSoapEndpoint<IBankService>("/Bank.asmx", new SoapEncoderOptions(), SoapSerializer.DataContractSerializer);   // the WSDL is at /Bank.asmx?wsdl

// Our modern REST API in front of the old SOAP service
app.MapGet("/api/balance/{account:int}", async (int account) =>
{
    // One factory for the app in real life. A WSDL from another company? Run:  dotnet-svcutil https://.../Bank.asmx?wsdl
    using var factory = new ChannelFactory<IBankService>(new BasicHttpBinding(), new EndpointAddress("http://127.0.0.1:5000/Bank.asmx"));       // live: BasicHttpsBinding
    var bank = factory.CreateChannel();
    try { var b = await bank.GetBalance(account); return Results.Ok(new { b.Account, b.Taka }); }
    catch (FaultException e) { return Results.Problem(e.Message, statusCode: 404); }          // their Fault -> our clean answer
});
app.Run();

[ServiceContract(Namespace = "http://bank.local/")]                                           // the contract: becomes the WSDL
public interface IBankService { [OperationContract] Task<Balance> GetBalance(int account); }

[DataContract(Namespace = "http://bank.local/")]
public class Balance { [DataMember] public int Account { get; set; } [DataMember] public decimal Taka { get; set; } }

public class BankService : IBankService
{
    public Task<Balance> GetBalance(int account) => account == 101 ? Task.FromResult(new Balance { Account = 101, Taka = 5000 }) : throw new FaultException("Account not found");
}`,"Building the XML by gluing text. One name with & breaks it, and a bad user can add his own XML. Let the made client do it.","লেখা জুড়ে XML বানানো। নামে & থাকলেই ভাঙে, আর খারাপ user নিজের XML ঢোকাতে পারে। তৈরি client-কে করতে দিন।","Should I build a new API with SOAP?","নতুন API কি SOAP দিয়ে বানাব?","No, unless the other side can only speak SOAP. Put REST in front of it, as here.","না, যদি না অন্য পাশ শুধু SOAP বোঝে। এখানকার মতো সামনে REST রাখুন।",cs(`env1 = lambda n: '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><GetBalance xmlns="http://bank.local/"><account>' + str(n) + '</account></GetBalance></s:Body></s:Envelope>'
C = lambda n: "curl -s -w ' (%{http_code})' 127.0.0.1:5000/Bank.asmx -H 'Content-Type: text/xml' -H 'SOAPAction: http://bank.local/IBankService/GetBalance' -d '" + env1(n) + "'"
print("the envelope we send:"); print(env1(101).replace("><", ">\\n<"))
site("methods in the WSDL #! curl -s '127.0.0.1:5000/Bank.asmx?wsdl' | grep -oE '<wsdl:operation name=.[A-Za-z]+' | sort -u", "POST /Bank.asmx #! " + C(101) + " | grep -oE '<[a-z]*:?(Account|Taka)>[^<]*|[(][0-9]+[)]'", "POST /Bank.asmx  account 999 #! " + C(999) + " | grep -oE '<faultstring[^<]*|[(][0-9]+[)]'", "GET /api/balance/101 #! curl -s 127.0.0.1:5000/api/balance/101", "GET /api/balance/999 #! curl -s -w ' (%{http_code})' 127.0.0.1:5000/api/balance/999 | sed -E 's/.*.detail.:/detail: /; s/,.traceId[^}]*//'", packages=("SoapCore@1.2.1.18", "System.ServiceModel.Http@10.1.0"))`)],
["Webhooks: they call you · Webhook: তারা আপনাকে call করে","You do not ask 'is it paid?' again and again. You give the payment company your address, and they POST to it when something happens. Because anybody can find that address, check the signature. Answer fast with 200, and do the work after.","বারবার 'টাকা এসেছে?' জিজ্ঞেস করতে হয় না। Payment company-কে আপনার address দেন, কিছু ঘটলে তারা সেখানে POST করে। Address যে কেউ পেতে পারে, তাই signature check করুন। দ্রুত 200 দিন, কাজ পরে করুন।","You do not stand at the door all day. You put a door bell. But look through the hole before you open.","সারাদিন দরজায় দাঁড়ান না, ঘণ্টা লাগান। তবে খোলার আগে ফুটো দিয়ে দেখে নিন।",r`using System.Collections.Concurrent;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Channels;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(Channel.CreateUnbounded<PaymentEvent>()).AddHostedService<Worker>();
builder.Services.AddHttpClient("hooks", c => c.Timeout = TimeSpan.FromSeconds(5));
var app = builder.Build();
byte[] secret = Encoding.UTF8.GetBytes(app.Configuration["HookSecret"] ?? "shared-secret-from-the-company");
var seen = new ConcurrentDictionary<string, bool>();                                  // real life: a table with a primary key

// ---------- 1. RECEIVE ----------
app.MapPost("/webhooks/payment", async (HttpRequest request, Channel<PaymentEvent> queue) =>
{
    using var copy = new MemoryStream(); await request.Body.CopyToAsync(copy);         // the RAW bytes. JSON written again looks different
    byte[] body = copy.ToArray();
    string time = request.Headers["X-Time"].ToString();
    if (!long.TryParse(time, out long t) || Math.Abs(DateTimeOffset.UtcNow.ToUnixTimeSeconds() - t) > 300) return Results.Problem("too old", statusCode: 401);
    if (!CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(Hook.Sign(secret, time, body)), Encoding.ASCII.GetBytes(request.Headers["X-Signature"].ToString())))
        return Results.Problem("wrong signature", statusCode: 401);
    var e = JsonSerializer.Deserialize<PaymentEvent>(body, JsonSerializerOptions.Web)!;
    if (!seen.TryAdd(e.Id, true)) return Results.Ok("seen before");                    // they send again if they are not sure. 200, or they never stop
    await queue.Writer.WriteAsync(e);                                                  // the slow work comes later
    return Results.Ok("thanks");
});

// ---------- 2. SEND (now you are the company) ----------
app.MapPost("/pay/{kind}", async (string kind, IHttpClientFactory http) =>
{
    byte[] body = JsonSerializer.SerializeToUtf8Bytes(new PaymentEvent("evt-" + (kind == "again" ? "ok" : kind), 101, 500), JsonSerializerOptions.Web);
    string time = (DateTimeOffset.UtcNow.ToUnixTimeSeconds() - (kind == "old" ? 4000 : 0)).ToString(CultureInfo.InvariantCulture);
    using var m = new HttpRequestMessage(HttpMethod.Post, "http://127.0.0.1:5000/webhooks/payment") { Content = new ByteArrayContent(body) };
    m.Headers.Add("X-Time", time);
    m.Headers.Add("X-Signature", Hook.Sign(kind == "thief" ? new byte[32] : secret, time, body));
    using var answer = await http.CreateClient("hooks").SendAsync(m);                  // no 2xx? try again after 1 min, 5 min, 1 hour ... and then tell a person
    return $"they answered {(int)answer.StatusCode}: {(answer.IsSuccessStatusCode ? await answer.Content.ReadAsStringAsync() : "refused")}";
});
app.Run();

public record PaymentEvent(string Id, int Order, decimal Amount);
public static class Hook
{
    public static string Sign(byte[] secret, string time, byte[] body) => Convert.ToHexString(HMACSHA256.HashData(secret, (byte[])[.. Encoding.ASCII.GetBytes(time + "."), .. body]));
}
public class Worker(Channel<PaymentEvent> queue) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        await foreach (var e in queue.Reader.ReadAllAsync(stop)) Console.WriteLine($"order {e.Order} is paid: {e.Amount} taka");
    }
}`,"Trusting the amount in the webhook without a check. Compare it with the order in your own database, or ask the company's API again.","Webhook-এর টাকার পরিমাণ যাচাই ছাড়া বিশ্বাস করা। নিজের database-এর order-এর সঙ্গে মেলান, বা company-র API-তে আবার জিজ্ঞেস করুন।","My computer has no public address. How do I test it?","আমার computer-এর public address নেই। Test করব কীভাবে?","Use a tunnel: Visual Studio dev tunnels, ngrok or cloudflared. Or send the request yourself, as here.","Tunnel নিন: Visual Studio dev tunnels, ngrok বা cloudflared। অথবা এখানকার মতো নিজেই request পাঠান।",cs(`site(*[t + " #! curl -s -X POST 127.0.0.1:5000/pay/" + k for t, k in (("the real company", "ok"), ("the same event again", "again"), ("a thief with another secret", "thief"), ("an old message sent again", "old"))])`)],
["Minimal APIs that stay tidy · গোছানো Minimal API","Minimal API needs no controller class. For a big project do not put everything in Program.cs. Make groups, one file for each subject, and typed results, so the OpenAPI page and the tests know every possible answer.","Minimal API-তে controller class লাগে না। বড় project-এ সব Program.cs-এ রাখবেন না। Group বানান, প্রতি বিষয়ে এক file, আর typed result, যাতে OpenAPI page ও test সব সম্ভাব্য উত্তর জানে।","A small shop can be tidy too, if each shelf has a label.","ছোট দোকানও গোছানো হয়, যদি প্রতি তাকে label থাকে।",r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();                                  // .NET 10: checks [Required] and friends here too
builder.Services.AddSingleton<Staff>();
var app = builder.Build();
app.MapEmployees();                                                // Program.cs stays short
app.Run();

// ---- EmployeeEndpoints.cs ----
public static class EmployeeEndpoints
{
    public static void MapEmployees(this IEndpointRouteBuilder app)
    {
        var g = app.MapGroup("/api/employees").WithTags("Employees").AddEndpointFilter(async (c, next) =>
        {
            var answer = await next(c);
            Console.WriteLine($"{c.HttpContext.Request.Method} {c.HttpContext.Request.Path} was called");       // a filter for the whole group
            return answer;
        });
        g.MapGet("/", List); g.MapGet("/{id:int}", One); g.MapPost("/", Create);
    }
    static Employee[] List([AsParameters] Paging p, Staff staff) => [.. staff.All.Skip((p.Page - 1) * p.Size).Take(p.Size)];

    public static Results<Ok<Employee>, NotFound> One(int id, Staff staff) =>                                     // both answers are in the type
        staff.All.Find(e => e.Id == id) is { } e ? TypedResults.Ok(e) : TypedResults.NotFound();

    static Created<Employee> Create(NewEmployee n, Staff staff)
    {
        var e = new Employee(staff.All.Count + 1, n.Name); staff.All.Add(e);
        return TypedResults.Created($"/api/employees/{e.Id}", e);
    }
}
public record Employee(int Id, string Name);
public record NewEmployee([Required, StringLength(50, MinimumLength = 2)] string Name);
public record Paging([Range(1, int.MaxValue)] int Page = 1, [Range(1, 100)] int Size = 2);
public class Staff { public List<Employee> All { get; } = [new(1, "Rahim"), new(2, "Salma"), new(3, "Karim")]; }

/*  CONTROLLERS                              MINIMAL API
    many people know them                    less code, starts faster
    filters, model binding, views            endpoint filters, groups
    big old projects                         new services, small services, AOT
    Both are fine. Do not mix them without a reason in one project.             */`,"600 lines in Program.cs. Then nobody finds anything. One file for each subject.","Program.cs-এ ৬০০ লাইন। তখন কেউ কিছু খুঁজে পায় না। প্রতি বিষয়ে এক file।","How do I test 'One' without a server?","Server ছাড়া 'One' test করব কীভাবে?","Call it: var r = EmployeeEndpoints.One(9, staff); Assert.IsType<NotFound>(r.Result);","সরাসরি ডাকুন: var r = EmployeeEndpoints.One(9, staff); Assert.IsType<NotFound>(r.Result);",cs(`c = "curl -s -w ' (%{http_code})' '127.0.0.1:5000/api/employees"; J = "' -H 'Content-Type: application/json' -d "; e = " | sed -E 's/.*errors.:/errors: /'"
site("GET /api/employees?page=2 #! " + c + "?page=2'", "GET /api/employees?size=500 #! " + c + "?size=500'" + e, "GET /api/employees/9 #! " + c + "/9'", "POST name=X #! " + c + J + "'" + json.dumps({"name": "X"}) + "'" + e, "POST name=Mina #! " + c + J + "'" + json.dumps({"name": "Mina"}) + "'")`)],
["Content negotiation: JSON, XML or CSV · Content negotiation: JSON, XML বা CSV","The client says what it wants in the Accept header. One action can answer in many forms. Old bank systems often want XML, the accounts team wants CSV for Excel. You write the data once.","Client Accept header-এ বলে কী চায়। এক action অনেক রূপে উত্তর দিতে পারে। পুরনো bank system প্রায়ই XML চায়, accounts team Excel-এর জন্য CSV চায়। Data একবারই লেখেন।","One menu, printed in Bangla and in English. The guest chooses.","এক menu, বাংলা ও ইংরেজিতে। মেহমান বেছে নেয়।",r`using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Formatters;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers(o =>
{
    o.RespectBrowserAcceptHeader = true;
    o.ReturnHttpNotAcceptable = true;                      // "I cannot give that" = 406, not a surprise JSON
    o.OutputFormatters.Add(new CsvFormatter());
}).AddXmlSerializerFormatters();
var app = builder.Build();
app.MapControllers();
app.Run();

public class Employee { public int Id { get; set; } public string Name { get; set; } = ""; public decimal Salary { get; set; } }

[ApiController, Route("api/employees")]
public class EmployeesController : ControllerBase
{
    [HttpGet] public List<Employee> List() => [new() { Id = 1, Name = "Rahim", Salary = 50000 }, new() { Id = 2, Name = "=Salma, Loan", Salary = 60000 }];
    [HttpPost, Consumes("application/xml", "application/json")] public string Read(Employee e) => $"read {e.Name}";       // the way in works too
}
public class CsvFormatter : TextOutputFormatter
{
    public CsvFormatter() { SupportedMediaTypes.Add("text/csv"); SupportedEncodings.Add(new UTF8Encoding(true)); }          // true: Excel then shows Bangla correctly
    protected override bool CanWriteType(Type? type) => type is not null && typeof(IEnumerable<Employee>).IsAssignableFrom(type);
    public override Task WriteResponseBodyAsync(OutputFormatterWriteContext c, Encoding encoding)
    {
        var text = new StringBuilder("Id,Name,Salary\n");
        foreach (var e in (IEnumerable<Employee>)c.Object!) text.Append($"{e.Id},{Safe(e.Name)},{e.Salary}\n");
        return c.HttpContext.Response.WriteAsync(text.ToString(), encoding);
    }
    static string Safe(string s)
    {
        if (s.Length > 0 && "=+-@".Contains(s[0])) s = "'" + s;                                                              // Excel would run it as a formula
        return s.Contains(',') || s.Contains('"') ? "\"" + s.Replace("\"", "\"\"") + "\"" : s;
    }
}`,"Without ReturnHttpNotAcceptable the client asks for PDF and gets JSON with 200. It then breaks far away from the reason.","ReturnHttpNotAcceptable না দিলে client PDF চেয়ে 200 সহ JSON পায়। পরে অনেক দূরে গিয়ে ভাঙে, কারণ বোঝা যায় না।","Does it work in Minimal APIs?","Minimal API-তে কি চলে?","Not by itself, they speak JSON. Look at the Accept header and return Results.Text or Results.File yourself.","নিজে থেকে না, তারা JSON বলে। Accept header দেখে নিজে Results.Text বা Results.File দিন।",cs(`g = lambda a: f"Accept: {a} #! curl -s -w ' (%{{http_code}})' 127.0.0.1:5000/api/employees -H 'Accept: {a}'"
site(g("application/json"), g("application/xml"), g("text/csv"), g("application/pdf"), "POST XML #! curl -s 127.0.0.1:5000/api/employees -H 'Accept: text/plain' -H 'Content-Type: application/xml' -d '<Employee><Id>3</Id><Name>Karim</Name></Employee>'")`)],
["stackalloc: very fast small memory · stackalloc: খুব দ্রুত ছোট memory","'new' puts data on the heap, and the garbage collector must clean it later. stackalloc uses the stack: free when the method ends, no cleaning. Only for small, short-life data in hot code. Use it with Span<T>, then it is safe.","'new' data heap-এ রাখে, পরে garbage collector পরিষ্কার করে। stackalloc stack ব্যবহার করে: method শেষ হলেই খালি, পরিষ্কার লাগে না। শুধু ছোট, অল্প সময়ের data-তে, যে code লাখোবার চলে। Span<T> দিয়ে নিন, তাহলে নিরাপদ।","Write on your palm and wash it off. No paper, no bin.","হাতের তালুতে লিখে ধুয়ে ফেলা। কাগজ নেই, ঝুড়ি নেই।",r`const int times = 1_000_000;
Measure("new char[]", () => { int sum = 0; for (int i = 0; i < times; i++) sum += MaskHeap("4111222233334444").Length; return sum; });
Measure("stackalloc", () => { int sum = 0; for (int i = 0; i < times; i++) sum += MaskStack("4111222233334444"); return sum; });
Console.WriteLine(Mask("4111222233334444"));

static void Measure(string name, Func<int> work)
{
    long before = GC.GetAllocatedBytesForCurrentThread(); work();
    Console.WriteLine($"{name}: {(GC.GetAllocatedBytesForCurrentThread() - before) / 1024.0 / 1024:0} MB for the garbage collector");
}
static char[] MaskHeap(string card) { var c = new char[card.Length]; Fill(card, c); return c; }

static int MaskStack(string card)
{
    Span<char> c = stackalloc char[16];                     // no garbage at all
    Fill(card, c); return c.Length;
}
static string Mask(string card)
{
    const int limit = 128;
    Span<char> c = card.Length <= limit ? stackalloc char[card.Length] : new char[card.Length];      // small: stack, big: heap
    Fill(card, c);
    return new string(c);
}
static void Fill(ReadOnlySpan<char> card, Span<char> to) { card.CopyTo(to); to[4..^4].Fill('*'); }

// RULES
// 1. never with a size that the user decides (stackalloc byte[file.Length]) -> StackOverflow, the whole app dies
// 2. never inside a loop: it is freed only at the end of the method
// 3. you cannot return it or keep it over an await
// 4. first measure. Most web code never needs this`,"stackalloc with a size from the request. A StackOverflow cannot be caught, and the whole server stops.","Request থেকে আসা size দিয়ে stackalloc। StackOverflow ধরা যায় না, পুরো server থেমে যায়।","How big may it be?","কত বড় হতে পারে?","Stay under about 1 KB. A thread has only about 1 MB of stack for everything.","প্রায় ১ KB-র নিচে থাকুন। এক thread-এর সব কাজের জন্য stack মাত্র প্রায় ১ MB।",cs("console()")],
  ],
  job: [
["Send an email with SMTP · SMTP দিয়ে email পাঠানো","SMTP is the language of mail servers. Use the free library MailKit; Microsoft itself says not to use the old SmtpClient for new code. Send text and HTML together. And do not let the user wait: put the mail in a queue and send it in the background.","SMTP হলো mail server-এর ভাষা। Free library MailKit নিন; Microsoft নিজেই নতুন code-এ পুরনো SmtpClient নিতে মানা করে। Text ও HTML একসঙ্গে পাঠান। User-কে বসিয়ে রাখবেন না: mail queue-তে রেখে পিছনে পাঠান।","You give the letter to the office boy and go on working.","চিঠি office boy-কে দিয়ে আপনি কাজে ফিরে যান।",r`// dotnet add package MailKit
using System.Net;
using System.Threading.Channels;
using MailKit;                                                           // SendAsync(message) lives here since version 5
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(Channel.CreateBounded<Mail>(1000));        // small app. Must not be lost? Use an outbox table + RabbitMQ
builder.Services.AddHostedService<MailWorker>();
var app = builder.Build();
app.MapPost("/welcome", async (string to, string name, Channel<Mail> queue) =>
{
    string safe = WebUtility.HtmlEncode(name);                            // the name goes into HTML
    await queue.Writer.WriteAsync(new(to, "Welcome to the bank", $"Dear {name}, your account is ready.", $"<h2>Dear {safe}</h2><p>Your account is <b>ready</b>.</p>"));
    return Results.Accepted();                                            // the user does not wait for the mail server
});
app.Run();

public record Mail(string To, string Subject, string Text, string Html);
public class MailWorker(Channel<Mail> queue, IConfiguration config) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        await foreach (var mail in queue.Reader.ReadAllAsync(stop))
            for (int attempt = 1; ; attempt++)
                try { await Send(mail, stop); Console.WriteLine($"mail sent, attempt {attempt}"); break; }
                catch (Exception e) when (attempt < 3 && e is not OperationCanceledException) { Console.WriteLine($"attempt {attempt} failed: {e.GetType().Name}"); await Task.Delay(500 * attempt, stop); }
                catch (Exception e) when (e is not OperationCanceledException) { Console.WriteLine($"gave up: {e.Message}"); break; }       // one bad mail must not stop the worker
    }
    async Task Send(Mail mail, CancellationToken stop)
    {
        var m = new MimeMessage();
        m.From.Add(new MailboxAddress("My Bank", config["Smtp:From"] ?? "info@bank.local"));
        m.To.Add(MailboxAddress.Parse(mail.To));
        m.Subject = mail.Subject;
        m.Body = new BodyBuilder { TextBody = mail.Text, HtmlBody = mail.Html }.ToMessageBody();
        using var smtp = new SmtpClient();                                // MailKit's, not System.Net.Mail's
        await smtp.ConnectAsync(config["Smtp:Host"]!, config.GetValue<int>("Smtp:Port"), Enum.Parse<SecureSocketOptions>(config["Smtp:Security"] ?? "StartTls"), stop);
        if (config["Smtp:User"] is { Length: > 0 } user) await smtp.AuthenticateAsync(user, config["Smtp:Password"] ?? "", stop);
        await smtp.SendAsync(m, stop);
        await smtp.DisconnectAsync(true, stop);
    }
}
/*  GMAIL (for learning)   Host smtp.gmail.com   Port 587   Security StartTls
      The normal password does not work. Turn on 2-step login, then make an "App password" and use that.
    COMPANY                a mail service (Amazon SES, SendGrid, Mailgun) or the bank's own server
    ON YOUR COMPUTER       docker run -p 1025:1025 -p 8025:8025 axllent/mailpit      catches all mails, look at localhost:8025
    GOES TO SPAM?          the domain needs SPF, DKIM and DMARC records              */`,"Sending the mail inside the request. The mail server is slow, and the register button hangs for 10 seconds.","Request-এর ভিতরেই mail পাঠানো। Mail server ধীর হলে register button ১০ সেকেন্ড ঝুলে থাকে।","Port 25, 465 or 587?","Port 25, 465 নাকি 587?","587 with StartTls is the normal one. 465 with SslOnConnect also works. 25 is only between mail servers.","587 ও StartTls-ই সাধারণ। 465 ও SslOnConnect-ও চলে। 25 শুধু mail server-দের মধ্যে।",cs(`box = mail_server(); u = "'127.0.0.1:5000/welcome?to=rahim@mail.com&name=Rahim'"
S = {"Smtp__Host": "127.0.0.1", "Smtp__Port": "2525", "Smtp__Security": "None"}
try: site("POST /welcome?to=rahim@mail.com&name=Rahim #! curl -s -w '%{http_code}, the user did not wait' -X POST -m 1 " + u + "; sleep 1.5", packages=("MailKit@5.2.0",), settings=S)
finally: box.stop()
m = box.box.mails[-1]; print("--- what the mail server got"); print("From:", m["From"]); print("To:", m["To"]); print("Subject:", m["Subject"]); print("Parts:", ", ".join(p.get_content_type() for p in m.walk() if not p.is_multipart())); print("Text:", m.get_body(("plain",)).get_content().strip())
print("--- now the mail server is off"); os.environ["LESSON"] = "/tmp/dotnet-lab/Program.cs"
web("POST /welcome again #! curl -s -w '%{http_code}' -X POST -m 1 " + u + "; sleep 3", packages=("MailKit@5.2.0",), settings=S)`)],
["OTP: a one-time code, done right · OTP: ঠিকভাবে একবারের code","Six numbers have only one million ways, so the rules around them matter: make it with a safe random, save only a hash, let it live 5 minutes, allow 5 tries, and use it once. Also limit how often a new one is sent.","ছয় সংখ্যায় মাত্র দশ লাখ সম্ভাবনা, তাই চারপাশের নিয়মই আসল: নিরাপদ random, শুধু hash save, ৫ মিনিট মেয়াদ, ৫ বার চেষ্টা, একবার ব্যবহার। নতুন code কত ঘনঘন যাবে তারও সীমা দিন।","A ticket that burns after one use, and in 5 minutes anyway.","একবার ব্যবহারেই পুড়ে যায় এমন টিকিট, না হলে ৫ মিনিটে।",r`using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;

var clock = new TestClock();                                           // so the lesson does not wait 5 real minutes
var otp = new OtpService(clock, RandomNumberGenerator.GetBytes(32));

string code = otp.Make("rahim@mail.com", "transfer 500 to 202")!;
Console.WriteLine($"code has {code.Length} digits");
Console.WriteLine("again at once:        " + (otp.Make("rahim@mail.com", "transfer 500 to 202") is null ? "wait 60 seconds" : "sent"));
Console.WriteLine("wrong code:           " + otp.Check("rahim@mail.com", "transfer 500 to 202", code == "000000" ? "111111" : "000000"));
Console.WriteLine("for another transfer: " + otp.Check("rahim@mail.com", "transfer 99999 to 666", code));
Console.WriteLine("right code:           " + otp.Check("rahim@mail.com", "transfer 500 to 202", code));
Console.WriteLine("the same code again:  " + otp.Check("rahim@mail.com", "transfer 500 to 202", code));

code = otp.Make("salma@mail.com", "login")!; clock.Now += TimeSpan.FromMinutes(6);
Console.WriteLine("after 6 minutes:      " + otp.Check("salma@mail.com", "login", code));

code = otp.Make("thief@mail.com", "login")!;
for (int i = 0; i < 5; i++) otp.Check("thief@mail.com", "login", "wrong!");
Console.WriteLine("right, after 5 wrong: " + otp.Check("thief@mail.com", "login", code));

public enum OtpResult { Ok, Wrong, Expired, TooManyTries }
public class OtpService(TimeProvider clock, byte[] secret)
{
    class Row { public required byte[] Hash; public required DateTimeOffset MadeAt; public int Tries; }
    readonly ConcurrentDictionary<string, Row> rows = new();              // real life: Redis or a table

    public string? Make(string user, string purpose)
    {
        string key = user + "|" + purpose; var now = clock.GetUtcNow();
        if (rows.TryGetValue(key, out var old) && now - old.MadeAt < TimeSpan.FromSeconds(60)) return null;
        string code = RandomNumberGenerator.GetInt32(1_000_000).ToString("D6");      // not System.Random: that one can be guessed
        rows[key] = new Row { Hash = Hash(key, code), MadeAt = now };
        return code;                                                                 // to SMS or email, NEVER to a log or to the API answer
    }
    public OtpResult Check(string user, string purpose, string code)
    {
        string key = user + "|" + purpose;
        if (!rows.TryGetValue(key, out var row)) return OtpResult.Wrong;
        lock (row)
        {
            if (clock.GetUtcNow() - row.MadeAt > TimeSpan.FromMinutes(5)) { rows.TryRemove(key, out _); return OtpResult.Expired; }
            if (row.Tries >= 5) return OtpResult.TooManyTries;
            row.Tries++;
            if (!CryptographicOperations.FixedTimeEquals(row.Hash, Hash(key, code))) return OtpResult.Wrong;
            return rows.TryRemove(key, out _) ? OtpResult.Ok : OtpResult.Wrong;      // only one can win
        }
    }
    byte[] Hash(string key, string code) => HMACSHA256.HashData(secret, Encoding.UTF8.GetBytes(key + "|" + code));       // a plain hash of 6 digits is guessed in a second
}
public class TestClock : TimeProvider { public DateTimeOffset Now = DateTimeOffset.UtcNow; public override DateTimeOffset GetUtcNow() => Now; }`,"Sending the OTP back in the API answer 'for testing'. It is forgotten and goes live. Many real apps were broken like this.","'Testing-এর জন্য' API-র উত্তরে OTP পাঠানো। ভুলে live-এ চলে যায়। এভাবে অনেক আসল app ভেঙেছে।","Why is the transfer written into the code's purpose?","Purpose-এ transfer-এর কথা কেন?","So a thief cannot use a code for 500 taka to send 99,999.","যাতে চোর ৫০০ টাকার code দিয়ে ৯৯,৯৯৯ পাঠাতে না পারে।",cs("console()")],
["Forgot password, step by step · Forgot password, ধাপে ধাপে","The user gives his email. You always answer the same, so nobody learns who has an account. A long random token goes by mail, only its hash is saved, it works once and for 15 minutes. After the change, all old logins must stop.","User email দেয়। আপনি সবসময় একই উত্তর দেন, যাতে কেউ না জানে কার account আছে। লম্বা random token mail-এ যায়, শুধু তার hash save হয়, একবার চলে, ১৫ মিনিট থাকে। বদলের পর সব পুরনো login বন্ধ হতে হবে।","You lost the key. The locksmith sends a new one only to your own address, and changes the lock.","চাবি হারিয়েছেন। কারিগর নতুন চাবি শুধু আপনার ঠিকানায় পাঠায়, আর তালাও বদলায়।",r`// dotnet add package MailKit
using System.Security.Cryptography;
using System.Text;
using MailKit;                                                           // SendAsync(message) lives here since version 5
using MailKit.Net.Smtp;
using Microsoft.AspNetCore.Identity;
using MimeKit;

var app = WebApplication.CreateBuilder(args).Build();
var hasher = new PasswordHasher<User>();
var rahim = new User("rahim@mail.com"); rahim.Hash = hasher.HashPassword(rahim, "old-password");
var users = new Dictionary<string, User> { [rahim.Email] = rahim };                                   // real life: tables Users and ResetTokens

app.MapPost("/forgot", (Forgot f, IConfiguration config) =>
{
    if (users.TryGetValue(f.Email.Trim().ToLowerInvariant(), out var u))
    {
        string token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));                       // 256 bits, nobody guesses it
        (u.ResetHash, u.ResetUntil) = (SHA256.HashData(Encoding.UTF8.GetBytes(token)), DateTime.UtcNow.AddMinutes(15));     // a new one kills the old one
        _ = SendMail(config, u.Email, $"https://bank.example/reset?email={Uri.EscapeDataString(u.Email)}&token={token}");   // real life: the mail queue of the SMTP lesson
    }
    return "If this email has an account, we sent a link.";                                           // the same words for everybody
});

app.MapPost("/reset", (Reset r) =>
{
    byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes(r.Token));
    if (!users.TryGetValue(r.Email, out var u) || u.ResetHash is null || u.ResetUntil < DateTime.UtcNow || !CryptographicOperations.FixedTimeEquals(u.ResetHash, hash))
        return Results.Problem("This link is not valid any more", statusCode: 400);
    if (r.NewPassword.Length < 8) return Results.Problem("At least 8 letters", statusCode: 400);
    u.Hash = hasher.HashPassword(u, r.NewPassword);
    u.ResetHash = null;                                                                               // works only once
    u.TokenVersion++;                                                                                 // all old JWTs and refresh tokens stop (JWT events lesson)
    return Results.Ok("Password changed. Please log in on all devices");                              // and send a mail: "your password was changed"
});

app.MapPost("/login", (Login l) => users.TryGetValue(l.Email, out var u) && hasher.VerifyHashedPassword(u, u.Hash, l.Password) != PasswordVerificationResult.Failed ? Results.Ok("welcome") : Results.Unauthorized());
app.Run();

static async Task SendMail(IConfiguration config, string to, string link)
{
    var m = new MimeMessage { Subject = "Reset your password", Body = new TextPart("plain") { Text = $"Click within 15 minutes:\n{link}\n\nYou did not ask? Do nothing." } };
    m.From.Add(MailboxAddress.Parse("info@bank.local")); m.To.Add(MailboxAddress.Parse(to));
    using var smtp = new SmtpClient();
    await smtp.ConnectAsync(config["Smtp:Host"]!, config.GetValue<int>("Smtp:Port"), MailKit.Security.SecureSocketOptions.Auto);
    await smtp.SendAsync(m); await smtp.DisconnectAsync(true);
}
record Forgot(string Email); record Reset(string Email, string Token, string NewPassword); record Login(string Email, string Password);
class User(string email) { public string Email => email; public string Hash = ""; public byte[]? ResetHash; public DateTime ResetUntil; public int TokenVersion; }`,"Building the link from the Host header of the request. A thief sends his own host name, and the mail then points to his site. Take the address from settings.","Request-এর Host header থেকে link বানানো। চোর নিজের host পাঠায়, mail-এর link তার site-এ যায়। Address settings থেকে নিন।","Link or OTP code?","Link নাকি OTP code?","A link is easier for websites, a code for mobile apps. The rules are the same: hash, short life, one use, limits.","Website-এ link সহজ, mobile app-এ code। নিয়ম একই: hash, ছোট মেয়াদ, একবার, সীমা।",cs(`import http.server, threading
box = mail_server(); P = "curl -s -w ' (%{http_code})' 127.0.0.1:5000"; J = " -H 'Content-Type: application/json' -d "
j = lambda **k: J + "'" + json.dumps(k) + "'"
class Steps(http.server.BaseHTTPRequestHandler):          # makes the /reset body with the token that is in the mail
    def do_GET(self):
        t = re.search(r"token=(\\w+)", box.box.mails[-1].get_content().replace("=\\n", ""))[1]
        self.send_response(200); self.end_headers(); self.wfile.write(json.dumps(dict(email="rahim@mail.com", token=t, newPassword=self.path[1:])).encode())
    def log_message(self, *a): pass
w = http.server.HTTPServer(("127.0.0.1", 5077), Steps); threading.Thread(target=w.serve_forever, daemon=True).start()
R = lambda pw: "curl -s 127.0.0.1:5077/" + pw + " | " + P + "/reset" + J + "@- | sed -E 's/.*.detail.:.([^,}]*).[,}].*[(]/\\\\1 (/'"
try: site("POST /forgot  nobody@mail.com #! " + P + "/forgot" + j(email="nobody@mail.com"), "POST /forgot  rahim@mail.com #! " + P + "/forgot" + j(email="rahim@mail.com") + "; sleep 1.5", "POST /reset  with the token from the mail #! " + R("new-password-1"), "POST /reset  the same link again #! " + R("thief-password"), "login, old password #! " + P + "/login" + j(email="rahim@mail.com", password="old-password"), "login, new password #! " + P + "/login" + j(email="rahim@mail.com", password="new-password-1"), packages=("MailKit@5.2.0",), settings={"Smtp__Host": "127.0.0.1", "Smtp__Port": "2525"})
finally: box.stop(); w.shutdown()
print("mails sent:", len(box.box.mails), "(only to the real user)")`)],
["Two-factor login with an app · App দিয়ে two-factor login","A password can be stolen. With 2FA the user also needs his phone. Google Authenticator and your server share one secret. Both make a new 6-digit code from the secret and the clock every 30 seconds. No SMS, no internet needed.","Password চুরি হতে পারে। 2FA-তে user-এর phone-ও লাগে। Google Authenticator ও আপনার server একটি secret ভাগ করে। দুজনেই প্রতি ৩০ সেকেন্ডে secret ও ঘড়ি থেকে নতুন ৬ সংখ্যার code বানায়। SMS বা internet লাগে না।","Two friends have the same secret book. At 5 o'clock both open page 5 and read the same word.","দুই বন্ধুর একই গোপন বই। ৫টায় দুজনেই ৫ নম্বর পাতা খুলে একই শব্দ পড়ে।",r`using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

// 1. The standard (RFC 6238) gives test numbers. Our code must make the same ones
byte[] test = Encoding.ASCII.GetBytes("12345678901234567890");
foreach (var (second, right) in new[] { (59L, "287082"), (1111111109L, "081804"), (2000000000L, "279037") })
    Console.WriteLine($"time {second,-10} -> {Totp.Code(test, second / 30)}  {(Totp.Code(test, second / 30) == right ? "same as the standard" : "WRONG")}");

// 2. Turn it on: make a secret, show it as a QR picture, and turn 2FA on only after one right code
var user = new User { Email = "rahim@mail.com", Secret = RandomNumberGenerator.GetBytes(20) };       // save it encrypted (IDataProtector)
string address = $"otpauth://totp/{Uri.EscapeDataString("MyBank:" + user.Email)}?secret={Totp.Base32(user.Secret)}&issuer=MyBank";
Console.WriteLine($"QR text: {address[..45]}...   (draw it with the package QRCoder)");

// 3. Log in: first the password, then the code
long now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
string onPhone = Totp.Code(user.Secret, now / 30);
Console.WriteLine("code from the phone:   " + user.Check(onPhone, now));
Console.WriteLine("the same code again:   " + user.Check(onPhone, now));                  // somebody looked over his shoulder
Console.WriteLine("phone clock a bit late: " + new User { Email = "", Secret = user.Secret }.Check(Totp.Code(user.Secret, now / 30 - 1), now));
Console.WriteLine("5 minutes old:         " + new User { Email = "", Secret = user.Secret }.Check(Totp.Code(user.Secret, now / 30 - 10), now));

public static class Totp
{
    public static string Code(byte[] secret, long step)
    {
        Span<byte> counter = stackalloc byte[8]; BinaryPrimitives.WriteInt64BigEndian(counter, step);
        Span<byte> hash = stackalloc byte[20]; HMACSHA1.HashData(secret, counter, hash);               // SHA-1 is what the apps use, and it is fine here
        int at = hash[19] & 15;
        int number = BinaryPrimitives.ReadInt32BigEndian(hash[at..]) & 0x7FFFFFFF;
        return (number % 1_000_000).ToString("D6");
    }
    public static string Base32(byte[] data)
    {
        const string letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; var s = new StringBuilder(); int bits = 0, value = 0;
        foreach (byte b in data) { value = (value << 8) | b; bits += 8; while (bits >= 5) { bits -= 5; s.Append(letters[(value >> bits) & 31]); } value &= (1 << bits) - 1; }
        if (bits > 0) s.Append(letters[(value << (5 - bits)) & 31]);
        return s.ToString();
    }
}
public class User
{
    public required string Email; public required byte[] Secret; long lastStep;
    public bool Check(string code, long now)
    {
        for (long step = now / 30 - 1; step <= now / 30 + 1; step++)                                    // the clocks may differ a little
            if (step > lastStep && CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(Totp.Code(Secret, step)), Encoding.ASCII.GetBytes(code)))
            { lastStep = step; return true; }                                                            // each code only once
        return false;
    }
}
/*  THE LOGIN IN TWO STEPS
    POST /login          password ok -> a small token that lives 5 minutes and may ONLY call /login/2fa
    POST /login/2fa      that token + the code -> the real JWT.   5 wrong codes = locked for some minutes
    LOST THE PHONE?      give 10 recovery codes when 2FA is turned on. Save only their hashes, each works once
    IN A REAL PROJECT    ASP.NET Core Identity has all this ready (UserManager, authenticator keys, recovery codes)     */`,"Giving the full JWT after the password and asking for the code later. A thief simply does not open the second page.","Password-এর পরই পুরো JWT দিয়ে পরে code চাওয়া। চোর দ্বিতীয় page খোলেই না।","SMS code or authenticator app?","SMS code নাকি authenticator app?","The app is safer: a thief can move your SIM to his phone. Passkeys are the best, also against fake sites.","App বেশি নিরাপদ: চোর আপনার SIM নিজের phone-এ নিতে পারে। সবচেয়ে ভালো passkey, নকল site-এর বিরুদ্ধেও।",cs("console()")],
["REST, SOAP, webhook, gRPC, MCP: which one? · REST, SOAP, webhook, gRPC, MCP: কোনটি?","All of them let two programs talk. The question is: who starts, who listens, and what does the other side already speak? Here is each one in a few lines.","সবগুলোই দুই program-কে কথা বলায়। প্রশ্ন হলো: কে শুরু করে, কে শোনে, আর অন্য পাশ আগে থেকে কোন ভাষা বোঝে? প্রতিটি কয়েক লাইনে দেখুন।","A shop window, an official form, a door bell, a phone line, and an assistant who reads your tool list.","দোকানের জানালা, সরকারি form, দরজার ঘণ্টা, phone line, আর এমন সহকারী যে আপনার tool-এর list পড়ে।",r`          WHO STARTS         FORMAT        BEST FOR
REST      you ask            JSON          websites, mobile apps, most new APIs
SOAP      you ask            XML + WSDL    old banks, NID, insurance, tax, SAP
WEBHOOK   THEY call you      JSON (mostly) "payment done", "SMS delivered", GitHub push
gRPC      you ask            bytes         service to service, fast
SignalR   both, open line    JSON / bytes  live screens
RabbitMQ  you drop a note    any           work between servers, can wait
MCP       the AI asks        JSON-RPC      letting Claude or another AI use your system

HOW MCP WORKS WITH .NET, IN SHORT
 1  You write normal C# methods and mark them:  [McpServerTool, Description("Get the balance of an account")]
 2  The AI app asks your server:                tools/list  -> it reads names and descriptions
 3  A user asks "How much money do I have?"
 4  The AI chooses the tool and sends:          tools/call  { name: "get_balance", arguments: { account: 101 } }
 5  Your C# method runs, checks the login, and gives the answer back
 The 20 lessons in the section "MCP Servers" build this step by step, with a safe bank desk project.

A REAL PAYMENT USES FOUR OF THEM
 phone --REST--> your API --SOAP--> old core banking
 payment company --WEBHOOK--> your API --RabbitMQ--> SMS service
                                       --SignalR--> "Paid" on the screen`,"Asking 'is it paid?' every second with REST when the company offers a webhook.","Company webhook দেয়, তবু প্রতি সেকেন্ডে REST দিয়ে 'টাকা এসেছে?' জিজ্ঞেস করা।","A new API for your own mobile app: which one?","নিজের mobile app-এর নতুন API: কোনটি?","REST. Easy to test, every phone and every language knows it.","REST। Test করা সহজ, সব phone ও সব ভাষা এটি জানে।",text],
["Put it live: publish, Docker, IIS · Live করা: publish, Docker, IIS","'dotnet run' is for your computer. For a server you publish: a clean folder with only the needed files. That folder goes to IIS, to Linux, or into a Docker image. The app is the same.","'dotnet run' নিজের computer-এর জন্য। Server-এর জন্য publish করুন: শুধু দরকারি file সহ পরিষ্কার folder। সেই folder যায় IIS, Linux বা Docker image-এ। App একই।","You cook in the kitchen, but you serve on a clean plate.","রান্না হয় রান্নাঘরে, পরিবেশন পরিষ্কার প্লেটে।",r`# 1. a clean folder
dotnet publish -c Release -o out

# 2a. DOCKER: no Dockerfile needed, the SDK can make the image itself
dotnet publish -c Release -t:PublishContainer -p:ContainerRepository=ems-api -p:ContainerImageTag=1.0
docker run -d -p 8080:8080 -e ConnectionStrings__Db="..." ems-api:1.0

# 2b. IIS (Windows Server)
#   1. install the ".NET Hosting Bundle", then run: iisreset
#   2. copy "out" to C:\sites\ems
#   3. IIS Manager -> Application Pools -> new pool, ".NET CLR version" = No Managed Code
#   4. Sites -> Add Website -> folder C:\sites\ems, that pool, port 443 with a certificate
#   5. secrets: Configuration Editor -> aspNetCore -> environmentVariables
#   error 500.19 -> hosting bundle missing      500.30 -> the app crashed at start: turn on stdoutLogEnabled in web.config
#   update without errors: put app_offline.htm in the folder, copy the files, remove it

# 2c. LINUX
#   systemd service + Nginx in front (see "Nginx and IIS" on this site)

# BEFORE YOU PRESS THE BUTTON
#   ASPNETCORE_ENVIRONMENT=Production     no API test page, no detailed errors
#   HTTPS, /health, logs go somewhere     migrations done, backup made, a way back is ready`,"Copying the 'bin/Debug' folder to the server. It is slow, big and has your own settings in it.","'bin/Debug' folder server-এ copy করা। ধীর, বড়, আর আপনার নিজের setting-ও থাকে।","Where can I read more?","আরও কোথায় পড়ব?","This site has a full 'Docker' section and 24 lessons in 'Nginx and IIS'.","এই site-এ পুরো 'Docker' section ও 'Nginx and IIS'-এ ২৪টি lesson আছে।",{lang:"bash",check:`from dotnet_lab import *
import tempfile
t = tempfile.mkdtemp(); run("dotnet new webapi -o Ems.Api", t, quiet=True); a = t + "/Ems.Api"
run("dotnet publish -c Release -o out", a, quiet=True); print("$ dotnet publish -c Release -o out"); print("\\n".join(sorted(x.name for x in pathlib.Path(a, "out").iterdir() if x.is_file())))
print("--- web.config was made for IIS"); print(re.search(r"<aspNetCore[^>]*>", pathlib.Path(a, "out/web.config").read_text())[0])
o = run("dotnet publish -c Release -t:PublishContainer -p:ContainerRepository=ems-api -p:ContainerImageTag=1.0", a, quiet=True, ok=False)
if "Pushed image" not in o: raise SystemExit(o[-1500:])
print("$ dotnet publish -c Release -t:PublishContainer ..."); print(re.search(r"Pushed image.*", o)[0])
run("docker rm -f ems-t; docker run -d --name ems-t -p 5088:8080 ems-api:1.0", a, quiet=True); time.sleep(3)
print("$ curl localhost:5088/weatherforecast"); print(run("curl -s --retry 15 --retry-delay 1 --retry-all-errors 127.0.0.1:5088/weatherforecast | cut -c1-20", a, quiet=True).strip() + "..."); run("docker rm -f ems-t", a, quiet=True)`,note:["Publish and the Docker image were run here. The IIS steps need Windows Server, so they were not run here.","Publish ও Docker image এখানে চালানো হয়েছে। IIS-এর ধাপে Windows Server লাগে, তাই এখানে চালানো হয়নি।"]}],
["Project: Employee Management API · Project: কর্মী ব্যবস্থাপনার API","The whole track in one API: SQL Server with Dapper and a stored procedure, JWT login with roles, FluentValidation, one place for errors, paging, and a salary history written in the same transaction. In a real solution put each class in the clean architecture folders from lesson 7.","পুরো track এক API-তে: Dapper ও stored procedure সহ SQL Server, role সহ JWT login, FluentValidation, error-এর এক জায়গা, paging, আর একই transaction-এ salary history। আসল solution-এ প্রতিটি class lesson 7-এর clean architecture folder-এ রাখুন।","All the dishes you learned, now on one table.","শেখা সব রান্না, এবার এক টেবিলে।",r`using System.Data;
using System.Security.Claims;
using System.Text;
using Dapper;
using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!));
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new() { ValidIssuer = "ems", ValidAudience = "ems", IssuerSigningKey = key, NameClaimType = "sub", RoleClaimType = "role" };
});
builder.Services.AddAuthorizationBuilder().AddPolicy("hr", p => p.RequireRole("hr"));
builder.Services.AddProblemDetails().AddExceptionHandler<Errors>().AddValidatorsFromAssemblyContaining<Program>();
builder.Services.AddScoped<IEmployees, SqlEmployees>().AddSingleton<PasswordHasher<string>>();
var app = builder.Build();
app.UseExceptionHandler(); app.UseAuthentication(); app.UseAuthorization();

app.MapPost("/api/login", async (Login l, IEmployees db, PasswordHasher<string> hasher) =>
{
    var u = await db.User(l.Email);
    if (u is null || hasher.VerifyHashedPassword(l.Email, u.PasswordHash, l.Password) == PasswordVerificationResult.Failed) return Results.Problem("Wrong email or password", statusCode: 401);
    return Results.Ok(new { token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
    {
        Issuer = "ems", Audience = "ems", Expires = DateTime.UtcNow.AddMinutes(30), SigningCredentials = new(key, SecurityAlgorithms.HmacSha256),
        Subject = new ClaimsIdentity([new("sub", u.Email), new("role", u.Role)])
    })});
});

var g = app.MapGroup("/api/employees").RequireAuthorization();
g.MapGet("/", (IEmployees db, string? search, int page = 1) => db.List(search, Math.Max(page, 1), 10));
g.MapGet("/{id:int}", async (int id, IEmployees db) => await db.One(id) ?? throw new Missing("Employee " + id));
g.MapPost("/", async (NewEmployee e, IValidator<NewEmployee> check, IEmployees db) =>
{
    var v = await check.ValidateAsync(e);
    if (!v.IsValid) return Results.ValidationProblem(v.ToDictionary());
    int id = await db.Add(e);
    return Results.Created($"/api/employees/{id}", new { id });
}).RequireAuthorization("hr");
g.MapPost("/{id:int}/raise", async (int id, Raise r, ClaimsPrincipal me, IEmployees db) => Results.Ok(new { salary = await db.RaiseSalary(id, r.Percent, me.Identity!.Name!) })).RequireAuthorization("hr");
g.MapGet("/{id:int}/salary-history", (int id, IEmployees db) => db.History(id)).RequireAuthorization("hr");
app.Run();

// ---------------- Application ----------------
public record Login(string Email, string Password); public record UserRow(string Email, string PasswordHash, string Role);
public record Employee(int Id, string FullName, string Department); public record NewEmployee(string FullName, string Department, decimal Salary);
public record Raise(decimal Percent); public record SalaryChange(decimal OldSalary, decimal NewSalary, string ChangedBy); public record Page<T>(IEnumerable<T> Items, int Total);
public class Missing(string what) : Exception(what + " does not exist"); public class Rule(string m) : Exception(m);
public interface IEmployees
{
    Task<UserRow?> User(string email); Task<Page<Employee>> List(string? search, int page, int size); Task<Employee?> One(int id);
    Task<int> Add(NewEmployee e); Task<decimal> RaiseSalary(int id, decimal percent, string by); Task<IEnumerable<SalaryChange>> History(int id);
}
public class NewEmployeeValidator : AbstractValidator<NewEmployee>
{
    public NewEmployeeValidator() { RuleFor(x => x.FullName).NotEmpty().MaximumLength(100); RuleFor(x => x.Department).Must(d => d is "IT" or "Loan" or "HR").WithMessage("IT, Loan or HR"); RuleFor(x => x.Salary).InclusiveBetween(15_000, 1_000_000); }
}
// ---------------- Infrastructure ----------------
public class SqlEmployees(IConfiguration config) : IEmployees
{
    SqlConnection Db => new(config.GetConnectionString("Db"));
    public async Task<UserRow?> User(string email) { await using var db = Db; return await db.QuerySingleOrDefaultAsync<UserRow>("SELECT Email, PasswordHash, Role FROM Users WHERE Email = @email", new { email }); }
    public async Task<Page<Employee>> List(string? search, int page, int size)
    {
        await using var db = Db;
        using var r = await db.QueryMultipleAsync("""
            SELECT Id, FullName, Department FROM Employees WHERE @search IS NULL OR FullName LIKE @search + '%' ORDER BY Id OFFSET (@page - 1) * @size ROWS FETCH NEXT @size ROWS ONLY;
            SELECT COUNT(*) FROM Employees WHERE @search IS NULL OR FullName LIKE @search + '%';
            """, new { search, page, size });
        return new(await r.ReadAsync<Employee>(), await r.ReadSingleAsync<int>());
    }
    public async Task<Employee?> One(int id) { await using var db = Db; return await db.QuerySingleOrDefaultAsync<Employee>("SELECT Id, FullName, Department FROM Employees WHERE Id = @id", new { id }); }
    public async Task<int> Add(NewEmployee e) { await using var db = Db; return await db.QuerySingleAsync<int>("INSERT INTO Employees (FullName, Department, Salary) OUTPUT INSERTED.Id VALUES (@FullName, @Department, @Salary)", e); }
    public async Task<IEnumerable<SalaryChange>> History(int id) { await using var db = Db; return await db.QueryAsync<SalaryChange>("SELECT OldSalary, NewSalary, ChangedBy FROM SalaryHistory WHERE EmployeeId = @id ORDER BY Id", new { id }); }
    public async Task<decimal> RaiseSalary(int id, decimal percent, string by)
    {
        await using var db = Db; var p = new DynamicParameters(new { id, percent, by });
        p.Add("newSalary", dbType: DbType.Decimal, direction: ParameterDirection.Output, precision: 10, scale: 2);
        try { await db.ExecuteAsync("dbo.RaiseSalary", p, commandType: CommandType.StoredProcedure); }
        catch (SqlException e) when (e.Number == 50001) { throw new Missing("Employee " + id); }
        catch (SqlException e) when (e.Number == 50002) { throw new Rule(e.Message); }
        return p.Get<decimal>("newSalary");
    }
}
public class Errors(IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception e, CancellationToken stop)
    {
        http.Response.StatusCode = e switch { Missing => 404, Rule => 409, _ => 500 };
        return await problems.TryWriteAsync(new() { HttpContext = http, ProblemDetails = { Status = http.Response.StatusCode, Title = http.Response.StatusCode == 500 ? "Something went wrong" : e.Message } });
    }
}
// === setup.sql
CREATE TABLE Users (Email VARCHAR(100) PRIMARY KEY, PasswordHash VARCHAR(200) NOT NULL, Role VARCHAR(20) NOT NULL);
CREATE TABLE Employees (Id INT IDENTITY PRIMARY KEY, FullName NVARCHAR(100) NOT NULL, Department VARCHAR(30) NOT NULL, Salary DECIMAL(10,2) NOT NULL);
CREATE TABLE SalaryHistory (Id INT IDENTITY PRIMARY KEY, EmployeeId INT NOT NULL REFERENCES Employees(Id), OldSalary DECIMAL(10,2) NOT NULL, NewSalary DECIMAL(10,2) NOT NULL, ChangedBy VARCHAR(100) NOT NULL, ChangedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME());
CREATE INDEX IX_Employees_FullName ON Employees (FullName) INCLUDE (Department);
INSERT INTO Employees VALUES (N'Rahim Uddin', 'IT', 50000), (N'Salma Khatun', 'Loan', 60000);
GO
CREATE PROCEDURE dbo.RaiseSalary @id INT, @percent DECIMAL(5,2), @by VARCHAR(100), @newSalary DECIMAL(10,2) OUTPUT AS
BEGIN
  SET NOCOUNT, XACT_ABORT ON;                                    -- any error = everything goes back
  IF @percent <= 0 OR @percent > 20 THROW 50002, 'A raise is 1 to 20 percent', 1;
  BEGIN TRAN;
    DECLARE @old DECIMAL(10,2);
    UPDATE Employees SET @old = Salary, @newSalary = Salary = Salary * (1 + @percent / 100) WHERE Id = @id;
    IF @@ROWCOUNT = 0 THROW 50001, 'No such employee', 1;
    INSERT INTO SalaryHistory (EmployeeId, OldSalary, NewSalary, ChangedBy) VALUES (@id, @old, @newSalary, @by);
  COMMIT;
END
GO`,"Showing the salary in the normal list. Look: only HR sees salaries. Think 'who may see this field?' for each DTO.","সাধারণ list-এ salary দেখানো। দেখুন: salary শুধু HR দেখে। প্রতিটি DTO-তে ভাবুন 'এই field কে দেখতে পারে?'","Which three things would you add next?","এরপর কোন তিনটি যোগ করবেন?","Refresh tokens, 2FA for HR (see that lesson), and integration tests with Testcontainers.","Refresh token, HR-এর জন্য 2FA (ওই lesson দেখুন), আর Testcontainers দিয়ে integration test।",cs(`import dotnet_lab as L
setup_sql(); PK = ("Microsoft.Data.SqlClient@8.0.0", "Dapper@2.1.100", "FluentValidation.DependencyInjectionExtensions@12.2.0", "Microsoft.AspNetCore.Authentication.JwtBearer@10.0.16")
def seed(app):                                       # real hashes, made by the same PasswordHasher
    o = (app / "Program.cs").read_text(); (app / "Program.cs").write_text('Console.WriteLine(new Microsoft.AspNetCore.Identity.PasswordHasher<string>().HashPassword("x", "biryani-123"));')
    h = run("dotnet run -c Release --no-launch-profile", app, quiet=True).strip().splitlines()[-1]; (app / "Program.cs").write_text(o)
    subprocess.run(["docker", "exec", "-i", "ms", "/opt/mssql-tools18/bin/sqlcmd", "-C", "-S", "localhost", "-U", "sa", "-P", "Str0ng!Pass", "-d", "Lesson"], input=f"INSERT INTO Users VALUES ('mina@hr.com', '{h}', 'hr'), ('rahim@it.com', '{h}', 'staff')\\nGO\\n", text=True, check=True, capture_output=True, env=L.env)
J = " -H 'Content-Type: application/json' -d "; b = lambda **k: "'" + json.dumps(k) + "'"; C = "curl -s -w ' (%{http_code})' 127.0.0.1:5000/api/employees"; cut = " | sed -E 's/,.traceId.:.[^,}]*//; s/.type.:.[^,]*,//'"
T = lambda who: "T=$(curl -s 127.0.0.1:5000/api/login" + J + b(email=who, password="biryani-123") + " | cut -d'\\"' -f4); "
A = ' -H "Authorization: Bearer $T"'; hr, st = T("mina@hr.com"), T("rahim@it.com")
site("GET /api/employees  without login #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/api/employees", "GET /api/employees?search=Sal  as staff #! " + st + C + "?search=Sal" + A, "POST /1/raise 10%  as staff #! " + st + C + "/1/raise" + A + J + b(percent=10), "POST a bad employee  as HR #! " + hr + C + A + J + b(fullName="", department="Cook", salary=1) + " | sed -E 's/.*errors.:/errors: /; s/,.traceId[^}]*//'",
 "POST a good one  as HR #! " + hr + C + A + J + b(fullName="Karim", department="IT", salary=40000), "POST /1/raise 10%  as HR #! " + hr + C + "/1/raise" + A + J + b(percent=10), "POST /1/raise 90%  as HR #! " + hr + C + "/1/raise" + A + J + b(percent=90) + cut, "POST /99/raise #! " + hr + C + "/99/raise" + A + J + b(percent=5) + cut, "GET /1/salary-history #! " + hr + C + "/1/salary-history" + A, packages=PK, settings={**SQL, "Jwt__Key": "only-for-this-lesson-0123456789-0123456789"}, before=seed)`,{note:["CV line: 'Built an Employee Management API in .NET 10: Dapper, stored procedures, JWT with roles, FluentValidation and audited salary changes.'","CV-তে লিখুন: 'Built an Employee Management API in .NET 10: Dapper, stored procedures, JWT with roles, FluentValidation and audited salary changes.'"]})],
["Web API interview: 30 short answers · Web API interview: ৩০টি ছোট উত্তর","Say each answer in one or two sentences. The words after the question are what the interviewer wants to hear.","প্রতিটি উত্তর এক-দুই বাক্যে বলুন। প্রশ্নের পরের শব্দগুলোই interviewer শুনতে চান।","Short and sure is better than long and lost.","ছোট ও নিশ্চিত উত্তর, লম্বা ও এলোমেলোর চেয়ে ভালো।",r` 1 REST?                         names in the address, HTTP methods, stateless, right status codes
 2 PUT or PATCH?                 replace all / change a part
 3 Idempotent?                   again and again = the same result. GET, PUT, DELETE yes, POST no
 4 401 or 403?                   not logged in / not allowed
 5 [ApiController] gives?        automatic 400, body binding, ProblemDetails
 6 Controller or minimal API?    known and rich / small and light
 7 Middleware order?             errors, HTTPS, CORS, authentication, authorization, endpoints
 8 DI lifetimes?                 transient, scoped, singleton. Never a scoped inside a singleton
 9 EF Core or Dapper?            change tracking and speed of work / full SQL and raw speed
10 SQL injection?                parameters, never glue text
11 Code first, DB first?         migrations / scaffold
12 DTO?                          only what this caller may see or send
13 Record or class?              equal by value / equal by address
14 FluentValidation why?         rules between fields, async rules, easy to test
15 Global errors?                IExceptionHandler + ProblemDetails, full error only in the log
16 JWT parts?                    header.payload.signature. Signed, NOT secret
17 Refresh token?                long life, saved as a hash, changes at each use, can be deleted
18 Hash or encryption?           one way, for passwords / two ways, for data
19 Role or policy?               group / rule with a name
20 CORS?                         a browser rule: which other SITES may call. It does not protect the API
21 IOptions kinds?               IOptions, Snapshot (request), Monitor (live)
22 Why IHttpClientFactory?       no socket problem, fresh DNS, one place for retry
23 Retry what?                   503, 429, timeouts. Not 400. POST only with an idempotency key
24 SOAP or REST?                 XML envelope + WSDL contract, old systems / JSON, simple, new systems
25 Webhook safe?                 check the HMAC signature on the raw body, the time, and the event id
26 async why?                    the thread is free while waiting. It does not make one query faster
27 Versioning?                   /v1/ in the address or a header. Add fields, never remove
28 OTP safe?                     safe random, hash, 5 minutes, 5 tries, once, tied to the action
29 2FA (TOTP)?                   shared secret + clock, 30 seconds, no internet
30 Rate limit?                   AddRateLimiter, 429, strictest on login`,"Saying 'JWT is encrypted'. It is only signed. Interviewers listen for this one.","'JWT encrypted' বলা। এটি শুধু signed। Interviewer-রা এটি খেয়াল করেন।","They ask: 'design forgot password'. How do I start?","তারা বলে: 'forgot password design করুন'। কীভাবে শুরু করব?","With the dangers: who has an account, guessing the token, using it twice, old logins. Then your steps answer each one.","বিপদ দিয়ে: কার account আছে জেনে ফেলা, token আন্দাজ, দুইবার ব্যবহার, পুরনো login। তারপর প্রতিটির উত্তর আপনার ধাপ।",text],
  ],
};
export default addLessons(lessons, more, extra);
