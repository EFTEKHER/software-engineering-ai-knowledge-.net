const r = String.raw;
// Made by scripts/add-lessons.py. Every lesson with a check runs on .NET 10 (scripts/dotnet_lab.py).
export default {
  basic: [
["Where does each value come from? · কোন মান কোথা থেকে আসে?",
"A request can carry data in five places: the address, the part after ?, the headers, the body and a form. This is called model binding. The small names in [ ] tell .NET where to look.",
"Request পাঁচ জায়গায় data আনতে পারে: address, ? এর পরের অংশ, header, body আর form। একে বলে model binding। [ ] এর ভেতরের ছোট নাম .NET-কে বলে কোথায় খুঁজবে।",
"A parcel: the house number is on the box, a note is stuck on top, and the goods are inside.",
"একটা parcel: বাক্সের উপরে বাড়ির নম্বর, গায়ে লাগানো চিরকুট, আর ভেতরে জিনিস।",
r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddSingleton<Prices>();
var app = builder.Build();
app.MapControllers();
app.Run();

public record NewOrder(string Product, int Quantity);
public class Filter { public string? Status { get; set; } public int[] Ids { get; set; } = []; public DateOnly? From { get; set; } }
public class Prices { public decimal Of(string product) => product == "Pen" ? 10 : 60; }

[ApiController, Route("api/shops/{shopId:int}/orders")]
public class OrdersController : ControllerBase
{
    // GET /api/shops/7/orders/12          both numbers are in the address
    [HttpGet("{id:int}")]
    public IActionResult One([FromRoute] int shopId, [FromRoute] int id) => Ok(new { shopId, id });

    // GET /api/shops/7/orders?status=paid&ids=1&ids=2&from=2026-12-01
    [HttpGet]
    public IActionResult Search([FromRoute] int shopId, [FromQuery] Filter filter, [FromHeader(Name = "X-Device")] string? device)
        => Ok(new { shopId, filter.Status, filter.Ids, filter.From, device });

    // POST with JSON. The price comes from our own service, never from the customer
    [HttpPost]
    public IActionResult Create([FromRoute] int shopId, [FromBody] NewOrder order, [FromServices] Prices prices)
        => Ok(new { shopId, order.Product, total = prices.Of(order.Product) * order.Quantity });

    // POST a form with a file
    [HttpPost("{id:int}/photo")]
    public IActionResult Photo(int id, [FromForm] string title, IFormFile file) => Ok(new { id, title, file.FileName, file.Length });
}`,
"Taking the price or the user id from the body. The customer can write any number there. Take the price from your database and the user from the token.",
"Body থেকে দাম বা user id নেওয়া। Customer সেখানে যা খুশি লিখতে পারে। দাম নিন database থেকে, user নিন token থেকে।",
"Can a GET have a body?",
"GET-এ কি body থাকতে পারে?",
"Do not use it. Many servers and caches drop it. Put the filters in the query.",
"ব্যবহার করবেন না। অনেক server ও cache তা ফেলে দেয়। Filter query-তে দিন।",
{ n: 34, after: 3, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s '127.0.0.1:5000/api/shops/7/orders"
site("GET /api/shops/7/orders/12 #! " + c + "/12'",
 "GET ...orders?status=paid&ids=1&ids=2&from=2026-12-01   X-Device: phone #! " + c + "?status=paid&ids=1&ids=2&from=2026-12-01' -H 'X-Device: phone'",
 "POST { product: Pen, quantity: 3 } #! " + c + "' -H 'Content-Type: application/json' -d '{\"product\":\"Pen\",\"quantity\":3}'",
 "POST a form with a file #! echo hello > /tmp/bill.txt; " + c + "/12/photo' -F title=Bill -F file=@/tmp/bill.txt",
 "GET /api/shops/abc/orders/12 #! " + c.replace("curl -s", "curl -s -o /dev/null -w '%{http_code}'").replace("/7/", "/abc/") + "/12'")` }],
["DI lifetimes: transient, scoped, singleton · DI-এর তিন মেয়াদ: transient, scoped, singleton",
"You do not write 'new' for your services. You register them once and .NET hands them over. The lifetime says how long one object lives: transient is new every time, scoped is one per request, singleton is one for the whole app.",
"Service-এর জন্য নিজে 'new' লেখেন না। একবার register করেন, .NET হাতে দেয়। মেয়াদ বলে এক object কতক্ষণ বাঁচে: transient প্রতিবার নতুন, scoped প্রতি request-এ একটি, singleton পুরো app-এ একটি।",
"In a restaurant: a tissue is transient, your table is scoped to your visit, the kitchen is a singleton.",
"Restaurant-এ: tissue হলো transient, আপনার table যতক্ষণ আছেন ততক্ষণ (scoped), রান্নাঘর একটাই (singleton)।",
r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddTransient<Tissue>();              // new each time somebody asks
builder.Services.AddScoped<Table>();                  // one per request. DbContext is scoped too
builder.Services.AddSingleton<Kitchen>();             // one for the whole life of the app
builder.Services.AddSingleton<Report>();
builder.Host.UseDefaultServiceProvider(o => o.ValidateScopes = true);      // shout when lifetimes are mixed up

var app = builder.Build();

app.MapGet("/", (Tissue t1, Tissue t2, Table a, Table b, Kitchen k) => new
{
    transient = $"{t1.Id} and {t2.Id}",
    scoped = $"{a.Id} and {b.Id}",
    singleton = k.Id
});

// A singleton that needs a scoped service opens its own small scope
app.MapGet("/report", (Report r) => r.Run());

// THE CLASSIC BUG: asking for a scoped service outside any request
app.MapGet("/bug", () =>
{
    try { app.Services.GetRequiredService<Table>(); return "no error"; }
    catch (InvalidOperationException e) { return e.Message; }
});
app.Run();

public static class Number { static int last; public static int Next() => Interlocked.Increment(ref last); }
public class Tissue { public string Id { get; } = "tissue-" + Number.Next(); }
public class Table { public string Id { get; } = "table-" + Number.Next(); }
public class Kitchen { public string Id { get; } = "kitchen-" + Number.Next(); }

public class Report(IServiceScopeFactory scopes)
{
    public string Run()
    {
        using var scope = scopes.CreateScope();                               // like a tiny request
        var table = scope.ServiceProvider.GetRequiredService<Table>();
        return "report used " + table.Id;                                     // scope closes, the table is thrown away
    }
}`,
"Putting a DbContext inside a singleton. All users then share one DbContext, and it breaks when two of them come together.",
"Singleton-এর ভেতরে DbContext রাখা। তখন সব user এক DbContext ভাগ করে, দুইজন একসঙ্গে এলেই ভাঙে।",
"Which lifetime does AddDbContext use?",
"AddDbContext কোন মেয়াদ ব্যবহার করে?",
"Scoped. One request, one DbContext, one unit of work.",
"Scoped। এক request, এক DbContext, এক দফা কাজ।",
{ n: 35, after: 7, lang: "csharp", check: r`from dotnet_lab import *
site("request 1 #! curl -s 127.0.0.1:5000/", "request 2 #! curl -s 127.0.0.1:5000/", "GET /report #! curl -s 127.0.0.1:5000/report", "GET /bug #! curl -s 127.0.0.1:5000/bug")` }],
  ],
  mid: [
["EF Core in a Web API: tables, DTOs, async · Web API-তে EF Core: table, DTO, async",
"EF Core turns C# into SQL. DbContext is the door to the database, DbSet is one table. In an API you do three things: ask with Select into a DTO, change the object and call SaveChangesAsync, and pass the CancellationToken on.",
"EF Core C#-কে SQL বানায়। DbContext হলো database-এর দরজা, DbSet একটি table। API-তে তিনটি কাজ: Select দিয়ে DTO-তে পড়া, object বদলে SaveChangesAsync ডাকা, আর CancellationToken পাঠিয়ে দেওয়া।",
"A shop assistant who speaks both languages. You talk C#, he talks SQL with the store room.",
"দোকানের সহকারী দুই ভাষা জানে। আপনি C# বলেন, সে গুদামের সঙ্গে SQL বলে।",
r`// dotnet add package Microsoft.EntityFrameworkCore.Sqlite       SQL Server: ...EntityFrameworkCore.SqlServer
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddDbContext<BankDb>(o => o.UseSqlite("Data Source=bank.db")
    .LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted], options: DbContextLoggerOptions.None));   // show the SQL
var app = builder.Build();
using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<BankDb>().Database.EnsureCreated();      // for learning. Real project: migrations
app.MapControllers();
app.Run();

// ---- entities = tables ----
public class Customer { public int Id { get; set; } public required string Name { get; set; } public List<Account> Accounts { get; set; } = []; }
public class Account
{
    public int Id { get; set; }
    public required string Number { get; set; }
    public decimal Balance { get; set; }
    public int CustomerId { get; set; }                 // foreign key
    public Customer? Customer { get; set; }             // the way to the other table
}
public class BankDb(DbContextOptions<BankDb> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Account> Accounts => Set<Account>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Account>().HasIndex(a => a.Number).IsUnique();
        b.Entity<Account>().Property(a => a.Balance).HasPrecision(18, 2);
    }
}

// ---- DTOs = what goes in and out ----
public record OpenAccount([Required] string CustomerName, [Required, StringLength(12)] string Number, [Range(500, 1_000_000)] decimal FirstDeposit);
public record AccountDto(int Id, string Number, decimal Balance, string Customer);

