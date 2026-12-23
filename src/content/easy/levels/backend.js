// Intermediate (m, mc) and Advanced (a, ac, q) content for modules 18 to 21.
// sh: true means the example is a shell script. Real outputs: scripts/run-level-code.mjs.
const cs = String.raw;
export default {
  "18-0": {
    m: ["ASP.NET Core gives every request a token. When the user closes the page, the token fires. Take it as a parameter and pass it to the database and to HttpClient. CreateLinkedTokenSource joins it with your own time limit.", "ASP.NET Core প্রতিটি request-এ একটি token দেয়। User পাতা বন্ধ করলে token সংকেত দেয়। এটি parameter হিসেবে নিয়ে database ও HttpClient-এ পাঠান। CreateLinkedTokenSource দিয়ে নিজের সময়সীমা জোড়া যায়।"],
    mc: cs`using var user = new CancellationTokenSource();
user.CancelAfter(30);                                  // the user leaves
using var both = CancellationTokenSource.CreateLinkedTokenSource(user.Token);
both.CancelAfter(TimeSpan.FromSeconds(5));             // our own limit
try { await Task.Delay(2000, both.Token); }
catch (OperationCanceledException)
{
    Console.WriteLine(user.IsCancellationRequested ? "User left" : "Too slow");
}`,
    a: ["A timeout does not mean the other side did nothing. The bank may have taken the money after you stopped waiting. So check the state or use an idempotency key before you try again. Do not cancel the last step that saves the result.", "Timeout মানে ওপাশে কিছু হয়নি, তা নয়। আপনি অপেক্ষা থামানোর পরেও bank টাকা কেটে থাকতে পারে। তাই আবার চেষ্টার আগে অবস্থা দেখুন বা idempotency key দিন। ফল save করার শেষ ধাপ cancel করবেন না।"],
    ac: cs`bool moneyTaken = false;
async Task PayAsync() { await Task.Delay(80); moneyTaken = true; }   // the bank ignores our token
var pay = PayAsync();
try { await pay.WaitAsync(TimeSpan.FromMilliseconds(20)); }
catch (TimeoutException) { Console.WriteLine("Timeout: result is UNKNOWN, not failed"); }
await Task.Delay(120);
Console.WriteLine($"Money taken: {moneyTaken}");`,
    q: ["A payment call timed out. Can you just retry?", "Only with the same idempotency key, or after checking its status. The first call may have worked.", "Payment call timeout হলো। আবার পাঠানো যাবে?", "শুধু একই idempotency key দিয়ে, বা status দেখে। প্রথমটি সফল হয়ে থাকতে পারে।"],
  },
  "18-1": {
    m: ["Two people open the same row. Both save. Without a check the second save wipes out the first. Put a version in the row. EF adds 'WHERE Version = old one' to the UPDATE. If no row changed, someone was faster.", "দুজন একই row খুললেন, দুজনই save করলেন। Check না থাকলে দ্বিতীয় save প্রথমটি মুছে দেয়। Row-এ version রাখুন। EF UPDATE-এ 'WHERE Version = আগেরটি' যোগ করে। কোনো row না বদলালে অন্য কেউ আগে save করেছে।"],
    mc: cs`using Microsoft.EntityFrameworkCore;
var con = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:");
con.Open();
using (var db = new Shop(con)) { db.Database.EnsureCreated(); db.Add(new Item { Id = 1, Stock = 10 }); db.SaveChanges(); }
using var asha = new Shop(con);
using var rohan = new Shop(con);
var a = asha.Items.Single();
var r = rohan.Items.Single();
a.Stock = 9; a.Version++; asha.SaveChanges();
r.Stock = 5; r.Version++;
try { rohan.SaveChanges(); }
catch (DbUpdateConcurrencyException) { Console.WriteLine("409: someone changed it first. Load it again."); }
class Item { public int Id { get; set; } public int Stock { get; set; } [System.ComponentModel.DataAnnotations.ConcurrencyCheck] public int Version { get; set; } }
class Shop(Microsoft.Data.Sqlite.SqliteConnection c) : DbContext
{
    public DbSet<Item> Items => Set<Item>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite(c);
}`,
    a: ["Optimistic is best when clashes are rare. If a hundred people fight for one row, most of them will fail and retry, so a lock or one atomic UPDATE is better. For stock, let the database do the math in one step.", "সংঘর্ষ কম হলে optimistic সেরা। একশ জন এক row নিয়ে টানাটানি করলে বেশির ভাগ ব্যর্থ হয়ে আবার চেষ্টা করবে, তখন lock বা একটি atomic UPDATE ভালো। Stock-এর হিসাব এক ধাপে database-কেই করতে দিন।"],
    ac: cs`using Microsoft.Data.Sqlite;
using var con = new SqliteConnection("Data Source=:memory:");
con.Open();
int Run(string sql) { using var c = con.CreateCommand(); c.CommandText = sql; return c.ExecuteNonQuery(); }
Run("CREATE TABLE Stock(Id INT, Qty INT); INSERT INTO Stock VALUES(1, 3)");
for (int buyer = 1; buyer <= 5; buyer++)
{
    int rows = Run("UPDATE Stock SET Qty = Qty - 1 WHERE Id = 1 AND Qty > 0");
    Console.WriteLine($"Buyer {buyer}: {(rows == 1 ? "bought" : "sold out")}");
}`,
    q: ["Optimistic or pessimistic locking?", "Optimistic checks a version at save and suits rare clashes. Pessimistic locks the row first and suits hot rows.", "Optimistic না pessimistic locking?", "Optimistic save-এর সময় version দেখে, সংঘর্ষ কম হলে ভালো। Pessimistic আগে row lock করে, ব্যস্ত row-তে ভালো।"],
  },
  "18-2": {
    m: ["The client makes one key for one action and sends the same key on every retry. The server saves the key with the answer. If the key comes again, the server gives the old answer and does no new work.", "Client এক কাজের জন্য একটি key বানায়, প্রতিটি retry-তে একই key পাঠায়। Server key ও উত্তর একসাথে রাখে। Key আবার এলে পুরোনো উত্তর দেয়, নতুন কাজ করে না।"],
    mc: cs`var done = new Dictionary<string, string>();
decimal balance = 1000;
string Pay(string key, decimal amount)
{
    if (done.TryGetValue(key, out var old)) return old + " (same answer again)";
    balance -= amount;
    return done[key] = $"Paid {amount}";
}
string key = "order-77";
Console.WriteLine(Pay(key, 200));
Console.WriteLine(Pay(key, 200));        // the phone sent it twice
Console.WriteLine($"Balance {balance}");`,
    a: ["Two copies can arrive in the same millisecond. A check and then an insert lets both pass. The unique index in the database is the real guard, in the same transaction as the money. Save a hash of the body too: same key with a different amount is an error.", "দুটি কপি একই মুহূর্তে আসতে পারে। আগে দেখা, পরে insert করলে দুটিই ঢুকে যায়। আসল পাহারা database-এর unique index, টাকার সাথে একই transaction-এ। Body-র hash-ও রাখুন: একই key কিন্তু ভিন্ন টাকা মানে error।"],
    ac: cs`using Microsoft.Data.Sqlite;
using var con = new SqliteConnection("Data Source=:memory:");
con.Open();
void Run(string sql) { using var c = con.CreateCommand(); c.CommandText = sql; c.ExecuteNonQuery(); }
Run("CREATE TABLE Keys(Id TEXT PRIMARY KEY, Hash TEXT); CREATE TABLE Acc(Balance INT); INSERT INTO Acc VALUES(1000)");
string Pay(string key, int amount)
{
    using var tx = con.BeginTransaction();
    try
    {
        Run($"INSERT INTO Keys VALUES('{key}', '{amount}')");   // the guard comes first
        Run($"UPDATE Acc SET Balance = Balance - {amount}");
        tx.Commit();
        return "200 paid";
    }
    catch (SqliteException)
    {
        tx.Rollback();
        using var c = con.CreateCommand();
        c.CommandText = $"SELECT Hash FROM Keys WHERE Id = '{key}'";
        return (string)c.ExecuteScalar()! == amount.ToString() ? "200 already paid" : "422 same key, other body";
    }
}
Console.WriteLine(Pay("k1", 200));
Console.WriteLine(Pay("k1", 200));
Console.WriteLine(Pay("k1", 999));`,
    q: ["Which HTTP methods are idempotent by nature?", "GET, PUT and DELETE. POST is not, so it needs a key.", "কোন HTTP method স্বভাবতই idempotent?", "GET, PUT ও DELETE। POST নয়, তাই key লাগে।"],
  },
  "18-3": {
    m: ["You must save an order and send a message. If the app dies between the two, one is lost. So save the message in an Outbox table in the same transaction. A small worker sends it later and marks it sent.", "Order save করতে হবে, message-ও পাঠাতে হবে। দুটির মাঝে app মরলে একটি হারায়। তাই message-ও একই transaction-এ Outbox table-এ রাখুন। ছোট একটি worker পরে পাঠিয়ে 'পাঠানো' চিহ্ন দেয়।"],
    mc: cs`var orders = new List<int>();
var outbox = new List<(int Id, string Text, bool Sent)>();
void SaveOrder(int id)                       // one transaction in a real database
{
    orders.Add(id);
    outbox.Add((id, $"OrderPlaced {id}", false));
}
void Worker()
{
    for (int i = 0; i < outbox.Count; i++)
        if (!outbox[i].Sent)
        {
            Console.WriteLine($"send -> {outbox[i].Text}");
            outbox[i] = outbox[i] with { Sent = true };
        }
}
SaveOrder(1);
SaveOrder(2);
Worker();
Worker();                                    // nothing left to send`,
    a: ["The worker can die after sending and before marking. Then the message goes twice. This is at-least-once delivery, and it is normal. So the receiver keeps an Inbox of ids it has seen and skips a repeat. Clean old rows, or the table grows for ever.", "Worker পাঠানোর পর, চিহ্ন দেওয়ার আগে মরতে পারে। তখন message দুবার যায়। একে at-least-once বলে, এটি স্বাভাবিক। তাই receiver দেখা id-র Inbox রাখে, আবার এলে বাদ দেয়। পুরোনো row মুছুন, নইলে table বাড়তেই থাকবে।"],
    ac: cs`var inbox = new HashSet<Guid>();
int stock = 10;
void Handle(Guid eventId, int qty)
{
    if (!inbox.Add(eventId)) { Console.WriteLine("Seen before, skip"); return; }
    stock -= qty;
    Console.WriteLine($"Stock {stock}");
}
var id = Guid.NewGuid();
Handle(id, 2);
Handle(id, 2);              // the worker sent it again after a crash
Handle(Guid.NewGuid(), 1);`,
    q: ["What problem does the outbox solve?", "The dual write: the database and the broker cannot share one transaction, so one of the two could be lost.", "Outbox কোন সমস্যা মেটায়?", "Dual write: database ও broker এক transaction-এ পড়ে না, তাই একটি হারাতে পারত।"],
  },
  "18-4": {
    m: ["Live asks: is the process alive? If not, restart it. Ready asks: can it do work now? If not, send no users, but do not restart. So the database check belongs to ready, not to live.", "Live জিজ্ঞাসা করে: process বেঁচে আছে? না হলে restart। Ready জিজ্ঞাসা করে: এখন কাজ করতে পারবে? না হলে user পাঠাবেন না, কিন্তু restart-ও নয়। তাই database check ready-তে, live-এ নয়।"],
    mc: cs`using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;
bool dbUp = false;
var b = WebApplication.CreateBuilder();
b.Logging.ClearProviders();
b.WebHost.UseUrls("http://127.0.0.1:0");
b.Services.AddHealthChecks().AddCheck("db", () => dbUp ? HealthCheckResult.Healthy() : HealthCheckResult.Unhealthy(), new[] { "ready" });
var app = b.Build();
app.MapHealthChecks("/live", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
foreach (bool up in new[] { false, true })
{
    dbUp = up;
    Console.WriteLine($"db {(up ? "up  " : "down")}: live {(int)(await http.GetAsync("/live")).StatusCode}, ready {(int)(await http.GetAsync("/ready")).StatusCode}");
}`,
    a: ["If live checks the database and the database is slow for one minute, Kubernetes restarts all your pods at once. A small problem becomes a full outage. Keep checks quick, give them a timeout, and do not show inner details to the public.", "Live যদি database দেখে, আর database এক মিনিট ধীর হয়, Kubernetes সব pod একসাথে restart করবে। ছোট সমস্যা বড় বিপর্যয় হবে। Check দ্রুত রাখুন, timeout দিন, ভেতরের তথ্য বাইরে দেখাবেন না।"],
    ac: cs`int Restarts(bool liveChecksDb)
{
    int restarts = 0, fails = 0;
    for (int second = 0; second < 60; second += 10)      // the database is down for a minute
    {
        bool liveOk = !liveChecksDb;
        fails = liveOk ? 0 : fails + 1;
        if (fails == 3) { restarts++; fails = 0; }        // failureThreshold: 3
    }
    return restarts;
}
Console.WriteLine($"live checks the database: every pod restarts {Restarts(true)} times");
Console.WriteLine($"live checks only the app: {Restarts(false)} restarts");`,
    q: ["What should a readiness check include?", "The things a request really needs, such as the database. Not optional services.", "Readiness check-এ কী থাকবে?", "Request-এর জন্য যা সত্যিই লাগে, যেমন database। ঐচ্ছিক service নয়।"],
  },
  "18-5": {
    m: ["Settings come in layers: appsettings.json, then appsettings.Production.json, then environment variables. The last one wins. Bind a section to a class and check it at start, so a wrong setting stops the app at once.", "Setting আসে স্তরে স্তরে: appsettings.json, তারপর appsettings.Production.json, তারপর environment variable। শেষেরটি জেতে। একটি section-কে class-এ বসান ও শুরুতেই যাচাই করুন, তাহলে ভুল setting-এ app সাথে সাথে থামে।"],
    mc: cs`using Microsoft.Extensions.Configuration;
Environment.SetEnvironmentVariable("Mail__Port", "2525");      // __ means :
var config = new ConfigurationBuilder()
    .AddInMemoryCollection(new Dictionary<string, string?> { ["Mail:Host"] = "smtp.local", ["Mail:Port"] = "25" })  // like appsettings.json
    .AddEnvironmentVariables()
    .Build();
var mail = config.GetSection("Mail").Get<MailOptions>()!;
Console.WriteLine($"{mail.Host}:{mail.Port}");
class MailOptions { public string Host { get; set; } = ""; public int Port { get; set; } }`,
    a: ["A secret in Git stays in the history for ever. If it happens, change the secret first, then clean the history. On your computer use dotnet user-secrets. In production use a vault or the platform's secret store, and give each app its own.", "Git-এ যাওয়া secret history-তে চিরকাল থাকে। এমন হলে আগে secret বদলান, তারপর history পরিষ্কার করুন। নিজের computer-এ dotnet user-secrets, production-এ vault বা platform-এর secret store। প্রতিটি app-এর আলাদা secret দিন।"],
    ac: cs`using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
var b = Host.CreateApplicationBuilder();
b.Logging.ClearProviders();
b.Services.AddOptions<PayOptions>().Configure(o => { o.Url = ""; o.TimeoutSeconds = 500; })
    .ValidateDataAnnotations().ValidateOnStart();
try { await b.Build().StartAsync(); }
catch (OptionsValidationException ex) { foreach (var f in ex.Failures) Console.WriteLine("Stopped at start: " + f); }
class PayOptions
{
    [Required] public string Url { get; set; } = "";
    [Range(1, 60)] public int TimeoutSeconds { get; set; }
}`,
    q: ["IOptions, IOptionsSnapshot or IOptionsMonitor?", "IOptions reads once. Snapshot reads again for each request. Monitor sees changes live and works in singletons.", "IOptions, IOptionsSnapshot না IOptionsMonitor?", "IOptions একবার পড়ে। Snapshot প্রতি request-এ নতুন করে পড়ে। Monitor বদল সাথে সাথে দেখে, singleton-এও চলে।"],
  },
  "18-6": {
    m: ["A unit test checks one class. An integration test sends a real HTTP request through routing, middleware, JSON and the database code. WebApplicationFactory runs the app inside the test, with no port and no deploy.", "Unit test একটি class দেখে। Integration test আসল HTTP request পাঠায়, যা routing, middleware, JSON ও database code পার হয়। WebApplicationFactory test-এর ভেতরেই app চালায়, port বা deploy লাগে না।"],
    mc: cs`var b = WebApplication.CreateBuilder();
b.Logging.ClearProviders();
b.WebHost.UseUrls("http://127.0.0.1:0");
var app = b.Build();
app.MapPost("/orders", (Order o) => o.Qty > 0 ? Results.Created("/orders/1", o) : Results.BadRequest("Qty must be more than 0"));
await app.StartAsync();
using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
await Check("good order", new Order("Rice", 2), 201);
await Check("zero order", new Order("Rice", 0), 400);
async Task Check(string name, Order o, int want)
{
    int got = (int)(await client.PostAsJsonAsync("/orders", o)).StatusCode;
    Console.WriteLine($"{(got == want ? "PASS" : "FAIL")} {name}: {got}");
}
record Order(string Item, int Qty);`,
    a: ["The EF in-memory provider lies: it has no unique index, no transaction and no real SQL. Test with the same database engine as production, started in a container by Testcontainers. Each test must make its own data, so the order of tests never matters.", "EF-এর in-memory provider ভুল ধারণা দেয়: এতে unique index, transaction বা আসল SQL নেই। Production-এর একই database Testcontainers দিয়ে container-এ চালিয়ে test করুন। প্রতিটি test নিজের data বানাবে, তাহলে ক্রমে কিছু যায় আসে না।"],
    ac: cs`using Microsoft.Data.Sqlite;
var fakeDb = new List<string>();                    // like an in-memory fake
fakeDb.Add("asha@mail.com");
fakeDb.Add("asha@mail.com");
Console.WriteLine($"Fake: {fakeDb.Count} users, the bug is hidden");
using var con = new SqliteConnection("Data Source=:memory:");
con.Open();
using var cmd = con.CreateCommand();
cmd.CommandText = "CREATE TABLE Users(Email TEXT UNIQUE); INSERT INTO Users VALUES('asha@mail.com')";
cmd.ExecuteNonQuery();
cmd.CommandText = "INSERT INTO Users VALUES('asha@mail.com')";
try { cmd.ExecuteNonQuery(); }
catch (SqliteException ex) { Console.WriteLine("Real engine: " + ex.Message); }`,
    q: ["Why not only unit tests?", "Units can all pass while the parts do not fit: a wrong route, a wrong JSON name or a wrong SQL.", "শুধু unit test কেন যথেষ্ট নয়?", "সব unit পাশ করেও জোড়া না মিলতে পারে: ভুল route, ভুল JSON নাম বা ভুল SQL।"],
  },
  "18-7": {
    m: ["Skip/Take reads and throws away all earlier rows, so page 10,000 is slow. Keyset asks for rows after the last one you saw. With an index the database jumps straight there. Every page costs the same.", "Skip/Take আগের সব row পড়ে ফেলে দেয়, তাই ১০,০০০ নম্বর page ধীর। Keyset বলে শেষ যেটি দেখেছি তার পরেরগুলো দাও। Index থাকলে database সোজা সেখানে যায়। সব page-এর খরচ সমান।"],
    mc: cs`var rows = Enumerable.Range(1, 7).Select(i => $"order {i}").ToList();
int after = 0;
while (true)
{
    var page = Enumerable.Range(1, 7).Where(id => id > after).Take(3).ToList();
    if (page.Count == 0) break;
    Console.WriteLine($"after {after}: {string.Join(", ", page)}");
    after = page[^1];
}`,
    a: ["Sorting by date alone is not safe, because two orders can have the same time. Use (date, id) together. Keyset has a price: you cannot jump to page 57. That is fine for feeds and exports. For an admin table with page numbers, offset is still right.", "শুধু তারিখে সাজানো নিরাপদ নয়, দুটি order-এর সময় এক হতে পারে। (date, id) একসাথে নিন। Keyset-এর দাম: সোজা ৫৭ নম্বর page-এ যাওয়া যায় না। Feed ও export-এ এতে ক্ষতি নেই। Page নম্বরওয়ালা admin table-এ offset-ই ঠিক।"],
    ac: cs`using Microsoft.Data.Sqlite;
using var con = new SqliteConnection("Data Source=:memory:");
con.Open();
using var cmd = con.CreateCommand();
cmd.CommandText = """
    CREATE TABLE Orders(Id INTEGER PRIMARY KEY, Day INT);
    WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 300000) INSERT INTO Orders SELECT i, i/50 FROM n;
    CREATE INDEX IX ON Orders(Day, Id);
    """;
cmd.ExecuteNonQuery();
double Time(string sql) { cmd.CommandText = sql; var w = System.Diagnostics.Stopwatch.StartNew(); for (int i = 0; i < 50; i++) { using var r = cmd.ExecuteReader(); while (r.Read()) { } } return w.Elapsed.TotalMilliseconds; }
double offset = Time("SELECT Id FROM Orders ORDER BY Day, Id LIMIT 20 OFFSET 290000");
double keyset = Time("SELECT Id FROM Orders WHERE (Day, Id) > (5800, 290000) ORDER BY Day, Id LIMIT 20");
Console.WriteLine($"Keyset is more than 10 times faster on a deep page: {offset > keyset * 10}");`,
    q: ["What breaks offset paging when new rows come in?", "The rows shift, so the user sees one row twice or misses one. Keyset does not have this.", "নতুন row এলে offset paging-এ কী হয়?", "Row সরে যায়, তাই একটি দুবার আসে বা বাদ পড়ে। Keyset-এ এটি হয় না।"],
  },
  "19-0": {
    mc: cs`var layers = new[] { "7 App: HTTP", "4 Transport: TCP port 443", "3 Network: IP 10.0.0.7", "2 Link: MAC AA:01" };
string box = "GET /orders";
foreach (var l in layers.Skip(1)) box = $"[{l.Split(':')[0]} {box}]";     // going down: wrap
Console.WriteLine(box);
foreach (var l in layers.Skip(1).Reverse()) box = box[(l.Split(':')[0].Length + 2)..^1];   // going up: open
Console.WriteLine(box);`,
    a: ["Use the layers as a check list from bottom to top. No ping: layer 3. Ping works but the port is closed: layer 4. The port opens but the certificate is bad: layer 6. You get a 500: layer 7. This finds the team to call in one minute.", "Layer-গুলোকে নিচ থেকে উপরে check list হিসেবে নিন। Ping নেই: layer 3। Ping আছে, port বন্ধ: layer 4। Port খোলে, certificate খারাপ: layer 6। 500 আসে: layer 7। এক মিনিটে বোঝা যায় কোন দলকে ডাকবেন।"],
    ac: cs`using System.Net.Sockets;
Console.WriteLine(await Diagnose("no-such-host.invalid", 443));
Console.WriteLine(await Diagnose("127.0.0.1", 9));
static async Task<string> Diagnose(string host, int port)
{
    try
    {
        using var tcp = new TcpClient();
        await tcp.ConnectAsync(host, port);
        return $"{host}:{port} layer 4 is fine, look at layer 7";
    }
    catch (SocketException ex) when (ex.SocketErrorCode == SocketError.ConnectionRefused)
    { return $"{host}:{port} layer 4: nothing listens on this port"; }
    catch (SocketException) { return $"{host}:{port} the name was not found (DNS)"; }
}`,
    q: ["Which layer do a switch, a router and an HTTP proxy use?", "Switch 2, router 3, HTTP proxy 7.", "Switch, router ও HTTP proxy কোন layer-এ কাজ করে?", "Switch 2, router 3, HTTP proxy 7।"],
  },
  "19-1": {
    mc: cs`var jobs = new (string Layer, string Job, string Example)[]
{
    ("Application", "the meaning", "HTTP, DNS, SQL Server (TDS)"),
    ("Transport", "the right program", "TCP, UDP, ports"),
    ("Internet", "the right computer", "IP, routing"),
    ("Link", "the next machine", "Ethernet, Wi-Fi"),
};
foreach (var j in jobs) Console.WriteLine($"{j.Layer,-12} {j.Job,-19} {j.Example}");`,
    a: ["Each layer adds a header, so small messages waste space: 1 byte of text still carries 40 bytes or more of TCP and IP. That is why we batch small writes. A packet is about 1,500 bytes at most. When a VPN makes that smaller, big pages hang while ping still works.", "প্রতিটি layer header যোগ করে, তাই ছোট message-এ অপচয়: ১ byte লেখার সাথেও ৪০ byte-এর বেশি TCP ও IP যায়। তাই ছোট লেখা একসাথে পাঠাই। একটি packet সর্বোচ্চ প্রায় ১,৫০০ byte। VPN এটি ছোট করলে ping চলে কিন্তু বড় পাতা আটকে যায়।"],
    ac: cs`foreach (int body in new[] { 1, 100, 1460, 10000 })
{
    int packets = (int)Math.Ceiling(body / 1460.0);
    int sent = body + packets * 40;                   // 20 IP + 20 TCP
    Console.WriteLine($"{body,5} bytes: {packets} packet(s), {100.0 * body / sent:F0}% is your data");
}`,
    q: ["What is MSS?", "The most data in one TCP segment. Usually 1460 bytes: 1500 minus 20 IP and 20 TCP.", "MSS কী?", "এক TCP segment-এ সর্বোচ্চ data। সাধারণত ১৪৬০ byte: ১৫০০ থেকে IP ২০ ও TCP ২০ বাদ।"],
  },
  "19-2": {
    a: ["Private ranges are 10.x, 172.16 to 172.31 and 192.168.x. Behind a proxy the server sees the proxy's IP. The real one is in X-Forwarded-For, but anyone can write that header. Trust it only when the request came from your own proxy.", "Private range হলো 10.x, 172.16 থেকে 172.31, ও 192.168.x। Proxy-র পেছনে server proxy-র IP দেখে। আসলটি X-Forwarded-For-এ থাকে, কিন্তু যে কেউ এই header লিখতে পারে। শুধু নিজের proxy থেকে এলে বিশ্বাস করুন।"],
    ac: cs`using System.Net;
var myProxy = IPAddress.Parse("10.0.0.5");
Console.WriteLine(RealIp("10.0.0.5", "103.4.5.6"));      // came through our proxy
Console.WriteLine(RealIp("45.9.9.9", "127.0.0.1"));      // attacker writes a fake header
string RealIp(string from, string forwarded) =>
    IPAddress.Parse(from).Equals(myProxy) ? $"use {forwarded}" : $"use {from}, ignore the header";`,
    q: ["Why is 127.0.0.1 in a container not your host?", "Each container has its own loopback. Use the service name or host.docker.internal.", "Container-এর 127.0.0.1 আপনার host নয় কেন?", "প্রতিটি container-এর নিজের loopback আছে। Service-এর নাম বা host.docker.internal দিন।"],
  },
  "19-3": {
    mc: cs`using System.Net;
foreach (string text in new[] { "192.168.1.0/24", "10.0.0.0/28", "172.16.0.0/20" })
{
    var net = IPNetwork.Parse(text);
    int total = 1 << (32 - net.PrefixLength);
    byte[] b = net.BaseAddress.GetAddressBytes();
    Array.Reverse(b);
    byte[] last = BitConverter.GetBytes(BitConverter.ToUInt32(b) + (uint)total - 1);
    Array.Reverse(last);
    Console.WriteLine($"{text}: {total} addresses, {net.BaseAddress} to {new IPAddress(last)}");
}`,
    a: ["Plan subnets before you build. Two networks with the same range can never be joined by VPN. A Kubernetes cluster may take one IP for each pod, so a /24 is full soon. Give public, app and database parts their own subnet, in two zones each.", "বানানোর আগেই subnet ঠিক করুন। একই range-এর দুটি network VPN দিয়ে জোড়া যায় না। Kubernetes প্রতি pod-এ একটি IP নিতে পারে, তাই /24 দ্রুত ভরে। Public, app ও database-এর আলাদা subnet, প্রতিটি দুই zone-এ দিন।"],
    ac: cs`using System.Net;
var office = IPNetwork.Parse("10.0.0.0/16");
foreach (string text in new[] { "10.0.5.0/24", "10.1.0.0/16" })
{
    var other = IPNetwork.Parse(text);
    bool overlap = office.Contains(other.BaseAddress) || other.Contains(office.BaseAddress);
    Console.WriteLine($"{text}: {(overlap ? "overlaps, cannot connect" : "ok")}");
}
for (int zone = 0; zone < 2; zone++)
    Console.WriteLine($"zone {zone + 1}: public 10.1.{zone}.0/24  app 10.1.{10 + zone}.0/24  db 10.1.{20 + zone}.0/24");`,
    q: ["How many hosts fit in a /26?", "64 addresses, 62 usable. Cloud providers keep a few more.", "/26-এ কয়টি host ধরে?", "৬৪টি ঠিকানা, ৬২টি ব্যবহারযোগ্য। Cloud আরও কয়টি রেখে দেয়।"],
  },
  "19-4": {
    a: ["ARP believes any answer. On the same local network an attacker can say 'I am the router' and read your traffic. This is ARP spoofing. HTTPS protects the content, and good switches block false answers. MAC filtering is not security, because a MAC is easy to change.", "ARP যেকোনো উত্তর বিশ্বাস করে। একই local network-এ attacker বলতে পারে 'আমিই router', তারপর আপনার traffic পড়তে পারে। একে ARP spoofing বলে। HTTPS লেখা রক্ষা করে, ভালো switch মিথ্যা উত্তর আটকায়। MAC filter নিরাপত্তা নয়, MAC সহজেই বদলানো যায়।"],
    ac: cs`var seen = new Dictionary<string, string>();
Answer("192.168.0.1", "AA:01");          // the real router
Answer("192.168.0.9", "CC:07");
Answer("192.168.0.1", "BB:66");          // someone else says it is the router
void Answer(string ip, string mac)
{
    if (seen.TryGetValue(ip, out var old) && old != mac)
        Console.WriteLine($"WARNING {ip} moved from {old} to {mac}: spoofing?");
    seen[ip] = mac;
}`,
    q: ["Does a MAC address travel across the internet?", "No. It changes at every router. Only the IP goes end to end.", "MAC address কি internet পার হয়?", "না। প্রতিটি router-এ বদলায়। শুধু IP শেষ পর্যন্ত যায়।"],
  },
  "19-5": {
    a: ["TTL says how long others may remember the answer. Before you move a server, make the TTL small one day earlier. After the move, old answers can live until that TTL ends. In .NET a long-lived HttpClient keeps the old IP, so set PooledConnectionLifetime.", "TTL বলে অন্যরা উত্তর কতক্ষণ মনে রাখবে। Server সরানোর একদিন আগে TTL ছোট করুন। সরানোর পরও ওই TTL পর্যন্ত পুরোনো উত্তর থাকতে পারে। .NET-এ দীর্ঘদিন চলা HttpClient পুরোনো IP ধরে রাখে, তাই PooledConnectionLifetime দিন।"],
    ac: cs`var cache = new Dictionary<string, (string Ip, int Until)>();
string real = "1.1.1.1";
string Ask(string name, int now, int ttl)
{
    if (cache.TryGetValue(name, out var c) && now < c.Until) return $"{c.Ip} (remembered)";
    cache[name] = (real, now + ttl);
    return $"{real} (asked)";
}
Console.WriteLine($"0s:   {Ask("shop.com", 0, 300)}");
real = "2.2.2.2";                                     // we moved the server
Console.WriteLine($"100s: {Ask("shop.com", 100, 300)}");
Console.WriteLine($"301s: {Ask("shop.com", 301, 300)}");
using var client = new HttpClient(new SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(2) });`,
    q: ["A record or CNAME?", "A gives an IP. CNAME gives another name. A root domain normally cannot be a CNAME.", "A record না CNAME?", "A দেয় IP। CNAME দেয় আরেকটি নাম। Root domain সাধারণত CNAME হতে পারে না।"],
  },
  "19-6": {
    a: ["Servers, printers and databases need an address that does not change. Use a reservation: DHCP always gives the same IP to that MAC. If a computer shows 169.254.x.x, it asked and nobody answered. Then look at the DHCP server or the cable, not at your app.", "Server, printer ও database-এর ঠিকানা না বদলানো দরকার। Reservation দিন: DHCP ওই MAC-কে সবসময় একই IP দেয়। Computer-এ 169.254.x.x দেখলে বুঝবেন সে চেয়েছে, কেউ উত্তর দেয়নি। তখন app নয়, DHCP server বা তার দেখুন।"],
    ac: cs`var reserved = new Dictionary<string, string> { ["DB:01"] = "10.0.0.10" };
var pool = new Queue<string>(new[] { "10.0.0.50", "10.0.0.51" });
foreach (string mac in new[] { "PC:01", "DB:01", "PC:02", "PC:03" })
{
    string ip = reserved.TryGetValue(mac, out var fix) ? fix
        : pool.TryDequeue(out var free) ? free
        : "169.254.7.7 (no answer, pool is empty)";
    Console.WriteLine($"{mac} -> {ip}");
}`,
    q: ["What are the four DHCP steps?", "Discover, Offer, Request, Acknowledge: DORA.", "DHCP-র চার ধাপ কী?", "Discover, Offer, Request, Acknowledge: DORA।"],
  },
  "19-7": {
    a: ["In TCP one lost packet makes everything behind it wait. This is head-of-line blocking. HTTP/3 runs on QUIC over UDP, so one lost packet stops only its own stream. If you use UDP yourself, you must handle loss, order and repeats.", "TCP-তে একটি packet হারালে পেছনের সব অপেক্ষা করে। একে head-of-line blocking বলে। HTTP/3 চলে UDP-র উপর QUIC দিয়ে, তাই হারানো packet শুধু নিজের stream থামায়। নিজে UDP নিলে হারানো, ক্রম ও দুবার আসা নিজেকেই সামলাতে হবে।"],
    ac: cs`int[] arrive = { 1, 2, 4, 5, 3 };                 // packet 3 was lost and sent again
var waiting = new SortedSet<int>();
int next = 1;
foreach (int p in arrive)
{
    waiting.Add(p);
    var ready = new List<int>();
    while (waiting.Remove(next)) ready.Add(next++);
    Console.WriteLine($"got {p}: TCP gives app [{string.Join(",", ready)}], UDP gives [{p}]");
}`,
    q: ["Give one good use of UDP.", "DNS, live voice, video or games: a late packet is useless, so do not wait for it.", "UDP-র একটি ভালো ব্যবহার বলুন।", "DNS, live voice, video বা game: দেরিতে আসা packet কাজে লাগে না, তাই অপেক্ষা নয়।"],
  },
  "19-8": {
    a: ["The handshake costs one round trip, and TLS 1.3 costs one more. If the server is 100 ms away, you lose 200 ms before the first byte. So reuse connections. A flood of SYNs with no answer fills the server's list. SYN cookies protect against that.", "Handshake-এ এক round trip লাগে, TLS 1.3-এ আরও একটি। Server ১০০ ms দূরে হলে প্রথম byte-এর আগেই ২০০ ms যায়। তাই connection বারবার ব্যবহার করুন। উত্তরহীন অনেক SYN server-এর তালিকা ভরে দেয়। SYN cookie তা থেকে বাঁচায়।"],
    ac: cs`int rtt = 100;
int newEach = 10 * (rtt + rtt + rtt);            // TCP + TLS 1.3 + request
int reuse = rtt + rtt + 10 * rtt;
Console.WriteLine($"10 calls, new connection each: {newEach} ms");
Console.WriteLine($"10 calls, one connection:      {reuse} ms");`,
    q: ["Why three steps and not two?", "Both sides must learn that the other can send and receive, and agree on the first numbers.", "তিন ধাপ কেন, দুই নয় কেন?", "দুই পক্ষকেই জানতে হয় অন্যজন পাঠাতে ও নিতে পারে, আর প্রথম নম্বরে একমত হতে হয়।"],
  },
  "19-9": {
    a: ["A connection is four numbers: both IPs and both ports. A closed one waits about a minute in TIME_WAIT. If you make a new HttpClient for each call, you use up all the outgoing ports. The site then fails even though CPU is low. Use IHttpClientFactory.", "একটি connection মানে চারটি সংখ্যা: দুই IP ও দুই port। বন্ধ হলে প্রায় এক মিনিট TIME_WAIT-এ থাকে। প্রতি call-এ নতুন HttpClient বানালে বাইরে যাওয়ার port ফুরায়। CPU কম থাকলেও site ব্যর্থ হয়। IHttpClientFactory নিন।"],
    ac: cs`using System.Net;
using System.Net.Sockets;
var server = new TcpListener(IPAddress.Loopback, 0);
server.Start();
int port = ((IPEndPoint)server.LocalEndpoint).Port;
var ports = new HashSet<int>();
for (int i = 0; i < 5; i++)                       // a new client for each call
{
    using var c = new TcpClient();
    await c.ConnectAsync(IPAddress.Loopback, port);
    ports.Add(((IPEndPoint)c.Client.LocalEndPoint!).Port);
}
Console.WriteLine($"5 calls used {ports.Count} different outgoing ports");
Console.WriteLine($"28,000 ports / 60 s of TIME_WAIT = about {28000 / 60} new calls per second, then errors");`,
    q: ["Can two connections use the same server port?", "Yes. The client IP or client port is different, so the four numbers differ.", "দুটি connection কি একই server port নিতে পারে?", "হ্যাঁ। Client-এর IP বা port আলাদা, তাই চারটি সংখ্যা এক নয়।"],
  },
  "19-10": {
    mc: cs`var table = new Dictionary<int, string>();
int nextPort = 40001;
string Out(string inside) { table[nextPort] = inside; return $"103.4.5.6:{nextPort++}"; }
string In(int port) => table.TryGetValue(port, out var who) ? $"goes to {who}" : "dropped, nobody asked for it";
Console.WriteLine($"laptop leaves as {Out("192.168.0.7:5000")}");
Console.WriteLine($"phone  leaves as {Out("192.168.0.8:5000")}");
Console.WriteLine($"answer to 40002 {In(40002)}");
Console.WriteLine($"stranger to 50000 {In(50000)}");`,
    a: ["NAT hides machines, but it is not a firewall by itself. Idle entries are dropped after a few minutes. So a quiet WebSocket or database connection dies without a message. Send a small ping or turn on TCP keep-alive. To let people in, you need a port forward or a load balancer.", "NAT machine লুকায়, কিন্তু নিজে firewall নয়। চুপ থাকা entry কয়েক মিনিট পর মুছে যায়। তাই নীরব WebSocket বা database connection না জানিয়ে মরে যায়। ছোট ping পাঠান বা TCP keep-alive চালু করুন। বাইরের কাউকে ঢোকাতে port forward বা load balancer লাগে।"],
    ac: cs`var table = new Dictionary<int, (string Inside, int LastUsed)>();
table[40001] = ("192.168.0.7:5000", 0);
void Tick(int now) { foreach (var p in table.Where(t => now - t.Value.LastUsed > 300).ToList()) table.Remove(p.Key); }
Tick(200);
Console.WriteLine($"200 s quiet: {(table.ContainsKey(40001) ? "still open" : "gone")}");
Tick(400);
Console.WriteLine($"400 s quiet: {(table.ContainsKey(40001) ? "still open" : "gone, the answer has no way home")}");`,
    q: ["How can 200 phones share one public IP?", "NAT gives each connection its own public port and remembers who it belongs to.", "২০০ phone এক public IP কীভাবে ভাগ করে?", "NAT প্রতিটি connection-কে আলাদা public port দেয় আর কার তা মনে রাখে।"],
  },
  "19-11": {
    a: ["When two routes match, the longest prefix wins. 0.0.0.0/0 is the last choice. A strange case: requests arrive but answers never come back. The way back may use another road and a firewall drops it. Always check the route in both directions.", "দুটি route মিললে সবচেয়ে লম্বা prefix জেতে। 0.0.0.0/0 শেষ পছন্দ। অদ্ভুত ঘটনা: request পৌঁছায়, উত্তর ফেরে না। ফেরার পথ অন্য রাস্তায় হতে পারে, firewall ফেলে দেয়। সবসময় দুই দিকের route দেখুন।"],
    ac: cs`using System.Net;
var routes = new (string Net, string Via)[]
{
    ("0.0.0.0/0", "internet"), ("10.0.0.0/8", "vpn"), ("10.0.5.0/24", "database lan"),
};
foreach (string ip in new[] { "10.0.5.9", "10.7.1.1", "8.8.8.8" })
{
    var best = routes.Select(r => (Net: IPNetwork.Parse(r.Net), r.Via))
        .Where(r => r.Net.Contains(IPAddress.Parse(ip)))
        .MaxBy(r => r.Net.PrefixLength);
    Console.WriteLine($"{ip} -> {best.Via} (/{best.Net.PrefixLength})");
}`,
    q: ["What does traceroute show?", "Each router on the way, using packets that die one hop later each time.", "Traceroute কী দেখায়?", "পথের প্রতিটি router, প্রতিবার এক ধাপ পরে মরে এমন packet দিয়ে।"],
  },
  "19-12": {
    mc: cs`var table = new Dictionary<string, int>();                 // a switch learns by itself
void Frame(int port, string from, string to)
{
    table[from] = port;
    Console.WriteLine(table.TryGetValue(to, out int p) ? $"{from} -> {to}: only port {p}" : $"{from} -> {to}: unknown, send to all ports");
}
Frame(1, "A", "B");
Frame(2, "B", "A");
Frame(1, "A", "B");`,
    a: ["A VLAN cuts one switch into many separate networks, so guest Wi-Fi cannot see the office computers. To go from one VLAN to another you need a router, and that is where you put the rules. Connect two switches in a circle without STP and broadcasts run round for ever.", "VLAN এক switch-কে অনেক আলাদা network-এ ভাগ করে, তাই guest Wi-Fi অফিসের computer দেখে না। এক VLAN থেকে অন্যটিতে যেতে router লাগে, নিয়ম সেখানেই বসান। STP ছাড়া দুটি switch গোল করে জুড়লে broadcast ঘুরতেই থাকে।"],
    ac: cs`var vlan = new Dictionary<string, int> { ["cashier"] = 10, ["manager"] = 10, ["guest"] = 99 };
var allowed = new HashSet<(int From, int To)>();          // rules on the router
Console.WriteLine(Send("cashier", "manager"));
Console.WriteLine(Send("guest", "manager"));
allowed.Add((10, 99));
Console.WriteLine(Send("manager", "guest"));
string Send(string a, string b) =>
    vlan[a] == vlan[b] ? $"{a} -> {b}: the switch sends it"
    : allowed.Contains((vlan[a], vlan[b])) ? $"{a} -> {b}: the router allows it"
    : $"{a} -> {b}: blocked";`,
    q: ["What is a layer 3 switch?", "A switch that can also route between VLANs in hardware.", "Layer 3 switch কী?", "যে switch VLAN-এর মাঝে route-ও করতে পারে।"],
  },
  "19-13": {
    a: ["Block all, then open only what is needed. A stateful firewall remembers who started, so answers come in without a rule. Refused means the machine answered 'nothing here'. A timeout usually means a firewall dropped it in silence. Never open a database port to 0.0.0.0/0.", "সব বন্ধ রেখে শুধু দরকারিটুকু খুলুন। Stateful firewall মনে রাখে কে শুরু করেছে, তাই উত্তর ঢুকতে নিয়ম লাগে না। Refused মানে machine বলেছে 'এখানে কেউ নেই'। Timeout মানে সাধারণত firewall চুপচাপ ফেলে দিয়েছে। Database port কখনো 0.0.0.0/0-তে খুলবেন না।"],
    ac: cs`var rules = new (string From, int Port, bool Allow)[]
{
    ("office", 22, true), ("any", 443, true), ("app", 1433, true), ("any", 0, false),   // last rule: block all
};
foreach (var (from, port) in new[] { ("any", 443), ("any", 1433), ("app", 1433), ("office", 22) })
{
    var hit = rules.First(r => (r.From == from || r.From == "any") && (r.Port == port || r.Port == 0));
    Console.WriteLine($"{from,-6} -> {port}: {(hit.Allow ? "allow" : "BLOCK")}");
}`,
    q: ["Connection refused or timed out: what is the difference?", "Refused: the host is up but nothing listens. Timed out: no answer at all, often a firewall.", "Connection refused ও timed out-এর পার্থক্য কী?", "Refused: host চালু, কেউ শুনছে না। Timed out: কোনো উত্তরই নেই, প্রায়ই firewall।"],
  },
  "19-14": {
    a: ["A forward proxy stands for the users. A reverse proxy stands for the servers. The reverse proxy ends TLS, so the app sees http and builds wrong links. Forward X-Forwarded-Proto to fix that. A VPN joins a network. It does not make every device in it safe, so zero trust checks each request.", "Forward proxy user-দের হয়ে কাজ করে, reverse proxy server-দের হয়ে। Reverse proxy TLS শেষ করে, তাই app http দেখে ভুল link বানায়। X-Forwarded-Proto পাঠালে ঠিক হয়। VPN network-এ যুক্ত করে, কিন্তু ভেতরের সব device নিরাপদ হয় না। তাই zero trust প্রতিটি request দেখে।"],
    ac: cs`using Microsoft.AspNetCore.HttpOverrides;
foreach (bool fix in new[] { false, true })
{
    var b = WebApplication.CreateBuilder();
    b.Logging.ClearProviders();
    b.WebHost.UseUrls("http://127.0.0.1:0");
    await using var app = b.Build();
    if (fix) app.UseForwardedHeaders(new ForwardedHeadersOptions { ForwardedHeaders = ForwardedHeaders.XForwardedProto });
    app.MapGet("/", (HttpContext c) => $"{c.Request.Scheme}://shop.com/reset");
    await app.StartAsync();
    using var http = new HttpClient();
    http.DefaultRequestHeaders.Add("X-Forwarded-Proto", "https");      // what Nginx sends
    Console.WriteLine($"{(fix ? "with   " : "without")} the fix: {await http.GetStringAsync(app.Urls.First())}");
}`,
    q: ["Give three jobs of a reverse proxy.", "TLS, load balancing and caching. It also hides the inner servers.", "Reverse proxy-র তিনটি কাজ বলুন।", "TLS, load balancing ও caching। ভেতরের server-ও লুকায়।"],
  },
  "19-15": {
    a: ["The average hides pain. Look at p95 and p99. If one page calls 20 services and each is slow 1 time in 100, about 1 page in 5 is slow. Fewer calls beats faster calls. Put data near the user, call in parallel and cut round trips.", "গড় কষ্ট লুকায়। p95 ও p99 দেখুন। এক পাতা ২০টি service ডাকলে, আর প্রতিটি ১০০ বারে ১ বার ধীর হলে, প্রায় ৫টি পাতার ১টি ধীর হয়। দ্রুত call-এর চেয়ে কম call ভালো। Data user-এর কাছে রাখুন, একসাথে call করুন, round trip কমান।"],
    ac: cs`int[] ms = Enumerable.Repeat(20, 95).Concat(new[] { 300, 400, 500, 900, 3000 }).ToArray();
Array.Sort(ms);
int P(double p) => ms[(int)Math.Ceiling(ms.Length * p) - 1];
Console.WriteLine($"average {ms.Average()} ms, p50 {P(0.5)}, p95 {P(0.95)}, p99 {P(0.99)}");
Console.WriteLine($"page with 20 calls is slow {(1 - Math.Pow(0.99, 20)):P0} of the time");`,
    q: ["Why look at p99?", "One user makes many requests, so almost everyone meets the slowest 1% sometime.", "p99 দেখি কেন?", "এক user অনেক request করে, তাই প্রায় সবাই কখনো না কখনো ধীরতম ১%-এ পড়ে।"],
  },
  "19-16": {
    a: ["One TCP connection can send only one window per round trip. So a 1 Gbps line to a far country can still be slow. More speed needs a bigger window, several connections or a CDN. Compression often helps more than a bigger line.", "এক TCP connection প্রতি round trip-এ একটি window-ই পাঠাতে পারে। তাই দূর দেশে ১ Gbps লাইনও ধীর হতে পারে। গতি বাড়াতে বড় window, একাধিক connection বা CDN লাগে। বড় লাইনের চেয়ে compression প্রায়ই বেশি কাজে দেয়।"],
    ac: cs`using System.IO.Compression;
using System.Text;
foreach (int rtt in new[] { 5, 200 })
    Console.WriteLine($"64 KB window, {rtt} ms away: at most {65536 * 8 / (rtt / 1000.0) / 1_000_000:F1} Mbps");
string json = "[" + string.Join(",", Enumerable.Range(1, 1000).Select(i => $"{{\"id\":{i},\"name\":\"Product\",\"price\":100}}")) + "]";
byte[] raw = Encoding.UTF8.GetBytes(json);
using var small = new MemoryStream();
using (var gz = new GZipStream(small, CompressionLevel.Fastest, true)) gz.Write(raw);
Console.WriteLine($"JSON is at least 5 times smaller with gzip: {raw.Length > small.Length * 5}");`,
    q: ["Bandwidth or throughput?", "Bandwidth is the most the line can carry. Throughput is what you really get.", "Bandwidth না throughput?", "Bandwidth হলো লাইনের সর্বোচ্চ ক্ষমতা। Throughput হলো আসলে যা পান।"],
  },
  "20-0": {
    mc: cs`var b = WebApplication.CreateBuilder();
b.Logging.ClearProviders();
b.WebHost.UseUrls("http://127.0.0.1:0");
var app = b.Build();
app.MapGet("/price", (HttpContext c) =>
{
    c.Response.Headers.ETag = "\"v1\"";
    return c.Request.Headers.IfNoneMatch == "\"v1\"" ? Results.StatusCode(304) : Results.Ok(new { price = 120 });
});
await app.StartAsync();
using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
var first = await http.GetAsync("/price");
Console.WriteLine($"{(int)first.StatusCode} {await first.Content.ReadAsStringAsync()}");
http.DefaultRequestHeaders.IfNoneMatch.Add(first.Headers.ETag!);       // I have v1 already
var second = await http.GetAsync("/price");
Console.WriteLine($"{(int)second.StatusCode} body length {(await second.Content.ReadAsStringAsync()).Length}");`,
    a: ["Status codes are for programs, so be exact. 401 means 'who are you?', 403 means 'I know you, but no'. 409 means a clash. 429 and 503 mean 'try later' and should send Retry-After. Never return 200 with an error inside. Alarms and retries will miss it.", "Status code program পড়ে, তাই ঠিকটি দিন। 401 মানে 'আপনি কে?', 403 মানে 'চিনি, কিন্তু অনুমতি নেই'। 409 মানে সংঘর্ষ। 429 ও 503 মানে 'পরে আসুন', সাথে Retry-After দিন। ভেতরে error রেখে 200 দেবেন না, alarm ও retry তা ধরবে না।"],
    ac: cs`foreach (int code in new[] { 200, 400, 401, 403, 409, 429, 500, 503 })
    Console.WriteLine($"{code}: {WhatNow(code)}");
static string WhatNow(int code) => code switch
{
    < 300 => "use the answer",
    401 => "log in again",
    403 => "stop, no permission",
    409 => "load the new data, then try",
    429 or 503 => "wait Retry-After, then retry",
    < 500 => "fix the request, do not retry",
    _ => "retry a few times if the call is idempotent",
};`,
    q: ["401 or 403?", "401: not logged in or a bad token. 403: logged in, but not allowed.", "401 না 403?", "401: login নেই বা token খারাপ। 403: login আছে, অনুমতি নেই।"],
  },
  "20-1": {
    a: ["A query string is saved in logs, browser history and proxies. Never put a token or a phone number there. Always limit pageSize, or someone asks for a million rows. Allow only known names in sort, because a raw column name in SQL is an injection hole.", "Query string log, browser history ও proxy-তে থেকে যায়। Token বা phone নম্বর সেখানে দেবেন না। pageSize-এর সীমা দিন, নইলে কেউ দশ লাখ row চাইবে। sort-এ শুধু জানা নাম নিন, কারণ কাঁচা column নাম SQL-এ বসালে injection হয়।"],
    ac: cs`var columns = new Dictionary<string, string> { ["price"] = "Price", ["name"] = "Name" };
Console.WriteLine(Build("price", 20));
Console.WriteLine(Build("price; DROP TABLE Items", 1_000_000));
string Build(string sort, int size)
{
    string column = columns.GetValueOrDefault(sort, "Id");       // only known names
    int take = Math.Clamp(size, 1, 100);
    return $"SELECT * FROM Items ORDER BY {column} LIMIT {take}";
}`,
    q: ["Path or query parameter?", "Path says which thing: /orders/7. Query says how to filter or sort: ?status=paid.", "Path না query parameter?", "Path বলে কোনটি: /orders/7। Query বলে কীভাবে ছাঁকব বা সাজাব: ?status=paid।"],
  },
  "20-2": {
    a: ["Save only a hash of the key, like a password. Show the key once. Give each key a start such as sk_live_ so scanners find leaked ones. Allow two keys at a time, so a client can change without a break. An API key says which app, not which user. For users use OAuth.", "Password-এর মতো key-এর শুধু hash রাখুন। Key একবারই দেখান। শুরুতে sk_live_-এর মতো চিহ্ন দিন, যাতে scanner ফাঁস হওয়া key পায়। একসাথে দুটি key চলতে দিন, তাহলে থামা ছাড়া বদলানো যায়। API key বলে কোন app, কোন user নয়। User-এর জন্য OAuth।"],
    ac: cs`using System.Security.Cryptography;
using System.Text;
string key = "sk_live_" + Convert.ToHexString(RandomNumberGenerator.GetBytes(24));
byte[] saved = Hash(key);                              // only this goes to the database
Console.WriteLine($"Key length {key.Length}, saved {saved.Length} bytes");
Console.WriteLine(Check(key));
Console.WriteLine(Check("sk_live_guess"));
static byte[] Hash(string k) => SHA256.HashData(Encoding.UTF8.GetBytes(k));
bool Check(string k) => CryptographicOperations.FixedTimeEquals(Hash(k), saved);   // same time for every guess`,
    q: ["Why is a fast hash fine for an API key but not for a password?", "The key is long and random, so nobody can guess it. People choose weak passwords, so those need a slow hash.", "API key-তে দ্রুত hash চলে, password-এ কেন নয়?", "Key লম্বা ও random, অনুমান করা যায় না। মানুষ দুর্বল password দেয়, তাই ধীর hash লাগে।"],
  },
  "20-3": {
    mc: cs`var words = new Dictionary<string, string[]>
{
    ["Orders"] = new[] { "order", "line", "total" },
    ["Stock"] = new[] { "shelf", "quantity", "reserve" },
    ["Payment"] = new[] { "charge", "refund" },
};
foreach (string task in new[] { "reserve 2 bags of rice", "refund the customer", "change the order total" })
{
    string owner = words.First(w => w.Value.Any(task.Contains)).Key;
    Console.WriteLine($"{task} -> {owner} service");
}`,
    a: ["A bad cut shows itself. Two services always change together, or one user click needs six calls. Then join them. Start with one app that has clear modules. Cut a service out when a team or a part needs its own speed of change or its own scale.", "ভুল ভাগ নিজেই ধরা পড়ে। দুটি service সবসময় একসাথে বদলায়, বা এক click-এ ছয়টি call লাগে। তখন এক করে দিন। পরিষ্কার module-ওয়ালা এক app দিয়ে শুরু করুন। কোনো দল বা অংশের আলাদা গতি বা scale লাগলে তখন service আলাদা করুন।"],
    ac: cs`var commits = new[] { "orders,payment", "orders,payment", "catalog", "orders,payment", "catalog", "orders" };
var together = commits.Count(c => c.Contains(',')) ;
var orders = commits.Count(c => c.Contains("orders"));
Console.WriteLine($"orders changed {orders} times, {together} times together with payment");
Console.WriteLine(together * 2 > orders ? "Too close: maybe one service" : "Good border");`,
    q: ["What is a bounded context?", "A part of the business where each word has one meaning. 'Product' in stock and in marketing are two things.", "Bounded context কী?", "ব্যবসার এমন অংশ যেখানে প্রতিটি শব্দের এক মানে। Stock-এর 'Product' আর marketing-এর 'Product' আলাদা।"],
  },
  "20-4": {
    mc: cs`using System.Threading.Channels;
var clock = System.Diagnostics.Stopwatch.StartNew();
await SendEmail();                                    // sync: the user waits
Console.WriteLine($"Sync: user waited {(clock.ElapsedMilliseconds >= 190 ? "for the email" : "0")}");
var queue = Channel.CreateUnbounded<string>();
var worker = Task.Run(async () => { await foreach (var m in queue.Reader.ReadAllAsync()) { await SendEmail(); Console.WriteLine($"Worker sent {m}"); } });
clock.Restart();
queue.Writer.TryWrite("email for order 7");           // async: leave a message and go
Console.WriteLine($"Async: user waited {(clock.ElapsedMilliseconds < 50 ? "almost nothing" : "long")}");
queue.Writer.Complete();
await worker;
static Task SendEmail() => Task.Delay(200);`,
    a: ["In a chain of sync calls the up-times multiply. Five services at 99.9% give about 99.5%, or 3.6 hours down each month. Use sync when the user needs the answer now. Use a message when the work can wait. Then one dead service does not stop the sale.", "Sync call-এর শিকলে চালু থাকার হার গুণ হয়। ৯৯.৯%-এর পাঁচটি service মিলে প্রায় ৯৯.৫%, মাসে ৩.৬ ঘণ্টা বন্ধ। User-এর এখনই উত্তর লাগলে sync। কাজ অপেক্ষা করতে পারলে message। তাহলে এক service মরলেও বিক্রি থামে না।"],
    ac: cs`foreach (int n in new[] { 1, 5, 20 })
{
    double up = Math.Pow(0.999, n);
    Console.WriteLine($"{n,2} services in a chain: {up:P2} up, {(1 - up) * 30 * 24:F1} hours down a month");
}`,
    q: ["When is async messaging a bad choice?", "When the user must see the result at once, or the flow is so simple that a queue only adds parts to run.", "Async messaging কখন খারাপ?", "User-কে সাথে সাথে ফল দেখাতে হলে, বা কাজ এত সহজ যে queue শুধু ঝামেলা বাড়ায়।"],
  },
  "20-5": {
    mc: cs`string proto = """
    syntax = "proto3";
    service Stock { rpc GetStock (StockRequest) returns (StockReply); }
    message StockRequest { int32 product_id = 1; }
    message StockReply { int32 quantity = 1; }
    """;                                                // gRPC: the contract file makes the client code
Console.WriteLine(proto);
Console.WriteLine("REST: GET /stock/7  ->  {\"quantity\": 12}");
Console.WriteLine("gRPC: client.GetStockAsync(new StockRequest { ProductId = 7 })");`,
    a: ["gRPC keeps one HTTP/2 connection open. A layer 4 load balancer then sends all calls to one server. Use a layer 7 balancer or client-side balancing. In a .proto file never use a field number again. Old clients would read the wrong value.", "gRPC একটি HTTP/2 connection খোলা রাখে। Layer 4 load balancer তখন সব call এক server-এ পাঠায়। Layer 7 balancer বা client-side balancing নিন। .proto file-এ পুরোনো field নম্বর আবার ব্যবহার করবেন না, পুরোনো client ভুল মান পড়বে।"],
    ac: cs`using System.Text;
using System.Text.Json;
int id = 150; string city = "Dhaka";
byte[] json = JsonSerializer.SerializeToUtf8Bytes(new { id, city });
var proto = new List<byte> { 0x08, (byte)(id & 0x7F | 0x80), (byte)(id >> 7), 0x12, (byte)city.Length };   // field 1, field 2
proto.AddRange(Encoding.UTF8.GetBytes(city));
Console.WriteLine($"JSON {json.Length} bytes: {Encoding.UTF8.GetString(json)}");
Console.WriteLine($"Protobuf {proto.Count} bytes: {Convert.ToHexString(proto.ToArray())}");`,
    q: ["When would you still choose REST?", "For public APIs and browsers. Everyone can call it, read it and cache it.", "তবুও REST কখন নেবেন?", "Public API ও browser-এর জন্য। সবাই ডাকতে, পড়তে ও cache করতে পারে।"],
  },
  "20-6": {
    a: ["The list of addresses is always a little old. So a call can go to a server that died a second ago. Discovery needs health checks, a short timeout and one retry on another server. In Kubernetes a Service name does this for you. Do not build your own registry.", "ঠিকানার তালিকা সবসময় একটু পুরোনো। তাই এক সেকেন্ড আগে মরা server-এও call যেতে পারে। Discovery-র সাথে health check, ছোট timeout ও অন্য server-এ একবার retry লাগে। Kubernetes-এ Service-এর নামই এটি করে। নিজের registry বানাবেন না।"],
    ac: cs`var servers = new List<string> { "10.0.0.1", "10.0.0.2", "10.0.0.3" };
var dead = new HashSet<string> { "10.0.0.2" };              // the registry does not know yet
int turn = 0;
string Call()
{
    for (int attempt = 1; attempt <= 2; attempt++)
    {
        string s = servers[turn++ % servers.Count];
        if (!dead.Contains(s)) return $"{s} answered on try {attempt}";
    }
    return "failed";
}
for (int i = 0; i < 4; i++) Console.WriteLine(Call());`,
    q: ["Client-side or server-side discovery?", "Client-side: the caller picks from a list. Server-side: a load balancer or a Kubernetes Service picks.", "Client-side না server-side discovery?", "Client-side: caller তালিকা থেকে বাছে। Server-side: load balancer বা Kubernetes Service বাছে।"],
  },
  "20-7": {
    a: ["A copy can arrive out of order. If the older event comes last, it writes old data over new. Save the time or version of each row and ignore anything older. For big reports send events to a separate reporting database, not to six services.", "কপি উল্টো ক্রমে আসতে পারে। পুরোনো event শেষে এলে নতুন data-র উপর পুরোনোটি লেখে। প্রতি row-এ সময় বা version রাখুন, পুরোনোটি বাদ দিন। বড় report-এর জন্য ছয়টি service নয়, আলাদা reporting database-এ event পাঠান।"],
    ac: cs`var copy = new Dictionary<int, (string Name, int Version)>();
Apply(1, "Karim", 1);
Apply(1, "Karim Ahmed", 3);
Apply(1, "Karim A.", 2);              // late
Console.WriteLine(copy[1].Name);
void Apply(int id, string name, int version)
{
    if (copy.TryGetValue(id, out var old) && old.Version >= version) { Console.WriteLine($"ignore version {version}"); return; }
    copy[id] = (name, version);
}`,
    q: ["How do you join data from two services?", "Call both APIs and join in code, or keep a small copy that events update.", "দুই service-এর data কীভাবে জুড়বেন?", "দুই API ডেকে code-এ জুড়ুন, বা event দিয়ে আপডেট হয় এমন ছোট কপি রাখুন।"],
  },
  "20-8": {
    a: ["The read side is late by a moment. A user saves and does not see the change. Return the new data from the command itself, or wait until the read side reaches that version. For most screens CQRS in one database, with separate query code, is enough. Two databases double the work.", "পড়ার দিক একটু পিছিয়ে থাকে। User save করে বদল দেখে না। Command থেকেই নতুন data ফেরত দিন, বা read side ওই version-এ পৌঁছানো পর্যন্ত অপেক্ষা করুন। বেশির ভাগ screen-এ এক database-এ আলাদা query code-ই যথেষ্ট। দুই database কাজ দ্বিগুণ করে।"],
    ac: cs`var events = new List<string>();
var read = new List<string>();
int seen = 0;
int Save(string order) { events.Add(order); return events.Count; }         // returns a version
void CatchUp() { while (seen < events.Count) read.Add(events[seen++]); }
int version = Save("order 7");
Console.WriteLine($"Right after save: {read.Count} orders on the screen");
while (seen < version) CatchUp();                                          // wait for my own write
Console.WriteLine($"After waiting for version {version}: {read.Count} order");`,
    q: ["Does CQRS need event sourcing?", "No. They fit well together, but each works alone.", "CQRS-এ কি event sourcing লাগে?", "না। একসাথে ভালো মানায়, কিন্তু আলাদাও চলে।"],
  },
  "20-9": {
    a: ["After a million events, reading from the start is slow. Save a snapshot now and then and read only the later events. An event can never be edited. A mistake is fixed by a new event, as in a bank book. Personal data is hard to delete, so keep it outside or encrypt it.", "দশ লাখ event-এর পর শুরু থেকে পড়া ধীর। মাঝে মাঝে snapshot রাখুন, তারপর শুধু পরের event পড়ুন। Event কখনো বদলানো যায় না। ভুল ঠিক হয় নতুন event দিয়ে, bank-এর খাতার মতো। ব্যক্তিগত data মোছা কঠিন, তাই বাইরে রাখুন বা encrypt করুন।"],
    ac: cs`var events = new List<decimal> { 1000, -200, -5000, 5000, 300 };     // -5000 was a mistake, +5000 fixes it
var snapshot = (Balance: events.Take(3).Sum(), After: 3);
decimal balance = snapshot.Balance;
foreach (var e in events.Skip(snapshot.After)) balance += e;
Console.WriteLine($"From the start: {events.Sum()} ({events.Count} events)");
Console.WriteLine($"From the snapshot: {balance} ({events.Count - snapshot.After} events)");`,
    q: ["When is event sourcing worth it?", "When history is the product: money, audit, disputes. Not for a simple settings page.", "Event sourcing কখন কাজের?", "ইতিহাসই যখন আসল: টাকা, audit, বিরোধ। সাধারণ settings page-এ নয়।"],
  },
  "20-10": {
    a: ["A saga has no isolation. Others can see the half-done state. So use a state like Pending, and do the step you cannot undo last. A compensation can fail too, so retry it and make it idempotent. Two-phase commit locks all sides while it waits, so it is rare between services.", "Saga-তে isolation নেই, অন্যরা অর্ধেক অবস্থা দেখতে পারে। তাই Pending-এর মতো state রাখুন, আর যে ধাপ ফেরানো যায় না তা শেষে করুন। Compensation-ও ব্যর্থ হতে পারে, তাই retry করুন ও idempotent রাখুন। Two-phase commit অপেক্ষায় সবাইকে lock করে, তাই service-এর মাঝে কমই চলে।"],
    ac: cs`var steps = new (string Name, Func<bool> Do, string Undo)[]
{
    ("reserve stock", () => true, "return stock"),
    ("take money", () => true, "give money back"),
    ("book courier", () => false, "cancel courier"),
};
var done = new Stack<string>();
foreach (var s in steps)
{
    Console.WriteLine($"{s.Name}: {(s.Do() ? "ok" : "FAILED")}");
    if (s.Name == "book courier") break;
    done.Push(s.Undo);
}
while (done.TryPop(out var undo)) Console.WriteLine($"undo: {undo}");`,
    q: ["Choreography or orchestration?", "Choreography: services react to events, good for 2 or 3 steps. Orchestration: one part leads, better for long flows.", "Choreography না orchestration?", "Choreography: service event দেখে কাজ করে, ২-৩ ধাপে ভালো। Orchestration: একজন চালায়, লম্বা কাজে ভালো।"],
  },
  "20-11": {
    a: ["A mesh gives mTLS, retries and metrics with no code change. The price is a proxy beside every pod: more memory, more latency and one more thing to learn. Watch double retries. 3 tries in the app and 3 in the mesh make 9 calls to a sick service.", "Mesh code না বদলেই mTLS, retry ও metric দেয়। দাম: প্রতি pod-এর পাশে proxy, মানে বেশি memory, বেশি latency ও নতুন শেখা। দুই জায়গায় retry খেয়াল করুন। App-এ ৩ ও mesh-এ ৩ মিলে অসুস্থ service-এ ৯টি call।"],
    ac: cs`int calls = 0;
bool Service() { calls++; return false; }                              // it is down
bool Mesh() { for (int i = 0; i < 3; i++) if (Service()) return true; return false; }
bool App() { for (int i = 0; i < 3; i++) if (Mesh()) return true; return false; }
App();
Console.WriteLine($"One user click became {calls} calls. Retry in one place only.");`,
    q: ["When do you not need a service mesh?", "With a few services. A library such as Polly and TLS at the ingress are enough.", "Service mesh কখন লাগে না?", "অল্প কয়টি service হলে। Polly-র মতো library ও ingress-এ TLS যথেষ্ট।"],
  },
  "20-12": {
    a: ["Saving every trace costs a lot. Keep all errors and slow ones and a small part of the rest. This is tail sampling. Put the trace id in the logs, so you can go from one error line to the whole journey. Pass it through the queue as well, or the trail stops there.", "সব trace রাখা খরচের। সব error ও ধীরগুলো রাখুন, বাকির অল্প অংশ। একে tail sampling বলে। Log-এ trace id দিন, তাহলে এক error লাইন থেকে পুরো পথে যাওয়া যায়। Queue দিয়েও পাঠান, নইলে সেখানেই পথ শেষ।"],
    ac: cs`using System.Diagnostics;
ActivitySource.AddActivityListener(new ActivityListener
{
    ShouldListenTo = _ => true,
    Sample = (ref ActivityCreationOptions<ActivityContext> _) => ActivitySamplingResult.AllData,
});
var source = new ActivitySource("shop");
string? header;
using (var api = source.StartActivity("POST /orders")) header = api!.Id;      // goes inside the message
ActivityContext.TryParse(header, null, out var parent);
using var worker = source.StartActivity("send email", ActivityKind.Consumer, parent);
Console.WriteLine($"Same journey: {worker!.TraceId == parent.TraceId}");
Console.WriteLine($"traceparent has {header!.Split('-').Length} parts: version, trace, span, flags");`,
    q: ["Trace, log or metric?", "Metric: something is wrong. Trace: where it is slow. Log: why it happened.", "Trace, log না metric?", "Metric: কিছু একটা ভুল। Trace: কোথায় ধীর। Log: কেন হলো।"],
  },
  "21-0": {
    sh: true,
    a: ["A disk can be 'full' with free space left. Every file needs an inode, and millions of small files use them all. Also, a deleted log still takes space while a program holds it open. Keep /var on its own disk, so logs cannot fill the root disk and stop the server.", "জায়গা থাকতেও disk 'ভরা' হতে পারে। প্রতি file-এ একটি inode লাগে, লাখ লাখ ছোট file সব শেষ করে। আবার মুছে ফেলা log-ও জায়গা নেয়, যতক্ষণ program সেটি খুলে রাখে। /var আলাদা disk-এ রাখুন, যাতে log root disk ভরে server না থামায়।"],
    ac: cs`mkdir app && cd app
for i in 1 2 3; do head -c $((i * 20000)) /dev/zero > "file$i.log"; done
echo "Biggest first:"
du -a --apparent-size -b *.log | sort -rn | head -2
echo "Files: $(find . -type f | wc -l) (each one uses an inode)"`,
    q: ["df says 100% but du shows less. Why?", "A program still holds a deleted file open. Find it with lsof +L1 and restart the program.", "df বলে ১০০%, du কম দেখায়। কেন?", "মুছে ফেলা file কোনো program খুলে রেখেছে। lsof +L1 দিয়ে খুঁজে program restart দিন।"],
  },
  "21-1": {
    sh: true,
    a: ["tail -f stops when the log is rotated, because it keeps the old file. tail -F follows the name, so it goes on with the new one. To answer 'what happened at 10:15?', cut by time with awk and do not scroll.", "Log rotate হলে tail -f থেমে যায়, কারণ সে পুরোনো file ধরে থাকে। tail -F নাম ধরে চলে, তাই নতুনটিতে যায়। '১০:১৫-তে কী হলো?' জানতে scroll নয়, awk দিয়ে সময় ধরে কাটুন।"],
    ac: cs`printf '%s\n' "10:14:50 INFO ok" "10:15:02 ERROR db timeout" "10:15:30 ERROR db timeout" "10:15:59 ERROR disk full" "10:16:10 INFO ok" > app.log
awk '$1 >= "10:15:00" && $1 < "10:16:00"' app.log
echo "Most common errors:"
grep ERROR app.log | cut -d' ' -f3- | sort | uniq -c | sort -rn`,
    q: ["tail -f or tail -F?", "-F follows the file name, so it survives log rotation.", "tail -f না tail -F?", "-F file-এর নাম ধরে চলে, তাই log rotate হলেও থামে না।"],
  },
  "21-2": {
    sh: true,
    a: ["Give every app its own user with no login shell. If someone breaks in, they get only that app. To share a folder with a team use a group and the setgid bit, so new files keep the group. In sudoers allow one exact command, never ALL.", "প্রতিটি app-এর নিজের user দিন, login shell ছাড়া। কেউ ঢুকলেও শুধু ওই app পাবে। দলের সাথে folder ভাগ করতে group ও setgid bit দিন, নতুন file-ও group রাখে। sudoers-এ ঠিক একটি command দিন, ALL নয়।"],
    ac: cs`id -u
grep -c nologin /etc/passwd > /dev/null && echo "Service users have nologin"
mkdir team && chmod 2770 team
stat -c '%A %n' team          # s means new files keep the group
touch secret && chmod 640 secret
stat -c '%A %a %n' secret`,
    q: ["Why should an app not run as root?", "A bug in the app would then give the attacker the whole server.", "App কেন root হিসেবে চলবে না?", "App-এর একটি bug-এ attacker পুরো server পেয়ে যাবে।"],
  },
  "21-3": {
    sh: true,
    a: ["A pipe returns only the last command's result, so a failure in the middle is hidden. Start scripts with set -euo pipefail. The order of redirects matters: > out 2>&1 sends both to the file, but 2>&1 > out does not.", "Pipe শুধু শেষ command-এর ফল দেয়, তাই মাঝের ব্যর্থতা লুকায়। Script শুরু করুন set -euo pipefail দিয়ে। Redirect-এর ক্রম জরুরি: > out 2>&1 দুটিই file-এ পাঠায়, 2>&1 > out পাঠায় না।"],
    ac: cs`false | true;  echo "without pipefail: $?"
set -o pipefail
false | true;  echo "with pipefail: $?"
both() { echo normal; echo error >&2; }
both > a.txt 2>&1;      echo "right order: $(wc -l < a.txt) lines in the file"
both 2>&1 > b.txt | cat > /dev/null; echo "wrong order: $(wc -l < b.txt) line in the file"`,
    q: ["What does set -euo pipefail do?", "Stop on an error, stop on an unset variable, and let a pipe fail if any part fails.", "set -euo pipefail কী করে?", "Error হলে থামে, না-দেওয়া variable হলে থামে, pipe-এর কোনো অংশ ব্যর্থ হলে পুরোটা ব্যর্থ ধরে।"],
  },
  "21-4": {
    sh: true,
    a: ["apt install without a version can give you another version tomorrow. On servers write the version, and hold packages that must not move. In a Dockerfile run update and install in one line, or Docker uses an old list. Install security updates by themselves with unattended-upgrades.", "Version ছাড়া apt install কাল অন্য version দিতে পারে। Server-এ version লিখুন, যা নড়বে না তা hold করুন। Dockerfile-এ update ও install এক লাইনে দিন, নইলে Docker পুরোনো তালিকা নেয়। Security update নিজে নিজে নিতে unattended-upgrades।"],
    ac: cs`dpkg -s bash | grep -E '^(Package|Status)'
echo "File /bin/bash or /usr/bin/bash belongs to: $(dpkg -S /usr/bin/bash /bin/bash 2>/dev/null | head -1 | cut -d: -f1)"
echo "Pin a version:  apt install nginx=1.24.*"
echo "Do not move it: apt-mark hold nginx"`,
    q: ["apt update or apt upgrade?", "update only loads the new list. upgrade installs the new versions.", "apt update না apt upgrade?", "update শুধু নতুন তালিকা আনে। upgrade নতুন version বসায়।"],
  },
  "21-5": {
    sh: true,
    a: ["A child process gets a copy, so a change in a script does not reach your shell. systemd and cron do not read your .bashrc. That is the usual reason for 'it works in my terminal'. Anyone with root can read a process's variables in /proc, so a secret file is safer for very important keys.", "Child process একটি কপি পায়, তাই script-এর ভেতরের বদল আপনার shell-এ আসে না। systemd ও cron আপনার .bashrc পড়ে না। 'আমার terminal-এ তো চলে'-র কারণ সাধারণত এটিই। root /proc থেকে process-এর variable পড়তে পারে, তাই খুব জরুরি key-র জন্য secret file নিরাপদ।"],
    ac: cs`export NAME=parent
bash -c 'NAME=child; echo "in the script: $NAME"'
echo "in my shell: $NAME"
env -i bash -c 'echo "cron sees NAME as: [$NAME]"'
ONLY_ONCE=yes bash -c 'echo "one command: $ONLY_ONCE"'
echo "after it: [$ONLY_ONCE]"`,
    q: ["Why does a variable work in the terminal but not in a service?", "The service does not read .bashrc. Put it in the unit file with Environment= or EnvironmentFile=.", "Variable terminal-এ চলে, service-এ চলে না কেন?", "Service .bashrc পড়ে না। Unit file-এ Environment= বা EnvironmentFile= দিন।"],
  },
  "21-6": {
    sh: true,
    a: ["If a job is still running when the next one starts, the two fight. flock lets only one run. cron also says nothing when a job never starts, so let the job ping a monitor at the end. The alarm then comes from silence. A systemd timer can also run a job that was missed while the server was off.", "আগের job শেষ না হতেই পরেরটি শুরু হলে দুটি লড়াই করে। flock একটিকেই চলতে দেয়। Job শুরুই না হলে cron কিছু বলে না, তাই শেষে job monitor-কে ping দিক। নীরবতা থেকেই তখন alarm আসে। Server বন্ধ থাকায় বাদ পড়া job systemd timer পরে চালাতে পারে।"],
    ac: cs`cat > job.sh <<'S'
exec 9> job.lock
flock -n 9 || { echo "$1: another copy is running, skip"; exit 0; }
echo "$1: working"; sleep 1; echo "$1: done"
S
bash job.sh first &
sleep 0.3
bash job.sh second
wait`,
    q: ["How do you stop two copies of a cron job?", "Take a lock first, for example flock -n on a lock file.", "একই cron job দুটি চলা আটকাবেন কীভাবে?", "আগে lock নিন, যেমন lock file-এ flock -n।"],
  },
  "21-7": {
    sh: true,
    a: ["Ping can be blocked while the site works, so test the port. If ss shows 127.0.0.1:5000, only this machine can reach the app. 0.0.0.0:5000 means all networks. A growing Recv-Q means the app is too slow to take new connections.", "Site চললেও ping বন্ধ থাকতে পারে, তাই port দেখুন। ss-এ 127.0.0.1:5000 দেখলে শুধু এই machine থেকে app-এ যাওয়া যায়। 0.0.0.0:5000 মানে সব network। Recv-Q বাড়তে থাকলে app নতুন connection নিতে পারছে না।"],
    ac: cs`python3 -m http.server 8765 --bind 127.0.0.1 > /dev/null 2>&1 &
pid=$!; sleep 1
for port in 8765 8766; do
  if (exec 3<>/dev/tcp/127.0.0.1/$port) 2> /dev/null; then echo "$port open"; else echo "$port closed"; fi
done
curl -s -o /dev/null -w 'status %{http_code}\n' http://127.0.0.1:8765/
kill $pid`,
    q: ["The app runs but nobody outside can open it. What do you check first?", "ss -tlnp: is it bound to 127.0.0.1? Then the firewall, then the cloud rules.", "App চলছে, বাইরে থেকে কেউ খুলতে পারছে না। আগে কী দেখবেন?", "ss -tlnp: 127.0.0.1-এ বসে আছে কি না। তারপর firewall, তারপর cloud-এর নিয়ম।"],
  },
  "21-8": {
    sh: true,
    a: ["On stop, systemd sends SIGTERM and waits. A good app finishes the open requests and leaves. After TimeoutStopSec it gets SIGKILL. Restart=always with a broken config makes a loop, so set StartLimitBurst. Use systemd to limit memory and to lock the file system.", "Stop করলে systemd SIGTERM পাঠিয়ে অপেক্ষা করে। ভালো app চলমান request শেষ করে বের হয়। TimeoutStopSec পার হলে SIGKILL। Config খারাপ হলে Restart=always চক্রে পড়ে, তাই StartLimitBurst দিন। Memory-র সীমা ও file system আটকানোর কাজও systemd দিয়ে করুন।"],
    ac: cs`cat > app.sh <<'S'
trap 'echo "SIGTERM: finishing the last request"; sleep 0.3; echo "closed cleanly"; exit 0' TERM
echo started
while true; do sleep 0.1; done
S
bash app.sh & pid=$!
sleep 0.5
kill -TERM $pid
wait $pid; echo "exit code $?"
printf '%s\n' '[Service]' 'Restart=on-failure' 'TimeoutStopSec=30' 'MemoryMax=512M' 'ProtectSystem=strict' 'NoNewPrivileges=true'`,
    q: ["SIGTERM or SIGKILL?", "SIGTERM asks the app to stop, so it can clean up. SIGKILL ends it at once.", "SIGTERM না SIGKILL?", "SIGTERM থামতে বলে, তাই গুছিয়ে নিতে পারে। SIGKILL সাথে সাথে শেষ করে।"],
  },
};
