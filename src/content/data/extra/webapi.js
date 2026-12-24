const r = String.raw;
// Made by scripts/add-extra.py: a second example for the lesson with this number.
export default {
1: {
title: "The other side: call an API from C# · অন্য পাশ: C# থেকে API ডাকা",
en: "You have seen the door from the inside. Now stand outside. This small program starts an API and then calls it like a mobile app would. Watch the status code, the header and the JSON.",
bn: "দরজাটা ভেতর থেকে দেখেছেন। এবার বাইরে দাঁড়ান। এই ছোট program একটা API চালু করে, তারপর mobile app-এর মতো তাকে ডাকে। Status code, header আর JSON খেয়াল করুন।",
lang: "csharp",
code: r`using System.Net.Http.Json;

// ---- the server ----
var app = WebApplication.CreateBuilder(args).Build();
app.Urls.Add("http://127.0.0.1:5055");
var balances = new Dictionary<int, decimal> { [101] = 900 };
app.MapGet("/api/accounts/{id:int}", (int id) => balances.TryGetValue(id, out var b) ? Results.Ok(new Account(id, b)) : Results.NotFound());
app.MapPost("/api/accounts", (Account a) => { balances[a.Id] = a.Balance; return Results.Created($"/api/accounts/{a.Id}", a); });
await app.StartAsync();

// ---- the client: a mobile app, a website or another server does the same ----
using var http = new HttpClient { BaseAddress = new("http://127.0.0.1:5055") };

var good = await http.GetAsync("/api/accounts/101");
Console.WriteLine($"GET 101   -> {(int)good.StatusCode} {await good.Content.ReadAsStringAsync()}");

var missing = await http.GetAsync("/api/accounts/999");
Console.WriteLine($"GET 999   -> {(int)missing.StatusCode} success: {missing.IsSuccessStatusCode}");

var made = await http.PostAsJsonAsync("/api/accounts", new Account(102, 50));
Console.WriteLine($"POST      -> {(int)made.StatusCode} look at {made.Headers.Location}");

var account = await http.GetFromJsonAsync<Account>(made.Headers.Location);      // follow the address, get an object
Console.WriteLine($"GET new   -> {account!.Balance} taka");
await app.StopAsync();

public record Account(int Id, decimal Balance);`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"var good = await http.GetAsync(\"/api/accounts/101\");",
"Sends the request and waits for the answer. A 404 does not throw here. You look at the status yourself.",
"Request পাঠায়, উত্তরের অপেক্ষা করে। 404 হলে এখানে exception হয় না। Status নিজে দেখতে হয়।"
],
[
"await http.PostAsJsonAsync(\"/api/accounts\", new Account(102, 50));",
"Turns the object into JSON, sets the Content-Type header and sends a POST. Three jobs in one line.",
"Object-কে JSON বানায়, Content-Type header বসায়, POST পাঠায়। এক লাইনে তিন কাজ।"
],
[
"await http.GetFromJsonAsync<Account>(made.Headers.Location);",
"The server told us where the new thing lives. A good client uses that address and does not build one.",
"নতুন জিনিসটা কোথায় তা server বলেছে। ভালো client সেই address নেয়, নিজে বানায় না।"
]
],
},
2: {
title: "Tuples, switch, params and finally · Tuple, switch, params ও finally",
en: "Five more small things that you meet in every project. A tuple returns two answers without a class. A switch expression replaces a tower of ifs. finally always runs, also after an error.",
bn: "প্রতিটা project-এ আসে এমন আরও পাঁচটা ছোট জিনিস। Tuple class ছাড়াই দুটো উত্তর দেয়। Switch expression if-এর লম্বা সারি সরায়। finally সবসময় চলে, error হলেও।",
lang: "csharp",
code: r`var (min, max) = Range(7, 3, 9);                                     // tuple: two answers, taken apart at once
Console.WriteLine($"tuple:   {min} to {max}");
Console.WriteLine($"params:  {Sum()}, {Sum(5)}, {Sum(1, 2, 3)}");    // any number of values

foreach (object x in new object[] { 5, -2, "hi", new[] { 1, 2 }, 3.5 }) Console.Write(Describe(x) + " | ");
Console.WriteLine();

Console.WriteLine($"format:  {1234567.891:N2} | {0.256:P0} | {7:D3} | {new DateTime(2026, 12, 25):dd-MMM-yyyy} | [{"left",-8}] [{"right",8}]");

Console.WriteLine("result:  " + Divide(10, 0));
Console.WriteLine($$"""json:    { "name": "{{"Rahim"}}" }""");       // raw text: no \" needed

static (int Min, int Max) Range(params int[] n) => (n.Min(), n.Max());
static int Sum(params int[] n) => n.Sum();
static string Describe(object x) => x switch
{
    int n and > 0 => $"plus {n}",
    int => "minus or zero",
    string { Length: < 3 } s => $"short text {s}",
    int[] and [var first, ..] => $"list, starts with {first}",
    _ => "something else"
};
static string Divide(int a, int b)
{
    try { return (a / b).ToString(); }
    catch (DivideByZeroException) when (a == 10) { return "cannot divide by 0"; }
    finally { Console.WriteLine("finally: runs in any case"); }       // close files, unlock, stop a clock
}`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"static (int Min, int Max) Range(params int[] n) => (n.Min(), n.Max());",
"The names Min and Max belong to the answer. The caller can write r.Min or take it apart into two variables.",
"Min ও Max নাম উত্তরের অংশ। যে ডাকে সে r.Min লিখতে পারে, বা দুই variable-এ ভাগ করে নিতে পারে।"
],
[
"int n and > 0 => $\"plus {n}\",",
"Two questions in one line: is it an int, and is it more than 0? The first line that fits wins.",
"এক লাইনে দুই প্রশ্ন: এটা কি int, আর 0-এর বেশি? যে লাইন আগে মেলে সেটাই জেতে।"
],
[
"catch (DivideByZeroException) when (a == 10)",
"when adds a condition. If it is false, the error goes on as if this catch were not there.",
"when একটা শর্ত যোগ করে। শর্ত মিথ্যা হলে error চলে যায়, যেন এই catch নেই।"
],
[
"{1234567.891:N2}",
"After the colon comes the format: N2 is a number with commas and 2 digits, P0 is percent, D3 fills with zeros.",
"Colon-এর পরে format: N2 মানে comma-সহ 2 দশমিক, P0 শতাংশ, D3 সামনে শূন্য ভরে।"
]
],
},
3: {
title: "The same five actions, safe for many users · একই পাঁচ কাজ, অনেক user-এর জন্য নিরাপদ",
en: "The first example used a List. Two people adding at the same moment can break it. ConcurrentDictionary is made for that. Here the same CRUD stands in a minimal API, and 200 people add at once.",
bn: "প্রথম উদাহরণে List ছিল। একই মুহূর্তে দুজন যোগ করলে তা ভাঙতে পারে। ConcurrentDictionary সেজন্যই বানানো। এখানে একই CRUD minimal API-তে, আর 200 জন একসঙ্গে যোগ করে।",
lang: "csharp",
code: r`using System.Collections.Concurrent;

var app = WebApplication.CreateBuilder(args).Build();
var staff = new ConcurrentDictionary<int, Person>();
int last = 0;

var api = app.MapGroup("/api/staff");
api.MapGet("/", () => staff.Values.OrderBy(p => p.Id));
api.MapGet("/count", () => new { people = staff.Count, highestId = last });
api.MapGet("/{id:int}", (int id) => staff.TryGetValue(id, out var p) ? Results.Ok(p) : Results.NotFound());
api.MapPost("/", (NewPerson body) =>
{
    var p = new Person(Interlocked.Increment(ref last), body.Name, 1);       // two requests never get the same number
    staff[p.Id] = p;
    return Results.Created($"/api/staff/{p.Id}", p);
});
api.MapPut("/{id:int}", (int id, NewPerson body) =>
{
    if (!staff.TryGetValue(id, out var old)) return Results.NotFound();
    var changed = old with { Name = body.Name, Version = old.Version + 1 };
    return staff.TryUpdate(id, changed, old) ? Results.Ok(changed) : Results.Conflict();      // only if nobody was faster
});
api.MapDelete("/{id:int}", (int id) => staff.TryRemove(id, out _) ? Results.NoContent() : Results.NotFound());
app.Run();

public record NewPerson(string Name);
public record Person(int Id, string Name, int Version);`,
check: r`from dotnet_lab import *
u = "127.0.0.1:5000/api/staff"; J = " -H 'Content-Type: application/json' -d '{\"name\":\"%s\"}'"
site("200 people add at the same moment #! seq 200 | xargs -P 40 -I{} curl -s -o /dev/null " + u + J % "X" + "; curl -s " + u + "/count", "PUT /api/staff/7 #! curl -s -X PUT " + u + "/7" + J % "Salma", "DELETE /api/staff/7, two times #! curl -s -o /dev/null -w '(%{http_code}) ' -X DELETE " + u + "/7; curl -s -o /dev/null -w '(%{http_code})' -X DELETE " + u + "/7")`,
steps: [
[
"Interlocked.Increment(ref last)",
"Adds 1 and gives the new value as one step that nobody can interrupt. last++ is really three steps, and two threads can mix them.",
"1 যোগ করে নতুন মান দেয়, এক ধাপে, মাঝখানে কেউ ঢুকতে পারে না। last++ আসলে তিন ধাপ, দুই thread গুলিয়ে ফেলতে পারে।"
],
[
"staff.TryUpdate(id, changed, old)",
"Writes only if the value is still 'old'. This is the same idea as a version column in a database.",
"মানটা এখনো 'old' থাকলেই লেখে। Database-এর version column-এর একই ধারণা।"
],
[
"api.MapDelete(\"/{id:int}\", (int id) => staff.TryRemove(id, out _) ? Results.NoContent() : Results.NotFound());",
"_ means: I do not need the removed value.",
"_ মানে: যা মুছলাম সেই মান আমার লাগবে না।"
]
],
},
4: {
title: "A smoke test you can run after every deploy · প্রতি deploy-এর পর চালানোর smoke test",
en: "Clicking in Postman after each deploy is boring, and people skip it. Write a list once: address, expected number, a word that must be in the answer. The program checks all and shouts when one is wrong.",
bn: "প্রতি deploy-এর পর Postman-এ click করা একঘেয়ে, মানুষ বাদ দেয়। একবার তালিকা লিখুন: address, আশা করা নম্বর, উত্তরে থাকতেই হবে এমন শব্দ। Program সব দেখে, একটা ভুল হলে জানায়।",
lang: "csharp",
code: r`var app = WebApplication.CreateBuilder(args).Build();                    // the API to test (yours runs somewhere else)
app.Urls.Add("http://127.0.0.1:5056");
app.MapGet("/health", () => "Healthy");
app.MapGet("/api/rates", () => new { usd = 121.5 });
app.MapGet("/api/me", () => Results.Unauthorized());
await app.StartAsync();

Check[] checks =
[
    new("alive", "/health", 200, "Healthy"),
    new("rates come", "/api/rates", 200, "usd"),
    new("private page is closed", "/api/me", 401),
    new("unknown page", "/api/nothing", 404),
    new("a wrong hope, to see red", "/api/rates", 200, "euro"),
];
using var http = new HttpClient { BaseAddress = new(args.FirstOrDefault() ?? "http://127.0.0.1:5056"), Timeout = TimeSpan.FromSeconds(5) };
int bad = 0;
foreach (var c in checks)
{
    string problem = "";
    try
    {
        var answer = await http.GetAsync(c.Path);
        string body = await answer.Content.ReadAsStringAsync();
        if ((int)answer.StatusCode != c.Status) problem = $"got {(int)answer.StatusCode}, wanted {c.Status}";
        else if (!body.Contains(c.MustHave)) problem = $"'{c.MustHave}' is not in the answer";
    }
    catch (Exception e) when (e is HttpRequestException or TaskCanceledException) { problem = "no answer"; }
    if (problem != "") bad++;
    Console.WriteLine($"{(problem == "" ? "OK  " : "FAIL")} {c.Name} {problem}");
}
Console.WriteLine($"{checks.Length - bad} of {checks.Length} are fine");
// return bad == 0 ? 0 : 1;        in CI: any number but 0 stops the pipeline

record Check(string Name, string Path, int Status, string MustHave = "");`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"new(\"private page is closed\", \"/api/me\", 401),",
"Test also what must NOT work. An open private page is worse than a broken one.",
"যা চলা উচিত নয় সেটাও test করুন। খোলা private page ভাঙা page-এর চেয়েও খারাপ।"
],
[
"catch (Exception e) when (e is HttpRequestException or TaskCanceledException)",
"The first comes when nobody answers, the second when the 5 seconds are over.",
"প্রথমটা আসে কেউ উত্তর না দিলে, দ্বিতীয়টা 5 সেকেন্ড পেরোলে।"
],
[
"args.FirstOrDefault() ?? \"http://127.0.0.1:5056\"",
"The address comes from the command line, so the same program tests your computer and the live server.",
"Address আসে command line থেকে, তাই একই program নিজের computer ও live server দুটোই test করে।"
]
],
},
5: {
title: "required, init and record struct · required, init ও record struct",
en: "A record is one of a family. init lets you set a value only while making the object. required says the caller must not forget it. A record struct is a tiny value like money, copied and never null.",
bn: "Record একটা পরিবারের সদস্য। init দিলে মান শুধু object বানানোর সময় বসানো যায়। required বলে ভুলে যাওয়া চলবে না। Record struct হলো টাকার মতো ছোট মান, copy হয়, কখনো null নয়।",
lang: "csharp",
code: r`var rahim = new Customer { Name = "  Rahim ", Phone = "01711" };
Console.WriteLine($"trimmed:   [{rahim.Name}]");
// rahim.Name = "X";                   error: init is only for the birth of the object
// new Customer { Name = "X" };        error: Phone is required

var a = new Money(100, "BDT"); var b = a with { Amount = 50 };
Console.WriteLine($"add:       {a + b}");
try { _ = a + new Money(1, "USD"); } catch (InvalidOperationException e) { Console.WriteLine("mix:       " + e.Message); }
try { _ = new Money(-5, "BDT"); } catch (ArgumentException e) { Console.WriteLine("negative:  " + e.Message); }

var set = new HashSet<Email> { new("Rahim@Mail.com"), new("rahim@mail.com ") };      // equal by value, so only one stays
Console.WriteLine($"emails:    {set.Count} -> {set.First()}");
Console.WriteLine($"default:   {default(Money)}");                                    // a struct is never null, it is 'empty'

public class Customer
{
    public required string Name { get; init => field = value.Trim(); }               // C# 14: field = the hidden variable
    public required string Phone { get; init; }
}
public readonly record struct Money(decimal Amount, string Currency)
{
    public decimal Amount { get; init; } = Amount >= 0 ? Amount : throw new ArgumentException("Money cannot be negative");
    public static Money operator +(Money x, Money y) => x.Currency == y.Currency ? x with { Amount = x.Amount + y.Amount } : throw new InvalidOperationException($"{x.Currency} and {y.Currency} do not mix");
}
public record Email(string Text) { public string Text { get; init; } = Text.Trim().ToLowerInvariant(); public override string ToString() => Text; }`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"public required string Name { get; init => field = value.Trim(); }",
"The value is cleaned once, at the start. After that no one can change it, so it stays clean.",
"শুরুতে একবার পরিষ্কার হয়। তারপর কেউ বদলাতে পারে না, তাই পরিষ্কারই থাকে।"
],
[
"public static Money operator +(Money x, Money y)",
"Your own type can use +. Now nobody can add dollars to taka by mistake, which plain decimals allow.",
"নিজের type-এ + ব্যবহার করা যায়। এখন ভুলে dollar আর taka যোগ করা যায় না, সাধারণ decimal-এ যেত।"
],
[
"var set = new HashSet<Email>",
"Both emails become the same small text, and records compare by value. So the set holds one.",
"দুটো email একই ছোট হাতের লেখা হয়, আর record মান দিয়ে মেলায়। তাই set-এ একটাই থাকে।"
]
],
},
6: {
title: "Enums, your own converter, and different shapes · Enum, নিজের converter, আর আলাদা চেহারা",
en: "Three JSON problems from real work: an enum that goes out as 2, a date that must be 25/12/2026, and a list with two kinds of things in it. Each has a short answer.",
bn: "আসল কাজের তিন JSON সমস্যা: enum বের হয় 2 হিসেবে, তারিখ চাই 25/12/2026, আর এক list-এ দুই রকম জিনিস। প্রতিটার ছোট সমাধান আছে।",
lang: "csharp",
code: r`using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)       // Web = camelCase, like ASP.NET Core
{
    Converters = { new JsonStringEnumConverter(), new BdDate() },
    UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow           // an unknown field is an error, not silence
};
Payment[] list = [new CardPayment(500, "4417"), new BkashPayment(200, "017****00") { Status = Status.Done, Day = new(2026, 12, 25) }];
string json = JsonSerializer.Serialize(list, options);
Console.WriteLine(json);

var back = JsonSerializer.Deserialize<Payment[]>(json, options)!;
Console.WriteLine("back:  " + string.Join(", ", back.Select(p => p.GetType().Name)));

try { JsonSerializer.Deserialize<Payment>("""{ "kind": "bkash", "amount": 5, "phone": "017", "ammount": 9 }""", options); }
catch (JsonException e) { Console.WriteLine("typo:  " + e.Message.Split('.')[0]); }

public enum Status { New, Done, Failed }

[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]                  // writes and reads "kind"
[JsonDerivedType(typeof(CardPayment), "card"), JsonDerivedType(typeof(BkashPayment), "bkash")]
public abstract record Payment(decimal Amount) { public Status Status { get; init; } public DateOnly Day { get; init; } = new(2026, 1, 1); }
public record CardPayment(decimal Amount, string LastFour) : Payment(Amount);
public record BkashPayment(decimal Amount, string Phone) : Payment(Amount);

public class BdDate : JsonConverter<DateOnly>
{
    const string F = "dd/MM/yyyy";
    public override DateOnly Read(ref Utf8JsonReader r, Type t, JsonSerializerOptions o) => DateOnly.ParseExact(r.GetString()!, F, CultureInfo.InvariantCulture);
    public override void Write(Utf8JsonWriter w, DateOnly d, JsonSerializerOptions o) => w.WriteStringValue(d.ToString(F, CultureInfo.InvariantCulture));
}
// in a web app:  builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new BdDate()));`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"new JsonStringEnumConverter()",
"\"Done\" says more than 1. And if you add a value in the middle of the enum later, old clients do not read a wrong one.",
"\"Done\" কথাটা 1-এর চেয়ে বেশি বোঝায়। পরে enum-এর মাঝে মান যোগ করলেও পুরোনো client ভুল পড়ে না।"
],
[
"[JsonDerivedType(typeof(CardPayment), \"card\"), JsonDerivedType(typeof(BkashPayment), \"bkash\")]",
"Only the types in this list can be made from JSON. That is important: an attacker cannot ask for any class he likes.",
"শুধু এই তালিকার type-ই JSON থেকে বানানো যায়। এটা জরুরি: আক্রমণকারী ইচ্ছামতো class চাইতে পারে না।"
],
[
"UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow",
"Somebody wrote 'ammount'. Normally .NET ignores it and the amount is quietly wrong. Now the caller hears about it.",
"কেউ 'ammount' লিখেছে। সাধারণত .NET চুপ থাকে, amount ভুল হয়ে যায়। এখন যে পাঠায় সে জানতে পারে।"
]
],
},
7: {
title: "One feature through all four layers · চার স্তর পেরিয়ে এক feature",
en: "The commands made the folders. Here is what lands in them. Follow 'give a raise' from the address down to the store and back. Each part could live in its own project without any change.",
bn: "Command-গুলো folder বানিয়েছে। ভেতরে কী যায় তা এখানে। 'বেতন বাড়ানো' অনুসরণ করুন, address থেকে store পর্যন্ত, আবার ফেরত। প্রতিটা অংশ না বদলেই নিজের project-এ যেতে পারে।",
lang: "csharp",
code: r`using Ems.Application; using Ems.Domain; using Ems.Infrastructure;

var builder = WebApplication.CreateBuilder(args);                                  // ===== Ems.Api: HTTP only =====
builder.Services.AddSingleton<IEmployeeRepository, MemoryEmployees>().AddScoped<GiveRaise>();
var app = builder.Build();
app.MapPost("/employees/{id:int}/raise/{percent:int}", (int id, int percent, GiveRaise work) => work.Run(id, percent) switch
{
    { Error: null } ok => Results.Ok(new { ok.Salary }),
    { Error: "not found" } => Results.NotFound(),
    var no => Results.Conflict(new { no.Error })
});
app.Run();

namespace Ems.Domain                                                               // ===== rules. Knows nobody =====
{
    public class Employee(int id, string name, decimal salary)
    {
        public int Id => id; public string Name => name; public decimal Salary { get; private set; } = salary;
        public string? Raise(int percent)
        {
            if (percent is < 1 or > 20) return "a raise is 1 to 20 percent";
            Salary += Salary * percent / 100;
            return null;
        }
    }
}
namespace Ems.Application                                                          // ===== steps and promises. Knows Domain =====
{
    using Ems.Domain;
    public interface IEmployeeRepository { Employee? Find(int id); void Save(Employee e); }
    public record RaiseResult(decimal Salary, string? Error);
    public class GiveRaise(IEmployeeRepository people)
    {
        public RaiseResult Run(int id, int percent)
        {
            if (people.Find(id) is not { } e) return new(0, "not found");
            if (e.Raise(percent) is { } problem) return new(e.Salary, problem);
            people.Save(e);
            return new(e.Salary, null);
        }
    }
}
namespace Ems.Infrastructure                                                       // ===== tools. Knows Application =====
{
    using Ems.Application; using Ems.Domain;
    public class MemoryEmployees : IEmployeeRepository
    {
        readonly Dictionary<int, Employee> rows = new() { [1] = new(1, "Rahim", 50000) };
        public Employee? Find(int id) => rows.GetValueOrDefault(id);
        public void Save(Employee e) => rows[e.Id] = e;                            // later: Dapper or EF Core, nothing else changes
    }
}`,
check: r`from dotnet_lab import *
P = "curl -s -w ' (%{http_code})' -X POST 127.0.0.1:5000/employees/"
site("POST /employees/1/raise/10 #! " + P + "1/raise/10", "POST /employees/1/raise/90 #! " + P + "1/raise/90", "POST /employees/7/raise/10 #! " + P + "7/raise/10")`,
steps: [
[
"public string? Raise(int percent)",
"The rule about 20 percent lives in the employee. The API, a batch job and a test all meet the same rule.",
"20 শতাংশের নিয়ম employee-র ভেতরেই। API, batch job আর test সবাই একই নিয়ম পায়।"
],
[
"public class GiveRaise(IEmployeeRepository people)",
"One class for one job of the user. Its name is a verb. New people understand the folder by reading the file names.",
"User-এর এক কাজের জন্য এক class। নামটা একটা কাজ। নতুন লোক file-এর নাম পড়েই folder বোঝে।"
],
[
"{ Error: \"not found\" } => Results.NotFound(),",
"Only this place translates words of the business into HTTP numbers.",
"শুধু এই জায়গায় ব্যবসার কথা HTTP নম্বরে অনুবাদ হয়।"
]
],
},
8: {
title: "After the scaffold: add your own code safely · Scaffold-এর পর: নিরাপদে নিজের code যোগ",
en: "The scaffold command writes files. Next month the table changes, you run it again, and everything you typed into those files is gone. So never touch them. Put your own part into a second file with the word partial.",
bn: "Scaffold command file লেখে। আগামী মাসে table বদলাল, আবার চালালেন, আর ওই file-এ যা লিখেছিলেন সব মুছে গেল। তাই ওগুলো ছোঁবেন না। নিজের অংশ partial শব্দ দিয়ে দ্বিতীয় file-এ রাখুন।",
lang: "csharp",
code: r`using Microsoft.EntityFrameworkCore;

using var db = new BankContext(); db.Database.OpenConnection();
db.Database.ExecuteSqlRaw("CREATE TABLE Loans (LoanId INTEGER PRIMARY KEY, CustName TEXT, Amount INTEGER, Paid INTEGER, IsClosed INTEGER); INSERT INTO Loans VALUES (1,'Rahim',1000,400,0),(2,'Salma',500,500,1)");
foreach (var l in db.Loans) Console.WriteLine($"{l.CustName}: {l.Left} left, late fee {l.LateFee(3)}");
Console.WriteLine($"with closed ones: {db.Loans.IgnoreQueryFilters().Count()}");

// ===== Models/Loan.cs         written by scaffold. DO NOT EDIT =====
public partial class Loan
{
    public int LoanId { get; set; }
    public string? CustName { get; set; }
    public int Amount { get; set; }
    public int Paid { get; set; }
    public bool IsClosed { get; set; }
}
// ===== Models/BankContext.cs  written by scaffold. DO NOT EDIT =====
public partial class BankContext : DbContext
{
    public virtual DbSet<Loan> Loans { get; set; }
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=:memory:");
    protected override void OnModelCreating(ModelBuilder b) { b.Entity<Loan>().ToTable("Loans").HasKey(l => l.LoanId); OnModelCreatingPartial(b); }
    partial void OnModelCreatingPartial(ModelBuilder b);                      // an empty place, left for you
}

// ===== Models/Loan.Mine.cs    yours. Scaffold never touches it =====
public partial class Loan
{
    public int Left => Amount - Paid;                                         // no setter: EF Core does not look for a column
    public int LateFee(int days) => IsClosed ? 0 : Left * days / 100;
}
public partial class BankContext
{
    partial void OnModelCreatingPartial(ModelBuilder b) => b.Entity<Loan>().HasQueryFilter(l => !l.IsClosed);
}
/*  run it again after a table changed:
    dotnet ef dbcontext scaffold "Name=ConnectionStrings:Db" Microsoft.EntityFrameworkCore.SqlServer -o Models -c BankContext --force --no-onconfiguring -t Loans -t Customers      */`,
check: r`from dotnet_lab import *
console(packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))`,
steps: [
[
"public partial class Loan",
"partial means: this class is written in more than one file. The compiler puts the pieces together.",
"partial মানে: এই class একাধিক file-এ লেখা। Compiler টুকরোগুলো জোড়ে।"
],
[
"partial void OnModelCreatingPartial(ModelBuilder b);",
"The scaffold leaves this door open on purpose. Fill it in your own file, and your settings survive.",
"Scaffold ইচ্ছা করেই এই দরজা খোলা রাখে। নিজের file-এ ভরুন, আপনার setting টিকে যাবে।"
],
[
"--force --no-onconfiguring",
"--force writes over the old files. --no-onconfiguring keeps the connection string, with its password, out of the code.",
"--force পুরোনো file-এর উপর লেখে। --no-onconfiguring password-সহ connection string code-এর বাইরে রাখে।"
]
],
},
9: {
title: "A search with optional filters · ইচ্ছামতো filter-সহ search",
en: "The user may fill in the name, the branch, both or nothing. Do not write four queries. Build the WHERE from fixed pieces, and send the values as parameters. The user's text never becomes part of the SQL.",
bn: "User নাম, branch, দুটোই বা কিছুই না দিতে পারে। চারটা query লিখবেন না। স্থির টুকরো দিয়ে WHERE বানান, মান পাঠান parameter হিসেবে। User-এর লেখা কখনো SQL-এর অংশ হয় না।",
lang: "csharp",
code: r`using Dapper;
using Microsoft.Data.Sqlite;

using var db = new SqliteConnection("Data Source=:memory:"); db.Open();
db.Execute("CREATE TABLE Staff (Id INTEGER PRIMARY KEY, Name TEXT, Branch TEXT, Salary INTEGER)");
db.Execute("INSERT INTO Staff (Name, Branch, Salary) VALUES (@Name, @Branch, @Salary)", new[]      // a list: runs once for each
{
    new { Name = "Rahim", Branch = "Dhaka", Salary = 50 }, new { Name = "Rahima", Branch = "Khulna", Salary = 70 }, new { Name = "Salma", Branch = "Dhaka", Salary = 90 }
});

Show("nothing", Search(new()));
Show("name", Search(new("Rahi")));
Show("name + branch", Search(new("Rahi", "Dhaka")));
Show("sort by salary", Search(new(Sort: "salary")));
Show("bad sort", Search(new(Sort: "1; DROP TABLE Staff")));
Show("evil name", Search(new("' OR 1=1 --")));

List<Row> Search(Filter f)
{
    var where = new List<string>(); var p = new DynamicParameters();
    if (!string.IsNullOrWhiteSpace(f.Name)) { where.Add("Name LIKE @name"); p.Add("name", f.Name + "%"); }
    if (f.Branch is not null) { where.Add("Branch = @branch"); p.Add("branch", f.Branch); }
    if (f.MinSalary is not null) { where.Add("Salary >= @min"); p.Add("min", f.MinSalary); }

    string order = f.Sort switch { "salary" => "Salary DESC", _ => "Name" };            // a column name cannot be a parameter: choose from a list
    string sql = "SELECT Name, Branch, Salary FROM Staff" + (where.Count > 0 ? " WHERE " + string.Join(" AND ", where) : "") + $" ORDER BY {order}, Id LIMIT @take OFFSET @skip";
    p.Add("take", 20); p.Add("skip", (f.Page - 1) * 20);
    return db.Query<Row>(sql, p).AsList();
}
static void Show(string what, List<Row> rows) => Console.WriteLine($"{what,-15} {string.Join(", ", rows.Select(r => r.Name))}");

record Filter(string? Name = null, string? Branch = null, int? MinSalary = null, string? Sort = null, int Page = 1);
class Row { public string Name { get; set; } = ""; public string Branch { get; set; } = ""; public int Salary { get; set; } }`,
check: r`from dotnet_lab import *
console(packages=("Dapper@2.1.100", "Microsoft.Data.Sqlite@10.0.16"))`,
steps: [
[
"where.Add(\"Name LIKE @name\"); p.Add(\"name\", f.Name + \"%\");",
"Two lists grow side by side: the fixed SQL piece and the value. The value goes to the database on its own road.",
"দুটো তালিকা পাশাপাশি বাড়ে: স্থির SQL টুকরো আর মান। মান আলাদা পথে database-এ যায়।"
],
[
"string order = f.Sort switch { \"salary\" => \"Salary DESC\", _ => \"Name\" };",
"The user only picks a word. What goes into the SQL is always text that you wrote. The DROP TABLE did nothing.",
"User শুধু একটা শব্দ বাছে। SQL-এ যায় সবসময় আপনার লেখা। DROP TABLE কিছুই করতে পারেনি।"
],
[
"db.Execute(\"INSERT INTO Staff (Name, Branch, Salary) VALUES (@Name, @Branch, @Salary)\", new[]",
"Give Dapper a list, and it runs the command for each item. For thousands of rows use SqlBulkCopy.",
"Dapper-কে list দিলে প্রতিটার জন্য command চালায়। হাজার হাজার row হলে SqlBulkCopy নিন।"
]
],
},
10: {
title: "Send a whole list to a procedure (TVP) · Procedure-এ পুরো list পাঠানো (TVP)",
en: "You want to raise the salary of 50 people. Do not call the procedure 50 times. SQL Server can take a small table as a parameter: a table-valued parameter. One call, one transaction.",
bn: "50 জনের বেতন বাড়াবেন। Procedure 50 বার ডাকবেন না। SQL Server ছোট একটা table parameter হিসেবে নিতে পারে: table-valued parameter। এক ডাক, এক transaction।",
lang: "csharp",
code: r`using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;

await using var db = new SqlConnection(Environment.GetEnvironmentVariable("ConnectionStrings__Db"));

var raises = new DataTable();                                           // the same columns, in the same order, as the type
raises.Columns.Add("EmployeeId", typeof(int));
raises.Columns.Add("Percent", typeof(decimal));
raises.Rows.Add(1, 10m); raises.Rows.Add(2, 5m); raises.Rows.Add(99, 5m);      // 99 does not exist

var changed = await db.QueryAsync<Changed>("dbo.RaiseMany", new { raises = raises.AsTableValuedParameter("dbo.RaiseList") }, commandType: CommandType.StoredProcedure);
foreach (var c in changed) Console.WriteLine($"{c.FullName}: {c.OldSalary:0} -> {c.NewSalary:0}");

try { raises.Rows.Add(1, 90m); await db.ExecuteAsync("dbo.RaiseMany", new { raises = raises.AsTableValuedParameter("dbo.RaiseList") }, commandType: CommandType.StoredProcedure); }
catch (SqlException e) { Console.WriteLine($"refused, number {e.Number}: {(e.Number == 50010 ? e.Message : "the same person is two times in the list")}"); }

class Changed { public string FullName { get; set; } = ""; public decimal OldSalary { get; set; } public decimal NewSalary { get; set; } }
// === setup.sql
CREATE TABLE Employees (Id INT PRIMARY KEY, FullName NVARCHAR(50), Salary DECIMAL(10,2));
INSERT INTO Employees VALUES (1, 'Rahim', 50000), (2, 'Salma', 60000), (3, 'Karim', 40000);
GO
CREATE TYPE dbo.RaiseList AS TABLE (EmployeeId INT PRIMARY KEY, [Percent] DECIMAL(5,2) NOT NULL);
GO
CREATE PROCEDURE dbo.RaiseMany @raises dbo.RaiseList READONLY AS
BEGIN
  SET NOCOUNT, XACT_ABORT ON;
  IF EXISTS (SELECT 1 FROM @raises WHERE [Percent] NOT BETWEEN 1 AND 20) THROW 50010, 'A raise is 1 to 20 percent', 1;
  UPDATE e SET Salary = e.Salary * (1 + r.[Percent] / 100)
  OUTPUT inserted.FullName, deleted.Salary AS OldSalary, inserted.Salary AS NewSalary      -- before and after, for each changed row
  FROM Employees e JOIN @raises r ON r.EmployeeId = e.Id;
END
GO`,
check: r`from dotnet_lab import *
import dotnet_lab as L
setup_sql(); f = split(pathlib.Path(os.environ["LESSON"]).read_text(), "Program.cs")
q = pathlib.Path("/tmp/dotnet-lab/P.cs"); q.write_text(f["Program.cs"]); os.environ["LESSON"] = str(q); L.env.update(SQL)
console(packages=("Dapper@2.1.100", "Microsoft.Data.SqlClient@8.0.0"))`,
steps: [
[
"CREATE TYPE dbo.RaiseList AS TABLE (EmployeeId INT PRIMARY KEY, [Percent] DECIMAL(5,2) NOT NULL);",
"First tell SQL Server what the small table looks like. The primary key refuses the same person twice.",
"আগে SQL Server-কে বলুন ছোট table দেখতে কেমন। Primary key একই মানুষকে দুইবার নেয় না।"
],
[
"raises.AsTableValuedParameter(\"dbo.RaiseList\")",
"Dapper sends the DataTable as this type. The columns must be in the same order.",
"Dapper DataTable-কে এই type হিসেবে পাঠায়। Column একই ক্রমে থাকতে হবে।"
],
[
"OUTPUT inserted.FullName, deleted.Salary AS OldSalary, inserted.Salary AS NewSalary",
"In an UPDATE 'deleted' is the row before and 'inserted' the row after. You need no second SELECT.",
"UPDATE-এ 'deleted' মানে আগের row, 'inserted' মানে পরের row। দ্বিতীয় SELECT লাগে না।"
]
],
},
11: {
title: "One bill with many lines from one query · এক query থেকে অনেক লাইনের bill",
en: "A join repeats the bill for every line. You want one Bill object with a list inside. Keep a dictionary: the first time you see a bill you store it, after that you only add lines.",
bn: "Join প্রতি লাইনের জন্য bill বারবার দেয়। আপনি চান ভেতরে list-সহ একটা Bill object। একটা dictionary রাখুন: bill প্রথমবার দেখলে রাখুন, পরে শুধু লাইন যোগ করুন।",
lang: "csharp",
code: r`using Dapper;
using Microsoft.Data.Sqlite;

using var db = new SqliteConnection("Data Source=:memory:"); db.Open();
db.Execute("""
    CREATE TABLE Bills (Id INTEGER PRIMARY KEY, Customer TEXT);
    CREATE TABLE Lines (Id INTEGER PRIMARY KEY, BillId INTEGER, Product TEXT, Price INTEGER);
    INSERT INTO Bills VALUES (1,'Rahim'), (2,'Salma'), (3,'Karim');
    INSERT INTO Lines (BillId, Product, Price) VALUES (1,'Pen',10), (1,'Bag',900), (2,'Khata',60);
    """);

// 1. one query, the dictionary puts it together
var bills = new Dictionary<int, Bill>();
db.Query<Bill, Line, Bill>("SELECT b.Id, b.Customer, l.Id, l.Product, l.Price FROM Bills b LEFT JOIN Lines l ON l.BillId = b.Id ORDER BY b.Id",
    (row, line) =>
    {
        if (!bills.TryGetValue(row.Id, out var bill)) bills[row.Id] = bill = row;       // seen for the first time
        if (line is not null) bill.Lines.Add(line);                                     // null: a bill without lines
        return bill;
    }, splitOn: "Id");
foreach (var b in bills.Values) Console.WriteLine($"{b.Customer}: {b.Lines.Count} lines, {b.Lines.Sum(l => l.Price)}");

// 2. two queries in one trip. Better when the bill has many columns: they are not sent again and again
using var both = db.QueryMultiple("SELECT Id, Customer FROM Bills WHERE Id IN @ids; SELECT Id, BillId, Product, Price FROM Lines WHERE BillId IN @ids", new { ids = new[] { 1, 2 } });
var heads = both.Read<Bill>().ToList(); var lines = both.Read<Line>().ToLookup(l => l.BillId);
foreach (var b in heads) b.Lines.AddRange(lines[b.Id]);
Console.WriteLine("two results: " + string.Join(", ", heads.Select(b => $"{b.Customer} has {string.Join("+", b.Lines.Select(l => l.Product))}")));

class Bill { public int Id { get; set; } public string Customer { get; set; } = ""; public List<Line> Lines { get; } = []; }
class Line { public int Id { get; set; } public int BillId { get; set; } public string Product { get; set; } = ""; public int Price { get; set; } }`,
check: r`from dotnet_lab import *
console(packages=("Dapper@2.1.100", "Microsoft.Data.Sqlite@10.0.16"))`,
steps: [
[
"if (!bills.TryGetValue(row.Id, out var bill)) bills[row.Id] = bill = row;",
"Rahim comes two times, once for the pen and once for the bag. Only the first Bill object is kept.",
"Rahim দুইবার আসে, একবার pen আর একবার bag-এর জন্য। শুধু প্রথম Bill object রাখা হয়।"
],
[
"LEFT JOIN Lines l ON l.BillId = b.Id",
"LEFT keeps Karim, who has no lines. A plain JOIN would forget him.",
"LEFT Karim-কে রাখে, যার কোনো লাইন নেই। সাধারণ JOIN তাকে ভুলে যেত।"
],
[
"both.Read<Line>().ToLookup(l => l.BillId);",
"A lookup is a dictionary of lists. An unknown key gives an empty list and no error.",
"Lookup হলো list-এর dictionary। অজানা key দিলে error নয়, খালি list আসে।"
]
],
},
12: {
title: "Wrap every answer by itself · প্রতিটা উত্তর নিজে থেকেই মোড়ানো",
en: "If each endpoint must remember to write ApiResponse.Good(...), one day somebody forgets. Let a filter on the group do it. The endpoints return plain data, and the box appears by itself.",
bn: "প্রতি endpoint-কে যদি ApiResponse.Good(...) মনে রেখে লিখতে হয়, একদিন কেউ ভুলবে। Group-এর একটা filter-কে দিন। Endpoint সাধারণ data দেয়, বাক্সটা নিজে থেকেই আসে।",
lang: "csharp",
code: r`var app = WebApplication.CreateBuilder(args).Build();
var api = app.MapGroup("/api").AddEndpointFilter<Boxed>();              // once, for all addresses below
api.MapGet("/rate", () => 121.5m);
api.MapGet("/staff", () => new[] { "Rahim", "Salma" });
api.MapGet("/staff/{id:int}", (int id) => id == 1 ? Results.Ok("Rahim") : Results.NotFound("No such person"));
api.MapDelete("/staff/{id:int}", (int id) => Results.NoContent());
app.MapGet("/raw", () => "not in the group, so no box");
app.Run();

public class Boxed : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext c, EndpointFilterDelegate next)
    {
        object? answer = await next(c);
        int status = (answer as IStatusCodeHttpResult)?.StatusCode ?? 200;
        object? data = answer is IValueHttpResult v ? v.Value : answer is IResult ? null : answer;
        if (status == 204) return answer;                                                       // 204 must have no body
        return status < 400
            ? Results.Json(new Box(true, data, null, c.HttpContext.TraceIdentifier), statusCode: status)
            : Results.Json(new Box(false, null, data?.ToString() ?? "Error", c.HttpContext.TraceIdentifier), statusCode: status);
    }
}
public record Box(bool Success, object? Data, string? Error, string RequestId);`,
check: r`from dotnet_lab import *
c = "curl -s -w ' (%{http_code})' 127.0.0.1:5000"; g = " | sed -E 's/requestId\":\"[^\"]*/requestId\":\".../'"
site(*[f"GET {p} #! {c}{p}{g}" for p in ("/api/rate", "/api/staff", "/api/staff/9", "/raw")], "DELETE /api/staff/1 #! " + c + "/api/staff/1 -X DELETE")`,
steps: [
[
"var api = app.MapGroup(\"/api\").AddEndpointFilter<Boxed>();",
"A filter on a group works for every endpoint in it, also the one you add next year.",
"Group-এর filter ভেতরের সব endpoint-এ কাজ করে, আগামী বছর যেটা যোগ করবেন সেটাতেও।"
],
[
"answer is IValueHttpResult v ? v.Value",
"Results.Ok(\"Rahim\") is a wrapper. Here we look inside and take the real value out.",
"Results.Ok(\"Rahim\") একটা মোড়ক। এখানে ভেতরে দেখে আসল মানটা বের করি।"
],
[
"if (status == 204) return answer;",
"204 means 'nothing to say'. A body there breaks some clients.",
"204 মানে 'বলার কিছু নেই'। সেখানে body দিলে কিছু client ভেঙে যায়।"
]
],
},
13: {
title: "Errors without exceptions: the Result type · Exception ছাড়া error: Result type",
en: "An exception is for surprises: the database is gone. 'Not enough money' is no surprise, it happens a hundred times a day. For such answers return a Result: either a value or an error with a code.",
bn: "Exception হলো চমকের জন্য: database নেই। 'যথেষ্ট টাকা নেই' চমক নয়, দিনে একশোবার হয়। এমন উত্তরের জন্য Result ফেরত দিন: হয় মান, নয় code-সহ error।",
lang: "csharp",
code: r`var app = WebApplication.CreateBuilder(args).Build();
var bank = new Bank();
app.MapPost("/send/{from}/{to}/{amount:int}", (string from, string to, int amount) => bank.Send(from, to, amount).ToHttp());
app.Run();

public record Error(string Code, string Text, int Status)
{
    public static Error NotFound(string what) => new("not_found", what + " does not exist", 404);
    public static readonly Error NoMoney = new("no_money", "Not enough money", 409);
    public static readonly Error BadAmount = new("bad_amount", "The amount must be more than 0", 400);
}
public readonly record struct Result<T>(T? Value, Error? Error)
{
    public static implicit operator Result<T>(T value) => new(value, null);         // return 5;            works
    public static implicit operator Result<T>(Error e) => new(default, e);          // return Error.NoMoney; works
    public Result<U> Then<U>(Func<T, Result<U>> next) => Error is null ? next(Value!) : Error;      // go on only when all is fine
}
public static class ResultHttp                                                      // the only place that knows HTTP
{
    public static IResult ToHttp<T>(this Result<T> r) => r.Error is { } e
        ? Results.Problem(title: e.Text, statusCode: e.Status, extensions: new Dictionary<string, object?> { ["code"] = e.Code })
        : Results.Ok(r.Value);
}
public class Bank
{
    readonly Dictionary<string, int> balance = new() { ["rahim"] = 500, ["salma"] = 0 };
    Result<string> Find(string name) => balance.ContainsKey(name) ? name : Error.NotFound(name);
    Result<int> Take(string name, int amount) => balance[name] < amount ? Error.NoMoney : balance[name] -= amount;

    public Result<string> Send(string from, string to, int amount)
    {
        if (amount <= 0) return Error.BadAmount;
        return Find(from).Then(_ => Find(to)).Then(_ => Take(from, amount)).Then<string>(left => { balance[to] += amount; return $"sent, {left} left"; });
    }
}`,
check: r`from dotnet_lab import *
P = "curl -s -w ' (%{http_code})' -X POST 127.0.0.1:5000/send/"; g = " | sed -E 's/\"type\":\"[^\"]*\",//; s/,\"traceId\":\"[^\"]*\"//'"
site(*[f"POST /send/{x} #! {P}{x}{g}" for x in ("rahim/salma/200", "rahim/salma/900", "rahim/nobody/50", "rahim/salma/0")])`,
steps: [
[
"public static implicit operator Result<T>(Error e) => new(default, e);",
"Because of this line you simply write return Error.NoMoney. C# puts it into the Result for you.",
"এই লাইনের জন্য শুধু return Error.NoMoney লিখলেই হয়। C# নিজে তাকে Result-এ ভরে।"
],
[
"Find(from).Then(_ => Find(to)).Then(_ => Take(from, amount))",
"A railway: each step runs only when the one before was fine. The first error rides to the end.",
"রেললাইনের মতো: আগেরটা ঠিক হলে তবেই পরের ধাপ চলে। প্রথম error সোজা শেষে পৌঁছায়।"
],
[
"[\"code\"] = e.Code",
"The phone app looks at the code and shows its own text in Bangla. A text may change, a code must not.",
"Phone app code দেখে নিজের বাংলা লেখা দেখায়। লেখা বদলাতে পারে, code নয়।"
]
],
},
14: {
title: "Rules for lists, conditions, and a test for them · List-এর নিয়ম, শর্ত, আর তার test",
en: "Real forms have lists inside and rules that depend on other fields: 'a loan over 100,000 needs a guarantor'. FluentValidation reads like a sentence, and you can test it without a server.",
bn: "আসল form-এ ভেতরে list থাকে, আর নিয়ম অন্য field-এর উপর নির্ভর করে: '100,000-এর বেশি loan-এ guarantor লাগে'। FluentValidation বাক্যের মতো পড়া যায়, server ছাড়াই test হয়।",
lang: "csharp",
code: r`using FluentValidation;
using FluentValidation.TestHelper;

var v = new OrderValidator();
var bad = new Order("", 150_000, null, "home", null, [new("Pen", 0), new("", 5), new("Pen", 2)]);
foreach (var e in v.Validate(bad).Errors) Console.WriteLine($"{e.PropertyName,-18} {e.ErrorMessage}");

// a test, without a server
v.TestValidate(bad with { Guarantor = "Karim" }).ShouldNotHaveValidationErrorFor(o => o.Guarantor);
v.TestValidate(bad with { Amount = 5 }).ShouldNotHaveValidationErrorFor(o => o.Guarantor);
Console.WriteLine("tests: fine");

public record Order(string Name, decimal Amount, string? Guarantor, string Delivery, string? Address, List<Item> Items);
public record Item(string Product, int Quantity);

public class OrderValidator : AbstractValidator<Order>
{
    public OrderValidator()
    {
        RuleFor(o => o.Name).Cascade(CascadeMode.Stop).NotEmpty().MinimumLength(3);          // Stop: one message for each field
        When(o => o.Amount > 100_000, () => RuleFor(o => o.Guarantor).NotEmpty().WithMessage("Over 100,000 a guarantor is needed"));
        RuleFor(o => o.Address).NotEmpty().When(o => o.Delivery == "home").WithMessage("Where should we bring it?");

        RuleFor(o => o.Items).NotEmpty()
            .Must(items => items.Select(i => i.Product).Distinct().Count() == items.Count).WithMessage("The same product is in the list two times");
        RuleForEach(o => o.Items).SetValidator(new ItemValidator());                          // the child has its own rules
    }
}
public class ItemValidator : AbstractValidator<Item>
{
    public ItemValidator() { RuleFor(i => i.Product).NotEmpty(); RuleFor(i => i.Quantity).InclusiveBetween(1, 100); }
}`,
check: r`from dotnet_lab import *
console(packages=("FluentValidation.DependencyInjectionExtensions@12.2.0",))`,
steps: [
[
"RuleFor(o => o.Name).Cascade(CascadeMode.Stop).NotEmpty().MinimumLength(3);",
"Without Stop an empty name gives two messages: 'must not be empty' and 'at least 3 letters'. One is enough.",
"Stop না দিলে খালি নামে দুটো message: 'খালি হতে পারবে না' আর 'অন্তত 3 অক্ষর'। একটাই যথেষ্ট।"
],
[
"RuleForEach(o => o.Items).SetValidator(new ItemValidator());",
"The name of the field becomes Items[0].Quantity, so the page knows which line is wrong.",
"Field-এর নাম হয় Items[0].Quantity, তাই page জানে কোন লাইন ভুল।"
],
[
"v.TestValidate(bad with { Guarantor = \"Karim\" }).ShouldNotHaveValidationErrorFor(o => o.Guarantor);",
"with makes a copy with one change. So each test shows exactly the one thing it is about.",
"with এক বদলসহ copy বানায়। তাই প্রতিটা test ঠিক সেই একটা জিনিসই দেখায়।"
]
],
},
15: {
title: "Open a token and try to cheat · Token খুলে ঠকানোর চেষ্টা",
en: "Build a JWT with your own hands, 15 lines, no library. Then change 'staff' to 'admin' inside it, and see how the signature finds the lie. After this you will never say that a JWT is encrypted.",
bn: "নিজের হাতে JWT বানান, 15 লাইনে, library ছাড়া। তারপর ভেতরের 'staff' বদলে 'admin' করুন, দেখুন সই কীভাবে মিথ্যা ধরে। এরপর আর কখনো বলবেন না JWT encrypted।",
lang: "csharp",
code: r`using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;

byte[] key = Encoding.UTF8.GetBytes("only-for-this-lesson-0123456789");

string token = Make("""{"sub":"7","role":"staff"}""");
Console.WriteLine("token:    " + token[..36] + "...");
Console.WriteLine("anybody can read it: " + Read(token));
Console.WriteLine("honest:   " + Check(token));

string[] p = token.Split('.');                                              // the thief changes the middle part
string cheated = p[0] + "." + B64("""{"sub":"7","role":"admin"}""") + "." + p[2];
Console.WriteLine("cheated:  " + Read(cheated) + " -> " + Check(cheated));

string none = B64("""{"alg":"none"}""") + "." + B64("""{"role":"admin"}""") + ".";      // an old famous trick: 'no signature needed'
Console.WriteLine("alg none: " + Check(none));

string Make(string data) { string head = B64("""{"alg":"HS256","typ":"JWT"}"""); return $"{head}.{B64(data)}.{Sign(head + "." + B64(data))}"; }
string Sign(string text) => Base64Url.EncodeToString(HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(text)));
bool Check(string t)
{
    string[] x = t.Split('.');
    if (x.Length != 3) return false;
    return CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(Sign(x[0] + "." + x[1])), Encoding.UTF8.GetBytes(x[2]));       // we decide the method, not the token
}
static string Read(string t) => Encoding.UTF8.GetString(Base64Url.DecodeFromChars(t.Split('.')[1]));
static string B64(string text) => Base64Url.EncodeToString(Encoding.UTF8.GetBytes(text));
// For learning only. In a project let JsonWebTokenHandler do this: it also checks the time, the issuer and the audience`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"string Sign(string text) => Base64Url.EncodeToString(HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(text)));",
"The signature is made from the text and the secret key. Change one letter of the text, and it is completely different.",
"সই বানানো হয় লেখা আর গোপন key দিয়ে। লেখার এক অক্ষর বদলালে সই পুরোপুরি আলাদা।"
],
[
"static string Read(string t) => Encoding.UTF8.GetString(Base64Url.DecodeFromChars(t.Split('.')[1]));",
"No key is needed to read. Base64 is only another way to write, not a lock.",
"পড়তে কোনো key লাগে না। Base64 শুধু অন্যভাবে লেখা, তালা নয়।"
],
[
"CryptographicOperations.FixedTimeEquals(",
"A normal == stops at the first wrong letter, and a patient attacker can measure that. This one always takes the same time.",
"সাধারণ == প্রথম ভুল অক্ষরেই থামে, ধৈর্যশীল আক্রমণকারী সেই সময় মাপতে পারে। এটা সবসময় সমান সময় নেয়।"
]
],
},
16: {
title: "Change the key without logging everybody out · সবাইকে logout না করিয়ে key বদলানো",
en: "The signing key must change sometimes, or at once when it leaks. If you just replace it, every user is out. So for a short time accept two keys: sign with the new one, still check the old one.",
bn: "সই করার key মাঝে মাঝে বদলাতে হয়, আর ফাঁস হলে সঙ্গে সঙ্গে। শুধু বদলে দিলে সব user বের হয়ে যায়। তাই অল্প সময় দুটো key মানুন: নতুনটা দিয়ে সই, পুরোনোটাও যাচাই।",
lang: "csharp",
code: r`using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

SymmetricSecurityKey Key(string id, string secret) => new(Encoding.UTF8.GetBytes(secret)) { KeyId = id };       // the id travels in the token header as "kid"
var old = Key("2026-11", "old-key-for-this-lesson-0123456789-abcdef");
var now = Key("2026-12", "new-key-for-this-lesson-0123456789-abcdef");
var leaked = Key("2026-01", "very-old-and-leaked-key-0123456789-abcdef");

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthorization();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.TokenValidationParameters = new() { ValidateIssuer = false, ValidateAudience = false, IssuerSigningKeys = [now, old] };      // two are good, the leaked one is not
    o.Events = new() { OnAuthenticationFailed = c => { c.HttpContext.Response.Headers["X-Why"] = c.Exception.GetType().Name; return Task.CompletedTask; } };
});
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();

app.MapGet("/token/{which}", (string which) => new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
{
    Expires = DateTime.UtcNow.AddMinutes(10),
    SigningCredentials = new(which switch { "old" => old, "leaked" => leaked, _ => now }, SecurityAlgorithms.HmacSha256)
}));
app.MapGet("/me", () => "welcome").RequireAuthorization();
app.Run();
/*  THE PLAN
    day 1   add the new key, accept both, sign with the new one
    day 2   all old tokens are over (they lived 10 minutes), take the old key out
    a leak? take it out at once. Everybody logs in again, and that is right                  */`,
check: r`from dotnet_lab import *
u = "127.0.0.1:5000"
t = lambda w: f"T=$(curl -s {u}/token/{w}); curl -si {u}/me -H \"Authorization: Bearer $T\" | grep -E 'HTTP|X-Why|welcome' | tr -d '\\r' | paste -sd' '"
site("a token with the new key #! " + t("new"), "a token with the old key #! " + t("old"), "a token with the leaked key #! " + t("leaked"), packages=("Microsoft.AspNetCore.Authentication.JwtBearer@10.0.16",))`,
steps: [
[
"IssuerSigningKeys = [now, old]",
"A list in place of one key. .NET looks at the kid in the token and takes the right one.",
"এক key-এর বদলে তালিকা। .NET token-এর kid দেখে ঠিকটা নেয়।"
],
[
"KeyId = id",
"Give each key a name with the month. In the log you see at once which key an old client still uses.",
"প্রতি key-তে মাসসহ নাম দিন। Log-এ সঙ্গে সঙ্গে দেখবেন পুরোনো client কোন key চালাচ্ছে।"
],
[
"c.HttpContext.Response.Headers[\"X-Why\"] = c.Exception.GetType().Name;",
"Only for learning. Live, write the reason into the log and tell the caller nothing.",
"শুধু শেখার জন্য। Live-এ কারণ log-এ লিখুন, যে ডাকে তাকে কিছু বলবেন না।"
]
],
},
17: {
title: "Permissions from the database · Database থেকে permission",
en: "Roles become too rough: one manager may approve loans, another may not. Give the user permissions like 'loan.approve'. Keep them in a table, load them at each request, and one policy rule checks them all.",
bn: "Role একসময় মোটা দাগের হয়ে যায়: এক manager loan অনুমোদন করতে পারে, আরেকজন পারে না। User-কে 'loan.approve'-এর মতো permission দিন। Table-এ রাখুন, প্রতি request-এ আনুন, আর এক policy নিয়ম সব দেখে।",
lang: "csharp",
code: r`using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o => { o.Events.OnRedirectToAccessDenied = c => { c.Response.StatusCode = 403; return Task.CompletedTask; }; });
builder.Services.AddAuthorization();
builder.Services.AddSingleton<Permissions>();
builder.Services.AddScoped<IClaimsTransformation, AddPermissions>();                      // runs after the login check, at each request
builder.Services.AddSingleton<IAuthorizationPolicyProvider, PermissionPolicies>();        // makes policies while running
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();

app.MapGet("/login/{name}", (string name, HttpContext http) => http.SignInAsync(new ClaimsPrincipal(new ClaimsIdentity([new(ClaimTypes.Name, name)], "Cookies"))));
app.MapPost("/loans/approve", () => "approved").RequireAuthorization("can:loan.approve");
app.MapGet("/loans", () => "list").RequireAuthorization("can:loan.read");
app.MapPost("/admin/take/{name}/{permission}", (string name, string permission, Permissions p) => p.Of(name).Remove(permission));      // real life: only for admins
app.Run();

public class Permissions                                                                   // real life: a table, with a short cache
{
    readonly Dictionary<string, HashSet<string>> rows = new() { ["mina"] = ["loan.read", "loan.approve"], ["karim"] = ["loan.read"] };
    public HashSet<string> Of(string name) => rows.GetValueOrDefault(name) ?? [];
}
public class AddPermissions(Permissions permissions) : IClaimsTransformation
{
    public Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal user)
    {
        if (user.HasClaim(c => c.Type == "can")) return Task.FromResult(user);            // it may run more than once
        var more = new ClaimsIdentity(permissions.Of(user.Identity?.Name ?? "").Select(p => new Claim("can", p)));
        var copy = user.Clone(); copy.AddIdentity(more); return Task.FromResult(copy);
    }
}
public class PermissionPolicies(IOptions<AuthorizationOptions> o) : DefaultAuthorizationPolicyProvider(o)
{
    public override async Task<AuthorizationPolicy?> GetPolicyAsync(string name) => name.StartsWith("can:")
        ? new AuthorizationPolicyBuilder().RequireAuthenticatedUser().RequireClaim("can", name[4..]).Build()
        : await base.GetPolicyAsync(name);
}`,
check: r`from dotnet_lab import *
u = "127.0.0.1:5000"; L_ = lambda n: f"curl -s -c /tmp/{n} {u}/login/{n}; "; W = lambda n, p, m="GET": f"curl -s -w ' (%{{http_code}})' -b /tmp/{n} -X {m} {u}{p}"
site("karim reads the loans #! " + L_("karim") + W("karim", "/loans"), "karim approves #! " + W("karim", "/loans/approve", "POST"), "mina approves #! " + L_("mina") + W("mina", "/loans/approve", "POST"), "the right is taken from mina, she tries again without a new login #! curl -s -o /dev/null -X POST " + u + "/admin/take/mina/loan.approve; " + W("mina", "/loans/approve", "POST"))`,
steps: [
[
".RequireAuthorization(\"can:loan.approve\");",
"You wrote no AddPolicy for this name. PermissionPolicies builds the policy when it is asked. A hundred permissions need no extra line.",
"এই নামের কোনো AddPolicy লেখেননি। চাওয়া হলে PermissionPolicies policy-টা বানায়। একশো permission-এও বাড়তি লাইন লাগে না।"
],
[
"public class AddPermissions(Permissions permissions) : IClaimsTransformation",
"The cookie holds only the name. The rights come fresh from the store, so taking one away works at once. See the last result.",
"Cookie-তে শুধু নাম। অধিকার তাজা আসে store থেকে, তাই কেড়ে নিলে সঙ্গে সঙ্গে কাজ করে। শেষ ফল দেখুন।"
],
[
"var copy = user.Clone();",
"Do not change the user you got. Make a copy and add to it.",
"যে user পেলেন তাকে বদলাবেন না। Copy করে তাতে যোগ করুন।"
]
],
},
18: {
title: "Two settings of the same kind: named options · একই ধরনের দুই setting: named options",
en: "You have two mail servers, or three SMS companies. The class is the same, only the values are different. Named options give each set a name. And IOptionsMonitor sees a change while the app runs.",
bn: "আপনার দুটো mail server, বা তিন SMS company। Class একই, শুধু মান আলাদা। Named options প্রতি সেটকে নাম দেয়। আর IOptionsMonitor app চলার সময়ই বদল দেখে।",
lang: "csharp",
code: r`using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("sms.json", optional: false, reloadOnChange: true);
foreach (string name in new[] { "robi", "gp" })
    builder.Services.AddOptions<SmsOptions>(name).BindConfiguration("Sms:" + name)
        .Validate(o => o.PricePerSms > 0, name + ": the price is missing").ValidateOnStart();
builder.Services.PostConfigureAll<SmsOptions>(o => o.Url = o.Url.TrimEnd('/'));         // clean up, after all the files were read
builder.Services.AddSingleton<SmsPrices>();
var app = builder.Build();

app.MapGet("/price/{company}/{count:int}", (string company, int count, SmsPrices p) => p.For(company, count));
app.MapPost("/write/{price}", (string price) => File.WriteAllText("sms.json", File.ReadAllText("sms.json").Replace("0.30", price)));      // like an admin who edits the file
app.Run();

public class SmsOptions { public string Url { get; set; } = ""; public decimal PricePerSms { get; set; } }

public class SmsPrices                                                                  // a singleton, and still always fresh
{
    readonly IOptionsMonitor<SmsOptions> options;
    public SmsPrices(IOptionsMonitor<SmsOptions> options)
    {
        this.options = options;
        options.OnChange((o, name) => { if (name == "robi") Console.WriteLine($"{name} changed: {o.PricePerSms}"); });
    }
    public string For(string company, int count) { var o = options.Get(company); return $"{count * o.PricePerSms} taka at {o.Url}"; }
}
// === sms.json
{ "Sms": { "robi": { "Url": "https://robi.example/", "PricePerSms": 0.30 }, "gp": { "Url": "https://gp.example", "PricePerSms": 0.35 } } }`,
check: r`from dotnet_lab import *
c = "curl -s 127.0.0.1:5000/price/"
site("GET /price/robi/100 #! " + c + "robi/100", "GET /price/gp/100 #! " + c + "gp/100", "somebody edits sms.json #! curl -s -X POST 127.0.0.1:5000/write/0.25; sleep 1.5", "GET /price/robi/100, no restart #! " + c + "robi/100")
import dotnet_lab; (dotnet_lab.app / "sms.json").unlink()`,
steps: [
[
"builder.Services.AddOptions<SmsOptions>(name).BindConfiguration(\"Sms:\" + name)",
"The same class two times, each with a name and its own part of the JSON.",
"একই class দুইবার, প্রতিটার নাম আর JSON-এর নিজের অংশ।"
],
[
"var o = options.Get(company);",
"Ask with the name. IOptionsMonitor and IOptionsSnapshot can do this, plain IOptions cannot.",
"নাম দিয়ে চান। IOptionsMonitor ও IOptionsSnapshot পারে, সাধারণ IOptions পারে না।"
],
[
"builder.Services.PostConfigureAll<SmsOptions>(o => o.Url = o.Url.TrimEnd('/'));",
"Somebody will write the address with a slash at the end. Repair it in one place.",
"কেউ না কেউ address-এর শেষে slash দেবেই। এক জায়গায় ঠিক করে নিন।"
]
],
},
19: {
title: "A handler that adds the token and hides the secret · যে handler token বসায় ও গোপন রাখে",
en: "Every call to the other company needs a token, and the token ends after some minutes. Do not put this into every method. A DelegatingHandler is middleware for outgoing calls: it adds the token, renews it, and writes the log.",
bn: "অন্য company-র প্রতি call-এ token লাগে, আর token কয়েক মিনিটে শেষ হয়। প্রতি method-এ এটা লিখবেন না। DelegatingHandler হলো বাইরে যাওয়া call-এর middleware: token বসায়, নতুন করে আনে, log লেখে।",
lang: "csharp",
code: r`using System.Net;
using Microsoft.Extensions.Caching.Memory;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddMemoryCache();
builder.Services.AddTransient<TokenHandler>();
builder.Services.AddHttpClient("login", c => c.BaseAddress = new("http://127.0.0.1:5000/partner/"));
builder.Services.AddHttpClient<Partner>(c => c.BaseAddress = new("http://127.0.0.1:5000/partner/")).AddHttpMessageHandler<TokenHandler>();
var app = builder.Build();
app.MapGet("/balance", (Partner p) => p.BalanceAsync());

// ---- the other company, inside the same app for this lesson ----
int tokens = 0; string good = "";
app.MapPost("/partner/token", () => { good = "token-" + ++tokens; Console.WriteLine("partner: gives " + good); return new { value = good }; });
app.MapGet("/partner/balance", (HttpRequest r) => r.Headers.Authorization == "Bearer " + good ? Results.Ok(900) : Results.Unauthorized());
app.MapPost("/partner/restart", () => { good = "nobody has this"; });            // all old tokens are dead
app.Run();

public class Partner(HttpClient http) { public Task<int> BalanceAsync() => http.GetFromJsonAsync<int>("balance"); }      // knows nothing about tokens

public class TokenHandler(IHttpClientFactory clients, IMemoryCache cache) : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken stop)
    {
        request.Headers.Authorization = new("Bearer", await TokenAsync(false, stop));
        var answer = await base.SendAsync(request, stop);                         // the real call
        if (answer.StatusCode != HttpStatusCode.Unauthorized) return answer;

        answer.Dispose();                                                         // the token was too old: get a new one, try once more
        request.Headers.Authorization = new("Bearer", await TokenAsync(true, stop));
        return await base.SendAsync(request, stop);                               // fine for GET. A POST with a body needs a copy of the request
    }
    async Task<string> TokenAsync(bool fresh, CancellationToken stop)
    {
        const string key = "partner-token";
        if (!fresh && cache.Get<string>(key) is { } saved) return saved;
        var made = await (await clients.CreateClient("login").PostAsync("token", null, stop)).Content.ReadFromJsonAsync<Dictionary<string, string>>(stop);
        using var entry = cache.CreateEntry(key); entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(9); entry.Value = made!["value"];      // it lives 10, we say 9
        return made["value"];
    }
}`,
check: r`from dotnet_lab import *
g = "curl -s 127.0.0.1:5000/balance"
site("GET /balance #! " + g, "again #! " + g, "the partner forgets all tokens #! curl -s -X POST 127.0.0.1:5000/partner/restart", "GET /balance #! " + g)`,
steps: [
[
".AddHttpMessageHandler<TokenHandler>();",
"Puts the handler into the way of this client only. You can add more, they run one inside the other.",
"শুধু এই client-এর পথে handler বসায়। আরও যোগ করা যায়, একটা আরেকটার ভেতরে চলে।"
],
[
"entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(9);",
"Throw the token away a little before it ends. Else it can die on the way.",
"শেষ হওয়ার একটু আগেই token ফেলে দিন। নয়তো পথেই মরে যেতে পারে।"
],
[
"if (answer.StatusCode != HttpStatusCode.Unauthorized) return answer;",
"Only a 401 means 'token problem'. See the last result: the user noticed nothing.",
"শুধু 401 মানে 'token-এর সমস্যা'। শেষ ফল দেখুন: user কিছুই টের পায়নি।"
]
],
},
20: {
title: "When their JSON is strange · তাদের JSON অদ্ভুত হলে",
en: "The document says: amount is a number, status is OK or FAIL. Then real life sends \"1,250.50\", a new status, and no date. Read outside data softly, check it strictly, and turn it into your own clean type at the border.",
bn: "Document বলে: amount সংখ্যা, status হলো OK বা FAIL। তারপর বাস্তবে আসে \"1,250.50\", নতুন status, আর তারিখ নেই। বাইরের data নরমভাবে পড়ুন, কড়াভাবে যাচাই করুন, আর সীমানাতেই নিজের পরিষ্কার type বানান।",
lang: "csharp",
code: r`using System.Globalization;
using System.Text.Json;

string[] mails =
[
    """{ "txn": "A1", "amount": 1250.5, "status": "OK", "time": "2026-12-25T10:00:00+06:00" }""",
    """{ "txn": "A2", "amount": "1,250.50", "status": "ok", "extra": { "x": 1 } }""",            // a text with a comma, no time
    """{ "txn": "A3", "amount": 10, "status": "ON_HOLD" }""",                                    // a status nobody told us about
    """{ "amount": 10, "status": "OK" }""",
    "<html>502 Bad Gateway</html>",
];
foreach (string m in mails) Console.WriteLine(Partner.Read(m));

public enum PayStatus { Paid, Failed, Unknown }
public record Payment(string Id, decimal Amount, PayStatus Status, DateTimeOffset? At);          // OUR type, clean. The rest of the app sees only this

public static class Partner                                                                      // the border: strange things stop here
{
    public static string Read(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json); var r = doc.RootElement;
            string id = Text(r, "txn") ?? throw new FormatException("no txn");
            var p = new Payment(id, Money(r, "amount"), Text(r, "status")?.ToUpperInvariant() switch { "OK" => PayStatus.Paid, "FAIL" => PayStatus.Failed, _ => PayStatus.Unknown },
                DateTimeOffset.TryParse(Text(r, "time"), CultureInfo.InvariantCulture, out var at) ? at : null);
            return p.Status == PayStatus.Unknown ? $"ASK A PERSON {p.Id}: status '{Text(r, "status")}'" : p.ToString();
        }
        catch (JsonException) { return $"NOT JSON: {json[..Math.Min(20, json.Length)]}"; }
        catch (FormatException e) { return "BAD: " + e.Message; }
    }
    static string? Text(JsonElement r, string name) => r.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
    static decimal Money(JsonElement r, string name) => r.TryGetProperty(name, out var v) ? v.ValueKind switch
    {
        JsonValueKind.Number => v.GetDecimal(),
        JsonValueKind.String when decimal.TryParse(v.GetString(), NumberStyles.Number, CultureInfo.InvariantCulture, out var d) => d,
        _ => throw new FormatException(name + " is no number")
    } : throw new FormatException("no " + name);
}`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"public record Payment(string Id, decimal Amount, PayStatus Status, DateTimeOffset? At);",
"Two worlds: their JSON and your type. When they change something, only the class Partner changes.",
"দুই দুনিয়া: তাদের JSON আর আপনার type। তারা কিছু বদলালে শুধু Partner class বদলায়।"
],
[
"_ => PayStatus.Unknown",
"Never treat an unknown status as paid or as failed. Stop and let a person look.",
"অজানা status-কে কখনো paid বা failed ধরবেন না। থামুন, মানুষকে দেখতে দিন।"
],
[
"NumberStyles.Number, CultureInfo.InvariantCulture",
"Fixed culture: on a German server \"1.250\" would mean something else.",
"স্থির culture: German server-এ \"1.250\" মানে অন্য কিছু হতো।"
]
],
},
21: {
title: "Call a SOAP service with your own hands · নিজের হাতে SOAP service ডাকা",
en: "Sometimes the WSDL does not work with the tool, or you need just one method. SOAP is only a POST with XML. Write the envelope with XDocument, send it, and read the answer or the Fault.",
bn: "কখনো WSDL tool-এ চলে না, বা শুধু একটা method লাগে। SOAP মানে শুধু XML-সহ POST। XDocument দিয়ে খাম লিখুন, পাঠান, উত্তর বা Fault পড়ুন।",
lang: "csharp",
code: r`using System.Text;
using System.Xml.Linq;

XNamespace soap = "http://schemas.xmlsoap.org/soap/envelope/", bank = "http://bank.example/";

// ---- an old bank server, for this lesson ----
var app = WebApplication.CreateBuilder(args).Build(); app.Urls.Add("http://127.0.0.1:5057");
app.MapPost("/old.asmx", async (HttpRequest r) =>
{
    var x = await XDocument.LoadAsync(r.Body, LoadOptions.None, default);
    string account = x.Descendants(bank + "Account").First().Value;
    XElement inside = account == "101" ? new(bank + "GetBalanceResponse", new XElement(bank + "Balance", 900.50m))
        : new(soap + "Fault", new XElement("faultcode", "soap:Client"), new XElement("faultstring", "Account " + account + " not found"));
    return Results.Text(new XDocument(new XElement(soap + "Envelope", new XElement(soap + "Body", inside))).ToString(), "text/xml", statusCode: account == "101" ? 200 : 500);
});
await app.StartAsync();

// ---- our side ----
using var http = new HttpClient();
foreach (string account in new[] { "101", "999", "<evil/>" }) Console.WriteLine($"{account,-8} -> {await BalanceAsync(account)}");
await app.StopAsync();

async Task<string> BalanceAsync(string account)
{
    var envelope = new XDocument(new XElement(soap + "Envelope", new XAttribute(XNamespace.Xmlns + "soap", soap),
        new XElement(soap + "Body", new XElement(bank + "GetBalance", new XElement(bank + "Account", account)))));      // XElement makes the text safe
    if (account == "101") Console.WriteLine(envelope);
    using var request = new HttpRequestMessage(HttpMethod.Post, "http://127.0.0.1:5057/old.asmx") { Content = new StringContent(envelope.ToString(), Encoding.UTF8, "text/xml") };
    request.Headers.Add("SOAPAction", "\"http://bank.example/GetBalance\"");
    var answer = XDocument.Parse(await (await http.SendAsync(request)).Content.ReadAsStringAsync());
    if (answer.Descendants(soap + "Fault").FirstOrDefault() is { } fault) return "fault: " + fault.Element("faultstring")?.Value;      // the answer is a 500, but with a reason
    return (decimal)answer.Descendants(bank + "Balance").First() + " taka";
}`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"XNamespace soap = \"http://schemas.xmlsoap.org/soap/envelope/\", bank = \"http://bank.example/\";",
"It looks like an address, but nobody opens it. It is only a long surname, so that two 'Balance' words are not mixed up.",
"দেখতে address, কিন্তু কেউ খোলে না। এটা শুধু লম্বা পদবি, যাতে দুটো 'Balance' গুলিয়ে না যায়।"
],
[
"new XElement(bank + \"Account\", account)",
"Never glue XML from texts. With XElement the evil input becomes &lt;evil/&gt; and does no harm.",
"লেখা জোড়া দিয়ে XML বানাবেন না। XElement-এ খারাপ input &lt;evil/&gt; হয়ে যায়, ক্ষতি করে না।"
],
[
"if (answer.Descendants(soap + \"Fault\").FirstOrDefault() is { } fault)",
"SOAP sends errors with status 500 and a Fault inside. So do not call EnsureSuccessStatusCode before you have read it.",
"SOAP error পাঠায় status 500 আর ভেতরে Fault দিয়ে। তাই পড়ার আগে EnsureSuccessStatusCode ডাকবেন না।"
]
],
},
22: {
title: "The sender's side: sign, retry, give up · প্রেরকের দিক: সই, আবার চেষ্টা, থামা",
en: "Now you are the company that calls others. Sign the body so they can trust it. If their server is down, try again after longer and longer breaks. After the last try, keep it on a list for a person.",
bn: "এবার আপনিই সেই company যে অন্যদের ডাকে। Body-তে সই দিন, যাতে তারা বিশ্বাস করে। তাদের server বন্ধ থাকলে একটু একটু বেশি বিরতি দিয়ে আবার চেষ্টা করুন। শেষ চেষ্টার পর মানুষের জন্য তালিকায় রাখুন।",
lang: "csharp",
code: r`using System.Security.Cryptography;
using System.Text;

// ---- the receiver: down for the first two calls ----
int calls = 0; var app = WebApplication.CreateBuilder(args).Build(); app.Urls.Add("http://127.0.0.1:5058");
app.MapPost("/hook", async (HttpRequest r) =>
{
    if (++calls <= 2) return Results.StatusCode(503);
    string body = await new StreamReader(r.Body).ReadToEndAsync();
    return r.Headers["X-Signature"] == Sign(r.Headers["X-Time"]!, body) ? Results.Ok() : Results.Unauthorized();
});
app.MapPost("/gone", () => Results.StatusCode(410));
await app.StartAsync();

using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(5) };            // a slow receiver must not hold us
var dead = new List<string>();
await SendAsync("http://127.0.0.1:5058/hook", """{"event":"payment.done","id":"evt_1","amount":500}""");
await SendAsync("http://127.0.0.1:5058/gone", """{"event":"payment.done","id":"evt_2","amount":70}""");
Console.WriteLine("for a person: " + string.Join(", ", dead));
await app.StopAsync();

async Task SendAsync(string url, string body)
{
    for (int attempt = 1; attempt <= 5; attempt++)
    {
        string time = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();
        using var request = new HttpRequestMessage(HttpMethod.Post, url) { Content = new StringContent(body, Encoding.UTF8, "application/json") };
        request.Headers.Add("X-Time", time); request.Headers.Add("X-Signature", Sign(time, body));
        int status = 0;
        try { status = (int)(await http.SendAsync(request)).StatusCode; } catch (Exception e) when (e is HttpRequestException or TaskCanceledException) { }
        Console.WriteLine($"try {attempt}: {status}");
        if (status is >= 200 and < 300) return;
        if (status is >= 400 and < 500 and not 408 and not 429) break;            // their answer is 'no'. Trying again does not help
        var wait = TimeSpan.FromMilliseconds(100 * Math.Pow(2, attempt) + Random.Shared.Next(50));      // real life: 1 min, 5 min, 30 min, 2 h, 12 h
        await Task.Delay(wait);
    }
    dead.Add(url);
}
static string Sign(string time, string body) => Convert.ToHexString(HMACSHA256.HashData("shared-secret"u8, Encoding.UTF8.GetBytes(time + "." + body)));`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"100 * Math.Pow(2, attempt) + Random.Shared.Next(50)",
"Each break is twice as long. The random part keeps a thousand senders from knocking in the same second.",
"প্রতি বিরতি দ্বিগুণ। এলোমেলো অংশের জন্য হাজার প্রেরক একই সেকেন্ডে দরজায় টোকা দেয় না।"
],
[
"if (status is >= 400 and < 500 and not 408 and not 429) break;",
"503 means 'later'. 410 means 'I am gone'. Only the first deserves another try.",
"503 মানে 'পরে আসো'। 410 মানে 'আমি আর নেই'। শুধু প্রথমটায় আবার চেষ্টা মানায়।"
],
[
"Encoding.UTF8.GetBytes(time + \".\" + body)",
"The time is signed too. So nobody can catch an old message and send it again next week.",
"সময়ও সইয়ের ভেতরে। তাই পুরোনো message ধরে আগামী সপ্তাহে কেউ আবার পাঠাতে পারে না।"
]
],
},
23: {
title: "Each feature brings its own address · প্রতি feature নিজের address নিয়ে আসে",
en: "With 80 endpoints Program.cs grows again: 80 lines of app.MapThis(). Let every feature be one class with a Map method, and find them all by themselves at the start.",
bn: "80টা endpoint হলে Program.cs আবার বড় হয়: 80 লাইন app.MapThis()। প্রতি feature হোক Map method-সহ এক class, আর শুরুতে সবগুলো নিজে থেকেই খুঁজে নেওয়া হোক।",
lang: "csharp",
code: r`using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Books>();
var app = builder.Build();
app.MapFeatures(typeof(Program).Assembly);                          // the only line. A new feature = a new file
app.Run();

// ===== Features/Books/GetBook.cs =====
public class GetBook : IFeature
{
    public static void Map(IEndpointRouteBuilder app) => app.MapGet("/books/{id:int}", Handle).WithName("GetBook");
    public static Results<Ok<Book>, NotFound> Handle(int id, Books books) => books.Find(id) is { } b ? TypedResults.Ok(b) : TypedResults.NotFound();
}
// ===== Features/Books/AddBook.cs =====
public class AddBook : IFeature
{
    public record Request(string Title);                             // lives inside, so no name fights with other features
    public static void Map(IEndpointRouteBuilder app) => app.MapPost("/books", Handle);
    public static CreatedAtRoute<Book> Handle(Request body, Books books)
    {
        var b = books.Add(body.Title);
        return TypedResults.CreatedAtRoute(b, "GetBook", new { id = b.Id });
    }
}
// ===== shared =====
public record Book(int Id, string Title);
public class Books { readonly List<Book> all = [new(1, "C#")]; public Book? Find(int id) => all.Find(b => b.Id == id); public Book Add(string t) { var b = new Book(all.Count + 1, t); all.Add(b); return b; } }
public interface IFeature { static abstract void Map(IEndpointRouteBuilder app); }      // static abstract: each class must have it, no object needed
public static class Features
{
    public static void MapFeatures(this IEndpointRouteBuilder app, System.Reflection.Assembly where)
    {
        foreach (var t in where.GetTypes().Where(t => t.IsClass && t.IsAssignableTo(typeof(IFeature))).OrderBy(t => t.Name))
        {
            t.GetMethod("Map")!.Invoke(null, [app]);
            Console.WriteLine("feature: " + t.Name);
        }
    }
}`,
check: r`from dotnet_lab import *
import dotnet_lab
u = "127.0.0.1:5000/books"
site("the start #! cat /tmp/dotnet-lab/out.txt", "POST /books #! curl -si " + u + " -H 'Content-Type: application/json' -d '{\"title\":\"SQL\"}' | grep -E 'HTTP|Location|title'", "GET /books/2 #! curl -s " + u + "/2", "GET /books/9 #! curl -s -o /dev/null -w '(%{http_code})' " + u + "/9")`,
steps: [
[
"public interface IFeature { static abstract void Map(IEndpointRouteBuilder app); }",
"If a feature forgets Map, the project does not build. That is better than a missing address on live.",
"কোনো feature Map ভুললে project build হয় না। Live-এ address না থাকার চেয়ে ভালো।"
],
[
"TypedResults.CreatedAtRoute(b, \"GetBook\", new { id = b.Id });",
"Uses the name of the other endpoint. If its address changes, this link changes too.",
"অন্য endpoint-এর নাম ব্যবহার করে। তার address বদলালে এই link-ও বদলায়।"
],
[
"public static Results<Ok<Book>, NotFound> Handle(int id, Books books)",
"A plain static method. A test calls GetBook.Handle(9, books) and looks at the answer, no server needed.",
"সাধারণ static method। Test GetBook.Handle(9, books) ডেকে উত্তর দেখে, server লাগে না।"
]
],
},
24: {
title: "Smaller answers: compression · ছোট উত্তর: compression",
en: "The client says which kind of answer it likes (Accept). In the same way it says which packing it understands (Accept-Encoding). JSON repeats its words, so it packs very well. A list becomes ten times smaller.",
bn: "Client বলে কোন ধরনের উত্তর চায় (Accept)। একইভাবে বলে কোন প্যাকিং বোঝে (Accept-Encoding)। JSON-এ একই শব্দ বারবার আসে, তাই দারুণ ছোট হয়। একটা list দশ ভাগের এক ভাগ হয়ে যায়।",
lang: "csharp",
code: r`using System.IO.Compression;
using Microsoft.AspNetCore.ResponseCompression;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddResponseCompression(o =>
{
    o.EnableForHttps = true;                                   // off by default. Never mix a secret and user text in one packed page
    o.Providers.Add<BrotliCompressionProvider>();              // smallest, all browsers know it
    o.Providers.Add<GzipCompressionProvider>();                // for old clients
    o.MimeTypes = [.. ResponseCompressionDefaults.MimeTypes, "text/csv"];
});
builder.Services.Configure<BrotliCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);      // the best level costs too much CPU for live answers
var app = builder.Build();
app.UseResponseCompression();                                  // before everything that writes an answer

app.MapGet("/staff", () => Enumerable.Range(1, 1000).Select(i => new { id = i, fullName = "Employee " + i, department = "Loan", isActive = true }));
app.MapGet("/photo", () => Results.Bytes(new byte[50_000], "image/png"));      // pictures are packed already, so they are left alone
app.Run();`,
check: r`from dotnet_lab import *
s = lambda p, e: f"curl -s -o /dev/null -w '%{{size_download}} bytes' 127.0.0.1:5000{p}" + (f" -H 'Accept-Encoding: {e}'" if e else "")
site("GET /staff, no packing #! " + s("/staff", ""), "GET /staff, gzip #! " + s("/staff", "gzip"), "GET /staff, br #! " + s("/staff", "br"), "GET /photo, br #! " + s("/photo", "br"), "the headers #! curl -sI -X GET 127.0.0.1:5000/staff -H 'Accept-Encoding: br, gzip' | grep -iE 'encoding|vary'")`,
steps: [
[
"o.Providers.Add<BrotliCompressionProvider>();",
"The first one that the client also knows is taken. The answer says Content-Encoding: br, and the browser unpacks it by itself.",
"Client-ও যেটা জানে তার প্রথমটা নেওয়া হয়। উত্তরে লেখা থাকে Content-Encoding: br, browser নিজেই খোলে।"
],
[
"app.UseResponseCompression();",
"If it stands after the endpoints, it sees nothing. Order matters here too.",
"Endpoint-এর পরে থাকলে কিছুই দেখে না। এখানেও ক্রম জরুরি।"
],
[
"o.Level = CompressionLevel.Fastest",
"A little bigger, but many times quicker to make. If Nginx stands in front, let Nginx do it and leave this out.",
"একটু বড়, কিন্তু অনেক দ্রুত তৈরি হয়। সামনে Nginx থাকলে তাকে করতে দিন, এটা বাদ দিন।"
]
],
},
25: {
title: "Borrow memory in place of making it: ArrayPool · নতুন না বানিয়ে memory ধার: ArrayPool",
en: "stackalloc is for small things. For big buffers that you need again and again, borrow one and give it back. We measure how many bytes each way makes, because a feeling is not a number.",
bn: "stackalloc ছোট জিনিসের জন্য। বারবার লাগে এমন বড় buffer ধার নিন, পরে ফেরত দিন। কোন উপায়ে কত byte তৈরি হয় তা মাপি, কারণ অনুমান কোনো সংখ্যা নয়।",
lang: "csharp",
code: r`using System.Buffers;
using System.Text;

Measure("new byte[] each time", () => { for (int i = 0; i < 100; i++) { var b = new byte[80_000]; b[0] = 1; } });
Measure("ArrayPool", () =>
{
    for (int i = 0; i < 100; i++)
    {
        byte[] b = ArrayPool<byte>.Shared.Rent(80_000);                 // may be bigger than you asked, and has old data in it
        try { b[0] = 1; }
        finally { ArrayPool<byte>.Shared.Return(b, clearArray: false); }      // clearArray: true for passwords and tokens
    }
});

string[] words = [.. Enumerable.Range(0, 2000).Select(i => "word" + i)];
Measure("text with +=", () => { string s = ""; foreach (var w in words) s += w; });
Measure("StringBuilder", () => { var s = new StringBuilder(); foreach (var w in words) s.Append(w); _ = s.ToString(); });
Measure("string.Concat", () => _ = string.Concat(words));

string line = "ACC-1001;Rahim;900.50";
Measure("Split, 1000 times", () => { for (int i = 0; i < 1000; i++) _ = decimal.Parse(line.Split(';')[2]); });
Measure("Span, 1000 times", () => { for (int i = 0; i < 1000; i++) _ = decimal.Parse(line.AsSpan(line.LastIndexOf(';') + 1)); });

static void Measure(string name, Action work)
{
    work();                                                             // warm up: the first run also builds machine code
    long before = GC.GetAllocatedBytesForCurrentThread();
    work();
    Console.WriteLine($"{name,-22} {(GC.GetAllocatedBytesForCurrentThread() - before) / 1024.0,10:N0} KB");
}`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"byte[] b = ArrayPool<byte>.Shared.Rent(80_000);",
"Like a library book. You use it and bring it back, and the next one takes the same book.",
"Library-র বইয়ের মতো। পড়ে ফেরত দেন, পরেরজন একই বই নেয়।"
],
[
"finally { ArrayPool<byte>.Shared.Return(b, clearArray: false); }",
"Give it back also when an error comes. And never touch it after that, it belongs to somebody else now.",
"Error এলেও ফেরত দিন। তারপর আর ছোঁবেন না, সেটা এখন অন্য কারও।"
],
[
"line.AsSpan(line.LastIndexOf(';') + 1)",
"A window on the same text. Split makes four new objects, this makes none.",
"একই লেখার উপর একটা জানালা। Split চারটা নতুন object বানায়, এটা একটাও নয়।"
]
],
},
26: {
title: "A mail template that nobody can break · যে mail template কেউ ভাঙতে পারে না",
en: "A mail has two bodies: HTML for most people and plain text for the rest. Put the names in with a small template, and make every value safe, because a user may call himself <script>. Here we build the mail without sending it.",
bn: "Mail-এর দুটো body: বেশির ভাগের জন্য HTML, বাকিদের জন্য সাধারণ লেখা। ছোট template দিয়ে নাম বসান, আর প্রতিটা মান নিরাপদ করুন, কারণ কেউ নিজের নাম <script> দিতে পারে। এখানে না পাঠিয়ে mail বানাই।",
lang: "csharp",
code: r`using System.Net;
using System.Text.RegularExpressions;

var template = new MailTemplate("Your loan of {{amount}} taka",
    "<p>Dear {{name}},</p><p>your loan is approved. <a href=\"{{link}}\">Open it</a></p>");

var mail = template.Fill(new() { ["name"] = "Rahim <script>", ["amount"] = "50,000", ["link"] = "https://bank.com/loans/7?a=1&b=2" });
Console.WriteLine("subject: " + mail.Subject);
Console.WriteLine("html:    " + mail.Html);
Console.WriteLine("text:    " + mail.Text);

try { template.Fill(new() { ["name"] = "Salma" }); } catch (InvalidOperationException e) { Console.WriteLine("error:   " + e.Message); }
try { template.Fill(new() { ["name"] = "x", ["amount"] = "1\r\nBcc: all@bank.com", ["link"] = "" }); } catch (InvalidOperationException e) { Console.WriteLine("error:   " + e.Message); }

public record Mail(string Subject, string Html, string Text);
public partial class MailTemplate(string subject, string html)
{
    [GeneratedRegex(@"\{\{(\w+)\}\}")] private static partial Regex Hole { get; }
    [GeneratedRegex("<a href=\"([^\"]*)\">([^<]*)</a>")] private static partial Regex Link { get; }
    [GeneratedRegex("</p>|<br>")] private static partial Regex LineEnd { get; }
    [GeneratedRegex("<[^>]+>")] private static partial Regex Tag { get; }

    public Mail Fill(Dictionary<string, string> values)
    {
        string Value(Match m) => values.GetValueOrDefault(m.Groups[1].Value) ?? throw new InvalidOperationException("No value for " + m.Groups[1].Value);
        string s = Hole.Replace(subject, Value);
        if (s.Contains('\n') || s.Contains('\r')) throw new InvalidOperationException("A subject has one line");      // or a stranger adds his own headers
        string h = Hole.Replace(html, m => WebUtility.HtmlEncode(Value(m)));
        string t = WebUtility.HtmlDecode(Tag.Replace(LineEnd.Replace(Link.Replace(h, "$2: $1"), " / "), ""));
        return new(s, h, t.Trim(' ', '/'));
    }
}`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"Hole.Replace(html, m => WebUtility.HtmlEncode(Value(m)));",
"Every value is made safe at the moment it goes into the HTML. In the subject it is not, because a subject is plain text.",
"প্রতিটা মান HTML-এ বসার মুহূর্তে নিরাপদ হয়। Subject-এ হয় না, কারণ subject সাধারণ লেখা।"
],
[
"throw new InvalidOperationException(\"No value for \" + m.Groups[1].Value);",
"Better no mail than 'Dear {{name}}'. Everybody has received such a mail once.",
"'Dear {{name}}' পাঠানোর চেয়ে mail না যাওয়াই ভালো। এমন mail সবাই একবার পেয়েছে।"
],
[
"if (s.Contains('\\n') || s.Contains('\\r'))",
"Mail headers end at a new line. With a hidden new line in the subject, an attacker could write a Bcc to thousands of people.",
"নতুন লাইনে mail header শেষ হয়। Subject-এ লুকানো নতুন লাইন থাকলে আক্রমণকারী হাজার লোককে Bcc করতে পারত।"
]
],
},
27: {
title: "'Send again': limits that save you money · 'আবার পাঠান': যে সীমা টাকা বাঁচায়",
en: "Each SMS costs money. A bad person can press 'send again' ten thousand times, or ask codes for other people's phones. So: wait 60 seconds between two codes, at most 5 a day for one phone, and a limit for one IP. The clock comes from outside, so we can test a whole day in a moment.",
bn: "প্রতিটা SMS-এ টাকা লাগে। খারাপ কেউ দশ হাজার বার 'আবার পাঠান' চাপতে পারে, বা অন্যের phone-এ code চাইতে পারে। তাই: দুই code-এর মাঝে 60 সেকেন্ড, এক phone-এ দিনে 5টা, এক IP-রও সীমা। ঘড়ি বাইরে থেকে আসে, তাই মুহূর্তে পুরো দিন test করা যায়।",
lang: "csharp",
code: r`var clock = new TestClock(); var gate = new OtpGate(clock);

void Ask(string phone, string ip = "1.1.1.1") => Console.WriteLine($"{clock.GetUtcNow():dd MMM HH:mm:ss} {phone} -> {gate.MaySend(phone, ip)}");
Ask("017");
clock.Forward(10); Ask("017");
clock.Forward(51); Ask("017");
for (int i = 0; i < 3; i++) { clock.Forward(61); gate.MaySend("017", "1.1.1.1"); }
clock.Forward(61); Ask("017");
clock.Forward(24 * 3600); Ask("017");

int sent = Enumerable.Range(0, 500).Count(i => gate.MaySend("018" + i, "6.6.6.6") == "ok");      // one computer, 500 phones
Console.WriteLine($"one IP asks for 500 phones: {sent} sent");

public class OtpGate(TimeProvider clock)                                    // real life: Redis or a table, so all servers count together
{
    readonly Dictionary<string, List<DateTimeOffset>> log = [];
    readonly Lock door = new();
    public string MaySend(string phone, string ip)
    {
        lock (door)
        {
            var now = clock.GetUtcNow();
            var byPhone = Recent("phone:" + phone, now); var byIp = Recent("ip:" + ip, now);
            if (byPhone.Count > 0 && now - byPhone[^1] < TimeSpan.FromSeconds(60)) return $"wait {60 - (now - byPhone[^1]).TotalSeconds:0} seconds";
            if (byPhone.Count >= 5) return "5 codes today, come back tomorrow";
            if (byIp.Count >= 20) return "too many from this place";
            byPhone.Add(now); byIp.Add(now);
            return "ok";
        }
    }
    List<DateTimeOffset> Recent(string key, DateTimeOffset now)
    {
        if (!log.TryGetValue(key, out var list)) log[key] = list = [];
        list.RemoveAll(t => now - t >= TimeSpan.FromDays(1));               // older than a day does not count
        return list;
    }
}
public class TestClock : TimeProvider
{
    DateTimeOffset now = new(2026, 12, 25, 10, 0, 0, TimeSpan.Zero);
    public override DateTimeOffset GetUtcNow() => now;
    public void Forward(int seconds) => now = now.AddSeconds(seconds);
}`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"now - byPhone[^1] < TimeSpan.FromSeconds(60)",
"[^1] is the last item. We tell the user how many seconds are left, and the page can count down.",
"[^1] মানে শেষ জিনিস। কত সেকেন্ড বাকি তা user-কে বলি, page গুনে দেখাতে পারে।"
],
[
"if (byIp.Count >= 20) return \"too many from this place\";",
"Many people of one office share one IP, so do not make this number too small.",
"এক office-এর অনেকে এক IP ব্যবহার করে, তাই সংখ্যাটা খুব ছোট করবেন না।"
],
[
"public class TestClock : TimeProvider",
"A clock you can move by hand. Without it this test would take a day.",
"হাতে ঘোরানো যায় এমন ঘড়ি। এটা না থাকলে এই test-এ এক দিন লাগত।"
]
],
},
28: {
title: "After a new password, throw the thief out · নতুন password-এর পর চোরকে বের করা",
en: "Rahim changes his password because somebody else is logged in. But the thief still has his cookie! Give every user a security stamp. A new password makes a new stamp, and every cookie with the old stamp stops working.",
bn: "Rahim password বদলাল, কারণ অন্য কেউ login করে আছে। কিন্তু চোরের cookie তো এখনো আছে! প্রতি user-কে একটা security stamp দিন। নতুন password মানে নতুন stamp, আর পুরোনো stamp-ওয়ালা সব cookie অচল।",
lang: "csharp",
code: r`using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<User>().AddSingleton<PasswordHasher<User>>().AddAuthorization();
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
{
    o.Events.OnRedirectToLogin = c => { c.Response.StatusCode = 401; return Task.CompletedTask; };
    o.Events.OnValidatePrincipal = async c =>                                             // runs for every request with a cookie
    {
        var user = c.HttpContext.RequestServices.GetRequiredService<User>();              // real life: from a cache or every few minutes
        if (c.Principal!.FindFirstValue("stamp") == user.Stamp) return;
        c.RejectPrincipal();
        await c.HttpContext.SignOutAsync();
    };
});
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();

Task LogIn(HttpContext http, User u) => http.SignInAsync(new ClaimsPrincipal(new ClaimsIdentity([new(ClaimTypes.Name, "rahim"), new("stamp", u.Stamp)], CookieAuthenticationDefaults.AuthenticationScheme)));

app.MapPost("/login", async (Login body, User u, PasswordHasher<User> h, HttpContext http) =>
{
    if (h.VerifyHashedPassword(u, u.Hash, body.Password) == PasswordVerificationResult.Failed) return Results.Unauthorized();
    await LogIn(http, u); return Results.Ok("in");
});
app.MapPost("/password", async (Change body, User u, PasswordHasher<User> h, HttpContext http) =>
{
    if (h.VerifyHashedPassword(u, u.Hash, body.Old) == PasswordVerificationResult.Failed) return Results.BadRequest("The old password is wrong");
    if (body.New.Length < 10) return Results.BadRequest("At least 10 letters");
    u.Hash = h.HashPassword(u, body.New);
    u.Stamp = Guid.NewGuid().ToString("N");                                               // all cookies are old now...
    await LogIn(http, u);                                                                 // ...but this phone gets a new one
    return Results.Ok("changed");
}).RequireAuthorization();
app.MapGet("/me", () => "Rahim's page").RequireAuthorization();
app.Run();

public record Login(string Password);
public record Change(string Old, string New);
public class User { public string Hash { get; set; } = new PasswordHasher<User>().HashPassword(null!, "biryani-123"); public string Stamp { get; set; } = "first"; }`,
check: r`from dotnet_lab import *
import json
u = "127.0.0.1:5000"; J = lambda **k: " -H 'Content-Type: application/json' -d '" + json.dumps(k) + "'"
W = lambda who, path: f"curl -s -w ' (%{{http_code}})' -b /tmp/c-{who} -c /tmp/c-{who} {u}{path}"
site("Rahim logs in #! " + W("rahim", "/login") + J(password="biryani-123"), "a thief knows the password and logs in too #! " + W("thief", "/login") + J(password="biryani-123"), "Rahim changes it, wrong old one #! " + W("rahim", "/password") + J(old="x", new="a-new-long-one"), "Rahim changes it #! " + W("rahim", "/password") + J(old="biryani-123", new="a-new-long-one"), "Rahim opens his page #! " + W("rahim", "/me"), "the thief opens it #! " + W("thief", "/me"))`,
steps: [
[
"if (c.Principal!.FindFirstValue(\"stamp\") == user.Stamp) return;",
"The cookie carries the stamp from the day it was made. We compare it with the one of today.",
"Cookie-তে থাকে তৈরি হওয়ার দিনের stamp। আজকেরটার সঙ্গে মেলাই।"
],
[
"if (h.VerifyHashedPassword(u, u.Hash, body.Old) == PasswordVerificationResult.Failed) return Results.BadRequest(",
"Ask for the old password, also when he is logged in. Somebody may have left his computer open.",
"Login থাকলেও পুরোনো password চান। কেউ computer খোলা রেখে যেতে পারে।"
],
[
"u.Stamp = Guid.NewGuid().ToString(\"N\");",
"ASP.NET Core Identity does this for you, it is the column SecurityStamp. Now you know why it is there.",
"ASP.NET Core Identity এটা নিজেই করে, সেটাই SecurityStamp column। এখন জানেন কেন আছে।"
]
],
},
29: {
title: "The phone is lost: recovery codes · Phone হারিয়ে গেছে: recovery code",
en: "With 2FA on, a lost phone means a locked door. So give the user ten codes on the first day, to print and keep at home. Each works one time. Save only their hashes, like passwords.",
bn: "2FA চালু থাকলে phone হারানো মানে দরজা বন্ধ। তাই প্রথম দিনেই user-কে দশটা code দিন, ছাপিয়ে বাসায় রাখতে। প্রতিটা একবার চলে। Password-এর মতো শুধু hash রাখুন।",
lang: "csharp",
code: r`using System.Security.Cryptography;
using System.Text;

var store = new RecoveryCodes();
string[] paper = store.CreateNew("rahim");                      // shown ONE time, then only the hashes are left
Console.WriteLine($"{paper.Length} codes, they look like {new string('x', 5)}-{new string('x', 5)} ({paper[0].Length} letters)");

Console.WriteLine("first code:       " + store.Use("rahim", paper[0]));
Console.WriteLine("the same again:   " + store.Use("rahim", paper[0]));
Console.WriteLine("typed badly:      " + store.Use("rahim", " " + paper[1].ToUpper().Replace("-", " ")));
Console.WriteLine("a wrong one:      " + store.Use("rahim", "aaaaa-bbbbb"));
Console.WriteLine("left:             " + store.Left("rahim"));
string[] fresh = store.CreateNew("rahim");
Console.WriteLine("an old one after new paper: " + store.Use("rahim", paper[5]));

public class RecoveryCodes
{
    const string Letters = "abcdefghjkmnpqrstuvwxyz23456789";    // no i, l, o, 0, 1: people mix them up
    readonly Dictionary<string, HashSet<string>> table = [];     // real life: a table (UserId, CodeHash, UsedAt)

    public string[] CreateNew(string user)
    {
        string[] codes = [.. Enumerable.Range(0, 10).Select(_ => RandomNumberGenerator.GetString(Letters, 10).Insert(5, "-"))];
        table[user] = [.. codes.Select(Hash)];                   // the old paper is worth nothing now
        return codes;
    }
    public bool Use(string user, string typed) => table.TryGetValue(user, out var hashes) && hashes.Remove(Hash(typed));      // Remove says true only once
    public int Left(string user) => table[user].Count;

    static string Hash(string code)
    {
        string clean = new([.. code.ToLowerInvariant().Where(char.IsLetterOrDigit)]);       // spaces, capitals and dashes do not matter
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(clean)));
    }
}`,
check: r`from dotnet_lab import *
console()`,
steps: [
[
"RandomNumberGenerator.GetString(Letters, 10).Insert(5, \"-\")",
"Ten letters out of 31: nobody can guess that. Because it is so random, the fast SHA256 is enough here. For passwords it is not.",
"31 অক্ষর থেকে দশটা: আন্দাজ অসম্ভব। এত এলোমেলো বলে এখানে দ্রুত SHA256-ই যথেষ্ট। Password-এ নয়।"
],
[
"hashes.Remove(Hash(typed))",
"Check and delete in one step. In SQL: UPDATE ... SET UsedAt = now WHERE UsedAt IS NULL, and look if 1 row changed.",
"যাচাই ও মোছা এক ধাপে। SQL-এ: UPDATE ... SET UsedAt = now WHERE UsedAt IS NULL, আর দেখুন 1 row বদলাল কি না।"
],
[
".Where(char.IsLetterOrDigit)",
"A person in panic types badly. Be kind with spaces and capitals, be strict with the code.",
"ভয়ে মানুষ ভুল লেখে। ফাঁকা জায়গা ও বড় হাতের অক্ষরে নরম হোন, code-এ কড়া।"
]
],
},
30: {
title: "Eight real situations: choose and say why · আটটি বাস্তব অবস্থা: বাছুন, কেন বলুন",
en: "A table is easy to read and easy to forget. Here are eight situations from offices in Bangladesh. Cover the answer, choose, then compare. The reason is worth more than the choice.",
bn: "Table পড়া সহজ, ভোলাও সহজ। এখানে বাংলাদেশের অফিসের আটটা অবস্থা। উত্তর ঢেকে বাছুন, তারপর মেলান। বাছাইয়ের চেয়ে কারণটা দামি।",
lang: "text",
code: r`1  A React website and an Android app need products.
   REST        both know it, a browser can call it, answers can be cached

2  Your service asks the price service 5,000 times a second. Both are .NET, both are yours.
   gRPC        small messages, one open connection, a fixed contract. No browser needed

3  The central bank gives you a WSDL file from 2009.
   SOAP        they decide. Hide it behind your own interface, so only one class knows

4  bKash must tell you when a customer has paid.
   Webhook     they call you. And once a night you ask them for the list, because a webhook can be lost

5  The order is saved. Now stock, SMS, invoice and report must happen, some are slow.
   A queue     RabbitMQ. The customer does not wait, and a crash loses nothing

6  A delivery man moves on the map of the customer.
   SignalR     the server pushes. Asking every second would be 60 calls a minute for each customer

7  An AI assistant should look up the leave days of an employee.
   MCP         it can read which tools exist. With the rights of the user, not of an admin

8  A partner wants 2 million rows each night.
   A file      CSV on SFTP or S3, with a checksum. Nobody downloads 2 million rows through pages

THE QUESTIONS TO ASK, in this order
   Who is on the other side, and can I change him?     Who starts: me or they?
   Must the user wait for the answer?                  How often, and how big?       What happens when it fails?`,
steps: [
[
"Webhook     they call you. And once a night you ask them for the list, because a webhook can be lost",
"Two ways together: fast news by webhook, and a nightly check that nothing is missing. This is called reconciliation, and every bank does it.",
"দুই উপায় একসঙ্গে: webhook-এ দ্রুত খবর, আর রাতে মিলিয়ে দেখা কিছু বাদ গেল কি না। একে বলে reconciliation, সব bank করে।"
],
[
"A file      CSV on SFTP or S3, with a checksum. Nobody downloads 2 million rows through pages",
"Do not be ashamed of a file. For big nightly data it is simple, cheap and easy to repeat.",
"File নিয়ে লজ্জা নেই। রাতের বড় data-র জন্য এটা সহজ, সস্তা, আবার করাও সহজ।"
],
[
"Who is on the other side, and can I change him?",
"This question alone answers half of the cases. You will not teach the central bank gRPC.",
"এই এক প্রশ্নেই অর্ধেক উত্তর মেলে। Central bank-কে gRPC শেখাতে পারবেন না।"
]
],
},
31: {
title: "A clean stop: finish the work, then close · পরিষ্কার থামা: কাজ শেষ, তারপর বন্ধ",
en: "At every update the server says: stop please (SIGTERM). A good app takes no new visitors, finishes the open requests, and then goes. A bad app cuts a payment in the middle. See a slow request survive the stop.",
bn: "প্রতি update-এ server বলে: দয়া করে থামো (SIGTERM)। ভালো app নতুন কাউকে নেয় না, খোলা request শেষ করে, তারপর যায়। খারাপ app payment মাঝখানে কেটে দেয়। দেখুন ধীর request থামার পরও শেষ হয়।",
lang: "csharp",
code: r`var builder = WebApplication.CreateBuilder(args);
builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(25));      // Docker kills after 10 by default: docker stop -t 30
builder.Services.AddHostedService<Goodbye>();
var app = builder.Build();
bool closing = false;
app.Lifetime.ApplicationStopping.Register(() => { closing = true; Console.WriteLine("1. stop signal: no new visitors"); });
app.Lifetime.ApplicationStopped.Register(() => Console.WriteLine("4. everything is closed"));

app.MapGet("/ready", () => closing ? Results.StatusCode(503) : Results.Ok());       // the load balancer sees it and sends people to another server
app.MapPost("/pay", async () =>
{
    Console.WriteLine("0. payment starts");
    await Task.Delay(1500);                                                         // not with the stop signal: this work must finish
    Console.WriteLine("2. payment is saved");
    return "paid";
});
app.Run();

public class Goodbye : IHostedService
{
    public Task StartAsync(CancellationToken stop) => Task.CompletedTask;
    public Task StopAsync(CancellationToken stop) { Console.WriteLine("3. logs are written, connections closed"); return Task.CompletedTask; }
}
/*  DOCKERFILE     ENTRYPOINT ["dotnet", "Shop.dll"]      the list form. With the text form the signal never reaches your app
    KUBERNETES     terminationGracePeriodSeconds: 30
    IIS            shutdownTimeLimit="30"                                                                                  */`,
check: r`from dotnet_lab import *
site("curl -X POST /pay, and 0.3 seconds later: kill -TERM (an update) #! (sleep 0.3; pkill -TERM -f 'Release/net10.0/app.dll') & curl -s -w ' (%{http_code})' -X POST 127.0.0.1:5000/pay; sleep 0.7", "curl /ready afterwards #! curl -s -o /dev/null -w '%{http_code}' 127.0.0.1:5000/ready; echo ' (nobody answers any more)'")`,
steps: [
[
"o.ShutdownTimeout = TimeSpan.FromSeconds(25)",
"So long .NET waits for open requests. The limit outside, in Docker or Kubernetes, must be a little longer.",
".NET এতক্ষণ খোলা request-এর জন্য অপেক্ষা করে। বাইরের সীমা, Docker বা Kubernetes-এ, একটু বেশি হতে হবে।"
],
[
"closing ? Results.StatusCode(503) : Results.Ok()",
"'I am alive, but please send nobody.' That is what a readiness check is for.",
"'বেঁচে আছি, কিন্তু কাউকে পাঠাবেন না।' Readiness check এজন্যই।"
],
[
"await Task.Delay(1500);",
"Give the stop signal to waiting and reading, not to the last step that saves money.",
"থামার সংকেত দিন অপেক্ষা ও পড়ার কাজে, টাকা save করার শেষ ধাপে নয়।"
]
],
},
32: {
title: "Tests for the salary rules of the project · Project-এর বেতনের নিয়মের test",
en: "The project has the raise rule inside a stored procedure. In many teams the same rule also lives in C#, so it can be tested in a millisecond. Here is the rule with tests for the borders: 0, 1, 20, 21.",
bn: "Project-এ বেতন বাড়ানোর নিয়ম stored procedure-এ। অনেক team একই নিয়ম C#-এও রাখে, যাতে এক millisecond-এ test হয়। এখানে নিয়মটা, সীমানার test-সহ: 0, 1, 20, 21।",
lang: "csharp",
code: r`public class Employee(string name, decimal salary)
{
    public string Name => name;
    public decimal Salary { get; private set; } = salary;
    public List<Change> History { get; } = [];
    public void Raise(decimal percent, string by, DateOnly day)
    {
        if (percent is < 1 or > 20) throw new ArgumentOutOfRangeException(nameof(percent), "A raise is 1 to 20 percent");
        if (History.LastOrDefault() is { } last && last.Day.AddMonths(6) > day) throw new InvalidOperationException("Only one raise in 6 months");
        decimal old = Salary;
        Salary = Math.Round(Salary * (1 + percent / 100), 2, MidpointRounding.AwayFromZero);
        History.Add(new(old, Salary, by, day));
    }
}
public record Change(decimal Old, decimal New, string By, DateOnly Day);

public class RaiseTests
{
    static readonly DateOnly jan = new(2026, 1, 1);
    readonly Employee rahim = new("Rahim", 50000);

    [Theory, InlineData(1, 50500), InlineData(10, 55000), InlineData(20, 60000)]
    public void Good_percents(decimal percent, decimal expected) { rahim.Raise(percent, "mina", jan); Assert.Equal(expected, rahim.Salary); }

    [Theory, InlineData(0), InlineData(0.99), InlineData(20.01), InlineData(-5)]
    public void Bad_percents_change_nothing(decimal percent)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => rahim.Raise(percent, "mina", jan));
        Assert.Equal(50000, rahim.Salary); Assert.Empty(rahim.History);
    }
    [Fact] public void The_history_says_who_and_what()
    {
        rahim.Raise(10, "mina", jan);
        Assert.Equal(new Change(50000, 55000, "mina", jan), Assert.Single(rahim.History));
    }
    [Fact] public void Five_months_are_too_early_six_are_fine()
    {
        rahim.Raise(10, "mina", jan);
        Assert.Throws<InvalidOperationException>(() => rahim.Raise(5, "mina", jan.AddMonths(5)));
        rahim.Raise(5, "mina", jan.AddMonths(6));
        Assert.Equal(57750, rahim.Salary);
    }
}`,
check: r`from dotnet_lab import *
tests()`,
steps: [
[
"InlineData(0), InlineData(0.99), InlineData(20.01), InlineData(-5)",
"Mistakes live at the borders. Test the last good value and the first bad one.",
"ভুল থাকে সীমানায়। শেষ ঠিক মান আর প্রথম ভুল মান test করুন।"
],
[
"Assert.Equal(50000, rahim.Salary); Assert.Empty(rahim.History);",
"It is not enough that an error comes. Nothing may have changed.",
"শুধু error আসাই যথেষ্ট নয়। কিছু বদলানো চলবে না।"
],
[
"Assert.Equal(new Change(50000, 55000, \"mina\", jan), Assert.Single(rahim.History));",
"Change is a record, so one line compares all four values.",
"Change হলো record, তাই এক লাইনে চারটা মান মেলে।"
]
],
},
33: {
title: "Twelve 'what would you do?' questions · বারোটি 'আপনি কী করতেন?' প্রশ্ন",
en: "Senior interviewers do not ask for definitions. They tell a story and wait. Read the story, say your steps aloud, then look. Always start with how you would find out, and only then with the repair.",
bn: "Senior interviewer সংজ্ঞা চান না। একটা গল্প বলেন আর অপেক্ষা করেন। গল্প পড়ুন, জোরে ধাপ বলুন, তারপর দেখুন। সবসময় আগে বলুন কীভাবে কারণ খুঁজবেন, তারপর ঠিক করা।",
lang: "text",
code: r` 1  The API is slow since yesterday.        what changed yesterday? then metrics: which address. then its SQL and its plan
 2  Slow only in the morning.               many users: a missing index, a full connection pool, a cold cache. measure at 9
 3  Memory grows until it restarts.         dotnet-gcdump two times, compare. usual: a static list, an event, HttpClient, no end for cache
 4  A customer paid two times.              give the money back first. then: idempotency key, unique index, a test for it
 5  'Sometimes' a 500.                      the trace id, the log. often two users at once, a timeout, a null from outside
 6  The partner is down for an hour.        timeout, retry with breaks, circuit breaker, a queue, a clear text for the user
 7  A secret was pushed to GitHub.          change the secret NOW. then clean Git, look who used it, add a scanner
 8  Add a column to a table of 100 million. NULL first, no lock at noon, fill in parts, then NOT NULL. old code must still run
 9  The boss wants it today, no tests.      a small part today with tests for the money, the rest tomorrow. say the risk in one sentence
10  Two services need the same data.        one owner. the other asks him or gets events. never two writers on one table
11  Your code broke production.             go back to the last version, tell people, repair in peace, write down what to change
12  You and a colleague do not agree.       what do we both want? write the two ways with their price, try the smaller one`,
steps: [
[
" 1  The API is slow since yesterday.        what changed yesterday? then metrics: which address. then its SQL and its plan",
"'What changed?' is the best first question of all. A release, more data, a new customer, a new setting.",
"'কী বদলেছে?' সবচেয়ে ভালো প্রথম প্রশ্ন। নতুন release, বেশি data, নতুন customer, নতুন setting।"
],
[
" 4  A customer paid two times.              give the money back first. then: idempotency key, unique index, a test for it",
"Start with the person and not with the code. Interviewers notice that at once.",
"Code নয়, আগে মানুষ। Interviewer এটা সঙ্গে সঙ্গে খেয়াল করেন।"
],
[
"11  Your code broke production.             go back to the last version, tell people, repair in peace, write down what to change",
"Everybody has broken production. They want to hear that you stay calm and hide nothing.",
"Production সবাই ভেঙেছে। তারা শুনতে চান আপনি শান্ত থাকেন আর কিছু লুকান না।"
]
],
},
};
