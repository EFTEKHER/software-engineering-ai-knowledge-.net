import { addLessons } from "./index.js";
import more from "./mvcMore.js";
import extra from "./extra/mvc.js";
const r = String.raw;
// Every lesson is a real ASP.NET Core 10 site. The results come from curl or from a real browser (scripts/dotnet_lab.py, site()).
const EF = '"Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"';
const cs = (check, more) => ({ lang: "csharp", check: "from dotnet_lab import *\n" + check, ...more });
const text = { lang: "text" };
const lessons = {
  basic: [
["What is MVC? · MVC কী?","MVC splits a website into three jobs. The Controller gets the request and decides. The Model is the data and its rules. The View makes the HTML page. The server sends a finished page to the browser.","MVC website-কে তিন কাজে ভাগ করে। Controller request নেয় ও সিদ্ধান্ত নেয়। Model হলো data ও তার নিয়ম। View HTML page বানায়। Server তৈরি page browser-এ পাঠায়।","A restaurant: the waiter takes the order (Controller), the kitchen has the food (Model), the plate looks nice (View).","Restaurant: waiter order নেয় (Controller), রান্নাঘরে খাবার (Model), সাজানো প্লেট (View)।",r`ONE REQUEST, STEP BY STEP
Browser:  GET /Products/Details/5
   |
Routing      "Products" -> ProductsController, "Details" -> method, 5 -> id
   |
Controller   asks for product 5
   |
Model        Product { Id = 5, Name = "Pen", Price = 10 }
   |
View         Views/Products/Details.cshtml  =  HTML + a little C#
   |
Browser:  shows a finished page

MVC OR WEB API?
 MVC      the server makes the HTML.   Admin panels, bank back office, company sites
 Web API  the server sends JSON.       Mobile apps, React, Angular, other systems
 One project can do both.

.NET FRAMEWORK OR .NET (CORE)?
 .NET Framework 4.8   Windows only, System.Web, Web.config. Old projects, only fixes now
 .NET 10              Windows, Linux, Mac, Docker. Fast, open source. All new projects
 The word "Core" left the name in version 5. ASP.NET Core still has it.

.NET PARTS
 SDK      to build            Runtime   to run
 CLR      runs the code       BCL       ready classes: List, File, HttpClient
 C# -> IL (dll) -> the JIT makes machine code while it runs`,"Putting SQL and rules inside a View. Then nobody can test them or use them again.","View-এর ভিতরে SQL ও নিয়ম লেখা। তখন test করা যায় না, আবার ব্যবহারও করা যায় না।","A bank has an old .NET Framework 4.8 app. Should you rewrite it at once?","ব্যাংকে পুরনো .NET Framework 4.8 app আছে। সঙ্গে সঙ্গে নতুন করে লিখবেন?","No. It still gets security fixes. Make new parts in .NET 10 and move the old pages step by step.","না। এতে এখনো security fix আসে। নতুন অংশ .NET 10-এ বানান, পুরনো page ধাপে ধাপে সরান।",text],
["Your first MVC page · প্রথম MVC page","Three small files: Program.cs turns MVC on, the controller prepares the data, the view shows it. The view starts with @model, so it knows which type comes. Names decide: ProductsController + Index uses Views/Products/Index.cshtml.","তিনটি ছোট file: Program.cs MVC চালু করে, controller data তৈরি করে, view দেখায়। View-এর শুরুতে @model, তাই কোন type আসবে সে জানে। নামই ঠিক করে: ProductsController + Index মানে Views/Products/Index.cshtml।","If the file has the right name on the right shelf, the librarian finds it without asking.","ঠিক তাকে ঠিক নামে থাকলে librarian জিজ্ঞেস না করেই বই পায়।",r`// dotnet new mvc -o Shop      makes a full example. Here is the smallest one:
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Products}/{action=Index}/{id?}");
app.Run();
// === Controllers/ProductsController.cs
using Microsoft.AspNetCore.Mvc;

public record Product(int Id, string Name, decimal Price);

public class ProductsController : Controller
{
    static readonly List<Product> all = [new(1, "Pen", 10), new(2, "Khata <big>", 60)];

    public IActionResult Index() => View(all);                       // Views/Products/Index.cshtml

    public IActionResult Details(int id)                             // /Products/Details/2
    {
        var product = all.Find(p => p.Id == id);
        return product is null ? NotFound() : View(product);
    }
}
// === Views/Products/Index.cshtml
@model List<Product>
<h1>@Model.Count products</h1>
<ul>
@foreach (var p in Model)
{
    <li><a asp-action="Details" asp-route-id="@p.Id">@p.Name</a>: @p.Price taka</li>
}
</ul>
// === Views/Products/Details.cshtml
@model Product
<h1>@Model.Name</h1>
<p>@(Model.Price > 50 ? "Expensive" : "Cheap")</p>`,"Writing the view in the wrong folder. The error says 'view not found' and lists where it looked. Read that list.","ভুল folder-এ view রাখা। Error বলে 'view not found' আর কোথায় খুঁজেছে তার list দেয়। List-টি পড়ুন।","The name was 'Khata <big>'. Why is it '&lt;big&gt;' in the page?","নাম ছিল 'Khata <big>'। Page-এ '&lt;big&gt;' কেন?","Razor makes text safe by itself, so a bad user cannot put a script in your page. Html.Raw turns that off, so avoid it.","Razor নিজেই লেখা নিরাপদ করে, তাই খারাপ user page-এ script ঢোকাতে পারে না। Html.Raw তা বন্ধ করে, তাই এড়িয়ে চলুন।",cs(`site("curl localhost:5000/ #! curl -s 127.0.0.1:5000/ | grep -v '^$'", "curl localhost:5000/Products/Details/2 #! curl -s 127.0.0.1:5000/Products/Details/2 | grep -v '^$'", "curl -i localhost:5000/Products/Details/9 #! curl -si 127.0.0.1:5000/Products/Details/9 | head -1")`)],
["Folders and settings · Folder ও settings","Each folder has one job. Settings live in appsettings.json. A later place wins over an earlier one: file, then the file of the environment, then environment variables, then the command line. So a password never has to be in a file.","প্রতিটি folder-এর এক কাজ। Settings থাকে appsettings.json-এ। পরের জায়গা আগেরটিকে হারায়: file, তারপর environment-এর file, তারপর environment variable, তারপর command line। তাই password file-এ রাখতে হয় না।","House rules on the wall, a note from mother on top of it, and her phone call on top of that. The last word wins.","দেয়ালে ঘরের নিয়ম, তার উপরে মায়ের চিরকুট, তার উপরে মায়ের ফোন। শেষ কথাই চলে।",r`/*  Controllers/        classes that get requests
    Models/             data and view models
    Views/              .cshtml pages.  Views/Shared = for all
      _ViewStart.cshtml    runs before each view: picks the layout
      _ViewImports.cshtml  @using lines and tag helpers for all views
    wwwroot/            css, js, pictures. The ONLY folder the world can open
    appsettings.json    settings
    Properties/launchSettings.json   port and environment on YOUR computer, never on the server
    Program.cs          the start: services first, then the pipeline                              */
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/", (IConfiguration config, IWebHostEnvironment env) => new
{
    env.EnvironmentName,
    shop = config["Shop:Name"],
    tax = config.GetValue<int>("Shop:TaxPercent"),
    database = config.GetConnectionString("Db")
});
app.Run();
// === appsettings.json
{
  "Shop": { "Name": "Efte Store", "TaxPercent": 5 },
  "ConnectionStrings": { "Db": "Server=.;Database=Shop;Trusted_Connection=True;TrustServerCertificate=True" }
}
// === appsettings.Development.json
{ "Shop": { "TaxPercent": 0 } }`,"A real password in appsettings.json, pushed to GitHub. On your computer use 'dotnet user-secrets', on the server use environment variables or a vault.","আসল password appsettings.json-এ রেখে GitHub-এ push। নিজের computer-এ 'dotnet user-secrets', server-এ environment variable বা vault নিন।","How do I write Shop:Name as an environment variable?","Shop:Name environment variable হিসেবে কীভাবে লিখব?","Two underscores: Shop__Name. A colon is not allowed on Linux.","দুটি underscore: Shop__Name। Linux-এ colon চলে না।",cs(`c = "curl -s 127.0.0.1:5000"
print("--- on the server (Production)"); o = os.environ["LESSON"]
site("curl localhost:5000 #! " + c); os.environ["LESSON"] = o
print("--- on my computer (Development)"); site("curl localhost:5000 #! " + c, environment="Development"); os.environ["LESSON"] = o
print("--- with environment variables"); site("curl localhost:5000 #! " + c, settings={"Shop__Name": "Dhaka Branch", "ConnectionStrings__Db": "from-the-vault"})
(__import__("dotnet_lab").app / "appsettings.json").write_text("{}"); (__import__("dotnet_lab").app / "appsettings.Development.json").write_text("{}")`)],
["Layout, partial view and view component · Layout, partial view ও view component","Menu and footer are the same on every page, so write them once in the layout. @RenderBody() is the hole where each page goes. A partial is a small piece of HTML used again. A view component is a piece that gets its own data.","Menu ও footer সব page-এ এক, তাই layout-এ একবার লিখুন। @RenderBody() হলো সেই ফাঁকা জায়গা যেখানে page বসে। Partial হলো আবার ব্যবহারের ছোট HTML। View component নিজের data নিজে আনে।","A photo frame. The frame stays, the photo changes.","ছবির frame। Frame একই থাকে, ছবি বদলায়।",r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public class HomeController : Controller
{
    public IActionResult Index() => View(new[] { "Pen", "Khata" });
}
public class CartCountViewComponent : ViewComponent                 // has its own data, any page can use it
{
    public IViewComponentResult Invoke() => Content("Cart: 3");      // real life: ask a service, then return View(...)
}
// === Views/Shared/_Layout.cshtml
<!DOCTYPE html>
<html>
<head><title>@ViewData["Title"] - Efte Store</title></head>
<body>
  <nav>Efte Store | <vc:cart-count></vc:cart-count></nav>
  @RenderBody()
  <footer>Dhaka</footer>
  @await RenderSectionAsync("Scripts", required: false)
</body>
</html>
// === Views/Shared/_Card.cshtml
@model string
<div class="card">@Model</div>
// === Views/Home/Index.cshtml
@model string[]
@{ ViewData["Title"] = "Home"; }
@foreach (var name in Model)
{
    <partial name="_Card" model="name" />
}
@section Scripts { <script>console.log("only on this page")</script> }`,"Copying the menu into every page. One new link then means 30 changes.","প্রতিটি page-এ menu copy করা। তখন একটি নতুন link মানে ৩০টি বদল।","Partial or view component?","Partial নাকি view component?","The page already has the data: partial. The piece must fetch data itself, like a cart count: view component.","Page-এর কাছে data আছে: partial। অংশটিকে নিজে data আনতে হয়, যেমন cart count: view component।",cs(`site("curl localhost:5000 #! curl -s 127.0.0.1:5000 | grep -v '^ *$'")`)],
  ],
  mid: [
["A form with checks and error messages · যাচাই ও error message সহ form","The rules stand on the model: [Required], [EmailAddress]. Tag helpers (asp-for) make the input and connect the error to it. In the controller always ask ModelState.IsValid. If it is wrong, show the same page again with what the user wrote.","নিয়ম থাকে model-এর উপরে: [Required], [EmailAddress]। Tag helper (asp-for) input বানায় ও error জুড়ে দেয়। Controller-এ সবসময় ModelState.IsValid দেখুন। ভুল হলে user-এর লেখাসহ একই page আবার দেখান।","The bank officer gives the form back with a red mark. He does not tear it and give an empty one.","ব্যাংকের officer লাল দাগ দিয়ে form ফেরত দেন, ছিঁড়ে নতুন form দেন না।",r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews(o => o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));   // stops fake forms from other sites
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Account}/{action=Register}");
app.Run();

public class RegisterDto                                              // only what the form may send, not the database entity
{
    [Required(ErrorMessage = "Write your name"), StringLength(50)] public string Name { get; set; } = "";
    [Required, EmailAddress(ErrorMessage = "This is not an email")] public string Email { get; set; } = "";
    [Required, MinLength(8, ErrorMessage = "At least 8 letters"), DataType(DataType.Password)] public string Password { get; set; } = "";
    [Compare(nameof(Password), ErrorMessage = "The two passwords are different"), DataType(DataType.Password)] public string Again { get; set; } = "";
}

public class AccountController : Controller
{
    [HttpGet] public IActionResult Register() => View(new RegisterDto());

    [HttpPost]
    public IActionResult Register(RegisterDto dto)
    {
        if (dto.Email == "rahim@mail.com") ModelState.AddModelError(nameof(dto.Email), "This email has an account");   // a rule that needs the database
        if (!ModelState.IsValid) return View(dto);
        return Content($"Welcome {dto.Name}");
    }
}
// === Views/Account/Register.cshtml
@model RegisterDto
<style>body{font:16px sans-serif;margin:24px} input{display:block;padding:8px;width:100%;box-sizing:border-box} label{display:block;margin-top:10px} .field-validation-error{color:#b3261e;font-size:14px} button{margin-top:14px;padding:10px 20px}</style>
<h2>New account</h2>
<form asp-action="Register">
  <label asp-for="Name"></label>     <input asp-for="Name" />     <span asp-validation-for="Name"></span>
  <label asp-for="Email"></label>    <input asp-for="Email" type="text" />    <span asp-validation-for="Email"></span>
  <label asp-for="Password"></label> <input asp-for="Password" /> <span asp-validation-for="Password"></span>
  <label asp-for="Again"></label>    <input asp-for="Again" />    <span asp-validation-for="Again"></span>
  <button>Register</button>
</form>`,"Checking only with JavaScript in the browser. Anybody can send a request without your page. The server must always check.","শুধু browser-এর JavaScript দিয়ে যাচাই। যে কেউ আপনার page ছাড়াই request পাঠাতে পারে। Server-কে সবসময় যাচাই করতে হবে।","Why a DTO and not the User entity?","User entity নয়, DTO কেন?","If the form fills the entity, a clever user adds IsAdmin=true to the request. A DTO has no such field.","Form সরাসরি entity ভরলে চালাক user request-এ IsAdmin=true যোগ করে। DTO-তে সেই field-ই নেই।",cs(`site("curl -X POST localhost:5000/Account/Register -d Name=Thief #! curl -si -X POST 127.0.0.1:5000/Account/Register -d Name=Thief | head -1", js="""
await p.goto(u); await p.getByLabel("Name").fill("Salma"); await p.getByLabel("Email").fill("rahim@mail.com"); await p.locator("#Password").fill("biryani-1"); await p.locator("#Again").fill("biryani-2"); await p.getByRole("button").click();
for (const e of await p.locator(".field-validation-error").allInnerTexts()) say("error: " + e);
say("the name is still there: " + await p.getByLabel("Name").inputValue()); await shot();
await p.getByLabel("Email").fill("salma@mail.com"); await p.locator("#Password").fill("biryani-1"); await p.locator("#Again").fill("biryani-1"); await p.getByRole("button").click(); say(await p.innerText("body"));""")`)],
["ViewBag, TempData and redirect after POST · ViewBag, TempData ও POST-এর পর redirect","After saving, do not return a page. Redirect. Else a refresh sends the form again and you get two orders. TempData carries one small message over the redirect and then it is gone. ViewData and ViewBag live only for this one page.","Save-এর পর page ফেরত দেবেন না, redirect করুন। নইলে refresh করলে form আবার যায়, দুটি order হয়। TempData redirect পার করে একটি ছোট message নেয়, তারপর মুছে যায়। ViewData ও ViewBag শুধু এই এক page-এর।","ViewBag is a word said in the room. TempData is a note you read once and throw away.","ViewBag ঘরের ভিতরে বলা কথা। TempData একবার পড়ে ফেলে দেওয়া চিরকুট।",r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Orders}/{action=Index}");
app.Run();

public class OrdersController : Controller
{
    static readonly List<string> orders = [];
    public IActionResult Index() { ViewBag.Count = orders.Count; return View(); }

    [HttpPost]
    public IActionResult Bad(string item) { orders.Add(item); ViewBag.Count = orders.Count; return View("Index"); }     // refresh = again!

    [HttpPost]
    public IActionResult Good(string item)
    {
        orders.Add(item);
        TempData["Message"] = item + " is ordered";
        return RedirectToAction(nameof(Index));                      // Post, Redirect, Get
    }
}
// === Views/Orders/Index.cshtml
<p id="count">Orders: @ViewBag.Count</p>
@if (TempData["Message"] is string message) { <p id="message">@message</p> }
<form asp-action="Bad"><input type="hidden" name="item" value="Pen" /><button>Bad</button></form>
<form asp-action="Good"><input type="hidden" name="item" value="Khata" /><button>Good</button></form>`,"Using ViewBag for the main data. A typing mistake gives null and no error. Use a typed @model.","মূল data-র জন্য ViewBag। বানান ভুল হলে null আসে, error আসে না। Typed @model নিন।","Where does TempData live?","TempData কোথায় থাকে?","In a protected cookie by default. So only small texts, never a big list.","Default-এ সুরক্ষিত cookie-তে। তাই শুধু ছোট লেখা, বড় list নয়।",cs(`site(js="""
const now = async (t) => say(t + " -> " + (await p.locator("#count").innerText()) + (await p.locator("#message").count() ? " | " + await p.locator("#message").innerText() : ""));
await p.goto(u); await now("start"); await p.getByText("Bad").click(); await now("Bad pressed"); await p.reload(); await now("refresh");
await p.goto(u); await p.getByText("Good").click(); await now("Good pressed"); await p.reload(); await now("refresh");""")`)],
["Code first: classes become tables · Code first: class থেকে table","You write C# classes. EF Core compares them with the last picture of the database and writes a migration: the steps to change the tables. Read it, commit it, then update the database.","আপনি C# class লেখেন। EF Core আগের ছবির সঙ্গে মিলিয়ে migration লেখে: table বদলানোর ধাপ। পড়ুন, commit করুন, তারপর database update করুন।","Git for your tables. Each change is a small saved step.","Table-এর জন্য Git। প্রতিটি বদল ছোট একটি saved ধাপ।",r`// dotnet add package Microsoft.EntityFrameworkCore.SqlServer      (here: Sqlite, so it runs everywhere)
// dotnet add package Microsoft.EntityFrameworkCore.Design
// dotnet tool install --global dotnet-ef
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlite(builder.Configuration.GetConnectionString("Db") ?? "Data Source=shop.db"));
//                                         o.UseSqlServer(...) for SQL Server
var app = builder.Build();
app.MapGet("/", async (ShopDb db) =>
{
    db.Add(new Product { Name = "Pen", Price = 10, Category = new Category { Name = "Office" } });
    await db.SaveChangesAsync();
    return await db.Products.Select(p => new { p.Id, p.Name, p.Price, Category = p.Category!.Name }).ToListAsync();
});
app.Run();

public class Category { public int Id { get; set; } public required string Name { get; set; } public List<Product> Products { get; set; } = []; }
public class Product
{
    public int Id { get; set; }                         // "Id" = primary key, counts by itself
    public required string Name { get; set; }           // required = NOT NULL
    public string? Note { get; set; }                   // ? = NULL is allowed
    public decimal Price { get; set; }
    public int CategoryId { get; set; }                 // foreign key
    public Category? Category { get; set; }
}
public class ShopDb(DbContextOptions<ShopDb> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Product>().Property(p => p.Name).HasMaxLength(100);
        b.Entity<Product>().Property(p => p.Price).HasPrecision(10, 2);
        b.Entity<Category>().HasIndex(c => c.Name).IsUnique();
    }
}`,"Changing the table by hand in SSMS after that. The next migration does not know it and breaks.","এরপর SSMS-এ হাতে table বদলানো। পরের migration তা জানে না, ভেঙে যায়।","How do I update the live database?","Live database update করব কীভাবে?","Make a script with 'dotnet ef migrations script --idempotent', let the DBA read it, then run it.","'dotnet ef migrations script --idempotent' দিয়ে script বানান, DBA পড়ুক, তারপর চালান।",cs(`def go(app):
    ef = os.path.expanduser("~/.dotnet/tools/dotnet-ef")
    run(ef + " migrations add Start", app, quiet=True); print("$ dotnet ef migrations add Start"); print("Done. Files: " + ", ".join(sorted(re.sub(r"^\\d+", "<time>", x.name) for x in (app / "Migrations").iterdir())))
    out = run(ef + " migrations script", app, quiet=True); print("$ dotnet ef migrations script"); i = out.index('CREATE TABLE "Categories"'); print(out[i:out.index("INSERT INTO")].strip())
    run(ef + " database update", app, quiet=True); print("$ dotnet ef database update\\nDone.")