[ApiController, Route("api/accounts")]
public class AccountsController(BankDb db) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<AccountDto>> One(int id, CancellationToken stop)
    {
        var dto = await db.Accounts.Where(a => a.Id == id)
            .Select(a => new AccountDto(a.Id, a.Number, a.Balance, a.Customer!.Name))       // only these 4 columns
            .FirstOrDefaultAsync(stop);
        return dto is null ? NotFound() : dto;
    }

    [HttpPost]
    public async Task<ActionResult<AccountDto>> Open(OpenAccount body, CancellationToken stop)
    {
        if (await db.Accounts.AnyAsync(a => a.Number == body.Number, stop)) return Conflict("This number is taken");
        var account = new Account { Number = body.Number, Balance = body.FirstDeposit, Customer = new() { Name = body.CustomerName } };
        db.Accounts.Add(account);                       // nothing in the database yet
        await db.SaveChangesAsync(stop);                // both rows now, in one transaction. account.Id is filled
        return CreatedAtAction(nameof(One), new { id = account.Id }, new AccountDto(account.Id, account.Number, account.Balance, body.CustomerName));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Close(int id, CancellationToken stop)
    {
        var account = await db.Accounts.FindAsync([id], stop);
        if (account is null) return NotFound();
        if (account.Balance != 0) return Conflict("Take the money out first");
        db.Accounts.Remove(account);
        await db.SaveChangesAsync(stop);
        return NoContent();
    }
}`,
"Returning the entity itself. Customer points to accounts and accounts point back to the customer, so JSON goes in a circle. Return a DTO.",
"Entity-ই ফেরত দেওয়া। Customer থেকে account, account থেকে আবার customer, তাই JSON ঘুরতেই থাকে। DTO ফেরত দিন।",
"Find or FirstOrDefault?",
"Find নাকি FirstOrDefault?",
"Find looks in memory first and only works with the key. FirstOrDefault always asks the database and takes any condition.",
"Find আগে memory-তে দেখে, শুধু key দিয়ে চলে। FirstOrDefault সবসময় database-কে জিজ্ঞেস করে, যেকোনো শর্ত নেয়।",
{ n: 36, after: 8, lang: "csharp", check: r`from dotnet_lab import *
import json
c = "curl -s -w ' (%{http_code})' 127.0.0.1:5000/api/accounts"; J = " -H 'Content-Type: application/json' -d '" + json.dumps(dict(customerName="Rahim", number="ACC-1", firstDeposit=900)) + "'"
site("POST /api/accounts #! " + c + J, "the same POST again #! " + c + J, "GET /api/accounts/1 #! " + c + "/1", "DELETE /api/accounts/1 #! " + c + "/1 -X DELETE", "GET /api/accounts/9 #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/api/accounts/9", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["Pages, search and sort for a big list · বড় list: page, search ও sort",
"Never send a million rows. Send one page. There are two ways. Skip and Take: easy, good for page 1, 2, 3. Keyset: 'give me 20 after number 500', always fast, good for endless scrolling.",
"কখনো দশ লাখ row পাঠাবেন না। এক page পাঠান। দুই উপায়। Skip ও Take: সহজ, page 1, 2, 3-এর জন্য ভালো। Keyset: '500 নম্বরের পরের 20টি দাও', সবসময় দ্রুত, একটানা scroll-এর জন্য ভালো।",
"A book: Skip counts the pages from the start each time. Keyset keeps a bookmark.",
"বই: Skip প্রতিবার শুরু থেকে পাতা গোনে। Keyset বইয়ে ফিতা রেখে দেয়।",
r`using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
builder.Services.AddDbContext<Db>(o => o.UseSqlite("Data Source=shop.db"));
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Db>();
    db.Database.EnsureCreated();
    db.AddRange(Enumerable.Range(1, 1000).Select(i => new Product { Name = (i % 2 == 0 ? "Pen " : "Khata ") + i, Price = i % 90 + 10 }));
    db.SaveChanges();
}

// 1. Page numbers: /products?search=pen&sort=-price&page=2&size=3
app.MapGet("/products", async ([AsParameters] ListQuery q, Db db, CancellationToken stop) =>
{
    IQueryable<Product> list = db.Products.AsNoTracking();                      // only reading: no tracking, less memory
    if (!string.IsNullOrWhiteSpace(q.Search)) list = list.Where(p => p.Name.Contains(q.Search));

    list = q.Sort switch                                                        // only names we know. Never put q.Sort into SQL
    {
        "price" => list.OrderBy(p => p.Price).ThenBy(p => p.Id),
        "-price" => list.OrderByDescending(p => p.Price).ThenBy(p => p.Id),     // ThenBy(Id): the order never jumps
        _ => list.OrderBy(p => p.Id)
    };
    int total = await list.CountAsync(stop);
    var items = await list.Skip((q.Page - 1) * q.Size).Take(q.Size).Select(p => new Row(p.Id, p.Name, p.Price)).ToListAsync(stop);
    return new Paged<Row>(items, q.Page, q.Size, total);
});

// 2. Keyset: /feed?after=500
app.MapGet("/feed", async (Db db, CancellationToken stop, int after = 0) =>
{
    var items = await db.Products.Where(p => p.Id > after).OrderBy(p => p.Id).Take(3).Select(p => new Row(p.Id, p.Name, p.Price)).ToListAsync(stop);
    return new { items, next = items.Count == 3 ? items[^1].Id : (int?)null };  // null = the end
});
app.Run();

public record ListQuery(string? Search, string? Sort, [Range(1, 10_000)] int Page = 1, [Range(1, 100)] int Size = 3);
public record Row(int Id, string Name, decimal Price);
public record Paged<T>(List<T> Items, int Page, int Size, int Total) { public int Pages => (int)Math.Ceiling(Total / (double)Size); public bool HasNext => Page < Pages; }
public class Product { public int Id { get; set; } public required string Name { get; set; } public int Price { get; set; } }
public class Db(DbContextOptions<Db> o) : DbContext(o) { public DbSet<Product> Products => Set<Product>(); }`,
"Calling ToList() first and Where after it. Then all rows come to your server, and C# does the work of the database.",
"আগে ToList(), পরে Where। তখন সব row server-এ আসে, আর database-এর কাজ C# করে।",
"An app shows Facebook-like scrolling. Which way?",
"App-এ Facebook-এর মতো scroll। কোন উপায়?",
"Keyset. New posts come all the time, and with page numbers the user would see the same post twice.",
"Keyset। নতুন post আসতেই থাকে, page number দিলে user একই post দুইবার দেখত।",
{ n: 37, after: 36, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s '127.0.0.1:5000"
site("GET /products?search=Pen&sort=-price&page=2&size=3 #! " + c + "/products?search=Pen&sort=-price&page=2&size=3'", "GET /products?size=5000 #! " + c + "/products?size=5000' | sed -E 's/.*errors.:/errors: /'", "GET /feed?after=500 #! " + c + "/feed?after=500'", "GET /feed?after=998 #! " + c + "/feed?after=998'", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["Upload and download files safely · নিরাপদে file upload ও download",
"A file from a user is a stranger. Check the size, check the first bytes, and give it a new name. Keep it outside wwwroot, so nobody can open it by address. To send it back, use PhysicalFile.",
"User-এর file অচেনা লোকের মতো। Size দেখুন, প্রথম কয়েকটা byte দেখুন, নতুন নাম দিন। wwwroot-এর বাইরে রাখুন, যাতে address লিখে কেউ খুলতে না পারে। ফেরত দিতে PhysicalFile ব্যবহার করুন।",
"Airport security: the label says 'gift', but they still look inside the bag.",
"Airport-এর পাহারা: গায়ে লেখা 'উপহার', তবু ব্যাগের ভেতর দেখে।",
r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddSingleton<FileStore>();
var app = builder.Build();
app.MapControllers();
app.Run();

public class FileStore(IWebHostEnvironment env)
{
    readonly string folder = Directory.CreateDirectory(Path.Combine(env.ContentRootPath, "uploads")).FullName;      // NOT wwwroot

    static readonly Dictionary<string, byte[]> firstBytes = new()                // every real file type starts with its own mark
    {
        [".pdf"] = [0x25, 0x50, 0x44, 0x46],                                     // %PDF
        [".png"] = [0x89, 0x50, 0x4E, 0x47],
        [".jpg"] = [0xFF, 0xD8, 0xFF]
    };

    public async Task<(string? Id, string? Error)> SaveAsync(IFormFile file, CancellationToken stop)
    {
        string ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!firstBytes.TryGetValue(ext, out var mark)) return (null, "Only pdf, png and jpg");

        await using var input = file.OpenReadStream();
        var head = new byte[mark.Length];
        await input.ReadAtLeastAsync(head, head.Length, throwOnEndOfStream: false, stop);
        if (!head.AsSpan().SequenceEqual(mark)) return (null, "The inside is not a real " + ext);
        input.Position = 0;                                                      // go back to the start

        string id = Guid.NewGuid().ToString("N") + ext;                          // our name, never the user's name
        await using var output = File.Create(Path.Combine(folder, id));
        await input.CopyToAsync(output, stop);                                   // small pieces, so memory stays low
        return (id, null);
    }

    public string? Find(string id)
    {
        string path = Path.GetFullPath(Path.Combine(folder, id));
        return path.StartsWith(folder + Path.DirectorySeparatorChar) && File.Exists(path) ? path : null;      // ../../secret stops here
    }
}

[ApiController, Route("api/files")]
public class FilesController(FileStore store) : ControllerBase
{
    [HttpPost, RequestSizeLimit(5 * 1024 * 1024)]                                // 5 MB
    public async Task<IActionResult> Upload(IFormFile file, CancellationToken stop)
    {
        var (id, error) = await store.SaveAsync(file, stop);
        return error is null ? Created($"/api/files/{id}", new { file.Length }) : BadRequest(new { error });
    }

    [HttpGet("{id}")]
    public IActionResult Download(string id) => store.Find(id) is { } path
        ? PhysicalFile(path, "application/octet-stream", "statement" + Path.GetExtension(path), enableRangeProcessing: true)
        : NotFound();
}`,
"Reading the whole file with ToArray() or saving it as base64 in the database. Ten users with big files fill the memory.",
"ToArray() দিয়ে পুরো file পড়া, বা base64 করে database-এ রাখা। দশজন বড় file দিলেই memory ভরে যায়।",
"The download must be private. What else?",
"Download শুধু মালিকের জন্য। আর কী লাগবে?",
"[Authorize], and a table with file id and owner id. Check that the owner is the logged-in user before PhysicalFile.",
"[Authorize], আর file id ও owner id-সহ একটা table। PhysicalFile-এর আগে দেখুন owner আর login করা user একজন কি না।",
{ n: 38, after: 37, lang: "csharp", check: r`from dotnet_lab import *
u = "127.0.0.1:5000/api/files"
site("upload a real pdf #! printf '%%PDF-1.7 my statement' > /tmp/a.pdf; curl -si " + u + " -F file=@/tmp/a.pdf | grep -E 'HTTP|Location|length' | sed -E 's/[0-9a-f]{32}/<new-name>/'; curl -si " + u + " -F file=@/tmp/a.pdf | grep Location | tr -d '\\r' | cut -d' ' -f2 > /tmp/loc",
 "a virus renamed to photo.png #! echo 'MZ virus' > /tmp/photo.png; curl -s " + u + " -F file=@/tmp/photo.png", "an exe #! cp /tmp/photo.png /tmp/x.exe; curl -s " + u + " -F file=@/tmp/x.exe",
 "download it #! curl -si 127.0.0.1:5000$(cat /tmp/loc) | grep -E 'HTTP|Disposition|PDF'", "only the first 4 bytes (Range) #! curl -s -w ' (%{http_code})' -H 'Range: bytes=0-3' 127.0.0.1:5000$(cat /tmp/loc)", "GET ..%2F..%2Fappsettings.json #! curl -s -o /dev/null -w '(%{http_code})' '" + u + "/..%2F..%2Fappsettings.json'")` }],
["PATCH: change only one field · PATCH: শুধু একটি field বদলানো",
"PUT sends the whole object. If the phone forgets one field, it becomes empty. PATCH sends only what changes. A JSON Patch is a small list of steps: replace this, add that, remove that.",
"PUT পুরো object পাঠায়। Phone একটা field ভুলে গেলে তা খালি হয়ে যায়। PATCH শুধু যা বদলাবে তা পাঠায়। JSON Patch হলো ছোট কাজের তালিকা: এটা বদলাও, ওটা যোগ করো, ওটা মোছো।",
"PUT paints the whole wall again. PATCH covers one spot.",
"PUT পুরো দেয়াল আবার রং করে। PATCH একটা দাগ ঢাকে।",
r`// dotnet add package Microsoft.AspNetCore.JsonPatch.SystemTextJson
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.JsonPatch.SystemTextJson;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

public class Customer { public int Id { get; set; } public string Name { get; set; } = ""; public string? Phone { get; set; } public List<string> Tags { get; set; } = []; public bool IsVip { get; set; } }

// Only the fields that the caller may change. IsVip and Id are not here.
public class EditCustomer { [Required, StringLength(50)] public string Name { get; set; } = ""; [Phone] public string? Phone { get; set; } public List<string> Tags { get; set; } = []; }

[ApiController, Route("api/customers")]
public class CustomersController : ControllerBase
{
    static readonly Customer saved = new() { Id = 1, Name = "Rahim", Phone = "01711000000", Tags = ["new"] };

    [HttpGet("1")] public Customer Get() => saved;

    [HttpPatch("1")]
    public IActionResult Patch(JsonPatchDocument<EditCustomer> patch)
    {
        var copy = new EditCustomer { Name = saved.Name, Phone = saved.Phone, Tags = [.. saved.Tags] };      // 1. work on a copy
        patch.ApplyTo(copy, error => ModelState.AddModelError("patch", error.ErrorMessage));                 // 2. do the steps
        if (!ModelState.IsValid || !TryValidateModel(copy)) return ValidationProblem();                      // 3. check the result
        (saved.Name, saved.Phone, saved.Tags) = (copy.Name, copy.Phone, copy.Tags);                          // 4. only now save
        return Ok(saved);
    }
}

/*  THE SIMPLE WAY, enough for most apps: a DTO where null means "leave it"

    public record EditCustomer(string? Name, string? Phone);
    if (body.Name is not null)  customer.Name = body.Name;
    if (body.Phone is not null) customer.Phone = body.Phone;

    Weak point: the caller cannot say "make the phone empty". JSON Patch can: remove /phone     */`,
"JsonPatchDocument<Customer> on the entity. A normal user sends replace /isVip = true and makes himself VIP.",
"Entity-র উপর JsonPatchDocument<Customer>। সাধারণ user replace /isVip = true পাঠিয়ে নিজেকে VIP বানায়।",
"PUT, PATCH or POST /customers/1/block for blocking a customer?",
"Customer block করতে PUT, PATCH নাকি POST /customers/1/block?",
"The POST. Blocking is a business action with its own rules and log. PATCH is for plain fields.",
"POST। Block করা ব্যবসার কাজ, তার নিজের নিয়ম ও log আছে। PATCH সাধারণ field-এর জন্য।",
{ n: 39, after: 38, lang: "csharp", check: r`from dotnet_lab import *
import json
c = "curl -s -X PATCH 127.0.0.1:5000/api/customers/1 -H 'Content-Type: application/json-patch+json' -d '"
P = lambda *o: c + json.dumps(list(o)) + "' | sed -E 's/.*errors.:/errors: /; s/,.traceId.*//'"
site("replace /phone, add a tag #! " + P(dict(op="replace", path="/phone", value="01999000000"), dict(op="add", path="/tags/-", value="gold")), "remove /phone #! " + P(dict(op="remove", path="/phone")), "replace /name with nothing #! " + P(dict(op="replace", path="/name", value="")), "replace /isVip with true #! " + P(dict(op="replace", path="/isVip", value=True)), "GET #! curl -s 127.0.0.1:5000/api/customers/1", packages=("Microsoft.AspNetCore.JsonPatch.SystemTextJson@10.0.16",))` }],
  ],
  adv: [
["Refresh tokens: stay logged in, safely · Refresh token: নিরাপদে login থাকা",
"An access token lives 10 minutes, so a stolen one dies soon. A refresh token lives 14 days and only gets new access tokens. Each refresh token works once. If an old one comes again, somebody stole it, and we close the whole login.",
"Access token বাঁচে 10 মিনিট, তাই চুরি হলেও শিগগির মরে। Refresh token বাঁচে 14 দিন, কাজ শুধু নতুন access token আনা। প্রতিটা refresh token একবারই চলে। পুরোনোটা আবার এলে কেউ চুরি করেছে, তখন পুরো login বন্ধ।",
"A day ticket and a membership card. The ticket is for today. The card gets you a new ticket, and each time you also get a new card.",
"দিনের ticket আর সদস্য card। Ticket আজকের। Card দেখিয়ে নতুন ticket পান, আর প্রতিবার card-ও নতুন হয়।",
r`using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<Db>(o => o.UseSqlite("Data Source=login.db"));
builder.Services.AddScoped<Tokens>();
var app = builder.Build();
using (var scope = app.Services.CreateScope()) scope.ServiceProvider.GetRequiredService<Db>().Database.EnsureCreated();

app.MapPost("/login", async (Tokens t) => await t.StartAsync(userId: 7));                  // the password check is in the login lesson
app.MapPost("/refresh", async (Body b, Tokens t) => await t.RefreshAsync(b.RefreshToken) is { } pair ? Results.Ok(pair) : Results.Unauthorized());
app.MapPost("/logout", async (Body b, Tokens t) => { await t.CloseAsync(b.RefreshToken); return Results.NoContent(); });
app.Run();

public record Body(string RefreshToken);
public record Pair(string AccessToken, string RefreshToken);

public class RefreshToken
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public required string Hash { get; set; }            // never the token itself
    public Guid Family { get; set; }                     // all tokens born from one login
    public DateTime ExpiresAt { get; set; }
    public DateTime? UsedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
}
public class Db(DbContextOptions<Db> o) : DbContext(o)
{
    public DbSet<RefreshToken> Tokens => Set<RefreshToken>();
    protected override void OnModelCreating(ModelBuilder b) => b.Entity<RefreshToken>().HasIndex(t => t.Hash).IsUnique();
}

public class Tokens(Db db, IConfiguration config)
{
    public Task<Pair> StartAsync(int userId) => NewPairAsync(userId, Guid.NewGuid());

    public async Task<Pair?> RefreshAsync(string token)
    {
        string hash = Hash(token);
        var old = await db.Tokens.AsNoTracking().SingleOrDefaultAsync(t => t.Hash == hash);
        if (old is null || old.ClosedAt is not null || old.ExpiresAt < DateTime.UtcNow) return null;

        // Mark it used, but only if nobody did it before. The database decides, so two requests cannot both win
        int won = await db.Tokens.Where(t => t.Id == old.Id && t.UsedAt == null).ExecuteUpdateAsync(s => s.SetProperty(t => t.UsedAt, DateTime.UtcNow));
        if (won == 0)
        {
            await CloseFamilyAsync(old.Family);                                            // used twice = stolen
            Console.WriteLine($"ALARM: user {old.UserId}, an old token came again. All closed.");
            return null;
        }
        return await NewPairAsync(old.UserId, old.Family);
    }
    public async Task CloseAsync(string token)
    {
        string hash = Hash(token);
        if (await db.Tokens.AsNoTracking().SingleOrDefaultAsync(t => t.Hash == hash) is { } t) await CloseFamilyAsync(t.Family);
    }

    Task CloseFamilyAsync(Guid family) => db.Tokens.Where(t => t.Family == family).ExecuteUpdateAsync(s => s.SetProperty(t => t.ClosedAt, DateTime.UtcNow));

    async Task<Pair> NewPairAsync(int userId, Guid family)
    {
        string refresh = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        db.Tokens.Add(new() { UserId = userId, Family = family, Hash = Hash(refresh), ExpiresAt = DateTime.UtcNow.AddDays(14) });
        await db.SaveChangesAsync();
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));
        string access = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity([new Claim("sub", userId.ToString())]), Issuer = "bank", Audience = "bank-app",
            Expires = DateTime.UtcNow.AddMinutes(10), SigningCredentials = new(key, SecurityAlgorithms.HmacSha256)
        });
        return new(access, refresh);
    }
    static string Hash(string token) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}`,
"Keeping the refresh token in localStorage on a website. Any bad script can read it. Use an HttpOnly, Secure, SameSite cookie.",
"Website-এ refresh token localStorage-এ রাখা। যেকোনো খারাপ script পড়তে পারে। HttpOnly, Secure, SameSite cookie নিন।",
"The app sends two requests at once and both refresh. What happens?",
"App একসঙ্গে দুই request পাঠায়, দুটোই refresh করে। কী হয়?",
"The second looks like a thief. In the app let one refresh run and make the others wait for it.",
"দ্বিতীয়টা চোরের মতো দেখায়। App-এ একটা refresh চলতে দিন, বাকিরা তার জন্য অপেক্ষা করুক।",
{ n: 40, after: 16, lang: "csharp", check: r`from dotnet_lab import *
P = "curl -s -w ' (%{http_code})' -X POST 127.0.0.1:5000"; J = " -H 'Content-Type: application/json' -d "
cut = " | sed -E 's/(eyJ.{6})[^\"]*/\\1.../; s/(refreshToken\":\".{6})[^\"]*/\\1.../'"
get = " | sed -E 's/.*refreshToken\":\"([^\"]*).*/\\1/'"
use = lambda f: "/refresh" + J + "\"{\\\"refreshToken\\\":\\\"$(cat /tmp/" + f + ")\\\"}\""
site("POST /login  (gives token A) #! " + P + "/login > /tmp/o; cat /tmp/o" + cut + "; cat /tmp/o" + get + " > /tmp/A", "POST /refresh with A  (gives token B) #! " + P + use("A") + " > /tmp/o; cat /tmp/o" + cut + "; cat /tmp/o" + get + " > /tmp/B",
 "a thief sends A again #! " + P + use("A"), "now B is closed too #! " + P + use("B"), packages=("Microsoft.IdentityModel.JsonWebTokens@8.14.0", "Microsoft.EntityFrameworkCore.Sqlite@10.0.16"), settings={"Jwt__Key": "only-for-this-lesson-0123456789-0123456789"})` }],
["Cache: do not ask the same thing twice · Cache: একই প্রশ্ন দুইবার নয়",
"A cache keeps an answer near you. HybridCache keeps the data: first in memory, then in Redis if you have it. Output cache keeps the whole HTTP answer. When the data changes, remove the cached copy by its tag.",
"Cache উত্তরটা হাতের কাছে রাখে। HybridCache data রাখে: আগে memory-তে, থাকলে Redis-এও। Output cache পুরো HTTP উত্তর রাখে। Data বদলালে tag দিয়ে পুরোনো copy মুছুন।",
"You asked the price of eggs in the morning. You do not call the shop again for every customer, only when the price changes.",
"সকালে ডিমের দাম জেনেছেন। প্রতি customer-এর জন্য আবার phone করেন না, শুধু দাম বদলালে।",
r`// dotnet add package Microsoft.Extensions.Caching.Hybrid
using Microsoft.Extensions.Caching.Hybrid;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHybridCache(o => o.DefaultEntryOptions = new() { Expiration = TimeSpan.FromMinutes(10), LocalCacheExpiration = TimeSpan.FromMinutes(1) });
// builder.Services.AddStackExchangeRedisCache(o => o.Configuration = "localhost:6379");     add this line and all servers share it
builder.Services.AddOutputCache(o => o.AddPolicy("rates", p => p.Expire(TimeSpan.FromSeconds(30)).SetVaryByQuery("currency").Tag("rates")));
builder.Services.AddSingleton<SlowDatabase>().AddScoped<Products>();

