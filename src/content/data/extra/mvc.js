const r = String.raw;
// Made by scripts/add-extra.py: a second example for the lesson with this number.
export default {
1: {
title: "The same page in Razor Pages · একই page Razor Pages-এ",
en: "ASP.NET Core has a second way to make pages: Razor Pages. There is no controller folder. One page is two parts that live together: the HTML and a small class with OnGet and OnPost. Good for forms and small sites. Everything else you learn in MVC is the same.",
bn: "ASP.NET Core-এ page বানানোর দ্বিতীয় উপায় আছে: Razor Pages। Controller folder নেই। এক page মানে একসঙ্গে থাকা দুই অংশ: HTML আর OnGet ও OnPost-সহ ছোট class। Form ও ছোট site-এর জন্য ভালো। MVC-তে শেখা বাকি সব একই।",
lang: "csharp",
code: r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorPages();
builder.Services.AddSingleton<Notes>();
var app = builder.Build();
app.MapRazorPages();                               // the address is the file: Pages/Notes.cshtml = /Notes
app.Run();
public class Notes : List<string>;
// === Pages/Notes.cshtml
@page "{word?}"
@model NotesModel
@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers
<h1>@Model.Shown.Count notes</h1>
@foreach (var n in Model.Shown) { <p>@n</p> }
<form method="post"><input asp-for="Text" /> <span asp-validation-for="Text"></span> <button>Add</button></form>
<form method="post" asp-page-handler="Clear"><button>Delete all</button></form>
// === Pages/Notes.cshtml.cs
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

public class NotesModel(Notes notes) : PageModel
{
    [BindProperty, Required, StringLength(50)] public string? Text { get; set; }       // filled from the form at a POST
    public List<string> Shown { get; private set; } = [];

    public void OnGet(string? word) => Shown = notes.FindAll(n => n.Contains(word ?? "", StringComparison.OrdinalIgnoreCase));
    public IActionResult OnPost()
    {
        if (!ModelState.IsValid) { OnGet(null); return Page(); }                       // the same page again, with the error
        notes.Add(Text!);
        return RedirectToPage();
    }
    public IActionResult OnPostClear() { notes.Clear(); return RedirectToPage(); }     // the button with asp-page-handler="Clear"
}`,
check: r`from dotnet_lab import *
site(js="""
const add = async (t) => { await p.locator("#Text").fill(t); await p.getByText("Add").click(); await p.waitForLoadState(); };
await p.goto(u + "/Notes"); await add("Buy milk"); await add("Call Salma"); say(await p.innerText("h1")); await add(""); say("empty: " + await p.innerText(".field-validation-error"));
await p.goto(u + "/Notes/milk"); say("/Notes/milk: " + await p.innerText("h1")); await p.getByText("Delete all").click(); await p.waitForLoadState(); say("after delete: " + await p.innerText("h1"));""")`,
steps: [
[
"@page \"{word?}\"",
"This first line makes the file a page with its own address. In MVC views it must not be there.",
"প্রথম এই লাইনই file-কে নিজের address-ওয়ালা page বানায়। MVC view-তে এটা থাকা চলবে না।"
],
[
"[BindProperty, Required, StringLength(50)] public string? Text { get; set; }",
"In MVC the form comes as a parameter. Here it lands in a property. The rules are the same.",
"MVC-তে form আসে parameter হয়ে। এখানে property-তে বসে। নিয়মগুলো একই।"
],
[
"public IActionResult OnPostClear()",
"One page, two buttons: OnPost and OnPostClear. The word after OnPost is the handler.",
"এক page, দুই button: OnPost আর OnPostClear। OnPost-এর পরের শব্দটাই handler।"
]
],
},
2: {
title: "A ViewModel: one page, three kinds of data · ViewModel: এক page, তিন রকম data",
en: "@model takes only one type. But a real page shows a product, its reviews and similar products. So make a small class only for this page. It also does the small calculations, so the view stays clean.",
bn: "@model একটাই type নেয়। কিন্তু আসল page-এ থাকে product, তার review, আর একই রকম product। তাই শুধু এই page-এর জন্য ছোট class বানান। ছোট হিসাবও এটা করে, তাই view পরিষ্কার থাকে।",
lang: "csharp",
code: r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public record Product(int Id, string Name, string Kind, decimal Price, decimal? OldPrice);
public record Review(int ProductId, string By, int Stars);

public class ProductPage                                         // only for one page. Not a table, not a DTO
{
    public required Product Product { get; init; }
    public required List<Review> Reviews { get; init; }
    public required List<Product> Similar { get; init; }
    public string Stars => Reviews.Count == 0 ? "no reviews yet" : $"{Reviews.Average(r => r.Stars):0.0} of 5 ({Reviews.Count})";
    public int Saved => Product.OldPrice is { } old && old > Product.Price ? (int)(100 - Product.Price * 100 / old) : 0;
}
public class HomeController : Controller
{
    static readonly List<Product> products = [new(1, "Gel pen", "pen", 15, 20), new(2, "Ink pen", "pen", 120, null), new(3, "Bag", "bag", 900, null)];
    static readonly List<Review> reviews = [new(1, "Rahim", 5), new(1, "Salma", 4)];

    public IActionResult Index(int id = 1) => products.Find(p => p.Id == id) is not { } p ? NotFound() : View(new ProductPage
    {
        Product = p,
        Reviews = reviews.FindAll(r => r.ProductId == id),
        Similar = products.FindAll(x => x.Kind == p.Kind && x.Id != id)
    });
}
// === Views/Home/Index.cshtml
@model ProductPage
<h1>@Model.Product.Name, @Model.Product.Price taka</h1>
@if (Model.Saved > 0) { <p>You save @Model.Saved%</p> }
<p>@Model.Stars</p>
@if (Model.Similar.Count > 0) { <p>Also look at: @string.Join(", ", Model.Similar.Select(s => s.Name))</p> }`,
check: r`from dotnet_lab import *
c = "curl -s 127.0.0.1:5000/Home/Index/"
site("/Home/Index/1 #! " + c + "1 | grep -v '^\\s*$'", "/Home/Index/3 #! " + c + "3 | grep -v '^\\s*$'")`,
steps: [
[
"public class ProductPage",
"The name says which page it belongs to. Another page gets another class, even if they look alike today.",
"নামই বলে কোন page-এর। অন্য page-এর অন্য class, আজ দেখতে একই হলেও।"
],
[
"public string Stars => Reviews.Count == 0 ? \"no reviews yet\"",
"The text is made here and not in the HTML. A test can check it without a browser.",
"লেখাটা HTML-এ নয়, এখানে তৈরি হয়। Browser ছাড়াই test করা যায়।"
],
[
"public required List<Review> Reviews { get; init; }",
"required: if the controller forgets it, the project does not build. No empty page on live.",
"required: controller ভুললে project build হয় না। Live-এ খালি page আসে না।"
]
],
},
3: {
title: "Keep Program.cs short, step 2 · Program.cs ছোট রাখা, ধাপ ২",
en: "After one year Program.cs has 300 lines and nobody dares to touch it. Cut it into pieces with extension methods: one for the database, one for login, one for the shop. Program.cs reads like a table of contents.",
bn: "এক বছর পর Program.cs-এ 300 লাইন, কেউ ছুঁতে সাহস পায় না। Extension method দিয়ে ভাগ করুন: একটা database-এর, একটা login-এর, একটা shop-এর। Program.cs তখন সূচিপত্রের মতো পড়া যায়।",
lang: "csharp",
code: r`var builder = WebApplication.CreateBuilder(args);
builder.AddShop();                                                    // what the app has
var app = builder.Build();
app.UseShop();                                                        // what a request goes through
app.Run();
// === Setup/ShopSetup.cs
public static class ShopSetup
{
    public static void AddShop(this WebApplicationBuilder builder)
    {
        builder.Services.AddControllersWithViews();
        var shop = builder.Configuration.GetSection("Shop");
        builder.Services.AddSingleton(new ShopInfo(shop["Name"] ?? "no name", shop.GetValue("FreeDeliveryFrom", 1000)));
        if (builder.Environment.IsDevelopment()) builder.Services.AddSingleton<IPay, FakePay>();      // no real money on your computer
        else builder.Services.AddSingleton<IPay, RealPay>();
    }
    public static void UseShop(this WebApplication app)
    {
        if (!app.Environment.IsDevelopment()) app.UseHsts();
        app.UseStaticFiles();
        app.MapDefaultControllerRoute();
    }
}
public record ShopInfo(string Name, int FreeDeliveryFrom);
public interface IPay { string Pay(int amount); }
public class FakePay : IPay { public string Pay(int a) => $"test: {a} taka, no money moved"; }
public class RealPay : IPay { public string Pay(int a) => $"{a} taka taken"; }
// === Controllers/HomeController.cs
using Microsoft.AspNetCore.Mvc;
public class HomeController(ShopInfo shop, IPay pay) : Controller
{
    public IActionResult Index() => Content($"{shop.Name}, free delivery from {shop.FreeDeliveryFrom}. {pay.Pay(500)}");
}`,
check: r`from dotnet_lab import *
import shutil, dotnet_lab as L
src = os.environ["LESSON"]
try:
    site("Production #! curl -s 127.0.0.1:5000/", settings={"Shop__Name": "Efte Store"})
    web("Development #! curl -s 127.0.0.1:5000/", settings={"Shop__Name": "Efte Store", "Shop__FreeDeliveryFrom": "0"}, environment="Development")
finally: shutil.rmtree(L.app / "Setup", ignore_errors=True)`,
steps: [
[
"public static void AddShop(this WebApplicationBuilder builder)",
"The word this makes it look like a method of builder. All AddXyz methods of .NET are made in the same way.",
"this শব্দের জন্য এটা builder-এর method-এর মতো দেখায়। .NET-এর সব AddXyz একইভাবে বানানো।"
],
[
"if (builder.Environment.IsDevelopment()) builder.Services.AddSingleton<IPay, FakePay>();",
"The best place for this choice. No controller has to ask in which environment it lives.",
"এই বাছাইয়ের সবচেয়ে ভালো জায়গা। কোনো controller-কে environment জিজ্ঞেস করতে হয় না।"
],
[
"shop.GetValue(\"FreeDeliveryFrom\", 1000)",
"Reads a number and takes 1000 when it is missing.",
"সংখ্যা পড়ে, না থাকলে 1000 নেয়।"
]
],
},
4: {
title: "A menu inside a menu: a partial that calls itself · Menu-র ভেতরে menu: যে partial নিজেকে ডাকে",
en: "Shops have categories in categories: Books, then School, then Class 9. Nobody knows how deep it goes. A partial view can call itself for the children, and it stops by itself when there are none.",
bn: "দোকানে category-র ভেতরে category: Books, তার ভেতরে School, তার ভেতরে Class 9। কত গভীর কেউ জানে না। Partial view সন্তানদের জন্য নিজেকেই ডাকতে পারে, আর সন্তান না থাকলে নিজেই থামে।",
lang: "csharp",
code: r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public record Row(int Id, string Name, int? ParentId);                     // like in the database
public class Node(string name) { public string Name => name; public List<Node> Children { get; } = []; }

public class HomeController : Controller
{
    static readonly Row[] rows = [new(1, "Books", null), new(2, "School", 1), new(3, "Class 9", 2), new(4, "Novels", 1), new(5, "Pens", null)];
    public IActionResult Index() => View(Tree(rows));

    static List<Node> Tree(Row[] rows)                                     // one query, then one walk. Not one query per level
    {
        var nodes = rows.ToDictionary(r => r.Id, r => new Node(r.Name));
        var top = new List<Node>();
        foreach (var r in rows) (r.ParentId is { } parent ? nodes[parent].Children : top).Add(nodes[r.Id]);
        return top;
    }
}
// === Views/Home/Index.cshtml
@model List<Node>
<nav aria-label="Categories"><partial name="_Menu" model="Model" /></nav>
// === Views/Home/_Menu.cshtml
@model List<Node>
<ul>
@foreach (var n in Model)
{
  <li>@n.Name
  @if (n.Children.Count > 0)
  {
    <partial name="_Menu" model="n.Children" />
  }
  </li>
}
</ul>`,
check: r`from dotnet_lab import *
site("in the browser, as text #! curl -s 127.0.0.1:5000/ | python3 -c \"import sys,re; d=0\nfor t in re.findall(r'<ul>|</ul>|<li>[^<]*', sys.stdin.read()):\n    d += (t=='<ul>') - (t=='</ul>')\n    if t[:4]=='<li>': print('  '*(d-1) + '- ' + t[4:].strip())\"")`,
steps: [
[
"<partial name=\"_Menu\" model=\"n.Children\" />",
"The file calls itself with a smaller list. The if around it is the brake.",
"File নিজেকে ছোট list দিয়ে ডাকে। চারপাশের if হলো brake।"
],
[
"(r.ParentId is { } parent ? nodes[parent].Children : top).Add(nodes[r.Id]);",
"Has a parent? Go into his list. No parent? Go to the top list. One line builds the whole tree.",
"Parent আছে? তার list-এ যাও। নেই? উপরের list-এ। এক লাইনে পুরো গাছ তৈরি।"
],
[
"rows.ToDictionary(r => r.Id, r => new Node(r.Name));",
"First make all nodes, then connect them. So the order of the rows does not matter.",
"আগে সব node বানান, তারপর জোড়া দিন। তাই row-এর ক্রম যা-ই হোক চলে।"
]
],
},
5: {
title: "Clean what people type: spaces and Bangla digits · মানুষ যা লেখে তা পরিষ্কার: ফাঁকা জায়গা ও বাংলা সংখ্যা",
en: "In Bangladesh people type phone numbers with Bangla digits and with English ones, with spaces and +88. Do not blame them, clean it before the rules are checked. One model binder does it for every text in the whole site.",
bn: "বাংলাদেশে মানুষ ০১৭১১ লেখে, 01711-ও লেখে, মাঝে ফাঁকা আর +88 দেয়। তাদের দোষ দেবেন না, নিয়ম যাচাইয়ের আগে পরিষ্কার করুন। একটা model binder পুরো site-এর সব লেখায় এটা করে।",
lang: "csharp",
code: r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews(o => o.ModelBinderProviders.Insert(0, new CleanTextProvider()));
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public class Guest
{
    [Required] public string? Name { get; set; }
    [Required, BdPhone, RegularExpression(@"^01\d{9}$", ErrorMessage = "Not a mobile number")] public string? Phone { get; set; }
}
public class HomeController : Controller { [HttpPost] public IActionResult Index(Guest g) => ModelState.IsValid ? Json(g) : BadRequest(string.Join(", ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage))); }

[AttributeUsage(AttributeTargets.Property)] public class BdPhoneAttribute : Attribute;       // a mark: this text is a phone number

public class CleanTextProvider : IModelBinderProvider
{
    public IModelBinder? GetBinder(ModelBinderProviderContext c)
    {
        if (c.Metadata.ModelType != typeof(string) || c.Metadata.DataTypeName == "Password") return null;      // a password stays as it was typed
        bool phone = c.Metadata.ContainerType?.GetProperty(c.Metadata.PropertyName!)?.IsDefined(typeof(BdPhoneAttribute), false) == true;
        return new CleanText(phone);
    }
}
public class CleanText(bool phone) : IModelBinder
{
    public Task BindModelAsync(ModelBindingContext c)
    {
        var got = c.ValueProvider.GetValue(c.ModelName);
        if (got == ValueProviderResult.None) return Task.CompletedTask;
        c.ModelState.SetModelValue(c.ModelName, got);
        string s = (got.FirstValue ?? "").Trim();
        if (phone)
        {
            s = string.Concat(s.Select(x => x is >= '০' and <= '৯' ? (char)('0' + (x - '০')) : x).Where(char.IsAsciiDigit));      // Bangla to English digits, only digits stay
            if (s.StartsWith("8801")) s = s[2..];
        }
        c.Result = ModelBindingResult.Success(s == "" ? null : s);
        return Task.CompletedTask;
    }
}`,
check: r`from dotnet_lab import *
P = lambda n, t: f"curl -s -w ' (%{{http_code}})' 127.0.0.1:5000/ --data-urlencode 'Name={n}' --data-urlencode 'Phone={t}'"
site("Phone = ০১৭১১ ০০০০০০ #! " + P("  Rahim ", "০১৭১১ ০০০০০০"), "Phone = +880 1711-000000 #! " + P("Rahim", "+880 1711-000000"), "Phone = 12345, Name = spaces #! " + P("   ", "12345"))`,
steps: [
[
"x is >= '০' and <= '৯' ? (char)('0' + (x - '০')) : x",
"The Bangla digits stand in a row, just like the English ones. So the distance from the Bangla zero gives the same digit.",
"বাংলা অঙ্কগুলো ইংরেজির মতোই পরপর সাজানো। তাই ০ থেকে দূরত্ব একই অঙ্ক দেয়।"
],
[
"if (c.Metadata.ModelType != typeof(string) || c.Metadata.DataTypeName == \"Password\") return null;",
"null means: not my job, let the normal binder do it. A space at the end of a password may be wanted.",
"null মানে: আমার কাজ নয়, সাধারণ binder করুক। Password-এর শেষের ফাঁকা ইচ্ছাকৃত হতে পারে।"
],
[
"c.Result = ModelBindingResult.Success(s == \"\" ? null : s);",
"Only spaces become null, so [Required] sees it.",
"শুধু ফাঁকা থাকলে null হয়, তাই [Required] ধরতে পারে।"
]
],
},
6: {
title: "One message box for the whole site · পুরো site-এর জন্য এক message box",
en: "'Saved', 'Deleted', 'Not allowed': every page needs such messages after a redirect. Do not write TempData[\"msg\"] with a different name in each controller. Make one small method and one place in the layout.",
bn: "'Saved', 'Deleted', 'অনুমতি নেই': redirect-এর পর সব page-এ এমন message লাগে। প্রতি controller-এ আলাদা নামে TempData[\"msg\"] লিখবেন না। একটা ছোট method আর layout-এ একটা জায়গা বানান।",
lang: "csharp",
code: r`using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewFeatures;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public record Flash(string Kind, string Text);
public static class FlashTools
{
    const string Key = "flash";
    public static void AddFlash(this ITempDataDictionary t, string kind, string text) =>
        t[Key] = JsonSerializer.Serialize(Read(t).Append(new Flash(kind, text)));                  // TempData holds simple values only, so JSON
    public static List<Flash> TakeFlashes(this ITempDataDictionary t) { var all = Read(t); t.Remove(Key); return all; }
    static List<Flash> Read(ITempDataDictionary t) => t.Peek(Key) is string s ? JsonSerializer.Deserialize<List<Flash>>(s)! : [];      // Peek: look, do not delete
}
public class HomeController : Controller
{
    public IActionResult Index() => View();
    public IActionResult Save() { TempData.AddFlash("good", "Saved"); TempData.AddFlash("warn", "The price is very low"); return RedirectToAction("Index"); }
    public IActionResult Delete() { TempData.AddFlash("bad", "Only an admin may delete <this>"); return RedirectToAction("Index"); }
}
// === Views/Shared/_Layout.cshtml
@foreach (var f in TempData.TakeFlashes())
{
    <p class="flash @f.Kind" role="@(f.Kind == "bad" ? "alert" : "status")">@f.Text</p>
}
@RenderBody()
// === Views/Home/Index.cshtml
<h1>Products</h1>`,
check: r`from dotnet_lab import *
g = " -L -b /tmp/fl -c /tmp/fl 127.0.0.1:5000"
site("/Home/Save #! rm -f /tmp/fl; curl -s" + g + "/Home/Save | grep -v '^\\s*$'", "refresh #! curl -s" + g + "/ | grep -v '^\\s*$'", "/Home/Delete #! curl -s" + g + "/Home/Delete | grep -v '^\\s*$'")`,
steps: [
[
"public static void AddFlash(this ITempDataDictionary t, string kind, string text)",
"Call it as often as you like, the messages wait in a row. With TempData[\"msg\"] the second would write over the first.",
"যতবার খুশি ডাকুন, message সারিতে থাকে। TempData[\"msg\"] দিলে দ্বিতীয়টা প্রথমটার উপর লিখত।"
],
[
"t.Peek(Key) is string s",
"Reading TempData with [ ] marks it as used. Peek only looks.",
"[ ] দিয়ে TempData পড়লে ব্যবহৃত ধরা হয়। Peek শুধু দেখে।"
],
[
"role=\"@(f.Kind == \"bad\" ? \"alert\" : \"status\")\"",
"A screen reader says an alert at once. People who cannot see the red colour hear it.",
"Screen reader alert সঙ্গে সঙ্গে পড়ে। যারা লাল রং দেখতে পায় না তারা শুনতে পায়।"
]
],
},
7: {
title: "Things without an Id: owned types and hidden columns · Id ছাড়া জিনিস: owned type ও লুকানো column",
en: "Not every class needs its own table. An address belongs to the customer, so its fields can be columns in the Customers table. And some columns are only for the database, like CreatedAt: they do not need a property at all.",
bn: "সব class-এর নিজের table লাগে না। ঠিকানা customer-এর অংশ, তাই তার field Customers table-এর column হতে পারে। আর কিছু column শুধু database-এর জন্য, যেমন CreatedAt: এর property-ও লাগে না।",
lang: "csharp",
code: r`using Microsoft.EntityFrameworkCore;

using var db = new ShopDb(); db.Database.OpenConnection(); db.Database.EnsureCreated();
db.Add(new Customer { Name = "Rahim", Home = new() { Street = "Road 5", City = "Dhaka" }, Phones = ["01711", "01999"], Likes = [new() { Name = "tea", Points = 9 }, new() { Name = "chess", Points = 7 }] });
db.Add(new Customer { Name = "Salma", Home = new() { Street = "Station Rd", City = "Rajshahi" } });
db.SaveChanges(); db.ChangeTracker.Clear();

Console.WriteLine(db.Database.GenerateCreateScript().Split(';')[0]);
Console.WriteLine("in Dhaka:        " + string.Join(", ", db.Customers.Where(c => c.Home.City == "Dhaka").Select(c => c.Name)));
Console.WriteLine("has 01999:       " + db.Customers.Single(c => c.Phones.Contains("01999")).Name);
Console.WriteLine("likes tea a lot: " + db.Customers.Single(c => c.Likes.Any(l => l.Name == "tea" && l.Points > 5)).Name);
Console.WriteLine("newest first:    " + string.Join(", ", db.Customers.OrderByDescending(c => EF.Property<DateTime>(c, "CreatedAt")).ThenByDescending(c => c.Id).Select(c => c.Name)));

public class Customer
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required Address Home { get; set; }              // columns Home_Street and Home_City
    public List<string> Phones { get; set; } = [];          // a simple list becomes JSON in one column
    public List<Like> Likes { get; set; } = [];             // a list of objects as JSON
}
public class Address { public required string Street { get; set; } public required string City { get; set; } }
public class Like { public required string Name { get; set; } public int Points { get; set; } }
public class ShopDb : DbContext
{
    public DbSet<Customer> Customers => Set<Customer>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=:memory:");
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Customer>().OwnsOne(c => c.Home);
        b.Entity<Customer>().OwnsMany(c => c.Likes, l => l.ToJson());
        b.Entity<Customer>().Property<DateTime>("CreatedAt").HasDefaultValueSql("CURRENT_TIMESTAMP");      // no property in the class
    }
}`,
check: r`from dotnet_lab import *
console(packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))`,
steps: [
[
"b.Entity<Customer>().OwnsOne(c => c.Home);",
"Look at the table: Home_Street and Home_City. No join is needed to read a customer.",
"Table দেখুন: Home_Street আর Home_City। Customer পড়তে join লাগে না।"
],
[
"OwnsMany(c => c.Likes, l => l.ToJson())",
"Good for small lists that always travel with their owner. If you must search them often or connect them to others, make a real table.",
"ছোট list-এর জন্য ভালো, যা সবসময় মালিকের সঙ্গেই যায়। প্রায়ই খুঁজতে হলে বা অন্যের সঙ্গে জুড়তে হলে আসল table বানান।"
],
[
"EF.Property<DateTime>(c, \"CreatedAt\")",
"A shadow property: it lives only in EF Core and in the table. With EF.Property you can still sort and filter by it.",
"Shadow property: শুধু EF Core আর table-এ থাকে। EF.Property দিয়ে তবু সাজানো ও ছাঁকা যায়।"
]
],
},
8: {
title: "Change the store with one setting · এক setting-এ store বদলানো",
en: "The best proof that a repository works: put another one in its place. Here the same controller runs with a list in memory or with a JSON file. A setting decides, and no line of the controller changes.",
bn: "Repository যে কাজ করে তার সেরা প্রমাণ: তার জায়গায় আরেকটা বসান। এখানে একই controller চলে memory-র list বা JSON file দিয়ে। Setting ঠিক করে, controller-এর এক লাইনও বদলায় না।",
lang: "csharp",
code: r`using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<INotes>(s => builder.Configuration["Store"] switch
{
    "file" => new FileNotes("notes.json"),
    "memory" or null => new MemoryNotes(),
    var x => throw new InvalidOperationException($"Store '{x}' is not known. Use file or memory")      // a clear text at the start
});
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public interface INotes { Task<List<string>> AllAsync(); Task AddAsync(string text); }
public class MemoryNotes : INotes
{
    readonly List<string> all = [];
    public Task<List<string>> AllAsync() => Task.FromResult(all.ToList());
    public Task AddAsync(string t) { all.Add(t); return Task.CompletedTask; }
}
public class FileNotes(string path) : INotes
{
    readonly SemaphoreSlim one = new(1);                                    // only one writer at a time
    public async Task<List<string>> AllAsync() => File.Exists(path) ? JsonSerializer.Deserialize<List<string>>(await File.ReadAllTextAsync(path))! : [];
    public async Task AddAsync(string t)
    {
        await one.WaitAsync();
        try
        {
            var all = await AllAsync(); all.Add(t);
            await File.WriteAllTextAsync(path + ".new", JsonSerializer.Serialize(all));
            File.Move(path + ".new", path, overwrite: true);                // the file is never half written
        }
        finally { one.Release(); }
    }
}
public class HomeController(INotes notes) : Controller                      // does not know which one it has
{
    public async Task<IActionResult> Index() => Json(await notes.AllAsync());
    [HttpPost] public async Task<IActionResult> Add(string text) { await notes.AddAsync(text); return Ok(); }
}`,
check: r`from dotnet_lab import *
import dotnet_lab as L
add = "curl -s -o /dev/null 127.0.0.1:5000/Home/Add -d text=milk; curl -s -o /dev/null 127.0.0.1:5000/Home/Add -d text=tea"; see = "curl -s 127.0.0.1:5000/"
site("Store=memory: add two, look #! " + add + "; " + see)
web("...restart, look #! " + see)
web("Store=file: add two, look #! " + add + "; " + see, settings={"Store": "file"})
web("...restart, look #! " + see, settings={"Store": "file"}); (L.app / "notes.json").unlink()`,
steps: [
[
"builder.Services.AddSingleton<INotes>(s => builder.Configuration[\"Store\"] switch",
"The choice is made in one place, at the start. This is the factory form of AddSingleton.",
"বাছাই এক জায়গায়, শুরুতে। এটা AddSingleton-এর factory রূপ।"
],
[
"File.Move(path + \".new\", path, overwrite: true);",
"Write next to it, then rename. If the power goes in the middle, the old file is still whole.",
"পাশে লিখে তারপর নাম বদল। মাঝখানে বিদ্যুৎ গেলেও পুরোনো file আস্ত থাকে।"
],
[
"readonly SemaphoreSlim one = new(1);",
"A lock that works with await. The normal lock word does not allow await inside.",
"await-সহ চলে এমন তালা। সাধারণ lock-এর ভেতরে await চলে না।"
]
],
},
9: {
title: "'Remember me' and who is logged in · 'মনে রাখো' আর কে login আছে",
en: "Without the tick the cookie dies when the browser closes. With it, the user stays for 14 days. And a login cookie carries small facts, called claims: name, branch, role. You can read them on every page without the database.",
bn: "টিক না দিলে browser বন্ধ হলেই cookie শেষ। দিলে user 14 দিন থাকে। আর login cookie ছোট তথ্য বয়, নাম claim: নাম, branch, role। Database ছাড়াই সব page-এ পড়া যায়।",
lang: "csharp",
code: r`using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o => { o.Cookie.Name = "bank"; o.ExpireTimeSpan = TimeSpan.FromHours(8); o.SlidingExpiration = true; });
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();
app.MapDefaultControllerRoute();
app.Run();

public static class Me                                                     // read the claims in one place, with good names
{
    public static int Id(this ClaimsPrincipal u) => int.Parse(u.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new InvalidOperationException("Nobody is logged in"));
    public static string Branch(this ClaimsPrincipal u) => u.FindFirstValue("branch") ?? "none";
}
public class HomeController : Controller
{
    public async Task<IActionResult> Login(bool remember)                  // the password check is in the first part
    {
        var facts = new ClaimsIdentity([new(ClaimTypes.NameIdentifier, "7"), new(ClaimTypes.Name, "Rahim"), new("branch", "Gulshan")], CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(facts), new AuthenticationProperties
        {
            IsPersistent = remember,                                       // false: the cookie has no end date and dies with the browser
            ExpiresUtc = remember ? DateTimeOffset.UtcNow.AddDays(14) : null
        });
        return Ok();
    }
    [Authorize] public IActionResult Index() => Content($"user {User.Id()}, {User.Identity!.Name}, branch {User.Branch()}");
}`,
check: r`from dotnet_lab import *
c = lambda r: f"curl -si '127.0.0.1:5000/Home/Login?remember={r}' -c /tmp/me | grep -i '^set-cookie' | sed -E 's/bank=[^;]*/bank=.../; s/expires=[^;]*/expires=<in 14 days>/'"
site("Login without the tick #! " + c("false"), "Login with the tick #! " + c("true"), "GET / #! curl -s -b /tmp/me 127.0.0.1:5000/")`,
steps: [
[
"IsPersistent = remember,",
"See the two cookies in the result. Only the second has expires, so only that one lives on the disk.",
"ফলে দুই cookie দেখুন। শুধু দ্বিতীয়টায় expires আছে, তাই শুধু সেটাই disk-এ থাকে।"
],
[
"public static int Id(this ClaimsPrincipal u)",
"Now you write User.Id() everywhere. The long claim name stands in one file.",
"এখন সব জায়গায় User.Id() লেখেন। Claim-এর লম্বা নামটা এক file-এই থাকে।"
],
[
"new(\"branch\", \"Gulshan\")",
"Your own fact. Keep it small and slow to change: the cookie travels with every request and is as old as the login.",
"নিজের তথ্য। ছোট রাখুন আর যা কম বদলায়: cookie প্রতি request-এ যায়, আর login-এর দিনের মতোই পুরোনো।"
]
],
},
10: {
title: "Many pictures, with a preview before sending · অনেক ছবি, পাঠানোর আগে দেখা",
en: "One picture is the start. People want to choose five, see them small, throw one out and then send. The browser can show the files without any upload. The server still counts and checks.",
bn: "এক ছবি দিয়ে শুরু। মানুষ পাঁচটা বাছতে চায়, ছোট করে দেখতে চায়, একটা বাদ দিয়ে তারপর পাঠাতে চায়। Upload ছাড়াই browser file দেখাতে পারে। Server তবু গোনে আর যাচাই করে।",
lang: "csharp",
code: r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.MapDefaultControllerRoute();
app.Run();

public class HomeController : Controller
{
    [HttpGet] public IActionResult Index() => View();
    [HttpPost, ValidateAntiForgeryToken, RequestSizeLimit(10_000_000)]
    public IActionResult Index(List<IFormFile> photos)                              // the same name as in the form
    {
        if (photos.Count is 0 or > 5) return BadRequest("1 to 5 pictures");
        if (photos.Any(p => p.Length is 0 or > 2_000_000)) return BadRequest("Each picture at most 2 MB");
        return Content($"{photos.Count} pictures, {photos.Sum(p => p.Length)} bytes: {string.Join(", ", photos.Select(p => p.FileName))}");      // saving safely: see the first part
    }
}
// === Views/Home/Index.cshtml
<form method="post" enctype="multipart/form-data" asp-action="Index">
  <label>Pictures <input type="file" id="photos" name="photos" multiple accept="image/png,image/jpeg"></label>
  <div id="preview"></div>
  <p id="info" role="status"></p>
  <button>Send</button>
</form>
<script src="/photos.js"></script>
// === wwwroot/photos.js
const input = document.getElementById("photos"), preview = document.getElementById("preview"), info = document.getElementById("info");
input.addEventListener("change", show);

function show() {
  preview.replaceChildren(...[...input.files].map((file, i) => {
    const img = document.createElement("img");
    img.src = URL.createObjectURL(file); img.width = 80; img.alt = file.name;        // a picture from the disk, nothing is sent yet
    img.onload = () => URL.revokeObjectURL(img.src);                                  // free the memory
    const x = document.createElement("button");
    x.type = "button"; x.textContent = "Remove " + file.name; x.onclick = () => remove(i);
    const box = document.createElement("div"); box.append(img, x); return box;
  }));
  info.textContent = input.files.length + " chosen";
}
function remove(index) {                                                              // input.files cannot be changed, so build a new list
  const keep = new DataTransfer();
  [...input.files].forEach((f, i) => { if (i !== index) keep.items.add(f); });
  input.files = keep.files; show();
}`,
check: r`from dotnet_lab import *
import base64
png = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
for n in "abc": pathlib.Path(f"/tmp/{n}.png").write_bytes(png)
site(js="""
await p.goto(u); await p.locator("#photos").setInputFiles(["/tmp/a.png", "/tmp/b.png", "/tmp/c.png"]); say(await p.innerText("#info") + ", pictures on the page: " + await p.locator("#preview img").count());
await p.getByText("Remove b.png").click(); say("after removing b: " + await p.innerText("#info")); await p.getByText("Send").click(); await p.getByText("bytes").waitFor(); say(await p.innerText("body"));
await p.goto(u); await p.getByText("Send").click(); await p.getByText("1 to 5").waitFor(); say("sent nothing: " + await p.innerText("body"));""")`,
steps: [
[
"public IActionResult Index(List<IFormFile> photos)",
"multiple in the HTML, a List in C#, the same name in both. That is all it needs.",
"HTML-এ multiple, C#-এ List, দুটোতে একই নাম। এটুকুই লাগে।"
],
[
"img.src = URL.createObjectURL(file);",
"Makes a short address that points into the browser's own memory. It works without a server.",
"Browser-এর নিজের memory-র দিকে একটা ছোট address বানায়। Server ছাড়াই চলে।"
],
[
"const keep = new DataTransfer();",
"The list of a file input is read only. DataTransfer is the way to build a new one.",
"File input-এর list শুধু পড়া যায়। নতুন list বানানোর উপায় DataTransfer।"
]
],
},
11: {
title: "Your own 'Are you sure?' box · নিজের 'আপনি নিশ্চিত?' box",
en: "confirm() is ugly, its buttons are in the language of the browser, and it cannot be styled. Make one <dialog> in the layout and use it for the whole site: write data-ask on any form.",
bn: "confirm() দেখতে ভালো নয়, button browser-এর ভাষায়, সাজানোও যায় না। Layout-এ একটা <dialog> বানান আর পুরো site-এ ব্যবহার করুন: যেকোনো form-এ data-ask লিখুন।",
lang: "csharp",
code: r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.MapDefaultControllerRoute();
app.Run();

public class HomeController : Controller
{
    static readonly List<string> names = ["Rahim", "Salma"];
    public IActionResult Index() => View(names);
    [HttpPost, ValidateAntiForgeryToken] public IActionResult Delete(string name) { names.Remove(name); return RedirectToAction("Index"); }
}
// === Views/Shared/_Layout.cshtml
@RenderBody()
<dialog id="ask" aria-labelledby="ask-text">
  <p id="ask-text"></p>
  <form method="dialog"><button value="no" autofocus>No, go back</button> <button value="yes">Yes, do it</button></form>
</dialog>
<script src="/ask.js"></script>
// === Views/Home/Index.cshtml
@model List<string>
@foreach (var n in Model)
{
  <form asp-action="Delete" data-ask="Delete @n? This cannot be taken back."><input type="hidden" name="name" value="@n" /> <span class="name">@n</span> <button>Delete</button></form>
}
// === wwwroot/ask.js
const box = document.getElementById("ask");
document.addEventListener("submit", (e) => {                       // one listener for every form, also new ones
  const form = e.target;
  if (!form.dataset.ask || form.dataset.sure) return;              // nothing to ask, or already answered
  e.preventDefault();
  document.getElementById("ask-text").textContent = form.dataset.ask;
  box.returnValue = "no";                                          // Escape means no
  box.showModal();
  box.addEventListener("close", () => {
    if (box.returnValue !== "yes") return;
    form.dataset.sure = "1";
    form.requestSubmit();
  }, { once: true });
});`,
check: r`from dotnet_lab import *
site(js="""
const names = async () => (await p.locator(".name").allInnerTexts()).join(", "); await p.goto(u);
await p.getByText("Delete", { exact: true }).first().click(); say("the box: " + await p.innerText("#ask-text")); say("the focus is on: " + await p.evaluate(() => document.activeElement.textContent));
await p.keyboard.press("Escape"); say("after Escape: " + await names()); await p.getByText("Delete", { exact: true }).first().click(); await p.getByText("Yes, do it").click(); await p.waitForFunction(() => document.querySelectorAll(".name").length === 1); say("after Yes: " + await names());""")`,
steps: [
[
"<button value=\"no\" autofocus>No, go back</button>",
"The safe button has the focus. Somebody who presses Enter too fast deletes nothing.",
"নিরাপদ button-এ focus থাকে। তাড়াহুড়ো করে Enter চাপলে কিছু মোছে না।"
],
[
"box.showModal();",
"The browser does the hard part: the page behind cannot be clicked, Tab stays inside, Escape closes.",
"কঠিন কাজ browser করে: পেছনের page-এ click হয় না, Tab ভেতরেই থাকে, Escape-এ বন্ধ হয়।"
],
[
"form.requestSubmit();",
"Sends the form as if the button was pressed. The hidden CSRF token goes with it.",
"Button চাপার মতো করেই form পাঠায়। লুকানো CSRF token সঙ্গে যায়।"
]
],
},
12: {
title: "A cart class in place of loose session keys · আলগা session key-র বদলে cart class",
en: "Session keeps only text and numbers. Hide that in one class: the controller says cart.Add(5) and knows nothing about JSON or keys. The class also has the rules, like at most 10 of one thing.",
bn: "Session শুধু লেখা আর সংখ্যা রাখে। সেটা এক class-এ লুকান: controller বলে cart.Add(5), JSON বা key জানেই না। নিয়মও class-এ থাকে, যেমন এক জিনিস সর্বোচ্চ 10টা।",
lang: "csharp",
code: r`using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddDistributedMemoryCache();                       // 2 servers? AddStackExchangeRedisCache in place of this
builder.Services.AddSession(o => { o.IdleTimeout = TimeSpan.FromMinutes(30); o.Cookie.HttpOnly = true; o.Cookie.IsEssential = true; });
builder.Services.AddHttpContextAccessor().AddScoped<Cart>();
var app = builder.Build();
app.UseSession();
app.MapDefaultControllerRoute();
app.Run();

public record CartLine(int ProductId, int Quantity);
public class Cart(IHttpContextAccessor http)
{
    const string Key = "cart";
    ISession Session => http.HttpContext!.Session;
    public List<CartLine> Lines => Session.GetString(Key) is { } s ? JsonSerializer.Deserialize<List<CartLine>>(s)! : [];
    public int Count => Lines.Sum(l => l.Quantity);

    public void Add(int productId, int quantity = 1) => Change(productId, old => Math.Min(10, old + quantity));      // at most 10 of one thing
    public void Set(int productId, int quantity) => Change(productId, _ => Math.Clamp(quantity, 0, 10));             // 0 takes it out
    public void Clear() => Session.Remove(Key);

    void Change(int id, Func<int, int> next)
    {
        var lines = Lines; int i = lines.FindIndex(l => l.ProductId == id);
        int q = next(i < 0 ? 0 : lines[i].Quantity);
        if (i >= 0) lines.RemoveAt(i);
        if (q > 0) lines.Insert(i < 0 ? lines.Count : i, new(id, q));               // same place in the list
        Session.SetString(Key, JsonSerializer.Serialize(lines));
    }
}
public class CartController(Cart cart) : Controller
{
    static readonly Dictionary<int, int> prices = new() { [5] = 15, [7] = 900 };     // the price is NOT in the session. It is read again each time
    public IActionResult Index() => Content($"{cart.Count} things, {cart.Lines.Sum(l => prices[l.ProductId] * l.Quantity)} taka");
    public IActionResult Add(int id) { if (!prices.ContainsKey(id)) return NotFound(); cart.Add(id); return RedirectToAction("Index"); }
    public IActionResult Set(int id, int quantity) { cart.Set(id, quantity); return RedirectToAction("Index"); }
}`,
check: r`from dotnet_lab import *
c = lambda who, path: f"curl -s -L -b /tmp/ct-{who} -c /tmp/ct-{who} '127.0.0.1:5000/Cart/{path}'"
site("Rahim adds 5, 5 and 7 #! rm -f /tmp/ct-*; " + c("r", "Add/5") + " >/dev/null; " + c("r", "Add/5") + " >/dev/null; " + c("r", "Add/7"), "he wants 99 of number 5 #! " + c("r", "Set/5?quantity=99"), "he takes number 7 out #! " + c("r", "Set/7?quantity=0"), "Salma looks at her cart #! " + c("s", ""))`,
steps: [
[
"builder.Services.AddHttpContextAccessor().AddScoped<Cart>();",
"Scoped: one Cart for each request. The accessor lets a normal class reach the session of this visitor.",
"Scoped: প্রতি request-এ একটা Cart। Accessor দিয়ে সাধারণ class এই visitor-এর session পায়।"
],
[
"Math.Min(10, old + quantity)",
"The rule is here once. The button, the page and a test all follow it.",
"নিয়মটা এখানে একবারই। Button, page আর test সবাই মানে।"
],
[
"static readonly Dictionary<int, int> prices",
"Never keep the price in the session. It may change while the cart waits, and you would sell for the old one.",
"দাম কখনো session-এ রাখবেন না। Cart অপেক্ষা করতে করতে দাম বদলাতে পারে, তখন পুরোনো দামে বেচবেন।"
]
],
},
13: {
title: "A page that lists every address of the site · Site-এর সব address দেখানো page",
en: "In a big old project the best map is the one the program draws itself. .NET knows all its routes. Show the address, the method, the action and if a login is needed. You also find forgotten open pages with it.",
bn: "বড় পুরোনো project-এ সেরা map সেটাই যা program নিজে আঁকে। .NET তার সব route জানে। Address, method, action আর login লাগে কি না দেখান। ভুলে খোলা রাখা page-ও এতে ধরা পড়ে।",
lang: "csharp",
code: r`using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Mvc.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddAuthentication().AddCookie(); builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthorization();
app.MapDefaultControllerRoute();
if (app.Environment.IsDevelopment()) app.MapGet("/_routes", (IActionDescriptorCollectionProvider all) =>
    string.Join("\n", all.ActionDescriptors.Items.OfType<ControllerActionDescriptor>().OrderBy(a => a.ControllerName).ThenBy(a => a.ActionName).Select(a =>
    {
        string address = "/" + (a.AttributeRouteInfo?.Template ?? $"{a.ControllerName}/{a.ActionName}");
        string method = string.Join(",", a.EndpointMetadata.OfType<HttpMethodMetadata>().SelectMany(m => m.HttpMethods).Distinct().DefaultIfEmpty("any"));
        bool open = a.EndpointMetadata.OfType<IAllowAnonymous>().Any() || !a.EndpointMetadata.OfType<IAuthorizeData>().Any();
        string roles = string.Join(",", a.EndpointMetadata.OfType<IAuthorizeData>().Select(x => x.Roles).Where(r => r is not null));
        bool changes = method != "GET" && open;
        return $"{method,-5} {address,-22} {(open ? "OPEN" : "login " + roles),-12} {a.ControllerTypeInfo.Name}.{a.MethodInfo.Name}{(changes ? "   <-- open and may change data!" : "")}";
    })));
app.Run();

[Authorize]
public class LoansController : Controller
{
    [HttpGet] public IActionResult Index() => Ok();
    [HttpPost, Authorize(Roles = "manager")] public IActionResult Approve(int id) => Ok();
    [HttpGet("rates/today"), AllowAnonymous] public IActionResult Rates() => Ok();
}
public class ToolsController : Controller { [HttpPost] public IActionResult Reset() => Ok(); }      // somebody forgot [Authorize]`,
check: r`from dotnet_lab import *
site("GET /_routes #! curl -s 127.0.0.1:5000/_routes", environment="Development")`,
steps: [
[
"all.ActionDescriptors.Items.OfType<ControllerActionDescriptor>()",
".NET made this list at the start from your classes. It is always right, a document in a folder is not.",
".NET শুরুতেই আপনার class থেকে এই তালিকা বানিয়েছে। এটা সবসময় ঠিক, folder-এর document তা নয়।"
],
[
"a.EndpointMetadata.OfType<IAuthorizeData>().Any()",
"Everything you wrote in [ ] is in the metadata. So a program can check your security.",
"[ ] এর ভেতরে যা লিখেছেন সব metadata-তে থাকে। তাই program আপনার নিরাপত্তা যাচাই করতে পারে।"
],
[
"if (app.Environment.IsDevelopment())",
"Never on live. This page is a gift for an attacker.",
"Live-এ কখনো নয়। এই page আক্রমণকারীর জন্য উপহার।"
]
],
},
14: {
title: "A dashboard for the admin panel · Admin panel-এর dashboard",
en: "The boss opens the panel and wants three answers at once: how many, how much, what is running out. The database counts, the ViewModel holds the numbers, and the bars are plain HTML and CSS, no library.",
bn: "Boss panel খুলেই তিন উত্তর চান: কয়টা, কত টাকা, কী শেষ হয়ে আসছে। গোনে database, সংখ্যা রাখে ViewModel, আর bar হলো সাধারণ HTML ও CSS, কোনো library নেই।",
lang: "csharp",
code: r`using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlite("Data Source=shop.db"));
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ShopDb>(); db.Database.EnsureCreated();
    db.AddRange(new Product { Name = "Pen", Kind = "Office", Price = 10, Stock = 200 }, new Product { Name = "Khata", Kind = "Office", Price = 60, Stock = 3 }, new Product { Name = "Bag", Kind = "Travel", Price = 900, Stock = 12 }, new Product { Name = "Cup", Kind = "Home", Price = 150, Stock = 0 });
    db.SaveChanges();
}
app.MapDefaultControllerRoute();
app.Run();

public class Product { public int Id { get; set; } public required string Name { get; set; } public required string Kind { get; set; } public int Price { get; set; } public int Stock { get; set; } }
public class ShopDb(DbContextOptions<ShopDb> o) : DbContext(o) { public DbSet<Product> Products => Set<Product>(); }
public record KindRow(string Kind, int Products, int Worth);
public record Dashboard(int Products, int Worth, List<Product> Low, List<KindRow> Kinds) { public int Percent(KindRow k) => Worth == 0 ? 0 : k.Worth * 100 / Worth; }

public class HomeController(ShopDb db) : Controller
{
    public async Task<IActionResult> Index()
    {
        var kinds = await db.Products.GroupBy(p => p.Kind).Select(g => new KindRow(g.Key, g.Count(), g.Sum(p => p.Price * p.Stock))).ToListAsync();      // the database adds it up
        var low = await db.Products.AsNoTracking().Where(p => p.Stock < 5).OrderBy(p => p.Stock).Take(10).ToListAsync();
        return View(new Dashboard(kinds.Sum(k => k.Products), kinds.Sum(k => k.Worth), low, [.. kinds.OrderByDescending(k => k.Worth)]));
    }
}
// === Views/Home/Index.cshtml
@model Dashboard
<style>.bar { height: 18px; background: teal; border-radius: 4px }</style>
<h1>@Model.Products products worth @Model.Worth.ToString("N0") taka</h1>
@foreach (var k in Model.Kinds)
{
  <p>@k.Kind: @k.Worth.ToString("N0") (@Model.Percent(k)%)</p>
  <div class="bar" style="width:@Model.Percent(k)%" aria-hidden="true"></div>
}
<h2>Running out</h2>
@if (Model.Low.Count == 0) { <p>Nothing. Good work!</p> }
@foreach (var p in Model.Low) { <p>@p.Name: @(p.Stock == 0 ? "SOLD OUT" : p.Stock + " left")</p> }`,
check: r`from dotnet_lab import *
site(js="""await p.goto(u); say(await p.innerText("body")); say("the widths of the bars: " + (await p.locator(".bar").evaluateAll(b => b.map(x => x.style.width))).join(", "));""", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))`,
steps: [
[
"db.Products.GroupBy(p => p.Kind).Select(g => new KindRow(g.Key, g.Count(), g.Sum(p => p.Price * p.Stock)))",
"Becomes GROUP BY in SQL. With a million products three rows come back, not a million.",
"SQL-এ GROUP BY হয়। দশ লাখ product থাকলেও তিনটা row আসে, দশ লাখ নয়।"
],
[
"style=\"width:@Model.Percent(k)%\"",
"The bar is a box, and its width is the number. The text above says the same, so nobody needs to see the colour.",
"Bar হলো একটা বাক্স, চওড়া হলো সংখ্যাটা। উপরের লেখাও একই কথা বলে, তাই রং না দেখলেও চলে।"
],
[
"Worth == 0 ? 0 : k.Worth * 100 / Worth",
"A new shop has nothing. Without this check the first visit ends with 'divide by zero'.",
"নতুন দোকানে কিছুই নেই। এই যাচাই না থাকলে প্রথম দেখাতেই 'divide by zero'।"
]
],
},
15: {
title: "Test the user, TempData and the rules of a controller · Controller-এর user, TempData ও নিয়ম test",
en: "The first tests were easy, because nothing came from outside. Real actions use User, TempData and attributes like [Authorize]. Here is how to give them a pretended user, and how to test that nobody removes the lock.",
bn: "প্রথম test-গুলো সহজ ছিল, কারণ বাইরে থেকে কিছু আসেনি। আসল action User, TempData আর [Authorize]-এর মতো attribute ব্যবহার করে। এখানে নকল user দেওয়া শিখুন, আর test করুন কেউ যেন তালা সরিয়ে না ফেলে।",
lang: "csharp",
code: r`using System.Reflection;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewFeatures;

public class Loan { public int Id { get; init; } public string Owner { get; init; } = ""; public bool Closed { get; set; } }

[Authorize]
public class LoansController(List<Loan> loans) : Controller
{
    [HttpPost, ValidateAntiForgeryToken] public IActionResult Close(int id)
    {
        if (loans.Find(l => l.Id == id && l.Owner == User.Identity!.Name) is not { } loan) return NotFound();
        loan.Closed = true; TempData["ok"] = "Closed";
        return RedirectToAction("Index");
    }
    [AllowAnonymous] public IActionResult Rates() => Ok();
}

public class LoansControllerTests
{
    readonly List<Loan> loans = [new() { Id = 1, Owner = "rahim" }];
    LoansController As(string name)
    {
        var http = new DefaultHttpContext { User = new(new ClaimsIdentity([new Claim(ClaimTypes.Name, name)], "test")) };
        return new(loans) { ControllerContext = new() { HttpContext = http }, TempData = new TempDataDictionary(http, new NoStore()) };
    }
    class NoStore : ITempDataProvider { public IDictionary<string, object> LoadTempData(HttpContext c) => new Dictionary<string, object>(); public void SaveTempData(HttpContext c, IDictionary<string, object> v) { } }

    [Fact] public void The_owner_closes_his_loan_and_sees_a_message()
    {
        var c = As("rahim");
        Assert.IsType<RedirectToActionResult>(c.Close(1));
        Assert.True(loans[0].Closed); Assert.Equal("Closed", c.TempData["ok"]);
    }
    [Fact] public void Somebody_else_gets_404_and_changes_nothing() { Assert.IsType<NotFoundResult>(As("salma").Close(1)); Assert.False(loans[0].Closed); }

    // a test for ALL controllers of the project, also for those of next year
    static IEnumerable<MethodInfo> Posts => typeof(LoansController).Assembly.GetTypes().Where(t => t.IsSubclassOf(typeof(Controller)))
        .SelectMany(t => t.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)).Where(m => m.IsDefined(typeof(HttpPostAttribute)));
    [Fact] public void Every_POST_needs_a_login_and_a_token() => Assert.All(Posts, m =>
    {
        Assert.True(m.IsDefined(typeof(AuthorizeAttribute)) || m.DeclaringType!.IsDefined(typeof(AuthorizeAttribute)), m.Name + " is open");
        Assert.True(m.IsDefined(typeof(ValidateAntiForgeryTokenAttribute)), m.Name + " has no token check");
    });
}`,
check: r`from dotnet_lab import *
tests("Microsoft.AspNetCore.Mvc.Testing@10.0.16")`,
steps: [
[
"new(new ClaimsIdentity([new Claim(ClaimTypes.Name, name)], \"test\"))",
"The word \"test\" at the end is important. Without an authentication type .NET says: this user is not logged in.",
"শেষের \"test\" শব্দটা জরুরি। Authentication type না দিলে .NET বলে: এই user login করা নেই।"
],
[
"[Fact] public void Every_POST_needs_a_login_and_a_token()",
"Calling an action directly skips the attributes. So we check that they stand there, for the whole project at once.",
"Action সরাসরি ডাকলে attribute এড়িয়ে যায়। তাই পুরো project-এ সেগুলো লেখা আছে কি না দেখি।"
],
[
"Assert.IsType<NotFoundResult>(As(\"salma\").Close(1)); Assert.False(loans[0].Closed);",
"Two questions: did she get the right answer, and is the data untouched?",
"দুই প্রশ্ন: সে ঠিক উত্তর পেল কি, আর data অক্ষত আছে কি?"
]
],
},
16: {
title: "Ten small stories with an MVC mistake · MVC-র ভুলসহ দশটি ছোট গল্প",
en: "In an interview they show you code or tell a problem. Here are ten that really happen. Say what is wrong before you read the right side.",
bn: "Interview-এ code দেখায় বা সমস্যা বলে। এখানে দশটা যা সত্যিই ঘটে। ডান পাশ পড়ার আগে বলুন ভুলটা কোথায়।",
lang: "text",
code: r` 1  The dropdown is empty after an error.          the list was not filled again before return View(form)
 2  F5 saves the order again.                      no redirect after the POST
 3  The view shows the old value, not the new.     asp-for takes ModelState first. ModelState.Remove("Price") or a redirect
 4  A 400 for every form, no message.              the CSRF token is missing: method="post" was built by hand, or two servers have two keys
 5  The checkbox is always false.                  the name in the HTML is not the name of the property
 6  Prices like 10,50 do not bind.                 the culture of the server. set it, or send 10.50
 7  The page needs 12 seconds.                     a query in a foreach in the view. Select everything in the controller
 8  Everybody is logged out after a deploy.        Data Protection keys are inside the container
 9  A user saw the page of another user.           cached without VaryByUser, or a static field in the controller
10  It works here, on Linux 'view not found'.      Index.cshtml or index.cshtml? Linux sees the difference`,
steps: [
[
" 3  The view shows the old value, not the new.     asp-for takes ModelState first. ModelState.Remove(\"Price\") or a redirect",
"It is made this way on purpose: after an error the user must see what he typed, not what you changed.",
"এটা ইচ্ছা করেই এমন: error-এর পর user নিজের লেখা দেখবে, আপনি যা বদলেছেন তা নয়।"
],
[
" 9  A user saw the page of another user.           cached without VaryByUser, or a static field in the controller",
"The worst one on this list. A static field is shared by all visitors, a normal field is not.",
"এই তালিকার সবচেয়ে খারাপটা। Static field সব visitor ভাগ করে, সাধারণ field নয়।"
],
[
"10  It works here, on Linux 'view not found'.      Index.cshtml or index.cshtml? Linux sees the difference",
"Windows does not care about capital letters in file names. Test once in Docker before you go live.",
"Windows file-এর নামে বড়-ছোট হাতের পার্থক্য দেখে না। Live করার আগে একবার Docker-এ চালান।"
]
],
},
};