site("curl localhost:5000 #! curl -s 127.0.0.1:5000", packages=(${EF},), before=go)`)],
["Repository pattern and DI · Repository pattern ও DI","The controller should not know how data is saved. It asks for an interface. In Program.cs you say which class to give. In a test you give a fake one. AddScoped means: one object for each request.","Data কীভাবে save হয় controller-এর জানা উচিত নয়। সে একটি interface চায়। Program.cs-এ বলে দেন কোন class দেবেন। Test-এ নকল একটি দেন। AddScoped মানে প্রতি request-এ একটি object।","The lamp needs a plug, not a power station. You can change the station and the lamp still works.","বাতির দরকার plug, বিদ্যুৎকেন্দ্র নয়। কেন্দ্র বদলালেও বাতি জ্বলে।",r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddScoped<IProductRepository, MemoryProducts>();     // change ONE line to use the real database
builder.Services.AddTransient<Transient>().AddScoped<Scoped>().AddSingleton<Single>();
var app = builder.Build();
app.MapControllers();
app.Run();

public record Product(int Id, string Name, decimal Price);
public interface IProductRepository { Task<List<Product>> CheaperThan(decimal price); }

public class MemoryProducts : IProductRepository
{
    public Task<List<Product>> CheaperThan(decimal price) => Task.FromResult(new List<Product> { new(1, "Pen", 10), new(2, "Bag", 900) }.FindAll(p => p.Price < price));
}
public class ProductsController(IProductRepository products) : Controller                       // DI gives it to us
{
    [HttpGet("/cheap")] public async Task<IActionResult> Cheap() => Json(await products.CheaperThan(100));
}

public class Transient { public string Id { get; } = Guid.NewGuid().ToString()[..4]; }
public class Scoped { public string Id { get; } = Guid.NewGuid().ToString()[..4]; }
public class Single { public string Id { get; } = Guid.NewGuid().ToString()[..4]; }
public class LifeController(Transient t1, Transient t2, Scoped s1, Scoped s2, Single one) : Controller
{
    static string? last;
    [HttpGet("/life")] public string Life()
    {
        string line = $"transient same inside one request: {t1.Id == t2.Id} | scoped: {s1.Id == s2.Id} | singleton same as last request: {(last is null ? "-" : (last == one.Id).ToString())}";
        last = one.Id; return line;
    }
}`,"A repository that only repeats DbSet: Add, Get, Delete. EF Core is already a repository. Write one when it hides real queries or you need a fake in tests.","যে repository শুধু DbSet-এর নকল: Add, Get, Delete। EF Core নিজেই repository। আসল query লুকাতে বা test-এ নকল দিতে হলে লিখুন।","Can a singleton use a DbContext?","Singleton কি DbContext ব্যবহার করতে পারে?","Not directly. The DbContext is scoped and not safe for many threads. Ask for IServiceScopeFactory and make a scope.","সরাসরি নয়। DbContext scoped, আর অনেক thread-এ নিরাপদ নয়। IServiceScopeFactory নিয়ে scope বানান।",cs(`site("curl localhost:5000/cheap #! curl -s 127.0.0.1:5000/cheap", "curl localhost:5000/life #! curl -s 127.0.0.1:5000/life", "curl localhost:5000/life #! curl -s 127.0.0.1:5000/life")`)],
  ],
  adv: [
["Login, logout and the cookie · Login, logout ও cookie","Save only a hash of the password. At login check the hash, then SignInAsync puts an encrypted cookie in the browser. [Authorize] sends strangers to the login page. 'Rehash needed' means the hash is old: make a new one now, while you have the password.","Password-এর শুধু hash save করুন। Login-এ hash মেলান, তারপর SignInAsync browser-এ encrypted cookie দেয়। [Authorize] অচেনাকে login page-এ পাঠায়। 'Rehash needed' মানে hash পুরনো: password হাতে থাকতেই নতুন hash বানান।","At the gate you show your card once and get a stamp on your hand.","গেটে একবার card দেখালেন, হাতে সিল পেলেন।",r`using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<PasswordHasher<User>>().AddSingleton<Users>();
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
{
    o.LoginPath = "/Account/Login";
    o.AccessDeniedPath = "/Account/Denied";
    o.ExpireTimeSpan = TimeSpan.FromMinutes(20); o.SlidingExpiration = true;       // 20 minutes without a click = out
    o.Cookie.HttpOnly = true;                                                      // JavaScript cannot steal it
    o.Cookie.SameSite = SameSiteMode.Lax;                                          // live: also SecurePolicy = Always (only HTTPS)
});
var app = builder.Build();
app.UseAuthentication();                    // who are you?
app.UseAuthorization();                     // may you?
app.MapDefaultControllerRoute();
app.Run();

public class User { public required string Email { get; init; } public string Hash { get; set; } = ""; public string Role { get; init; } = "Staff"; }
public class Users
{
    public List<User> All { get; } = [];
    public Users(PasswordHasher<User> hasher) { foreach (var role in new[] { "Staff", "Admin" }) { var u = new User { Email = role.ToLower() + "@mail.com", Role = role }; u.Hash = hasher.HashPassword(u, "biryani-123"); All.Add(u); } }
}
public class AccountController(Users users, PasswordHasher<User> hasher) : Controller
{
    [HttpGet] public IActionResult Login(string? returnUrl) => View((object?)returnUrl);

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Login(string email, string password, string? returnUrl)
    {
        var user = users.All.Find(u => u.Email == email);
        var result = user is null ? PasswordVerificationResult.Failed : hasher.VerifyHashedPassword(user, user.Hash, password ?? "");
        if (result == PasswordVerificationResult.Failed) { ModelState.AddModelError("", "Wrong email or password"); return View((object?)returnUrl); }
        if (result == PasswordVerificationResult.SuccessRehashNeeded) user!.Hash = hasher.HashPassword(user, password!);        // and save it
        var id = new ClaimsIdentity([new(ClaimTypes.Name, user!.Email), new(ClaimTypes.Role, user.Role)], CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(id));
        return LocalRedirect(Url.IsLocalUrl(returnUrl) ? returnUrl! : "/");        // never jump to another site
    }
    [HttpPost, ValidateAntiForgeryToken] public async Task<IActionResult> Logout() { await HttpContext.SignOutAsync(); return RedirectToAction("Login"); }
    public IActionResult Denied() => Content("You may not open this page");
}
[Authorize]
public class HomeController : Controller
{
    public IActionResult Index() => View();
    [Authorize(Roles = "Admin")] public IActionResult Reports() => Content("Secret report");
}
// === Views/Account/Login.cshtml
@model string
<h2>Login</h2>
<form asp-action="Login" asp-route-returnUrl="@Model">
  <div asp-validation-summary="All" id="error"></div>
  <input name="email" placeholder="Email" /> <input name="password" type="password" placeholder="Password" /> <button>Log in</button>
</form>
// === Views/Home/Index.cshtml
<h2>Hello @User.Identity!.Name</h2>
<form asp-controller="Account" asp-action="Logout"><button>Log out</button></form>`,"Logout as a link (GET). A picture on another site can then log your users out. Use a POST form.","Logout-কে link (GET) করা। তখন অন্য site-এর একটি ছবিই user-কে logout করাতে পারে। POST form নিন।","Cookie or JWT for an MVC site?","MVC site-এ cookie নাকি JWT?","Cookie. The browser sends it by itself and .NET encrypts it. JWT is for APIs, mobile apps and other systems.","Cookie। Browser নিজে পাঠায়, .NET encrypt করে। JWT হলো API, mobile app ও অন্য system-এর জন্য।",cs(`site(js="""
await p.goto(u + "/Home/Index"); say("a stranger goes to: " + new URL(p.url()).pathname);
const login = async (e, w) => { await p.getByPlaceholder("Email").fill(e); await p.getByPlaceholder("Password").fill(w); await p.getByRole("button").click(); };
await login("staff@mail.com", "guess"); say("wrong password: " + (await p.locator("#error").innerText()).trim());
await login("staff@mail.com", "biryani-123"); say("right password: " + await p.locator("h2").innerText());
const c = (await p.context().cookies()).find(x => x.name.includes("Cookies")); say("cookie: httpOnly=" + c.httpOnly + ", text starts with " + c.value.slice(0, 8) + "...");
await p.goto(u + "/Home/Reports"); say("staff opens the report: " + await p.innerText("body"));
await p.goto(u); await p.getByText("Log out").click(); await p.goto(u); say("after logout: " + new URL(p.url()).pathname);""")`)],
["Create a product and upload a picture · Product বানানো ও ছবি upload","A file comes as IFormFile. Never trust it: check the size, check the first bytes, give it your own new name. The form needs enctype=\"multipart/form-data\", else the file is empty.","File আসে IFormFile হিসেবে। কখনো বিশ্বাস করবেন না: আকার দেখুন, প্রথম কয়েক byte দেখুন, নিজের নতুন নাম দিন। Form-এ enctype=\"multipart/form-data\" লাগে, নইলে file খালি আসে।","The guard opens the bag. He does not believe the label 'only books'.","দারোয়ান ব্যাগ খুলে দেখে। 'শুধু বই' লেখা দেখে বিশ্বাস করে না।",r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = 5 * 1024 * 1024);        // nobody sends more than 5 MB
builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<Pictures>();
var app = builder.Build();
app.UseStaticFiles();
app.MapControllerRoute("default", "{controller=Products}/{action=Create}");
app.Run();

public class ProductForm
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [Range(1, 1_000_000)] public decimal Price { get; set; }
    [Required(ErrorMessage = "Choose a picture")] public IFormFile? Picture { get; set; }
}
public class Pictures(IWebHostEnvironment env)
{
    static readonly (string Ending, byte[] Start)[] kinds = [(".png", [0x89, 0x50, 0x4E, 0x47]), (".jpg", [0xFF, 0xD8, 0xFF])];