var app = builder.Build();
app.UseOutputCache();                                             // after CORS, before the endpoints

app.MapGet("/products/{id:int}", async (int id, Products products, CancellationToken stop) =>
    await products.GetAsync(id, stop) is { } p ? Results.Ok(p) : Results.NotFound());
app.MapPut("/products/{id:int}/price/{price:decimal}", async (int id, decimal price, Products products, CancellationToken stop) =>
{ await products.ChangePriceAsync(id, price, stop); return Results.NoContent(); });

int calls = 0;
app.MapGet("/rates", (string currency) => $"{currency}: made {++calls} time(s)").CacheOutput("rates");       // the whole answer is kept
app.Run();

public record Product(int Id, string Name, decimal Price);
public class SlowDatabase
{
    readonly Dictionary<int, Product> rows = new() { [1] = new(1, "Pen", 10) };
    public async Task<Product?> ReadAsync(int id) { Console.WriteLine($"DATABASE reads {id}"); await Task.Delay(100); return rows.GetValueOrDefault(id); }
    public void Save(Product p) => rows[p.Id] = p;
}

public class Products(HybridCache cache, SlowDatabase db)
{
    public async Task<Product?> GetAsync(int id, CancellationToken stop) =>
        await cache.GetOrCreateAsync($"product:{id}",             // 1. the key
            async _ => await db.ReadAsync(id),                    // 2. runs only when the key is not there
            tags: ["products"], cancellationToken: stop);         // 3. a label, to remove many at once