    public async Task<string?> Save(IFormFile file)                   // gives the address back, or null if it is not a picture
    {
        if (file.Length is 0 or > 2 * 1024 * 1024) return null;
        await using var input = file.OpenReadStream();
        var start = new byte[4]; await input.ReadAtLeastAsync(start, 4, throwOnEndOfStream: false);
        var kind = kinds.FirstOrDefault(k => start.AsSpan().StartsWith(k.Start));
        if (kind.Ending is null) return null;                         // the name says .png, the bytes say no
        string name = Guid.NewGuid() + kind.Ending;                   // never file.FileName: it can be "../../web.config"
        string folder = Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"), "pictures");
        Directory.CreateDirectory(folder);
        input.Position = 0;
        await using var output = File.Create(Path.Combine(folder, name));
        await input.CopyToAsync(output);
        return "/pictures/" + name;
    }
}
public class ProductsController(Pictures pictures) : Controller
{
    [HttpGet] public IActionResult Create() => View(new ProductForm());

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(ProductForm form)
    {
        if (!ModelState.IsValid) return View(form);
        string? address = await pictures.Save(form.Picture!);
        if (address is null) { ModelState.AddModelError(nameof(form.Picture), "Only PNG or JPG, up to 2 MB"); return View(form); }
        return View("Done", (form.Name, address));
    }
}
// === Views/Products/Create.cshtml
@model ProductForm
<h2>New product</h2>
<form asp-action="Create" enctype="multipart/form-data">
  <input asp-for="Name" placeholder="Name" /> <input asp-for="Price" />
  <input asp-for="Picture" accept="image/png,image/jpeg" /> <button>Save</button>
  <div asp-validation-summary="All" id="error"></div>