    public async Task ChangePriceAsync(int id, decimal price, CancellationToken stop)
    {
        var p = await db.ReadAsync(id); if (p is null) return;
        db.Save(p with { Price = price });                        // first the database...
        await cache.RemoveAsync($"product:{id}", stop);           // ...then throw the old copy away
        // await cache.RemoveByTagAsync("products", stop);        all products together
    }
}`,
"Forgetting the user in the key. Then Rahim gets Salma's page. Private data needs the user id in the key, or no cache.",
"Key-তে user না দেওয়া। তখন Rahim পায় Salma-র page। ব্যক্তিগত data-র key-তে user id দিন, নয়তো cache করবেন না।",
"Memory cache or Redis?",
"Memory cache নাকি Redis?",
"One server: memory is enough. Many servers: Redis too, or each server has its own old copy.",
"এক server: memory-ই যথেষ্ট। অনেক server: Redis-ও, নয়তো প্রত্যেকের কাছে আলাদা পুরোনো copy থাকে।",
{ n: 41, after: 19, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s 127.0.0.1:5000"
site("20 people ask for product 1 at the same moment #! seq 20 | xargs -P 20 -I{} " + c + "/products/1 | sed 's/}/}\\n/g' | sort | uniq -c | sed 's/^ *//'", "again #! " + c + "/products/1", "PUT the price to 12 #! " + c + "/products/1/price/12 -X PUT", "GET #! " + c + "/products/1", "GET /rates?currency=USD, two times #! " + c + "/rates?currency=USD; echo; " + c + "/rates?currency=USD", "GET /rates?currency=EUR #! " + c + "/rates?currency=EUR", packages=("Microsoft.Extensions.Caching.Hybrid@10.0.0",))` }],
["ETag: 'nothing new' and 'somebody was faster' · ETag: 'নতুন কিছু নেই' ও 'আগেই কেউ বদলেছে'",
"An ETag is a version number in a header. Reading: the phone says 'I have version 3', and if it is still 3, the server answers 304 with no body. Writing: the phone says 'change it only if it is still version 3'. If not, it gets 412.",
"ETag হলো header-এ একটা version number। পড়ার সময় phone বলে 'আমার কাছে version 3 আছে', এখনো 3 থাকলে server body ছাড়া 304 দেয়। লেখার সময় বলে 'এখনো version 3 হলে তবেই বদলাও'। না হলে 412।",
"Two people correct the same letter. The date on the paper shows that one of them has an old copy.",
"দুজন একই চিঠি ঠিক করছে। কাগজের তারিখ দেখে বোঝা যায় একজনের copy পুরোনো।",
r`using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<Db>(o => o.UseSqlite("Data Source=notes.db"));
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Db>();
    db.Database.EnsureCreated(); db.Add(new Limit { Id = 1, Amount = 50000 }); db.SaveChanges();
}

app.MapGet("/limits/{id:int}", async (int id, Db db, HttpContext http) =>
{
    var x = await db.Limits.AsNoTracking().SingleOrDefaultAsync(l => l.Id == id);
    if (x is null) return Results.NotFound();
    string tag = $"\"{x.Version}\"";                                            // an ETag always has quotes
    http.Response.Headers.ETag = tag;
    return http.Request.Headers.IfNoneMatch == tag ? Results.StatusCode(304) : Results.Ok(new { x.Id, x.Amount });
});

app.MapPut("/limits/{id:int}", async (int id, Change body, Db db, HttpContext http) =>
{
    if (!int.TryParse(http.Request.Headers.IfMatch.ToString().Trim('"'), out int seen))
        return Results.Problem("Send If-Match with the ETag you got", statusCode: 428);

    var x = await db.Limits.FindAsync(id);
    if (x is null) return Results.NotFound();
    db.Entry(x).Property(l => l.Version).OriginalValue = seen;                  // "I worked on this version"
    x.Amount = body.Amount;
    x.Version = seen + 1;
    try { await db.SaveChangesAsync(); }                                        // UPDATE ... WHERE Id = 1 AND Version = seen
    catch (DbUpdateConcurrencyException) { return Results.Problem("Somebody changed it before you. Read it again.", statusCode: 412); }
    http.Response.Headers.ETag = $"\"{x.Version}\"";
    return Results.NoContent();
});
app.Run();

public record Change(decimal Amount);
public class Limit { public int Id { get; set; } public decimal Amount { get; set; } public int Version { get; set; } = 1; }
public class Db(DbContextOptions<Db> o) : DbContext(o)
{
    public DbSet<Limit> Limits => Set<Limit>();
    protected override void OnModelCreating(ModelBuilder b) => b.Entity<Limit>().Property(l => l.Version).IsConcurrencyToken();
    // SQL Server can count by itself:  public byte[] RowVersion { get; set; }   and   .IsRowVersion()
}`,
"Reading the version again just before saving and comparing that. It always matches, because it is the new one. Compare with the version the user saw.",
"Save-এর ঠিক আগে version আবার পড়ে মেলানো। সেটা সবসময় মিলবে, কারণ ওটাই নতুনটা। User যেটা দেখেছিল তার সঙ্গে মেলান।",
"409 or 412?",
"409 নাকি 412?",
"412 when the caller sent If-Match. 409 when the clash is in the business, like a number already taken.",
"If-Match পাঠালে 412। ব্যবসার নিয়মে ধাক্কা লাগলে 409, যেমন নম্বরটা আগেই নেওয়া।",
{ n: 42, after: 41, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -si 127.0.0.1:5000/limits/1"; g = " | grep -E 'HTTP|ETag|amount|detail' | sed -E 's/.*(\"detail\":\"[^\"]*\").*/\\1/'"
w = lambda v, a: c + " -X PUT -H 'If-Match: \"" + str(v) + "\"' -H 'Content-Type: application/json' -d '{\"amount\":" + str(a) + "}'" + g
site("GET /limits/1 #! " + c + g, "GET again, If-None-Match: \"1\" #! " + c + " -H 'If-None-Match: \"1\"'" + g, "Salma: PUT 70000, If-Match: \"1\" #! " + w(1, 70000), "Rahim still has version 1: PUT 20000 #! " + w(1, 20000), "PUT without If-Match #! " + c + " -X PUT -H 'Content-Type: application/json' -d '{\"amount\":5}'" + g, packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["Versions: change the API, break nobody · Version: API বদলান, কারও app না ভেঙে",
"Old phones keep the old app for years. If you rename a field, they break. So put a version into the address: v1 stays as it was, v2 is new. Tell people when v1 will end.",
"পুরোনো phone-এ পুরোনো app বছরের পর বছর থাকে। Field-এর নাম বদলালে তা ভাঙে। তাই address-এ version দিন: v1 আগের মতোই, v2 নতুন। v1 কবে শেষ তা জানিয়ে দিন।",
"A road is being rebuilt. The old road stays open until the new one is ready, with a sign that says when it closes.",
"রাস্তা নতুন হচ্ছে। নতুনটা তৈরি না হওয়া পর্যন্ত পুরোনোটা খোলা, পাশে লেখা কবে বন্ধ হবে।",
r`// dotnet add package Asp.Versioning.Http            for controllers: Asp.Versioning.Mvc
using Asp.Versioning;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddApiVersioning(o =>
{
    o.DefaultApiVersion = new ApiVersion(1);
    o.ReportApiVersions = true;                                    // each answer says which versions exist
    o.ApiVersionReader = new UrlSegmentApiVersionReader();         // /api/v2/...
    o.Policies.Sunset(1.0).Effective(new DateTimeOffset(2027, 6, 30, 0, 0, 0, TimeSpan.Zero));      // the last day of v1
});
var app = builder.Build();

var versions = app.NewApiVersionSet().HasDeprecatedApiVersion(new ApiVersion(1)).HasApiVersion(new ApiVersion(2)).Build();
var api = app.MapGroup("/api/v{version:apiVersion}/customers").WithApiVersionSet(versions);

var rahim = new Customer(1, "Rahim", "Uddin", "01711000000");

api.MapGet("/1", () => new { id = rahim.Id, name = rahim.First + " " + rahim.Last }).MapToApiVersion(1);             // one name
api.MapGet("/1", () => new { id = rahim.Id, firstName = rahim.First, lastName = rahim.Last, rahim.Phone }).MapToApiVersion(2);
api.MapGet("/count", () => 1);                                     // the same in all versions
app.Run();

record Customer(int Id, string First, string Last, string Phone);

/*  NEEDS NO NEW VERSION            NEEDS A NEW VERSION
    a new address                   a field is removed or gets a new name
    a new field in the answer       a type changes: 5 becomes "5"
    a new field that may be empty   a new field that must be there
                                    the same number now means something else       */`,
"Making v2 for every small thing. After two years you have v9 and nobody dares to touch anything.",
"প্রতিটা ছোট কাজে v2 বানানো। দুই বছর পর v9, আর কেউ কিছু ছুঁতে সাহস পায় না।",
"Address or header for the version?",
"Version address-এ নাকি header-এ?",
"The address. You can see it in the browser, in the logs and in a cache. Headers are cleaner on paper, but easy to forget.",
"Address-এ। Browser, log ও cache-এ চোখে দেখা যায়। Header কাগজে সুন্দর, কিন্তু ভুলে যাওয়া সহজ।",
{ n: 43, after: 23, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -si 127.0.0.1:5000/api/"; g = " | grep -iE 'HTTP|api-|sunset|^\\{|^[0-9]'"
site("GET /api/v1/customers/1 #! " + c + "v1/customers/1" + g, "GET /api/v2/customers/1 #! " + c + "v2/customers/1" + g, "GET /api/v2/customers/count #! " + c + "v2/customers/count | tail -1", "GET /api/v3/customers/1 #! " + c + "v3/customers/1 | head -1", packages=("Asp.Versioning.Http@8.1.0",))` }],
["Guard the door: rate limit, CORS, headers · দরজার পাহারা: rate limit, CORS, header",
"Three small guards. The rate limiter stops one caller from asking 1000 times a second. CORS tells browsers which websites may read your API. Security headers tell the browser to be strict.",
"তিনটা ছোট পাহারা। Rate limiter একজনকে সেকেন্ডে 1000 বার চাইতে দেয় না। CORS browser-কে বলে কোন website আপনার API পড়তে পারে। Security header browser-কে কড়া হতে বলে।",
"A bank gate: one form per person per minute, a list of partner offices, and a sign 'no photos'.",
"ব্যাংকের গেট: মিনিটে জনপ্রতি এক form, partner office-এর তালিকা, আর 'ছবি তোলা নিষেধ' লেখা।",
r`using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    // everybody: 100 a minute, counted for each user or each IP
    o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(http =>
        RateLimitPartition.GetSlidingWindowLimiter(http.User.Identity?.Name ?? http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new() { PermitLimit = 100, Window = TimeSpan.FromMinutes(1), SegmentsPerWindow = 6 }));
    // login: only 3 a minute, against password guessing
    o.AddPolicy("login", http => RateLimitPartition.GetFixedWindowLimiter("login-" + http.Connection.RemoteIpAddress,
        _ => new() { PermitLimit = 3, Window = TimeSpan.FromMinutes(1) }));
    // a heavy report: 2 at the same time, 5 may wait
    o.AddConcurrencyLimiter("report", c => { c.PermitLimit = 2; c.QueueLimit = 5; });
    o.OnRejected = async (c, stop) =>
    {
        if (c.Lease.TryGetMetadata(MetadataName.RetryAfter, out var wait)) c.HttpContext.Response.Headers.RetryAfter = ((int)wait.TotalSeconds).ToString();
        await c.HttpContext.Response.WriteAsJsonAsync(new { error = "Too many tries. Please wait." }, stop);
    };
});

builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("https://app.mybank.com")             // never AllowAnyOrigin for a private API
    .WithMethods("GET", "POST")
    .WithHeaders("Content-Type", "Authorization")));

var app = builder.Build();
app.Use((http, next) =>
{
    var h = http.Response.Headers;
    h.XContentTypeOptions = "nosniff";                 // do not guess the file type
    h.XFrameOptions = "DENY";                          // nobody may put our page inside his page
    h.ContentSecurityPolicy = "default-src 'none'";    // an API has no scripts at all
    h["Referrer-Policy"] = "no-referrer";
    return next(http);
});
if (!app.Environment.IsDevelopment()) app.UseHsts();   // browsers: always HTTPS
app.UseCors();
app.UseRateLimiter();

app.MapPost("/login", () => Results.Unauthorized()).RequireRateLimiting("login");
app.MapGet("/balance", () => 500);
app.MapGet("/report", async () => { await Task.Delay(500); return "report"; }).RequireRateLimiting("report");
app.Run();`,
"Seeing a CORS error and writing AllowAnyOrigin. The error is the guard doing its job. Add the one site you trust.",
"CORS error দেখে AllowAnyOrigin লেখা। Error মানে পাহারা কাজ করছে। যে site বিশ্বাস করেন শুধু সেটা দিন।",
"You have three servers. Is the limit still 100?",
"তিনটা server আছে। সীমা কি এখনো 100?",
"No, up to 300, because each server counts alone. Limit at the gateway, or keep the counters in Redis.",
"না, 300 পর্যন্ত, কারণ প্রতিটা server আলাদা গোনে। Gateway-তে সীমা দিন, বা counter Redis-এ রাখুন।",
{ n: 44, after: 43, lang: "csharp", check: r`from dotnet_lab import *
o = "curl -si -X OPTIONS 127.0.0.1:5000/balance -H 'Access-Control-Request-Method: GET' -H 'Origin: "; g = "' | grep -iE 'HTTP|allow-origin'"
site("POST /login, 4 times #! for i in 1 2 3 4; do curl -s -o /dev/null -w '%{http_code} ' -X POST 127.0.0.1:5000/login; done", "the next one #! curl -si -X POST 127.0.0.1:5000/login | grep -E 'HTTP|Retry|error' | sed -E 's/After: .*/After: <seconds>/'", "a browser on https://app.mybank.com asks: may I? #! " + o + "https://app.mybank.com" + g, "a browser on https://evil.com asks: may I? #! " + o + "https://evil.com" + g, "the headers of GET /balance #! curl -si 127.0.0.1:5000/balance | grep -iE '^(x-|content-sec|referrer)'")` }],
["Long work: answer now, finish later · লম্বা কাজ: এখন উত্তর, পরে শেষ",
"A report takes two minutes. Do not make the user wait. Put the work in a queue, answer 202 with an address, and a BackgroundService does the work. The app asks that address: ready yet?",
"একটা report-এ দুই মিনিট লাগে। User-কে বসিয়ে রাখবেন না। কাজটা queue-তে দিন, একটা address-সহ 202 দিন, আর BackgroundService কাজ করুক। App ওই address-এ জিজ্ঞেস করে: হয়েছে?",
"A tailor takes your cloth and gives you a slip. You come back with the slip.",
"দর্জি কাপড় নিয়ে একটা slip দেয়। Slip নিয়ে পরে আসেন।",
r`using System.Collections.Concurrent;
using System.Threading.Channels;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<ReportQueue>();
builder.Services.AddHostedService<ReportWorker>();                 // starts with the app, stops with the app
var app = builder.Build();

app.MapPost("/reports", async (NewReport body, ReportQueue queue, CancellationToken stop) =>
{
    var job = new Job(Guid.NewGuid().ToString("N")[..8], body.Month);
    if (!queue.TryAdd(job)) return Results.Json(new { error = "Busy, try later" }, statusCode: 503);
    return Results.Accepted($"/reports/{job.Id}", new { job.Id, status = "waiting" });
});
app.MapGet("/reports/{id}", (string id, ReportQueue queue) => queue.Status.TryGetValue(id, out var s) ? Results.Ok(new { id, status = s }) : Results.NotFound());
app.Run();

public record NewReport(string Month);
public record Job(string Id, string Month);

public class ReportQueue
{
    readonly Channel<Job> channel = Channel.CreateBounded<Job>(100);            // at most 100 wait. Memory cannot explode
    public ConcurrentDictionary<string, string> Status { get; } = new();
    public bool TryAdd(Job job)
    {
        Status[job.Id] = "waiting";
        if (channel.Writer.TryWrite(job)) return true;
        Status.TryRemove(job.Id, out _); return false;
    }
    public IAsyncEnumerable<Job> ReadAllAsync(CancellationToken stop) => channel.Reader.ReadAllAsync(stop);
}

public class ReportWorker(ReportQueue queue, IServiceScopeFactory scopes) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        await foreach (var job in queue.ReadAllAsync(stop))                     // sleeps until a job comes
        {
            try
            {
                queue.Status[job.Id] = "working";
                await using var scope = scopes.CreateAsyncScope();              // for DbContext and other scoped services
                await Task.Delay(400, stop);                                    // here: the real report
                if (job.Month == "bad") throw new InvalidOperationException("no data");
                queue.Status[job.Id] = "done";
            }
            catch (Exception e) when (e is not OperationCanceledException)      // one bad job must not kill the worker
            {
                queue.Status[job.Id] = "failed: " + e.Message;
            }
        }
    }
}
/*  WHERE TO KEEP THE QUEUE
    Channel (here)      in memory. Restart = the jobs are gone. For small things: an email, a thumbnail
    a database table    safe, simple. Hangfire does this for you, with a web page
    RabbitMQ, Kafka     many servers and many programs. See the RabbitMQ section                     */`,
"Writing _ = Task.Run(...) in a controller. Nobody sees its error, and the DbContext is already closed when it runs.",
"Controller-এ _ = Task.Run(...) লেখা। তার error কেউ দেখে না, আর চলার সময় DbContext বন্ধ হয়ে গেছে।",
"The report must never be lost. What changes?",
"Report কোনোভাবেই হারানো যাবে না। কী বদলাবে?",
"Save the job in a table first, then answer 202. The worker reads the table, so a restart loses nothing.",
"আগে কাজটা table-এ save করুন, তারপর 202 দিন। Worker table থেকে পড়ে, তাই restart-এ কিছু হারায় না।",
{ n: 45, after: 44, lang: "csharp", check: r`from dotnet_lab import *
P = "curl -si 127.0.0.1:5000/reports -H 'Content-Type: application/json' -d '{\"month\":\"%s\"}' | tee /tmp/r | grep -E 'HTTP|Location|status' | sed -E 's/[0-9a-f]{8}/<id>/g'"
G = "curl -s 127.0.0.1:5000$(grep Location /tmp/r | tr -d '\\r' | cut -d' ' -f2) | sed -E 's/[0-9a-f]{8}/<id>/'"
site("POST /reports { month: 2026-11 } #! " + P % "2026-11", "GET that address at once #! " + G, "GET one second later #! sleep 1; " + G, "POST a bad one, then look #! " + P % "bad" + " | head -1; sleep 1; " + G)` }],
["Idempotency key: pay once, even if you click twice · Idempotency key: দুইবার চাপলেও টাকা একবার",
"The internet breaks just after you pay. Did it work? The app sends the same request again. With an Idempotency-Key, the server sees the same key and gives the first answer again. It does not pay twice.",
"টাকা দেওয়ার ঠিক পরেই internet গেল। হলো কি? App একই request আবার পাঠায়। Idempotency-Key থাকলে server একই key চেনে আর প্রথম উত্তরটাই আবার দেয়। টাকা দুইবার কাটে না।",
"A cheque has a number. The bank will not pay the same cheque twice.",
"Cheque-এর একটা নম্বর থাকে। Bank একই cheque-এ দুইবার টাকা দেয় না।",
r`using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<Db>(o => o.UseSqlite("Data Source=pay.db"));
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Db>();
    db.Database.EnsureCreated(); db.Add(new Account { Id = 1, Balance = 1000 }); db.SaveChanges();
}

app.MapPost("/payments", async (Pay body, Db db, HttpRequest request, CancellationToken stop) =>
{
    string key = request.Headers["Idempotency-Key"].ToString();
    if (key.Length is 0 or > 64) return Results.Problem("Send an Idempotency-Key header", statusCode: 400);
    string hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(JsonSerializer.Serialize(body))));

    // 1. Did we see this key before?
    if (await db.Keys.AsNoTracking().SingleOrDefaultAsync(k => k.Key == key, stop) is { } seen) return Answer(seen, hash);

    // 2. New: do the work AND save the key in ONE transaction
    await using var tx = await db.Database.BeginTransactionAsync(stop);
    int done = await db.Accounts.Where(a => a.Id == body.AccountId && a.Balance >= body.Amount)
        .ExecuteUpdateAsync(s => s.SetProperty(a => a.Balance, a => a.Balance - body.Amount), stop);
    if (done == 0) return Results.Problem("Not enough money", statusCode: 409);

    var record = new SavedKey { Key = key, BodyHash = hash, Response = JsonSerializer.Serialize(new { paid = body.Amount, receipt = "R-" + key[..4] }) };
    db.Keys.Add(record);
    try { await db.SaveChangesAsync(stop); await tx.CommitAsync(stop); }
    catch (DbUpdateException)                                          // 3. the twin request was faster by a blink
    {
        await tx.RollbackAsync(stop);                                  // our payment goes back
        db.ChangeTracker.Clear();
        return Answer(await db.Keys.AsNoTracking().SingleAsync(k => k.Key == key, stop), hash);
    }
    return Results.Text(record.Response, "application/json", statusCode: 201);
});
app.MapGet("/balance", (Db db) => db.Accounts.Select(a => a.Balance).SingleAsync());
app.Run();