</form>
// === Views/Products/Done.cshtml
@model (string Name, string Address)
<h2>@Model.Name</h2>
<img src="@Model.Address" width="120" alt="@Model.Name" />
// === wwwroot/readme.txt
only this folder is open to the world`,"Saving the picture bytes in the product table. Every list then becomes slow. Save the file outside and only its address in the table.","ছবির byte product table-এ রাখা। তখন প্রতিটি list ধীর হয়। File বাইরে রাখুন, table-এ শুধু address।","Two servers behind a load balancer: where do pictures go?","Load balancer-এর পিছনে দুই server: ছবি কোথায় রাখব?","In a shared place, like Azure Blob or S3. A picture on server 1 does not exist on server 2.","সবার জন্য এক জায়গায়, যেমন Azure Blob বা S3। Server 1-এর ছবি server 2-তে নেই।",cs(`from PIL import Image; Image.new("RGB", (60, 60), "#17603f").save("/tmp/dotnet-lab/ok.png"); open("/tmp/dotnet-lab/bad.png", "w").write("<script>alert(1)</script>")
site(js="""
await p.goto(u); const send = async (f) => { await p.locator("#Name").fill("Pen"); await p.locator("#Price").fill("10"); if (f) await p.locator("#Picture").setInputFiles("/tmp/dotnet-lab/" + f); await p.getByText("Save").click(); };
await send(null); say("no file:            " + (await p.locator("#error").innerText()).trim());
await send("bad.png"); say("a script in a .png: " + (await p.locator("#error").innerText()).trim());
await send("ok.png"); const src = await p.locator("img").getAttribute("src"); say("a real picture:     saved as " + src.replace(/[0-9a-f-]{36}/, "<new name>") + ", loads: " + (await p.locator("img").evaluate(i => i.complete && i.naturalWidth > 0)));""")`)],
["View, edit and delete with a popup · Popup দিয়ে দেখা, edit ও delete","The page opens a popup with the HTML <dialog> element, no library needed. JavaScript asks the server for the small edit form (a partial view), sends it back with fetch, and shows errors inside the popup.","HTML-এর <dialog> element দিয়ে popup খোলে, library লাগে না। JavaScript server থেকে ছোট edit form (partial view) আনে, fetch দিয়ে ফেরত পাঠায়, error popup-এর ভিতরেই দেখায়।","The officer opens a small window in the big glass. The whole glass stays closed.","Officer বড় কাচের ছোট জানালাটি খোলেন। পুরো কাচ বন্ধই থাকে।",r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Products}/{action=Index}/{id?}");
app.Run();

public class Product { public int Id { get; set; } [Required] public string Name { get; set; } = ""; [Range(1, 100000)] public decimal Price { get; set; } }

[AutoValidateAntiforgeryToken]
public class ProductsController : Controller
{
    static readonly List<Product> all = [new() { Id = 1, Name = "Pen", Price = 10 }, new() { Id = 2, Name = "Khata", Price = 60 }];
    public IActionResult Index() => View(all);

    [HttpGet] public IActionResult Edit(int id) => all.Find(p => p.Id == id) is { } p ? PartialView("_Edit", p) : NotFound();      // only the form, no layout

    [HttpPost] public IActionResult Edit(Product form)
    {
        if (!ModelState.IsValid) { Response.StatusCode = 400; return PartialView("_Edit", form); }
        if (all.Find(p => p.Id == form.Id) is not { } p) return NotFound();
        (p.Name, p.Price) = (form.Name, form.Price);
        return NoContent();
    }
    [HttpPost] public IActionResult Delete(int id) { all.RemoveAll(p => p.Id == id); return RedirectToAction(nameof(Index)); }
}
// === Views/Products/_Edit.cshtml
@model Product
<form asp-action="Edit" id="edit">
  <input type="hidden" asp-for="Id" />
  <label>Name <input asp-for="Name" /></label> <span asp-validation-for="Name"></span>
  <label>Price <input asp-for="Price" /></label> <span asp-validation-for="Price"></span>
  <button>Save</button> <button type="button" onclick="box.close()">Cancel</button>
</form>
// === Views/Products/Index.cshtml
@model List<Product>
<style>body{font:16px sans-serif;margin:20px} td{padding:8px} dialog{border:1px solid #bbb;border-radius:10px;padding:20px} label{display:block;margin:8px 0} .field-validation-error{color:#b3261e} form{display:inline}</style>
<h2>Products</h2>
<table>
@foreach (var p in Model)
{
  <tr>
    <td>@p.Name</td><td>@p.Price</td>
    <td><button data-id="@p.Id" class="edit">Edit</button>
      <form asp-action="Delete" asp-route-id="@p.Id" onsubmit="return confirm('Delete @p.Name?')"><button>Delete</button></form></td>
  </tr>
}
</table>
<dialog id="box"></dialog>
<script>
  const box = document.getElementById("box");
  document.querySelectorAll(".edit").forEach(b => b.onclick = async () => {
    box.innerHTML = await (await fetch("/Products/Edit/" + b.dataset.id)).text();      // our own server, already safe HTML
    box.showModal();
  });
  box.addEventListener("submit", async e => {
    e.preventDefault();
    const answer = await fetch(e.target.action, { method: "POST", body: new FormData(e.target) });      // the hidden token goes too
    if (answer.status === 400) box.innerHTML = await answer.text(); else location.reload();
  });
</script>`,"Delete as a link: <a href='/Products/Delete/5'>. A search robot or a browser that loads ahead can then delete your data. Always POST.","Delete-কে link করা: <a href='/Products/Delete/5'>। তখন search robot বা আগেভাগে load করা browser-ই data মুছতে পারে। সবসময় POST।","A bank does not really delete. What then?","ব্যাংক আসলে মোছে না। তাহলে?","Soft delete: a column IsDeleted, and a query filter in EF Core that hides those rows.","Soft delete: IsDeleted column, আর EF Core-এর query filter সেই row লুকায়।",cs(`site(js="""
p.on("dialog", d => d.accept()); await p.goto(u); const rows = async () => (await p.locator("tr").evaluateAll(t => t.map(x => x.cells[0].innerText + " " + x.cells[1].innerText))).join(", ");
say("start: " + await rows()); await p.locator(".edit").first().click(); await p.getByLabel("Name").fill(""); await p.getByText("Save").click();
await p.locator(".field-validation-error").waitFor(); say("empty name, inside the popup: " + await p.locator(".field-validation-error").innerText()); await shot();
await p.getByLabel("Name").fill("Gel Pen"); await p.getByLabel("Price").fill("15"); await p.getByText("Save").click(); await p.getByText("Gel Pen").waitFor(); say("after edit: " + await rows());
await p.getByText("Delete").last().click(); await p.waitForLoadState(); await p.waitForTimeout(300); say("after delete: " + await rows());""")`)],
["Session: a cart, and when to use it · Session: cart, আর কখন ব্যবহার করবেন","HTTP forgets you after each request. Session keeps small data on the server; the browser holds only a number in a cookie. Good for a cart or a form with steps. It is gone after some quiet minutes.","HTTP প্রতি request-এর পর ভুলে যায়। Session ছোট data server-এ রাখে, browser-এ থাকে শুধু cookie-তে একটি নম্বর। Cart বা কয়েক ধাপের form-এ ভালো। কিছুক্ষণ চুপ থাকলে মুছে যায়।","The cloakroom keeps your coat. You carry only the ticket.","Cloakroom আপনার coat রাখে, আপনার হাতে শুধু টিকিট।",r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDistributedMemoryCache();                 // one server. For two or more: AddStackExchangeRedisCache
builder.Services.AddSession(o => { o.IdleTimeout = TimeSpan.FromMinutes(20); o.Cookie.HttpOnly = true; o.Cookie.IsEssential = true; });
var app = builder.Build();
app.UseSession();                                             // before the endpoints

app.MapPost("/cart/{item}", (string item, HttpContext http) =>
{
    var cart = http.Session.Read<Dictionary<string, int>>("cart") ?? [];
    cart[item] = cart.GetValueOrDefault(item) + 1;
    http.Session.Write("cart", cart);
    return cart;
});
app.MapGet("/cart", (HttpContext http) => http.Session.Read<Dictionary<string, int>>("cart") ?? []);
app.MapPost("/logout", (HttpContext http) => http.Session.Clear());
app.Run();

static class SessionJson                                      // session stores only bytes, text and int
{
    public static void Write<T>(this ISession s, string key, T value) => s.SetString(key, System.Text.Json.JsonSerializer.Serialize(value));
    public static T? Read<T>(this ISession s, string key) => s.GetString(key) is { } t ? System.Text.Json.JsonSerializer.Deserialize<T>(t) : default;
}
/*  WHICH ONE?
    this page only                ViewData / model
    one message after a redirect  TempData
    a cart, a form with steps     Session
    who is logged in              auth cookie (not session)
    must not be lost              database
    the same for all users        cache                                    */`,"Keeping the login in the session, or big lists. The server restarts and everybody is out, or the memory gets full.","Login বা বড় list session-এ রাখা। Server restart হলে সবাই বের হয়ে যায়, বা memory ভরে যায়।","A Web API with a mobile app: session?","Mobile app-এর Web API-তে session?","No. APIs should be stateless. The app keeps the cart, or the database does.","না। API stateless হওয়া উচিত। Cart app-এ বা database-এ থাকে।",cs(`c = "curl -s -b /tmp/dotnet-lab/%s -c /tmp/dotnet-lab/%s "
for f in ("rahim", "salma"): (pathlib.Path("/tmp/dotnet-lab") / f).unlink(missing_ok=True)
R, S = c % ("rahim", "rahim"), c % ("salma", "salma")
site("Rahim: POST /cart/pen #! " + R + "-X POST 127.0.0.1:5000/cart/pen", "Rahim: POST /cart/pen #! " + R + "-X POST 127.0.0.1:5000/cart/pen", "Salma: POST /cart/bag #! " + S + "-X POST 127.0.0.1:5000/cart/bag", "Rahim: GET /cart #! " + R + "127.0.0.1:5000/cart", "Rahim: POST /logout, then GET /cart #! " + R + "-X POST 127.0.0.1:5000/logout; " + R + "127.0.0.1:5000/cart")`)],
  ],
  job: [
["Find the action behind any page · যেকোনো page-এর action খুঁজে বের করা","New job, 300 pages, and a bug on one of them. Which code runs? Read the address, search the route, or let the app print all its endpoints. This small page is made only for developers.","নতুন চাকরি, ৩০০ page, একটিতে bug। কোন code চলে? Address পড়ুন, route খুঁজুন, বা app-কে দিয়ে সব endpoint ছাপান। এই ছোট page শুধু developer-দের জন্য।","A new postman first asks for the map of the area.","নতুন postman আগে এলাকার map চায়।",r`using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Controllers;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");

if (app.Environment.IsDevelopment())
{
    app.MapGet("/dev/actions", (IEnumerable<EndpointDataSource> sources) => string.Join("\n", sources.SelectMany(s => s.Endpoints).OfType<RouteEndpoint>()
        .Where(e => e.Metadata.GetMetadata<ControllerActionDescriptor>() is not null)
        .Select(e =>
        {
            var a = e.Metadata.GetMetadata<ControllerActionDescriptor>()!;
            string verbs = string.Join(",", e.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? ["ANY"]);
            return $"{verbs,-5} /{e.RoutePattern.RawText,-42} {a.ControllerName}Controller.{a.MethodInfo.Name}";
        }).Distinct().Order()));
    app.Use(async (http, next) =>                             // and each answer tells which action made it
    {
        var a = http.GetEndpoint()?.Metadata.GetMetadata<ControllerActionDescriptor>();
        if (a is not null) http.Response.Headers["X-Action"] = $"{a.ControllerName}Controller.{a.MethodInfo.Name}";
        await next();
    });
}
app.Run();

public class HomeController : Controller { public string Index() => "home"; }
public class LoanController : Controller
{
    public string Details(int id) => $"loan {id}";                                  // by the default route
    [HttpGet("/customers/{phone}/loans")] public string ByPhone(string phone) => $"loans of {phone}";      // its own route
}
/*  BY HAND
    1. F12 -> Network -> click the button -> look at the address and the method (GET or POST)
    2. /Loan/Details/5  ->  LoanController, method Details
    3. not there? search the text "customers/" in [HttpGet], [Route] and MapControllerRoute
    4. put a breakpoint there and press the button again                                      */`,"Guessing from the page title. The same view can be used by three actions. Look at the network tab.","Page-এর title দেখে আন্দাজ করা। একই view তিন action ব্যবহার করতে পারে। Network tab দেখুন।","Why only in Development?","শুধু Development-এ কেন?","The list is a gift for an attacker. On the live server it must not exist.","এই list আক্রমণকারীর জন্য উপহার। Live server-এ থাকা চলবে না।",cs(`o = os.environ["LESSON"]
site("curl localhost:5000/dev/actions #! curl -s 127.0.0.1:5000/dev/actions", "curl -i localhost:5000/customers/01711/loans #! curl -si 127.0.0.1:5000/customers/01711/loans | grep -E 'X-Action|loans'", environment="Development"); os.environ["LESSON"] = o
print("--- live server"); site("curl -i localhost:5000/dev/actions #! curl -si 127.0.0.1:5000/dev/actions | head -1")`)],
["Project: product admin panel · Project: product-এর admin panel","Everything together: login, a dashboard with numbers, search, pages, add, edit and delete, saved in a real database. Read it file by file, then add the picture upload and the popup from the lessons before.","সব একসঙ্গে: login, সংখ্যাসহ dashboard, search, page ভাগ, যোগ, edit ও delete, আসল database-এ save। File ধরে ধরে পড়ুন, তারপর আগের lesson থেকে ছবি upload ও popup যোগ করুন।","You learned the bricks, the door and the window. Now a small house.","ইট, দরজা, জানালা শিখেছেন। এবার ছোট একটি বাড়ি।",r`using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews(o => o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlite("Data Source=admin.db"));
builder.Services.AddSingleton<PasswordHasher<Admin>>();
builder.Services.AddAuthentication("cookie").AddCookie("cookie", o => o.LoginPath = "/Account/Login");
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ShopDb>();
    db.Database.EnsureCreated();                                             // a real project uses migrations
    if (!db.Admins.Any())
    {
        var admin = new Admin { Email = "admin@mail.com" };                  // real life: from settings, not from code
        admin.Hash = new PasswordHasher<Admin>().HashPassword(admin, "biryani-123"); db.Add(admin);
        db.AddRange(Enumerable.Range(1, 23).Select(i => new Product { Name = i % 2 == 0 ? $"Pen {i}" : $"Khata {i}", Price = i * 10, Stock = i % 5 }));
        db.SaveChanges();
    }
}
app.UseAuthentication(); app.UseAuthorization();
app.MapControllerRoute("default", "{controller=Products}/{action=Index}/{id?}");
app.Run();