static IResult Answer(SavedKey k, string hash) => k.BodyHash == hash
    ? Results.Text(k.Response, "application/json", statusCode: 201)
    : Results.Problem("This key was used for another payment", statusCode: 422);

public record Pay(int AccountId, int Amount);
public class Account { public int Id { get; set; } public int Balance { get; set; } }
public class SavedKey { public int Id { get; set; } public required string Key { get; set; } public required string BodyHash { get; set; } public required string Response { get; set; } public DateTime At { get; set; } = DateTime.UtcNow; }
public class Db(DbContextOptions<Db> o) : DbContext(o)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<SavedKey> Keys => Set<SavedKey>();
    protected override void OnModelCreating(ModelBuilder b) => b.Entity<SavedKey>().HasIndex(k => k.Key).IsUnique();      // the real guard
}`,
"Saving the key before the work, in another transaction. If the work then fails, the retry gets a 'success' that never happened.",
"কাজের আগে, আলাদা transaction-এ key save করা। পরে কাজ ব্যর্থ হলে retry পায় এমন 'success' যা ঘটেইনি।",
"How long do we keep the keys?",
"Key কতদিন রাখব?",
"24 hours is usual. A nightly job deletes older ones. The At column is there for that.",
"সাধারণত 24 ঘণ্টা। রাতের একটা কাজ পুরোনোগুলো মোছে। At column সেজন্যই।",
{ n: 46, after: 45, lang: "csharp", check: r`from dotnet_lab import *
P = lambda k, a: "curl -s -w ' (%{http_code})' 127.0.0.1:5000/payments -H 'Content-Type: application/json' -H 'Idempotency-Key: " + k + "' -d '{\"accountId\":1,\"amount\":" + str(a) + "}' | sed -E 's/.*detail.:.([^\"]*).*\\((.*)\\)/\\1 (\\2)/'"
B = "curl -s 127.0.0.1:5000/balance"
site("pay 300, key abcd-1 #! " + P("abcd-1", 300), "the same again #! " + P("abcd-1", 300), "GET /balance #! " + B, "same key, other amount #! " + P("abcd-1", 999), "10 times at the same moment, key wxyz-2 #! for i in $(seq 10); do (echo \"$(" + P("wxyz-2", 200) + ")\") & done | sort | uniq -c | sed 's/^ *//'; wait", "GET /balance #! " + B, packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["Stream: send the answer piece by piece · Stream: টুকরো টুকরো করে উত্তর",
"ToList puts a million rows in memory and then sends them. IAsyncEnumerable sends each row as it comes, so memory stays small. Server-Sent Events go further: the connection stays open and the server speaks when there is news.",
"ToList দশ লাখ row memory-তে তুলে তারপর পাঠায়। IAsyncEnumerable যেমন আসে তেমনই পাঠায়, তাই memory কম লাগে। Server-Sent Events আরও এগিয়ে: connection খোলা থাকে, খবর হলেই server বলে।",
"Water from a tap, not a full tank on a truck.",
"Truck-এ পুরো tank নয়, কল থেকে পানি।",
r`using System.Net.ServerSentEvents;
using System.Runtime.CompilerServices;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// 1. A big list, row by row. With EF Core: db.Rows.AsNoTracking().AsAsyncEnumerable()
app.MapGet("/rows", (CancellationToken stop) => Rows(200_000, stop));

app.MapGet("/rows-in-memory", async (CancellationToken stop) =>            // the heavy way, to compare
{
    var all = new List<Row>();
    await foreach (var r in Rows(200_000, stop)) all.Add(r);
    return all;
});

// 2. Live news: the browser reads this with new EventSource("/rates")
app.MapGet("/rates", (CancellationToken stop) => TypedResults.ServerSentEvents(Rates(stop)));

// 3. A CSV that is written while it is sent
app.MapGet("/rows.csv", async (HttpResponse response, CancellationToken stop) =>
{
    response.ContentType = "text/csv";
    response.Headers.ContentDisposition = "attachment; filename=rows.csv";
    await response.WriteAsync("id,name\n", stop);
    await foreach (var r in Rows(3, stop)) await response.WriteAsync($"{r.Id},{r.Name}\n", stop);
});
app.Run();

static async IAsyncEnumerable<Row> Rows(int count, [EnumeratorCancellation] CancellationToken stop)
{
    for (int i = 1; i <= count; i++)
    {
        if (i % 1000 == 0) await Task.Yield();
        stop.ThrowIfCancellationRequested();                               // the user closed the page: stop working
        yield return new Row(i, "Row " + i);                               // give one, then go on
    }
}
static async IAsyncEnumerable<SseItem<decimal>> Rates([EnumeratorCancellation] CancellationToken stop)
{
    decimal[] usd = [121.50m, 121.55m, 121.40m];
    foreach (var (i, rate) in usd.Index())
    {
        yield return new SseItem<decimal>(rate, "usd") { EventId = i.ToString() };
        await Task.Delay(300, stop);
    }
}
record Row(int Id, string Name);`,
"Streaming from a DbContext and starting a second query inside the loop. One DbContext does one thing at a time, so it throws.",
"DbContext থেকে stream করতে করতে loop-এর ভেতরে আরেকটা query। এক DbContext একবারে এক কাজ করে, তাই error দেয়।",
"An error comes after half of the rows. Can I send 500?",
"অর্ধেক row যাওয়ার পর error। 500 পাঠাতে পারব?",
"No, 200 has already gone. The connection just breaks. So check rights and input before the first row.",
"না, 200 আগেই চলে গেছে। Connection শুধু কেটে যায়। তাই প্রথম row-এর আগেই অনুমতি ও input যাচাই করুন।",
{ n: 47, after: 46, lang: "csharp", check: r`from dotnet_lab import *
site("GET /rows | the first 60 letters #! curl -s 127.0.0.1:5000/rows | head -c 60", "time to the first byte: /rows and /rows-in-memory #! a=$(curl -s -o /dev/null -w '%{time_starttransfer}' 127.0.0.1:5000/rows); b=$(curl -s -o /dev/null -w '%{time_starttransfer}' 127.0.0.1:5000/rows-in-memory); awk -v a=$a -v b=$b 'BEGIN{print (a<b) ? \"/rows answers first\" : \"STEP FAILED\"}'", "curl -N /rates #! curl -sN 127.0.0.1:5000/rates", "GET /rows.csv #! curl -s 127.0.0.1:5000/rows.csv")` }],
  ],
  job: [
["Logs, health and metrics: see what the live app does · Log, health ও metrics: live app কী করছে দেখুন",
"On the live server you have no debugger. You have three windows. Logs: what happened. Health checks: is it alive and can it work. Metrics: how many and how fast. Write logs with names in { }, so you can search them later.",
"Live server-এ debugger নেই। আছে তিনটা জানালা। Log: কী ঘটেছে। Health check: বেঁচে আছে কি, কাজ করতে পারে কি। Metrics: কতগুলো, কত দ্রুত। Log-এ { } এর ভেতরে নাম দিন, যাতে পরে খোঁজা যায়।",
"A car: the diary of the driver, the warning light, and the speedometer.",
"গাড়ি: driver-এর diary, সতর্কতার বাতি, আর গতির কাঁটা।",
r`using System.Diagnostics;
using System.Diagnostics.Metrics;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders().AddJsonConsole(o => o.IncludeScopes = false);      // JSON lines: tools can search them
builder.Services.AddSingleton<PaymentMetrics>();
builder.Services.AddHealthChecks().AddCheck<DatabaseCheck>("database", tags: ["ready"]);
/*  To send logs, traces and metrics to Grafana, Seq, Azure or Aspire:
    dotnet add package OpenTelemetry.Extensions.Hosting, OpenTelemetry.Exporter.OpenTelemetryProtocol, OpenTelemetry.Instrumentation.AspNetCore
    builder.Services.AddOpenTelemetry()
        .WithTracing(t => t.AddAspNetCoreInstrumentation().AddOtlpExporter())
        .WithMetrics(m => m.AddAspNetCoreInstrumentation().AddMeter("Bank.Payments").AddOtlpExporter());          */
var app = builder.Build();

// live: is the process OK? No outside checks. If it fails, the system restarts the app
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });
// ready: can it work now? If it fails, the load balancer sends nobody here, but does not restart it
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });

app.MapPost("/pay/{amount:int}", (int amount, ILogger<Program> log, PaymentMetrics metrics) =>
{
    long start = Stopwatch.GetTimestamp();
    if (amount > 1000)
    {
        log.PaymentRefused(amount, "over the limit");
        metrics.Refused.Add(1, new KeyValuePair<string, object?>("reason", "limit"));
        return Results.BadRequest();
    }
    log.PaymentDone(amount, "01711****00");                                  // never the full card, password or token
    metrics.Seconds.Record(Stopwatch.GetElapsedTime(start).TotalSeconds);
    return Results.Ok();
});
app.MapPost("/break-database", () => { DatabaseCheck.Works = false; });
app.Run();

public static partial class Log                                              // the compiler writes the fast code
{
    [LoggerMessage(1001, LogLevel.Information, "Payment of {Amount} done for {Phone}")] public static partial void PaymentDone(this ILogger log, int amount, string phone);
    [LoggerMessage(1002, LogLevel.Warning, "Payment of {Amount} refused: {Reason}")] public static partial void PaymentRefused(this ILogger log, int amount, string reason);
}
public class PaymentMetrics
{
    public Counter<int> Refused { get; }
    public Histogram<double> Seconds { get; }
    public PaymentMetrics(IMeterFactory factory)
    {
        var meter = factory.Create("Bank.Payments");
        Refused = meter.CreateCounter<int>("payments.refused");
        Seconds = meter.CreateHistogram<double>("payments.duration", unit: "s");
    }
}
public class DatabaseCheck : IHealthCheck
{
    public static bool Works = true;                                         // real project: await db.Database.CanConnectAsync(stop)
    public Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext c, CancellationToken stop) =>
        Task.FromResult(Works ? HealthCheckResult.Healthy() : HealthCheckResult.Unhealthy("no answer"));
}`,
"Writing passwords, tokens, OTPs or full card numbers in logs. Many people can read logs, and they live for months.",
"Log-এ password, token, OTP বা পুরো card number লেখা। Log অনেকে পড়ে, আর মাসের পর মাস থাকে।",
"A user says 'I got an error at 3 o'clock'. How do you find it?",
"User বলে '৩টায় error পেয়েছি'। কীভাবে খুঁজবেন?",
"Give each answer a trace id, ProblemDetails does it by itself. He tells you the id, you search the logs for it.",
"প্রতিটা উত্তরে trace id দিন, ProblemDetails নিজেই দেয়। সে id বলবে, আপনি log-এ তা খুঁজবেন।",
{ n: 48, after: 31, lang: "csharp", check: r`from dotnet_lab import *
h = lambda x: "curl -s -w ' (%{http_code})' 127.0.0.1:5000/health/" + x
site("POST /pay/300 #! curl -s -X POST 127.0.0.1:5000/pay/300", "POST /pay/5000 #! curl -s -X POST 127.0.0.1:5000/pay/5000", "GET /health/ready #! " + h("ready"), "the database goes down #! curl -s -X POST 127.0.0.1:5000/break-database", "GET /health/ready #! " + h("ready"), "GET /health/live #! " + h("live"), settings={"Logging__LogLevel__Default": "Information", "Logging__LogLevel__Microsoft": "None"})` }],
["Test the whole API without a server · Server ছাড়াই পুরো API test",
"WebApplicationFactory starts your real app inside the test: routing, login, validation, everything. You send real HTTP requests to it. Only the outside things are changed: a test database and a fake login.",
"WebApplicationFactory test-এর ভেতরে আসল app চালু করে: routing, login, validation সব। আপনি আসল HTTP request পাঠান। শুধু বাইরের জিনিস বদলান: test database আর নকল login।",
"A fire drill: the real building and the real people, only the fire is not real.",
"আগুনের মহড়া: আসল building, আসল মানুষ, শুধু আগুনটা নকল।",
r`// dotnet add package Microsoft.AspNetCore.Mvc.Testing
using System.Net;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

// ---- the app (in your project this is Program.cs) ----
public class Loan { public int Id { get; set; } public decimal Amount { get; set; } public string Status { get; set; } = "waiting"; }
public class Db(DbContextOptions<Db> o) : DbContext(o) { public DbSet<Loan> Loans => Set<Loan>(); }
public static class LoanApi
{
    public static void Map(WebApplication app)
    {
        app.MapPost("/loans", async (Loan body, Db db) =>
        {
            if (body.Amount <= 0) return Results.BadRequest();
            db.Add(body); await db.SaveChangesAsync(); return Results.Created($"/loans/{body.Id}", body);
        }).RequireAuthorization();
        app.MapPost("/loans/{id:int}/approve", async (int id, Db db) =>
            await db.Loans.Where(l => l.Id == id).ExecuteUpdateAsync(s => s.SetProperty(l => l.Status, "approved")) == 1 ? Results.NoContent() : Results.NotFound())
            .RequireAuthorization(p => p.RequireRole("Manager"));
    }
}

// ---- a login only for tests: the header says who you are ----
public class TestLogin(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e) : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        string role = Request.Headers["X-Test-Role"].ToString();
        if (role == "") return Task.FromResult(AuthenticateResult.NoResult());
        var user = new ClaimsPrincipal(new ClaimsIdentity([new(ClaimTypes.Name, "tester"), new(ClaimTypes.Role, role)], "Test"));
        return Task.FromResult(AuthenticateResult.Success(new(user, "Test")));
    }
}

public class LoanApiTests : IAsyncLifetime                       // a new app and an empty database for EACH test
{
    readonly SqliteConnection connection = new("Data Source=:memory:");
    WebApplication app = null!;

    public async Task InitializeAsync()
    {
        connection.Open();                                       // the database lives as long as this is open
        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseTestServer(); builder.Logging.ClearProviders();
        builder.Services.AddDbContext<Db>(o => o.UseSqlite(connection));
        builder.Services.AddAuthorization().AddAuthentication("Test").AddScheme<AuthenticationSchemeOptions, TestLogin>("Test", null);
        app = builder.Build(); LoanApi.Map(app);
        using (var s = app.Services.CreateScope()) await s.ServiceProvider.GetRequiredService<Db>().Database.EnsureCreatedAsync();
        await app.StartAsync();
    }
    public async Task DisposeAsync() { await app.DisposeAsync(); connection.Dispose(); }

    HttpClient As(string? role)
    {
        var c = app.GetTestClient();
        if (role is not null) c.DefaultRequestHeaders.Add("X-Test-Role", role);
        return c;
    }

    [Fact] public async Task A_stranger_gets_401() =>
        Assert.Equal(HttpStatusCode.Unauthorized, (await As(null).PostAsJsonAsync("/loans", new { amount = 500 })).StatusCode);

    [Theory, InlineData(0), InlineData(-5)] public async Task A_bad_amount_gets_400(decimal amount) =>
        Assert.Equal(HttpStatusCode.BadRequest, (await As("Officer").PostAsJsonAsync("/loans", new { amount })).StatusCode);

    [Fact] public async Task An_officer_may_ask_but_not_approve()
    {
        var made = await As("Officer").PostAsJsonAsync("/loans", new { amount = 500 });
        Assert.Equal(HttpStatusCode.Created, made.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await As("Officer").PostAsync(made.Headers.Location + "/approve", null)).StatusCode);
    }
    [Fact] public async Task A_manager_approves_and_it_is_saved()
    {
        var made = await As("Officer").PostAsJsonAsync("/loans", new { amount = 500 });
        Assert.Equal(HttpStatusCode.NoContent, (await As("Manager").PostAsync(made.Headers.Location + "/approve", null)).StatusCode);
        using var s = app.Services.CreateScope();
        Assert.Equal("approved", (await s.ServiceProvider.GetRequiredService<Db>().Loans.SingleAsync()).Status);
    }
}
/*  IN YOUR PROJECT, with Program.cs in another project:

    public class Api : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder b) => b.ConfigureTestServices(s =>
        {
            s.RemoveAll<DbContextOptions<Db>>();
            s.AddDbContext<Db>(o => o.UseSqlite(connection));
        });
    }
    var client = new Api().CreateClient();                                                    */`,
"Using EF Core's InMemory provider. It knows no unique index, no foreign key and no transaction, so bad code passes. SQLite or a real database is honest.",
"EF Core-এর InMemory provider ব্যবহার। তাতে unique index, foreign key, transaction কিছুই নেই, তাই খারাপ code-ও পাস করে। SQLite বা আসল database সৎ।",
"What do I test first?",
"আগে কী test করব?",
"The happy path, then 401, 403, 400 and 404 of the most important address. Money first.",
"সবচেয়ে জরুরি address-এর ঠিকঠাক পথ, তারপর 401, 403, 400, 404। টাকার কাজ আগে।",
{ n: 49, after: 48, lang: "csharp", check: r`from dotnet_lab import *
tests("Microsoft.AspNetCore.Mvc.Testing@10.0.16", "Microsoft.EntityFrameworkCore.Sqlite@10.0.16")` }],
["Production checklist for a Web API · Web API live করার checklist",
"Most live problems are not hard code. They are small things that nobody checked. Read this list before every new API goes live. Each line names the lesson or the class to search for.",
"Live-এর বেশির ভাগ সমস্যা কঠিন code নয়, এমন ছোট জিনিস যা কেউ দেখেনি। নতুন API live করার আগে প্রতিবার এই list পড়ুন। প্রতি লাইনে lesson বা class-এর নাম আছে।",
"A pilot has flown for 20 years and still reads the checklist before each flight.",
"Pilot 20 বছর ধরে উড়ছেন, তবু প্রতিবার ওড়ার আগে checklist পড়েন।",
r`SAFE
 [ ] HTTPS only                      UseHttpsRedirection, UseHsts
 [ ] every address needs login       SetFallbackPolicy(RequireAuthenticatedUser), then AllowAnonymous on a few
 [ ] the owner is checked            WHERE Id = @id AND UserId = @me, not only [Authorize]
 [ ] passwords hashed, tokens short  PasswordHasher, 10 minutes, refresh tokens change
 [ ] secrets not in Git              user-secrets, environment variables, a vault
 [ ] rate limit                      strict on login, OTP and forgot password
 [ ] CORS names the sites            WithOrigins, never AllowAnyOrigin
 [ ] body size has a limit           RequestSizeLimit, Kestrel MaxRequestBodySize
 [ ] packages have no known holes    dotnet list package --vulnerable --include-transitive

STRONG
 [ ] one place for errors            IExceptionHandler, ProblemDetails, no stack trace outside
 [ ] each call outside has a timeout AddStandardResilienceHandler
 [ ] pay and order are idempotent    Idempotency-Key
 [ ] two editors cannot collide      RowVersion, ETag
 [ ] work that must survive          a table or a queue, not Task.Run
 [ ] a clean stop                    HostOptions.ShutdownTimeout, CancellationToken everywhere

FAST
 [ ] every list has pages            max 100
 [ ] lists use Select, AsNoTracking  no Include for a table on a screen
 [ ] the slow queries have an index  read the SQL and the execution plan
 [ ] no .Result and no .Wait()       async all the way
 [ ] cache for what seldom changes   HybridCache, OutputCache
 [ ] answers are compressed          Nginx or AddResponseCompression

VISIBLE
 [ ] JSON logs, no private data      LoggerMessage, Serilog
 [ ] a trace id in each error        ProblemDetails has it
 [ ] /health/live and /health/ready  and somebody gets the alarm
 [ ] metrics: requests, errors, time OpenTelemetry

READY
 [ ] migrations run once, as a step  a migration bundle or a script, not at the start of 5 servers
 [ ] backup made AND restored once   a backup nobody tried is only a hope
 [ ] a way back                      the last image stays, new columns may be empty
 [ ] tests run on each push          integration tests for money and login
 [ ] a load test                     k6 or NBomber: what breaks first?`,
"Doing the list one time and never again. Packages get new holes each month. Let the build check them.",
"একবার list দেখে আর না দেখা। প্রতি মাসে package-এ নতুন ফাঁক ধরা পড়ে। Build-কে দিয়ে দেখান।",
"The boss wants to go live today. What may wait?",
"Boss আজই live চান। কী পরে করা যাবে?",
"Cache, compression and metrics may wait. Login, owner checks, backup and logs may not.",
"Cache, compression ও metrics পরে করা যায়। Login, owner যাচাই, backup ও log নয়।",
{ n: 50, after: 49, lang: "text" }],
["Project: order API with EF Core, everything together · Project: EF Core দিয়ে order API, সব একসঙ্গে",
"A small shop API built the way teams do it: entities that protect their own rules, a service, EF Core, one error place, login, paging, stock that never goes below zero, and safe retries. Read it from the bottom to the top: entity, database, service, address.",
"Team যেভাবে বানায় সেভাবে ছোট shop-এর API: নিজের নিয়ম নিজে রক্ষা করা entity, service, EF Core, error-এর এক জায়গা, login, paging, শূন্যের নিচে না নামা stock, নিরাপদ retry। নিচ থেকে উপরে পড়ুন: entity, database, service, address।",
"A shop: the shelf (entity), the store room (database), the manager with the rules (service), the counter (address).",
"দোকান: তাক (entity), গুদাম (database), নিয়ম জানা manager (service), counter (address)।",
r`using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

// ================= 1. START =================
var builder = WebApplication.CreateBuilder(args);
var key = new SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!));
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlite("Data Source=orders.db"));
builder.Services.AddScoped<OrderService>();
builder.Services.AddValidation().AddProblemDetails().AddExceptionHandler<Errors>();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new() { ValidIssuer = "shop", ValidAudience = "shop", IssuerSigningKey = key, NameClaimType = "sub", RoleClaimType = "role" };
});
builder.Services.AddAuthorizationBuilder().SetFallbackPolicy(new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());   // closed by default
var app = builder.Build();
app.UseExceptionHandler();
app.UseAuthentication();
app.UseAuthorization();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ShopDb>();
    db.Database.EnsureCreated();
    db.AddRange(new Product("Pen", 10, 100), new Product("Bag", 900, 3)); db.SaveChanges();
}

// ================= 2. ADDRESSES: only HTTP things here =================
app.MapPost("/dev-login/{user}/{role}", (string user, string role) => new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor       // only for this lesson
{
    Issuer = "shop", Audience = "shop", Expires = DateTime.UtcNow.AddMinutes(10), SigningCredentials = new(key, SecurityAlgorithms.HmacSha256),
    Subject = new ClaimsIdentity([new Claim("sub", user), new Claim("role", role)])
})).AllowAnonymous();

var orders = app.MapGroup("/api/orders");
orders.MapPost("/", async (PlaceOrder body, OrderService service, ClaimsPrincipal me, HttpRequest http, CancellationToken stop) =>
{
    var order = await service.PlaceAsync(me.Identity!.Name!, body, http.Headers["Idempotency-Key"].ToString(), stop);
    return Results.Created($"/api/orders/{order.Id}", order);
});
orders.MapGet("/", (OrderService service, ClaimsPrincipal me, CancellationToken stop, [Range(1, 1000)] int page = 1) => service.ListAsync(me.Identity!.Name!, page, stop));
orders.MapGet("/{id:int}", async (int id, OrderService service, ClaimsPrincipal me, CancellationToken stop) => await service.FindAsync(me.Identity!.Name!, id, stop) is { } o ? Results.Ok(o) : Results.NotFound());
orders.MapPost("/{id:int}/ship", async (int id, OrderService service, CancellationToken stop) => { await service.ShipAsync(id, stop); return Results.NoContent(); }).RequireAuthorization(p => p.RequireRole("staff"));
app.Run();

public record PlaceOrder([MinLength(1), MaxLength(20)] List<LineIn> Lines);
public record LineIn(int ProductId, [Range(1, 50)] int Quantity);
public record OrderDto(int Id, string Status, decimal Total, int Items);

// ================= 3. SERVICE: the steps of the work =================
public class OrderService(ShopDb db, ILogger<OrderService> log)
{
    public async Task<OrderDto> PlaceAsync(string customer, PlaceOrder body, string requestKey, CancellationToken stop)
    {
        if (requestKey == "") throw new RuleBroken("Send an Idempotency-Key header");
        if (await Mine(customer).Where(o => o.RequestKey == requestKey).Select(ToDto).SingleOrDefaultAsync(stop) is { } before) return before;      // a retry

        var ids = body.Lines.Select(l => l.ProductId).ToHashSet();
        var products = await db.Products.Where(p => ids.Contains(p.Id)).ToDictionaryAsync(p => p.Id, stop);          // one query, not one per line
        var order = new Order(customer, requestKey);
        foreach (var line in body.Lines)
        {
            if (!products.TryGetValue(line.ProductId, out var product)) throw new RuleBroken($"No product {line.ProductId}");
            product.Take(line.Quantity);                                 // the product guards its own stock
            order.Add(product, line.Quantity);
        }
        db.Orders.Add(order);
        await db.SaveChangesAsync(stop);                                 // order, lines and stock together, or nothing
        log.LogInformation("Order {OrderId} placed, total {Total}", order.Id, order.Total);
        return new(order.Id, order.Status.ToString(), order.Total, order.Lines.Count);
    }
    public Task<List<OrderDto>> ListAsync(string customer, int page, CancellationToken stop) =>
        Mine(customer).OrderByDescending(o => o.Id).Skip((page - 1) * 20).Take(20).Select(ToDto).ToListAsync(stop);
    public Task<OrderDto?> FindAsync(string customer, int id, CancellationToken stop) => Mine(customer).Where(o => o.Id == id).Select(ToDto).SingleOrDefaultAsync(stop);
    public async Task ShipAsync(int id, CancellationToken stop)
    {
        var order = await db.Orders.FindAsync([id], stop) ?? throw new NotThere($"Order {id}");
        order.Ship();
        await db.SaveChangesAsync(stop);
    }
    IQueryable<Order> Mine(string customer) => db.Orders.AsNoTracking().Where(o => o.Customer == customer);          // nobody sees other people's orders
    static readonly System.Linq.Expressions.Expression<Func<Order, OrderDto>> ToDto = o => new OrderDto(o.Id, o.Status.ToString(), o.Total, o.Lines.Count);
}

// ================= 4. ENTITIES: the rules =================
public enum OrderStatus { Placed, Shipped }
public class Product(string name, int price, int stock)
{
    public int Id { get; private set; }
    public string Name { get; private set; } = name;
    public int Price { get; private set; } = price;
    [ConcurrencyCheck] public int Stock { get; private set; } = stock;   // two buyers of the last bag: one wins, one gets 409
    public void Take(int quantity)
    {
        if (quantity > Stock) throw new RuleBroken($"Only {Stock} {Name} left");
        Stock -= quantity;
    }
}
public class Order(string customer, string requestKey)
{
    public int Id { get; private set; }
    public string Customer { get; private set; } = customer;
    public string RequestKey { get; private set; } = requestKey;
    public OrderStatus Status { get; private set; } = OrderStatus.Placed;
    public int Total { get; private set; }
    public List<OrderLine> Lines { get; private set; } = [];
    public void Add(Product p, int quantity) { Lines.Add(new() { ProductId = p.Id, Quantity = quantity, UnitPrice = p.Price }); Total += p.Price * quantity; }      // the price of today is kept
    public void Ship() { if (Status == OrderStatus.Shipped) throw new RuleBroken("Already shipped"); Status = OrderStatus.Shipped; }
}
public class OrderLine { public int Id { get; set; } public int ProductId { get; set; } public int Quantity { get; set; } public int UnitPrice { get; set; } }

public class ShopDb(DbContextOptions<ShopDb> o) : DbContext(o)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
    protected override void OnModelCreating(ModelBuilder b) => b.Entity<Order>().HasIndex(x => new { x.Customer, x.RequestKey }).IsUnique();
}

// ================= 5. ONE PLACE FOR ERRORS =================
public class RuleBroken(string m) : Exception(m);
public class NotThere(string m) : Exception(m + " was not found");
public class Errors(IProblemDetailsService problems) : IExceptionHandler
{
    public ValueTask<bool> TryHandleAsync(HttpContext http, Exception e, CancellationToken stop)
    {
        (http.Response.StatusCode, string title) = e switch
        {
            RuleBroken => (409, e.Message),
            NotThere => (404, e.Message),
            DbUpdateException => (409, "Somebody was faster. Try again."),        // stock or request key
            _ => (500, "Something went wrong")                                    // the real text only goes to the log
        };
        return problems.TryWriteAsync(new() { HttpContext = http, Exception = e, ProblemDetails = { Title = title, Status = http.Response.StatusCode } });
    }
}`,
"Putting all of this into Program.cs in a real project. Here it is one file only to read it easily. Give each part its own file or folder.",
"আসল project-এ সবকিছু Program.cs-এ রাখা। এখানে এক file শুধু পড়ার সুবিধার জন্য। প্রতিটা অংশ নিজের file বা folder-এ দিন।",
"What would you add next?",
"এরপর কী যোগ করবেন?",
"Migrations, an outbox table for the 'order placed' email, tests from the test lesson, and the health checks.",
"Migration, 'order placed' email-এর জন্য outbox table, test lesson-এর test, আর health check।",
{ n: 51, after: 32, lang: "csharp", check: r`from dotnet_lab import *
import json
T = lambda who, role: "T=$(curl -s -X POST 127.0.0.1:5000/dev-login/" + who + "/" + role + " | tr -d '\"'); "
C = "curl -s -w ' (%{http_code})' -H \"Authorization: Bearer $T\" 127.0.0.1:5000/api/orders"; cut = " | sed -E 's/.*\"title\":\"([^\"]*)\".*\\((.*)\\)/\\1 (\\2)/'"
P = lambda key, *l: C + " -H 'Idempotency-Key: " + key + "' -H 'Content-Type: application/json' -d '" + json.dumps(dict(lines=[dict(productId=a, quantity=b) for a, b in l])) + "'" + cut
r, s = T("rahim", "customer"), T("staff1", "staff")
site("GET /api/orders without login #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/api/orders", "Rahim orders 5 pens and 2 bags, key k1 #! " + r + P("k1", (1, 5), (2, 2)), "the same request again #! " + r + P("k1", (1, 5), (2, 2)), "2 more bags, key k2 #! " + r + P("k2", (2, 2)), "Salma opens Rahim's order #! " + T("salma", "customer") + C + "/1" + cut, "Rahim ships it himself #! " + r + C + "/1/ship -X POST" + cut, "staff ships it, two times #! " + s + C + "/1/ship -X POST" + cut + "; echo; " + C + "/1/ship -X POST" + cut, "GET /api/orders #! " + r + C, packages=("Microsoft.AspNetCore.Authentication.JwtBearer@10.0.16", "Microsoft.EntityFrameworkCore.Sqlite@10.0.16"), settings={"Jwt__Key": "only-for-this-lesson-0123456789-0123456789"})` }],
  ],
};