public class Admin { public int Id { get; set; } public required string Email { get; set; } public string Hash { get; set; } = ""; }
public class Product
{
    public int Id { get; set; }
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [Range(1, 1_000_000)] public decimal Price { get; set; }
    [Range(0, 10_000)] public int Stock { get; set; }
}
public class ShopDb(DbContextOptions<ShopDb> o) : DbContext(o) { public DbSet<Product> Products => Set<Product>(); public DbSet<Admin> Admins => Set<Admin>(); }
public record ListPage(List<Product> Products, string? Search, int Page, int Pages, int Total, int Empty);

[Authorize]
public class ProductsController(ShopDb db) : Controller
{
    const int Size = 5;
    public async Task<IActionResult> Index(string? search, int page = 1)
    {
        var query = db.Products.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search)) query = query.Where(p => p.Name.Contains(search));
        int found = await query.CountAsync(), pages = Math.Max(1, (int)Math.Ceiling(found / (double)Size));
        page = Math.Clamp(page, 1, pages);
        var list = await query.OrderBy(p => p.Id).Skip((page - 1) * Size).Take(Size).ToListAsync();
        return View(new ListPage(list, search, page, pages, await db.Products.CountAsync(), await db.Products.CountAsync(p => p.Stock == 0)));
    }
    [HttpGet] public async Task<IActionResult> Edit(int id) => id == 0 ? View(new Product()) : await db.Products.FindAsync(id) is { } p ? View(p) : NotFound();

    [HttpPost] public async Task<IActionResult> Edit(Product form)                       // Id 0 = new
    {
        if (!ModelState.IsValid) return View(form);
        if (form.Id == 0) db.Add(form);
        else if (await db.Products.FindAsync(form.Id) is { } p) (p.Name, p.Price, p.Stock) = (form.Name, form.Price, form.Stock);
        else return NotFound();
        await db.SaveChangesAsync();
        TempData["Message"] = form.Name + " is saved";
        return RedirectToAction(nameof(Index), new { search = form.Name });
    }
    [HttpPost] public async Task<IActionResult> Delete(int id)
    {
        await db.Products.Where(p => p.Id == id).ExecuteDeleteAsync();
        TempData["Message"] = "Deleted";
        return RedirectToAction(nameof(Index));
    }
}
public class AccountController(ShopDb db, PasswordHasher<Admin> hasher) : Controller
{
    [HttpGet] public IActionResult Login() => View();
    [HttpPost] public async Task<IActionResult> Login(string email, string password)
    {
        var admin = await db.Admins.SingleOrDefaultAsync(a => a.Email == email);
        if (admin is null || hasher.VerifyHashedPassword(admin, admin.Hash, password ?? "") == PasswordVerificationResult.Failed) { ViewBag.Error = "Wrong email or password"; return View(); }
        await HttpContext.SignInAsync("cookie", new ClaimsPrincipal(new ClaimsIdentity([new(ClaimTypes.Name, admin.Email)], "cookie")));
        return Redirect("/");
    }
    [HttpPost] public async Task<IActionResult> Logout() { await HttpContext.SignOutAsync("cookie"); return RedirectToAction(nameof(Login)); }
}
// === Views/Shared/_Layout.cshtml
<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1" /><title>Admin</title>
<style>body{font:15px system-ui;margin:0;background:#f4f5f2;color:#1d2a24} nav{background:#17603f;color:#fff;padding:12px 16px;display:flex;justify-content:space-between} main{padding:16px} .card{display:inline-block;background:#fff;padding:10px 16px;border-radius:8px;margin-right:8px} table{width:100%;background:#fff;border-collapse:collapse;margin:12px 0} td,th{padding:8px;text-align:left;border-bottom:1px solid #e5e7e2} form{display:inline} button,.b{padding:6px 12px;border:0;border-radius:6px;background:#17603f;color:#fff;text-decoration:none;font:inherit} label{display:block;margin:8px 0} .field-validation-error,.bad{color:#b3261e}</style></head>
<body><nav><b>Shop admin</b>@if (User.Identity!.IsAuthenticated) { <form asp-controller="Account" asp-action="Logout"><button>Log out</button></form> }</nav>
<main>@if (TempData["Message"] is string m) { <p id="message">@m</p> } @RenderBody()</main></body></html>
// === Views/Account/Login.cshtml
<form asp-action="Login"><label>Email <input name="email" /></label><label>Password <input name="password" type="password" /></label><button>Log in</button> <span class="bad">@ViewBag.Error</span></form>
// === Views/Products/Index.cshtml
@model ListPage
<div><span class="card">Products <b>@Model.Total</b></span><span class="card">Out of stock <b>@Model.Empty</b></span></div>
<p><form method="get"><input name="search" value="@Model.Search" placeholder="Search" /> <button>Find</button></form> <a class="b" asp-action="Edit" asp-route-id="0">New</a></p>
<table><tr><th>Name</th><th>Price</th><th>Stock</th><th></th></tr>
@foreach (var p in Model.Products)
{
  <tr><td>@p.Name</td><td>@p.Price</td><td>@p.Stock</td>
  <td><a asp-action="Edit" asp-route-id="@p.Id">Edit</a> <form asp-action="Delete" asp-route-id="@p.Id" onsubmit="return confirm('Delete?')"><button>x</button></form></td></tr>
}
</table>
<p>@for (int i = 1; i <= Model.Pages; i++) { if (i == Model.Page) { <b>@i</b> } else { <a asp-action="Index" asp-route-page="@i" asp-route-search="@Model.Search">@i</a> } <text> </text> }</p>
// === Views/Products/Edit.cshtml
@model Product
<h3>@(Model.Id == 0 ? "New product" : "Edit " + Model.Name)</h3>
<form asp-action="Edit"><input type="hidden" asp-for="Id" />
  <label>Name <input asp-for="Name" /> <span asp-validation-for="Name"></span></label>
  <label>Price <input asp-for="Price" /> <span asp-validation-for="Price"></span></label>
  <label>Stock <input asp-for="Stock" /> <span asp-validation-for="Stock"></span></label>
  <button>Save</button> <a asp-action="Index">Back</a></form>`,"Loading all products and then paging in memory. With 1 million rows the server dies. Skip and Take must run in the database.","সব product এনে memory-তে page ভাগ করা। ১০ লাখ row-তে server শেষ। Skip ও Take database-এ চলতে হবে।","What would a senior ask for before going live?","Live-এর আগে একজন senior কী চাইবেন?","Migrations, HTTPS only, limits on login tries, logs of who changed what, and tests for the controller.","Migration, শুধু HTTPS, login চেষ্টার সীমা, কে কী বদলাল তার log, আর controller-এর test।",cs(`site(packages=(${EF},), js="""
p.on("dialog", d => d.accept()); await p.goto(u); await p.getByLabel("Email").fill("admin@mail.com"); await p.getByLabel("Password").fill("biryani-123"); await p.getByText("Log in").click();
const names = async () => (await p.locator("tr td:first-child").allInnerTexts()).join(", "); say("page 1: " + await names()); await p.getByRole("link", { name: "5" }).click(); say("page 5: " + await names());
await p.goto(u); await shot(); await p.getByText("New", { exact: true }).click(); await p.getByLabel("Name").fill("Gel Pen"); await p.getByLabel("Price").fill("0"); await p.getByText("Save").click(); say("price 0: " + await p.locator(".field-validation-error").innerText());
await p.getByLabel("Price").fill("25"); await p.getByText("Save").click(); say(await p.locator("#message").innerText() + " -> " + await names());
await p.getByRole("button", { name: "x" }).click(); say(await p.locator("#message").innerText()); await p.getByPlaceholder("Search").fill("Pen"); await p.getByText("Find").click(); say("search Pen: " + await names());""")`,{note:["CV line: 'Built an admin panel with ASP.NET Core MVC (.NET 10): login, search, paging, validation and EF Core.'","CV-তে লিখুন: 'Built an admin panel with ASP.NET Core MVC (.NET 10): login, search, paging, validation and EF Core.'"]})],
["Test a controller · Controller test করা","A controller is a normal class, so you can test it alone with a fake repository. For the whole page, routing and login too, start the app in memory and ask for the page.","Controller সাধারণ class, তাই নকল repository দিয়ে একা test করা যায়। Routing ও login সহ পুরো page-এর জন্য app memory-তে চালিয়ে page চান।","First test the bulb on the table, then in the lamp.","আগে বাল্বটি টেবিলে দেখুন, তারপর বাতিতে।",r`using Microsoft.AspNetCore.Mvc;

public record Product(int Id, string Name, decimal Price);
public interface IProducts { Product? Find(int id); void Save(Product p); }

public class ProductsController(IProducts products) : Controller
{
    public IActionResult Details(int id) => products.Find(id) is { } p ? View(p) : NotFound();
    [HttpPost] public IActionResult Edit(Product p)
    {
        if (p.Price <= 0) ModelState.AddModelError("Price", "Must be more than 0");
        if (!ModelState.IsValid) return View(p);
        products.Save(p);
        return RedirectToAction(nameof(Details), new { id = p.Id });
    }
}

public class ProductsControllerTests
{
    class Fake : IProducts { public List<Product> Saved { get; } = []; public Product? Find(int id) => id == 1 ? new(1, "Pen", 10) : null; public void Save(Product p) => Saved.Add(p); }
    readonly Fake fake = new();
    ProductsController Controller => new(fake);

    [Fact] public void Details_shows_the_product()
    {
        var view = Assert.IsType<ViewResult>(Controller.Details(1));
        Assert.Equal("Pen", Assert.IsType<Product>(view.Model).Name);
    }
    [Fact] public void Unknown_product_is_404() => Assert.IsType<NotFoundResult>(Controller.Details(99));

    [Fact] public void Bad_price_shows_the_form_again_and_saves_nothing()
    {
        Assert.IsType<ViewResult>(Controller.Edit(new(1, "Pen", 0)));
        Assert.Empty(fake.Saved);
    }
    [Fact] public void Good_price_saves_and_redirects()
    {
        var to = Assert.IsType<RedirectToActionResult>(Controller.Edit(new(1, "Pen", 12)));
        Assert.Equal("Details", to.ActionName);
        Assert.Single(fake.Saved);
    }
}`,"Thinking [Required] is checked in this test. Model binding does not run when you call the method yourself. Test that part with WebApplicationFactory.","ভাবা যে এই test-এ [Required] যাচাই হয়। নিজে method ডাকলে model binding চলে না। সেই অংশ WebApplicationFactory দিয়ে test করুন।","What should I test first?","আগে কী test করব?","The wrong ways: not found, bad input, no permission. The good way you see anyway every day.","ভুল পথগুলো: not found, খারাপ input, অনুমতি নেই। ভালো পথ তো রোজই দেখেন।",cs(`tests("Microsoft.AspNetCore.Mvc.Testing@10.0.16")`)],
["MVC interview: 25 short answers · MVC interview: ২৫টি ছোট উত্তর","Cover the right side with your hand and answer out loud. Then add one example from the project above. An example is worth more than a definition.","ডান দিক হাত দিয়ে ঢেকে জোরে উত্তর দিন। তারপর উপরের project থেকে একটি উদাহরণ দিন। সংজ্ঞার চেয়ে উদাহরণের দাম বেশি।","Before a cricket match you play in the net.","ম্যাচের আগে net-এ খেলেন।",r` 1 MVC?                       Controller decides, Model is data, View makes HTML
 2 Request path?              middleware -> routing -> filters -> model binding -> action -> result -> view
 3 Middleware or filter?      middleware: every request. Filter: only MVC, knows the action and the model
 4 Filter kinds?              authorization, resource, action, exception, result
 5 Model binding?             fills parameters from route, query, form and body
 6 ModelState?                the result of binding + validation. Check IsValid
 7 ViewData, ViewBag?         the same box for one page. ViewBag is the dynamic form
 8 TempData?                  lives until it is read, also over a redirect
 9 PRG?                       Post, Redirect, Get: a refresh does not save twice
10 Layout, partial?           frame of all pages / a small piece used again
11 View component?            a piece with its own data and code
12 Tag helper?                asp-for, asp-action: HTML that knows C#
13 IActionResult?             View, Redirect, Json, NotFound, File ... all are results
14 Routing kinds?             conventional (one pattern) and attribute ([HttpGet("...")])
15 AddTransient/Scoped/Singleton?   each time / each request / one for the app
16 CSRF?                      another site sends your form. Stop it with the antiforgery token + SameSite
17 XSS?                       script in text. Razor encodes, do not use Html.Raw
18 Over-posting?              extra fields like IsAdmin. Use a DTO
19 Authentication, authorization?   who are you / may you
20 Session or cookie?         on the server with a number / in the browser
21 Code first, DB first?      classes make tables / tables make classes
22 AsNoTracking?              faster reads, EF does not watch the objects
23 N+1 problem?               one query per row in a loop. Use Include or Select
24 async action?              the thread is free while the database works, so more users fit
25 .NET Framework or .NET 10? old and Windows only / new, fast, everywhere`,"Long answers. Say it in two sentences, then stop and wait. They will ask if they want more.","লম্বা উত্তর। দুই বাক্যে বলে থামুন। বেশি জানতে চাইলে জিজ্ঞেস করবে।","Which one do people get wrong most?","কোনটি সবচেয়ে বেশি ভুল হয়?","Number 3 and number 15. Prepare one real example for each.","৩ ও ১৫ নম্বর। প্রতিটির একটি আসল উদাহরণ তৈরি রাখুন।",text],
  ],
};
export default addLessons(lessons, more, extra);
