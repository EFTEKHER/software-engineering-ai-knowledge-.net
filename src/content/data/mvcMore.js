const r = String.raw;
// Made by scripts/add-lessons.py. Every lesson with a check runs on .NET 10 (scripts/dotnet_lab.py).
export default {
  basic: [
["Razor in one page: @, if, loops, sections · এক পাতায় Razor: @, if, loop, section",
"Razor is HTML with small pieces of C#. One @ starts C#. Print with @name, calculate with @(...), and write whole lines of C# in @{ }. Razor sees by itself where the HTML starts again.",
"Razor হলো HTML-এর ভেতরে ছোট ছোট C#। একটা @ দিলে C# শুরু। @name দিয়ে দেখান, @(...) দিয়ে হিসাব, আর @{ } এর ভেতরে পুরো C# লাইন। HTML আবার কোথায় শুরু, Razor নিজেই বোঝে।",
"A wedding card with empty places. The card is HTML, the names are filled in by C#.",
"ফাঁকা ঘরসহ বিয়ের card। Card হলো HTML, নামগুলো বসায় C#।",
r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public record Student(string Name, int Marks, DateTime Joined);
public class HomeController : Microsoft.AspNetCore.Mvc.Controller
{
    public Microsoft.AspNetCore.Mvc.IActionResult Index() => View(new List<Student> { new("Rahim", 82, new(2026, 1, 5)), new("Salma", 31, new(2026, 2, 9)) });
}
// === Views/Shared/_Layout.cshtml
<html>
<head><title>@ViewData["Title"] | School</title></head>
<body>
@RenderBody()
@await RenderSectionAsync("Scripts", required: false)
</body>
</html>
// === Views/Home/Index.cshtml
@model List<Student>
@{
    ViewData["Title"] = "Results";
    int passed = Model.Count(s => s.Marks >= 33);
    string mail = "info@school.com";
}
<h1>@Model.Count students, @(passed * 100 / Model.Count)% passed</h1>
@* a Razor comment. The browser never gets it *@

@if (passed < Model.Count)
{
    <p>Some students need help.</p>
}
else
{
    <p>All passed!</p>
}

@foreach (var s in Model)
{
    string grade = s.Marks switch { >= 80 => "A+", >= 33 => "Pass", _ => "Fail" };
    <p class="@(s.Marks < 33 ? "red" : null)" title="@s.Name">@s.Name: @grade, since @s.Joined.ToString("dd MMM yyyy")</p>
    @:plain text without a tag
}
<p>Contact: @mail or write to help@@school.com</p>
<button disabled="@(passed == 0)">Print</button>
@Stars(3)

@functions {
    string Stars(int n) => new string('*', n);
}
@section Scripts {
    <script>console.log("only on this page")</script>
}`,
"Doing database work inside a view. The view should only show what it got. Do the work in the controller or a service.",
"View-এর ভেতরে database-এর কাজ। View শুধু যা পেয়েছে তা দেখাবে। কাজ করুন controller বা service-এ।",
"When do I use Html.Raw?",
"Html.Raw কখন ব্যবহার করব?",
"Only for HTML that you made yourself. Never for text that a user typed.",
"শুধু নিজের বানানো HTML-এ। User-এর লেখা text-এ কখনো নয়।",
{ n: 17, after: 2, lang: "csharp", check: r`from dotnet_lab import *
site("curl localhost:5000 #! curl -s 127.0.0.1:5000/ | grep -v '^\\s*$'")` }],
["Routes and areas: which address opens what · Route ও area: কোন address কী খোলে",
"There are two ways. A pattern for the whole site: /Products/Details/5. Or an attribute on one action, for a nice address like /shop/pen-5. Areas split a big site into parts, for example a public part and an Admin part.",
"দুই উপায়। পুরো site-এর এক নকশা: /Products/Details/5। অথবা এক action-এর উপর attribute, সুন্দর address-এর জন্য, যেমন /shop/pen-5। Area বড় site ভাগ করে, যেমন সবার অংশ আর Admin অংশ।",
"A big hospital: wards (areas), rooms (controllers), beds (ids).",
"বড় হাসপাতাল: ward (area), কেবিন (controller), bed (id)।",
r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddRouting(o => o.LowercaseUrls = true);                               // /products, not /Products
var app = builder.Build();
app.MapControllerRoute("areas", "{area:exists}/{controller=Home}/{action=Index}/{id?}");  // the narrow pattern first
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");              // then the wide one
app.Run();
// === Controllers/HomeController.cs
using Microsoft.AspNetCore.Mvc;

public class HomeController : Controller
{
    public IActionResult Index() => View();                                             // matches "/", "/home" and "/home/index"
}
public class ShopController : Controller
{
    [Route("shop/{name}-{id:int:min(1)}")]                                              // attribute route: only this address
    public IActionResult Item(string name, int id) => Content($"item {id}, called {name}");

    [HttpGet("shop/by-day/{day:datetime}")]
    public IActionResult Day(DateTime day) => Content($"sold on {day:dd MMMM yyyy}");
}
// === Areas/Admin/Controllers/HomeController.cs
using Microsoft.AspNetCore.Mvc;
namespace Shop.Areas.Admin.Controllers;                                                 // same class name, other namespace

[Area("Admin")]                                                                         // real project: also [Authorize(Roles = "Admin")]
public class HomeController : Controller
{
    public IActionResult Index() => Content("ADMIN home, id: " + RouteData.Values["id"]);
}
// === Views/Home/Index.cshtml
@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers
<a asp-controller="Shop" asp-action="Item" asp-route-name="pen" asp-route-id="5">Pen</a>
<a asp-area="Admin" asp-controller="Home" asp-action="Index">Admin</a>
<a asp-controller="Home" asp-action="Index" asp-route-page="2">Page 2</a>
<p>@Url.Action("Day", "Shop", new { day = "2026-12-25" })</p>`,
"A link from an Admin page to the public site without asp-area=\"\". It stays inside Admin and gives 404.",
"Admin page থেকে সবার site-এ link দিতে asp-area=\"\" না দেওয়া। Link Admin-এর ভেতরেই থাকে, 404 দেয়।",
"Can one action have both kinds of route?",
"এক action-এ কি দুই ধরনের route থাকতে পারে?",
"No. As soon as it has an attribute route, the pattern from Program.cs no longer opens it.",
"না। Attribute route দিলেই Program.cs-এর নকশা দিয়ে আর খোলে না।",
{ n: 18, after: 3, lang: "csharp", check: r`from dotnet_lab import *
import shutil
c = "curl -s 127.0.0.1:5000"
try: site("GET / #! " + c + "/ | grep -v '^$'", "GET /shop/pen-5 #! " + c + "/shop/pen-5", "GET /shop/pen-0 #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/shop/pen-0", "GET /shop/by-day/2026-12-25 #! " + c + "/shop/by-day/2026-12-25", "GET /admin/home/index/7 #! " + c + "/admin/home/index/7")
finally: shutil.rmtree("/tmp/dotnet-lab/app/Areas", ignore_errors=True)` }],
  ],
  mid: [
["Dropdown, checkbox, radio, date: all form inputs · Dropdown, checkbox, radio, date: form-এর সব input",
"A ViewModel holds two things: the answers of the user and the choices for the lists. asp-for looks at the C# type and picks the right input: bool gives a checkbox, DateOnly a date, an enum list a dropdown.",
"ViewModel দুটো জিনিস রাখে: user-এর উত্তর আর list-এর option। asp-for C# type দেখে ঠিক input বানায়: bool হলে checkbox, DateOnly হলে date, enum list হলে dropdown।",
"A paper form at the bank: boxes to tick, circles to choose one, and a line for the date.",
"ব্যাংকের কাগজের form: টিক দেওয়ার ঘর, একটা বাছার গোল, তারিখের লাইন।",
r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Accounts}/{action=Open}/{id?}");
app.Run();

public enum AccountType { Savings, Current, [Display(Name = "Fixed deposit")] Fixed }

public class OpenAccount
{
    // what the user answers
    [Required, StringLength(60)] public string Name { get; set; } = "";
    [Display(Name = "Branch"), Range(1, int.MaxValue, ErrorMessage = "Choose a branch")] public int BranchId { get; set; }
    [Required(ErrorMessage = "Choose a type")] public AccountType? Type { get; set; }
    [Required] public string Gender { get; set; } = "";
    [DataType(DataType.Date), Display(Name = "Birthday")] public DateOnly? Birthday { get; set; }
    public List<string> Services { get; set; } = [];                       // many checkboxes, one list
    [Range(typeof(bool), "true", "true", ErrorMessage = "You must agree")] public bool Agree { get; set; }
    // the choices, not sent back by the browser
    public List<SelectListItem> Branches { get; set; } = [];
}

[AutoValidateAntiforgeryToken]
public class AccountsController : Controller
{
    [HttpGet] public IActionResult Open() => View(Fill(new()));
    [HttpPost] public IActionResult Open(OpenAccount form)
    {
        if (!ModelState.IsValid) return View(Fill(form));                  // fill the lists again, or the dropdown is empty
        return Content($"{form.Name}, branch {form.BranchId}, {form.Type}, {form.Gender}, {form.Birthday:yyyy-MM-dd}, services: {string.Join("+", form.Services)}");
    }
    static OpenAccount Fill(OpenAccount m)                                 // real project: from the database
    {
        m.Branches = [new("Motijheel", "1"), new("Gulshan", "2"), new("Rajshahi", "3")];
        return m;
    }
}
// === Views/Accounts/Open.cshtml
@model OpenAccount
<style>body{font:15px sans-serif;margin:16px} form>div{margin:9px 0} .field-validation-error{color:#b3261e;font-size:13px}</style>
<h3>Open an account</h3>
<form asp-action="Open" method="post">
  <div><label asp-for="Name"></label> <input asp-for="Name" /> <span asp-validation-for="Name"></span></div>
  <div><label asp-for="BranchId"></label>
    <select asp-for="BranchId" asp-items="Model.Branches"><option value="0">-- choose --</option></select> <span asp-validation-for="BranchId"></span></div>
  <div><label asp-for="Type"></label>
    <select asp-for="Type" asp-items="Html.GetEnumSelectList<AccountType>()"><option value="">-- choose --</option></select> <span asp-validation-for="Type"></span></div>
  <div>@foreach (var g in new[] { "Female", "Male" }) { <label><input type="radio" asp-for="Gender" value="@g" /> @g</label> } <span asp-validation-for="Gender"></span></div>
  <div><label asp-for="Birthday"></label> <input asp-for="Birthday" /></div>
  <div>@foreach (var s in new[] { "SMS", "Card", "App" }) { <label><input type="checkbox" name="Services" value="@s" checked="@Model.Services.Contains(s)" /> @s</label> }</div>
  <div><label><input asp-for="Agree" /> I agree</label> <span asp-validation-for="Agree"></span></div>
  <button>Open</button>
</form>`,
"Not filling Branches again after an error. The page then shows an empty dropdown, and nobody knows why.",
"Error-এর পর Branches আবার না ভরা। তখন dropdown খালি দেখায়, আর কেউ কারণ বোঝে না।",
"The branches of a chosen district, without a reload?",
"বাছা জেলার branch, page reload ছাড়া?",
"A small fetch when the first list changes, see the 'fetch' lesson. The server returns the options as a partial view or JSON.",
"প্রথম list বদলালে ছোট একটা fetch, 'fetch' lesson দেখুন। Server option-গুলো partial view বা JSON হিসেবে দেয়।",
{ n: 19, after: 5, lang: "csharp", check: r`from dotnet_lab import *
site(js="""
await p.goto(u); await p.locator("button").click(); say("sent empty: " + (await p.locator(".field-validation-error").allInnerTexts()).join(" | "));
await p.getByLabel("Name").fill("Salma"); await p.getByLabel("Branch").selectOption("Rajshahi"); await p.getByLabel("Type").selectOption("Fixed deposit"); await p.getByLabel("Female").check(); await p.getByLabel("Birthday").fill("2000-05-14"); await p.getByLabel("SMS").check(); await p.getByLabel("App").check();
await p.locator("button").click(); say("forgot to agree: " + (await p.locator(".field-validation-error").allInnerTexts()).join(" | ")); say("still chosen: " + await p.getByLabel("Branch").evaluate(x => x.selectedOptions[0].text) + ", " + await p.getByLabel("App").isChecked()); await shot();
await p.getByLabel("I agree").check(); await p.locator("button").click(); say("saved: " + await p.innerText("body"));""")` }],
["Your own validation rules · নিজের validation-এর নিয়ম",
"[Required] and [Range] are not enough for real life. There are four more ways: your own attribute for one field, IValidatableObject for two fields together, [Remote] to ask the server while the user types, and a check in the database at the end.",
"বাস্তবে [Required] আর [Range] যথেষ্ট নয়। আরও চার উপায়: এক field-এর জন্য নিজের attribute, দুই field একসঙ্গে দেখতে IValidatableObject, লেখার সময়ই server-কে জিজ্ঞেস করতে [Remote], আর শেষে database-এ যাচাই।",
"The guard checks your card (one field), then if card and face match (two fields), then he calls the office (server).",
"পাহারাদার card দেখে (এক field), তারপর card আর মুখ মেলে কি না (দুই field), তারপর office-এ phone করে (server)।",
r`using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<Users>();
var app = builder.Build();
app.MapControllerRoute("default", "{controller=Signup}/{action=Index}");
app.Run();

// 1. one field: your own attribute. Use it on any model
public partial class BdPhoneAttribute : ValidationAttribute
{
    [GeneratedRegex(@"^01[3-9]\d{8}$")] private static partial Regex Pattern { get; }
    protected override ValidationResult? IsValid(object? value, ValidationContext context) =>
        value is null || Pattern.IsMatch(value.ToString()!) ? ValidationResult.Success : new("Write a Bangladeshi mobile number: 01XXXXXXXXX");
}

public class Signup : IValidatableObject
{
    [Required, EmailAddress, Remote("EmailFree", "Signup")] public string Email { get; set; } = "";      // 3. asks the server while typing
    [Required, BdPhone] public string Phone { get; set; } = "";
    public DateOnly From { get; set; }
    public DateOnly To { get; set; }
    public decimal Amount { get; set; }

    // 2. many fields together. Runs only when the attributes are all fine
    public IEnumerable<ValidationResult> Validate(ValidationContext context)
    {
        if (To <= From) yield return new("The end must be after the start", [nameof(To)]);
        if (Amount > 50_000 && To.DayNumber - From.DayNumber < 90) yield return new("More than 50,000 needs at least 90 days", [nameof(Amount)]);
    }
}
public class Users { public HashSet<string> Emails { get; } = new(["rahim@mail.com"], StringComparer.OrdinalIgnoreCase); }

public class SignupController(Users users) : Controller
{
    [HttpGet] public IActionResult Index() => View(new Signup());

    [AcceptVerbs("GET", "POST")]
    public IActionResult EmailFree(string email) => Json(users.Emails.Contains(email) ? "This email has an account" : true);      // true = fine

    [HttpPost, ValidateAntiForgeryToken]
    public IActionResult Index(Signup form)
    {
        if (users.Emails.Contains(form.Email)) ModelState.AddModelError(nameof(form.Email), "This email has an account");         // 4. the real check
        if (!ModelState.IsValid) return View(form);
        users.Emails.Add(form.Email);
        return Content("Welcome " + form.Email);
    }
}
// === Views/Signup/Index.cshtml
@model Signup
<form asp-action="Index">
  <input asp-for="Email" /> <span asp-validation-for="Email"></span>
  <input asp-for="Phone" /> <span asp-validation-for="Phone"></span>
  <input asp-for="From" type="date" /> <input asp-for="To" type="date" /> <span asp-validation-for="To"></span>
  <input asp-for="Amount" /> <span asp-validation-for="Amount"></span>
  <button>Join</button>
</form>
@* for the check while typing add jquery, jquery.validate and jquery.validate.unobtrusive: "dotnet new mvc" puts them in _ValidationScriptsPartial *@`,
"Copying the same phone rule into ten controllers. Tomorrow a new number series comes and you forget three of them.",
"একই phone-এর নিয়ম দশ controller-এ copy করা। কাল নতুন নম্বর এলে তিনটায় বদলাতে ভুলবেন।",
"Attributes or FluentValidation?",
"Attribute নাকি FluentValidation?",
"Attributes for small forms. FluentValidation when rules are many or need other services. It has its own lesson in the Web API section.",
"ছোট form-এ attribute। নিয়ম বেশি হলে বা অন্য service লাগলে FluentValidation। Web API section-এ তার আলাদা lesson আছে।",
{ n: 20, after: 19, lang: "csharp", check: r`from dotnet_lab import *
site("GET /Signup/EmailFree?email=rahim@mail.com #! curl -s '127.0.0.1:5000/Signup/EmailFree?email=rahim@mail.com'", "GET /Signup/EmailFree?email=new@mail.com #! curl -s '127.0.0.1:5000/Signup/EmailFree?email=new@mail.com'", js="""
const send = async (e, ph, f, t, a) => { await p.goto(u); await p.locator("#Email").fill(e); await p.locator("#Phone").fill(ph); await p.locator("#From").fill(f); await p.locator("#To").fill(t); await p.locator("#Amount").fill(a); await p.locator("button").click(); const x = await p.locator(".field-validation-error").allInnerTexts(); return x.length ? x.join(" | ") : await p.innerText("body"); };
say("phone 12345: " + await send("a@b.com", "12345", "2026-01-01", "2026-06-01", "100"));
say("end before start: " + await send("a@b.com", "01711000000", "2026-06-01", "2026-01-01", "100"));
say("60,000 for 30 days: " + await send("a@b.com", "01711000000", "2026-01-01", "2026-01-31", "60000"));
say("a used email: " + await send("RAHIM@mail.com", "01711000000", "2026-01-01", "2026-06-01", "100"));
say("all good: " + await send("a@b.com", "01711000000", "2026-01-01", "2026-06-01", "100"));""")` }],
["A table with search, sort and pages · Search, sort ও page-সহ table",
"This is the page you build most in office software. Keep the search in the address (GET), so it can be shared and the back button works. The database does the filter, the sort and the page.",
"Office software-এ সবচেয়ে বেশি বানানো page এটা। Search address-এ রাখুন (GET), তাহলে link শেয়ার করা যায় আর back button চলে। Filter, sort ও page করে database।",
"A phone book with a finder: you say the letter, it opens that page only.",
"খোঁজার সুবিধাসহ phone book: অক্ষর বলুন, শুধু ওই পাতা খোলে।",
r`using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddDbContext<BankDb>(o => o.UseSqlite("Data Source=bank.db"));
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<BankDb>();
    db.Database.EnsureCreated();
    string[] names = ["Rahim", "Salma", "Karim", "Mina"]; string[] branches = ["Gulshan", "Rajshahi"];
    var b = branches.Select(n => new Branch { Name = n }).ToArray();
    db.AddRange(Enumerable.Range(1, 40).Select(i => new Customer { Name = $"{names[i % 4]} {i}", Balance = i * 137 % 1000 * 10, Branch = b[i % 2] }));
    db.SaveChanges();
}
app.MapControllerRoute("default", "{controller=Customers}/{action=Index}/{id?}");
app.Run();

public class Branch { public int Id { get; set; } public required string Name { get; set; } }
public class Customer { public int Id { get; set; } public required string Name { get; set; } public int Balance { get; set; } public int BranchId { get; set; } public Branch? Branch { get; set; } }
public class BankDb(DbContextOptions<BankDb> o) : DbContext(o) { public DbSet<Customer> Customers => Set<Customer>(); }

public record Row(int Id, string Name, string Branch, int Balance);
public class Pages<T>(List<T> items, int page, int size, int total) : List<T>(items)        // a List that knows its page
{
    public int Page => page;
    public int Total => total;
    public int Last => Math.Max(1, (int)Math.Ceiling(total / (double)size));
    public static async Task<Pages<T>> ReadAsync(IQueryable<T> query, int page, int size, CancellationToken stop)
    {
        page = Math.Max(1, page);
        int total = await query.CountAsync(stop);
        return new(await query.Skip((page - 1) * size).Take(size).ToListAsync(stop), page, size, total);
    }
}

public class CustomersController(BankDb db) : Controller
{
    public async Task<IActionResult> Index(string? search, string sort = "name", int page = 1, CancellationToken stop = default)
    {
        var q = db.Customers.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search)) q = q.Where(c => c.Name.Contains(search) || c.Branch!.Name.Contains(search));
        q = sort switch
        {
            "balance" => q.OrderBy(c => c.Balance).ThenBy(c => c.Id),
            "-balance" => q.OrderByDescending(c => c.Balance).ThenBy(c => c.Id),
            _ => q.OrderBy(c => c.Name).ThenBy(c => c.Id)
        };
        (ViewData["search"], ViewData["sort"]) = (search, sort);
        return View(await Pages<Row>.ReadAsync(q.Select(c => new Row(c.Id, c.Name, c.Branch!.Name, c.Balance)), page, 5, stop));
    }
}
// === Views/Customers/Index.cshtml
@model Pages<Row>
@{ string? search = (string?)ViewData["search"], sort = (string?)ViewData["sort"]; }
<style>body{font:15px sans-serif;margin:16px} table{border-collapse:collapse;margin:10px 0;width:100%} td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left} nav a{padding:5px 10px} .now{font-weight:bold}</style>
<form method="get"><input name="search" value="@search" placeholder="Name or branch" /> <input type="hidden" name="sort" value="@sort" /> <button>Search</button></form>
<p id="total">@Model.Total found</p>
<table>
  <tr><th>Name</th><th>Branch</th><th><a asp-route-search="@search" asp-route-sort="@(sort == "-balance" ? "balance" : "-balance")">Balance</a></th></tr>
  @foreach (var c in Model) { <tr><td>@c.Name</td><td>@c.Branch</td><td>@c.Balance.ToString("N0")</td></tr> }
</table>
@if (Model.Count == 0) { <p>Nothing found. Try another word.</p> }
<nav>
  @for (int i = 1; i <= Model.Last; i++) { <a class="@(i == Model.Page ? "now" : null)" asp-route-search="@search" asp-route-sort="@sort" asp-route-page="@i">@i</a> }
</nav>`,
"Sending all 50,000 rows and letting a JavaScript table make pages. The first load takes a minute on a phone.",
"50,000 row সব পাঠিয়ে JavaScript table দিয়ে page করা। Phone-এ প্রথমবার খুলতে মিনিট লাগে।",
"300 pages give 300 links. What now?",
"300 page মানে 300 link। এখন?",
"Show the first, the last and two around the current page.",
"প্রথম, শেষ আর এখনকার page-এর দুই পাশের দুটো দেখান।",
{ n: 21, after: 8, lang: "csharp", check: r`from dotnet_lab import *
site(js="""
const rows = async () => (await p.locator("tr").evaluateAll(t => t.slice(1).map(x => x.cells[0].innerText + " " + x.cells[2].innerText))).join(", ");
await p.goto(u); await p.getByPlaceholder("Name or branch").fill("Salma"); await p.getByText("Search").click(); say("search Salma: " + await p.innerText("#total")); say("page 1: " + await rows());
await p.getByRole("link", { name: "Balance" }).click(); say("richest first: " + await rows()); await shot();
await p.getByRole("link", { name: "2", exact: true }).click(); say("page 2: " + await rows()); say("the address: " + p.url().replace(u, ""));
await p.goto(u + "/?search=xyz"); say("search xyz: " + await p.innerText("p:last-of-type"));""", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
  ],
  adv: [
["Filters: one rule for many actions · Filter: অনেক action-এর এক নিয়ম",
"A filter runs around your action. Use it for things you would copy into many actions: write who did what, check working hours, catch one kind of error. Put it on one action, one controller or the whole site.",
"Filter আপনার action-এর চারপাশে চলে। যা অনেক action-এ copy করতে হতো তার জন্য: কে কী করল লেখা, অফিসের সময় দেখা, এক ধরনের error ধরা। এক action, এক controller বা পুরো site-এ বসানো যায়।",
"The person at the door of a meeting room. He writes your name when you go in and the time when you come out.",
"Meeting room-এর দরজার লোক। ঢোকার সময় নাম লেখে, বের হওয়ার সময় ঘড়ি দেখে।",
r`using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews(o => o.Filters.Add<AuditFilter>());        // for the whole site
builder.Services.AddSingleton(new OfficeHours(9, 17));
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public record OfficeHours(int Open, int Close) { public bool IsOpen(int hour) => hour >= Open && hour < Close; }

// 1. ACTION filter: before and after the action. It may ask for services
public class AuditFilter(ILoggerFactory logs) : IAsyncActionFilter
{
    readonly ILogger log = logs.CreateLogger("Audit");
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        string input = string.Join(", ", context.ActionArguments.Select(a => a.Key + "=" + a.Value));
        var done = await next();                                                    // the action runs here
        string end = done.Exception is null ? "ok" : done.Exception.GetType().Name;
        Console.WriteLine($"AUDIT {context.ActionDescriptor.RouteValues["action"]}({input}) -> {end}");
    }
}

// 2. RESOURCE filter: very early, can stop the request before model binding
public class OnlyInOfficeHoursAttribute : Attribute, IResourceFilter
{
    public void OnResourceExecuting(ResourceExecutingContext context)
    {
        var hours = context.HttpContext.RequestServices.GetRequiredService<OfficeHours>();
        int hour = int.Parse(context.HttpContext.Request.Query["hour"].ToString());                 // for the lesson. Real: TimeProvider
        if (!hours.IsOpen(hour)) context.Result = new ContentResult { StatusCode = 403, Content = $"Open {hours.Open}:00 to {hours.Close}:00" };
    }
    public void OnResourceExecuted(ResourceExecutedContext context) { }
}

// 3. EXCEPTION filter: one kind of error becomes a friendly page
public class NotEnoughMoney(decimal has) : Exception($"You have only {has}");
public class MoneyErrorsAttribute : ExceptionFilterAttribute
{
    public override void OnException(ExceptionContext context)
    {
        if (context.Exception is not NotEnoughMoney e) return;                      // others go on to the error page
        context.Result = new ContentResult { StatusCode = 409, Content = e.Message };
        context.ExceptionHandled = true;
    }
}

[MoneyErrors]                                                                       // for this controller
public class HomeController : Controller
{
    public IActionResult Index() => Content("home");

    [OnlyInOfficeHours]                                                             // for this action
    public IActionResult Withdraw(int amount) => amount > 500 ? throw new NotEnoughMoney(500) : Content($"take {amount}");
}`,
"Putting business rules in filters. Then the rule is hidden, and a background job that skips MVC does not follow it.",
"Filter-এ ব্যবসার নিয়ম রাখা। তখন নিয়ম লুকিয়ে যায়, আর MVC ছাড়া চলা background job তা মানে না।",
"My filter needs a DbContext. How?",
"Filter-এ DbContext লাগবে। কীভাবে?",
"Ask for it in the constructor and use [TypeFilter<MyFilter>] or [ServiceFilter<MyFilter>] on the action.",
"Constructor-এ চান, আর action-এর উপর [TypeFilter<MyFilter>] বা [ServiceFilter<MyFilter>] দিন।",
{ n: 22, after: 9, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s -w ' (%{http_code})' '127.0.0.1:5000/Home/"
site("/Home/Withdraw?amount=100&hour=10 #! " + c + "Withdraw?amount=100&hour=10'", "/Home/Withdraw?amount=900&hour=10 #! " + c + "Withdraw?amount=900&hour=10'", "/Home/Withdraw?amount=100&hour=20 #! " + c + "Withdraw?amount=100&hour=20'")` }],
["Your own tag helper: <money>, <status> · নিজের tag helper: <money>, <status>",
"A tag helper is a C# class that makes HTML. You write <money value=\"...\"> in a view, and it becomes well formatted HTML. When the design changes, you change one class and not 60 pages.",
"Tag helper হলো HTML বানানো C# class। View-এ <money value=\"...\"> লেখেন, তা সুন্দর HTML হয়ে যায়। Design বদলালে 60 page নয়, এক class বদলান।",
"A rubber stamp. You press it everywhere, and every mark looks the same.",
"রাবার stamp। সব জায়গায় চাপেন, সব ছাপ একই রকম।",
r`using System.Globalization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Razor.TagHelpers;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public record Loan(int Id, decimal Amount, string Status);
public class HomeController : Controller
{
    public IActionResult Index() => View(new List<Loan> { new(1, 1250000, "Approved"), new(2, -4500.5m, "Rejected") });
}

// <money value="1250000" />
public class MoneyTagHelper : TagHelper
{
    public decimal Value { get; set; }                                       // value="..."
    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        output.TagName = "span";
        output.TagMode = TagMode.StartTagAndEndTag;
        output.Attributes.SetAttribute("class", Value < 0 ? "money minus" : "money");
        output.Content.SetContent("৳ " + Value.ToString("N2", Bd));          // SetContent makes the text safe
    }
    static readonly NumberFormatInfo Bd = new() { NumberGroupSizes = [3, 2] };        // 12,50,000.00 like in Bangladesh
}

// <status of="Approved" />
public class StatusTagHelper : TagHelper
{
    public string Of { get; set; } = "";
    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        output.TagName = "span";
        output.TagMode = TagMode.StartTagAndEndTag;
        output.Attributes.SetAttribute("class", "badge badge-" + (Of switch { "Approved" => "green", "Rejected" => "red", _ => "grey" }));
        output.Content.SetContent(Of);
    }
}

// any tag with if="..."  :  <button if="false"> disappears
[HtmlTargetElement(Attributes = "if")]
public class IfTagHelper : TagHelper
{
    [HtmlAttributeName("if")] public bool Show { get; set; }
    public override void Process(TagHelperContext context, TagHelperOutput output) { if (!Show) output.SuppressOutput(); }
}
// === Views/_ViewImports.cshtml
@addTagHelper *, Microsoft.AspNetCore.Mvc.TagHelpers
@addTagHelper *, app
// === Views/Home/Index.cshtml
@model List<Loan>
@foreach (var l in Model)
{
  <p>
    <money value="l.Amount" /> <status of="@l.Status" />
    <button if="@(l.Status == "Approved")">Pay out</button>
  </p>
}`,
"output.Content.SetHtmlContent with text from a user. That opens the door for a script. Use SetContent.",
"User-এর লেখা দিয়ে output.Content.SetHtmlContent। এতে script ঢোকার দরজা খোলে। SetContent ব্যবহার করুন।",
"Can a tag helper read the database?",
"Tag helper কি database পড়তে পারে?",
"It can, with ProcessAsync and DI. But 50 tags mean 50 queries. Give it the finished value.",
"পারে, ProcessAsync ও DI দিয়ে। কিন্তু 50টা tag মানে 50টা query। তৈরি মানটা দিন।",
{ n: 23, after: 22, lang: "csharp", check: r`from dotnet_lab import *
site("curl localhost:5000 #! curl -s 127.0.0.1:5000/ | sed 's/&#x9F3;/৳/' | grep -v '^\\s*$'")` }],
["ASP.NET Core Identity: the ready login system · ASP.NET Core Identity: তৈরি login system",
"Writing a login by hand is good for learning. For real work use Identity. It gives you the tables, password hashing, lock after wrong tries, roles, email confirmation and reset tokens. You write only the pages.",
"শেখার জন্য হাতে login লেখা ভালো। আসল কাজে Identity নিন। এতে পাবেন table, password hash, ভুল চেষ্টার পর lock, role, email confirm আর reset token। আপনি শুধু page লেখেন।",
"You can build your own lock. But for a bank vault you buy one that experts have tested.",
"নিজে তালা বানানো যায়। কিন্তু bank-এর vault-এর জন্য বিশেষজ্ঞের পরীক্ষা করা তালা কেনেন।",
r`// dotnet add package Microsoft.AspNetCore.Identity.EntityFrameworkCore
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddDbContext<AppDb>(o => o.UseSqlite("Data Source=users.db"));
builder.Services.AddIdentity<AppUser, IdentityRole>(o =>
{
    o.Password.RequiredLength = 10; o.Password.RequireNonAlphanumeric = false; o.Password.RequireUppercase = false;      // long is better than strange
    o.Lockout.MaxFailedAccessAttempts = 3; o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
    o.User.RequireUniqueEmail = true;
    // o.SignIn.RequireConfirmedEmail = true;            when your email sending works
}).AddEntityFrameworkStores<AppDb>().AddDefaultTokenProviders();
builder.Services.ConfigureApplicationCookie(o => { o.LoginPath = "/Account/Login"; o.AccessDeniedPath = "/Account/Denied"; o.ExpireTimeSpan = TimeSpan.FromMinutes(30); });

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapDefaultControllerRoute();
using (var scope = app.Services.CreateScope())                            // tables, roles and the first admin
{
    await scope.ServiceProvider.GetRequiredService<AppDb>().Database.EnsureCreatedAsync();
    var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    foreach (var r in new[] { "Admin", "Customer" }) await roles.CreateAsync(new(r));
    var users = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
    var admin = new AppUser { UserName = "admin@bank.com", Email = "admin@bank.com", FullName = "Boss" };
    await users.CreateAsync(admin, app.Configuration["FirstAdminPassword"]!);          // from a secret, never in the code
    await users.AddToRoleAsync(admin, "Admin");
}
app.Run();

public class AppUser : IdentityUser { [StringLength(60)] public string FullName { get; set; } = ""; }      // your own extra columns
public class AppDb(DbContextOptions<AppDb> o) : IdentityDbContext<AppUser>(o);                             // brings AspNetUsers, AspNetRoles...

public class Register { [Required] public string FullName { get; set; } = ""; [Required, EmailAddress] public string Email { get; set; } = ""; [Required, DataType(DataType.Password)] public string Password { get; set; } = ""; [Compare("Password"), DataType(DataType.Password)] public string Again { get; set; } = ""; }
public class Login { [Required, EmailAddress] public string Email { get; set; } = ""; [Required, DataType(DataType.Password)] public string Password { get; set; } = ""; public bool Remember { get; set; } }

[AutoValidateAntiforgeryToken]
public class AccountController(UserManager<AppUser> users, SignInManager<AppUser> signIn) : Controller
{
    [HttpGet] public IActionResult Register() => View(new Register());
    [HttpPost] public async Task<IActionResult> Register(Register form)
    {
        if (!ModelState.IsValid) return View(form);
        var user = new AppUser { UserName = form.Email, Email = form.Email, FullName = form.FullName };
        var result = await users.CreateAsync(user, form.Password);                     // makes the hash and saves
        foreach (var e in result.Errors) ModelState.AddModelError("", e.Description);
        if (!result.Succeeded) return View(form);
        await users.AddToRoleAsync(user, "Customer");
        await signIn.SignInAsync(user, isPersistent: false);
        return RedirectToAction("Index", "Home");
    }

    [HttpGet] public IActionResult Login(string? returnUrl) { ViewData["returnUrl"] = returnUrl; return View(new Login()); }
    [HttpPost] public async Task<IActionResult> Login(Login form, string? returnUrl)
    {
        if (!ModelState.IsValid) return View(form);
        var result = await signIn.PasswordSignInAsync(form.Email, form.Password, form.Remember, lockoutOnFailure: true);
        if (result.Succeeded) return LocalRedirect(Url.IsLocalUrl(returnUrl) ? returnUrl! : "/");
        ModelState.AddModelError("", result.IsLockedOut ? "Too many tries. Wait 5 minutes." : "Wrong email or password");
        return View(form);
    }
    [HttpPost] public async Task<IActionResult> Logout() { await signIn.SignOutAsync(); return RedirectToAction("Login"); }
    public IActionResult Denied() => Content("You may not open this page");
}

[Authorize] public class HomeController(UserManager<AppUser> users) : Controller
{
    public async Task<IActionResult> Index() => View(await users.GetUserAsync(User));
    [Authorize(Roles = "Admin")] public async Task<IActionResult> Users() => Json(await users.Users.Select(u => new { u.FullName, u.Email, hash = u.PasswordHash!.Substring(0, 6) + "..." }).ToListAsync());
}
// === Views/Account/Register.cshtml
@model Register
<form asp-action="Register">
  <div asp-validation-summary="All"></div>
  <input asp-for="FullName" /> <input asp-for="Email" /> <input asp-for="Password" /> <input asp-for="Again" /> <button>Join</button>
</form>
// === Views/Account/Login.cshtml
@model Login
<form asp-action="Login" asp-route-returnUrl="@ViewData["returnUrl"]">
  <div asp-validation-summary="All"></div>
  <input asp-for="Email" /> <input asp-for="Password" /> <label><input asp-for="Remember" /> Remember me</label> <button>Log in</button>
</form>
// === Views/Home/Index.cshtml
@model AppUser
<h2>Hello @Model.FullName</h2>
@if (User.IsInRole("Admin")) { <a asp-action="Users">All users</a> }
<form asp-controller="Account" asp-action="Logout"><button>Log out</button></form>`,
"Changing roles and wondering why nothing happens. The roles are inside the cookie. The user must log in again, or call RefreshSignInAsync.",
"Role বদলে অবাক হওয়া যে কিছু হয় না। Role cookie-র ভেতরে থাকে। আবার login লাগবে, বা RefreshSignInAsync ডাকুন।",
"Can Identity serve a mobile app too?",
"Identity কি mobile app-এও চলে?",
"Yes. Keep the same tables and give JWT tokens, or use AddIdentityApiEndpoints with MapIdentityApi.",
"হ্যাঁ। একই table রেখে JWT token দিন, বা MapIdentityApi-সহ AddIdentityApiEndpoints ব্যবহার করুন।",
{ n: 24, after: 9, lang: "csharp", check: r`from dotnet_lab import *
site(js="""
const err = async () => (await p.locator(".validation-summary-errors li").allInnerTexts()).join(" | ");
const reg = async (w) => { await p.goto(u + "/Account/Register"); await p.locator("#FullName").fill("Rahim"); await p.locator("#Email").fill("rahim@mail.com"); await p.locator("#Password").fill(w); await p.locator("#Again").fill(w); await p.getByRole("button").click(); };
const login = async (e, w) => { await p.locator("#Email").fill(e); await p.locator("#Password").fill(w); await p.getByRole("button").click(); };
await reg("abc"); say("password abc: " + await err()); await reg("cha-biscuit-7"); say("a good one: " + await p.innerText("h2"));
await p.goto(u + "/Home/Users"); say("Rahim opens Users: " + await p.innerText("body")); await p.goto(u); await p.getByText("Log out").click();
for (let i = 1; i <= 3; i++) { await login("rahim@mail.com", "guess-" + i); say("wrong " + i + ": " + await err()); }
await login("rahim@mail.com", "cha-biscuit-7"); say("now the right one: " + await err());
await login("admin@bank.com", "first-admin-1"); await p.getByText("All users").click(); say("admin sees: " + await p.innerText("body"));""", packages=("Microsoft.AspNetCore.Identity.EntityFrameworkCore@10.0.16", "Microsoft.EntityFrameworkCore.Sqlite@10.0.16"), settings={"FirstAdminPassword": "first-admin-1"})` }],
["Four attacks and how MVC stops them · চারটি আক্রমণ, আর MVC কীভাবে ঠেকায়",
"CSRF: another site sends a form in your name. XSS: a user puts a script into your page. Overposting: a user adds a field that is not in the form. Open redirect: your link sends people to a bad site. Each has a short cure.",
"CSRF: অন্য site আপনার নামে form পাঠায়। XSS: user আপনার page-এ script ঢোকায়। Overposting: form-এ নেই এমন field user যোগ করে। Open redirect: আপনার link মানুষকে খারাপ site-এ নেয়। প্রতিটার ছোট চিকিৎসা আছে।",
"Four thieves: one signs with your name, one writes on your wall, one adds a line to the contract, one changes the road sign.",
"চার চোর: একজন আপনার নামে সই করে, একজন দেয়ালে লেখে, একজন চুক্তিতে লাইন যোগ করে, একজন রাস্তার চিহ্ন বদলায়।",
r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews(o => o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));      // CSRF: every POST needs the token
var app = builder.Build();
app.Use((http, next) =>
{
    http.Response.Headers.ContentSecurityPolicy = "default-src 'self'; frame-ancestors 'none'";      // XSS: only scripts from our own files run
    return next(http);
});
app.MapDefaultControllerRoute();
app.Run();

public class User { public int Id { get; set; } public string Name { get; set; } = "Rahim"; public string About { get; set; } = ""; public bool IsAdmin { get; set; } }
public class EditProfile { public string Name { get; set; } = ""; public string About { get; set; } = ""; }          // no IsAdmin here

public class HomeController : Controller
{
    static User user = new();
    public IActionResult Index() => View(user);

    // OVERPOSTING. Bad: the whole entity. The caller adds &IsAdmin=true
    [HttpPost, IgnoreAntiforgeryToken] public IActionResult SaveBad(User form) { user = form; return Content("IsAdmin = " + user.IsAdmin); }

    // Good: a small class with only the allowed fields
    [HttpPost, IgnoreAntiforgeryToken] public IActionResult SaveGood(EditProfile form)
    {
        user = new() { Name = form.Name, About = form.About };
        return Content("IsAdmin = " + user.IsAdmin);
    }

    // CSRF: this one is protected by the filter above
    [HttpPost] public IActionResult Transfer(int amount) => Content($"sent {amount}");

    // OPEN REDIRECT
    public IActionResult Back(string to) => Url.IsLocalUrl(to) ? Redirect(to) : RedirectToAction("Index");
}
// === Views/Home/Index.cshtml
@model User
<p>About: @Model.About</p>
<form asp-action="Transfer"><input name="amount" value="5" /></form>`,
"Turning the token off because a fetch call got 400. Send the token with the fetch. The next lesson shows it.",
"Fetch 400 পেল বলে token বন্ধ করা। Fetch-এর সঙ্গে token পাঠান। পরের lesson-এ আছে।",
"Does a JWT API need the CSRF token?",
"JWT API-তে কি CSRF token লাগে?",
"Not when the token is sent in the Authorization header. Yes when you keep the JWT in a cookie, because the browser sends cookies by itself.",
"Authorization header-এ token গেলে লাগে না। JWT cookie-তে রাখলে লাগে, কারণ browser cookie নিজে থেকেই পাঠায়।",
{ n: 25, after: 24, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s 127.0.0.1:5000/Home/"
site("POST /Home/SaveBad  Name=Rahim&IsAdmin=true #! " + c + "SaveBad -d 'Name=Rahim&IsAdmin=true'", "POST /Home/SaveGood  Name=Rahim&IsAdmin=true #! " + c + "SaveGood -d 'Name=Rahim&IsAdmin=true'",
 "About = <script>steal()</script>, then the page #! " + c + "SaveGood --data-urlencode 'About=<script>steal()</script>' > /dev/null; curl -s 127.0.0.1:5000/ | grep About", "a hidden token is in our own form #! curl -s 127.0.0.1:5000/ | grep -o '__RequestVerificationToken'",
 "POST /Home/Transfer from another site, no token #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/Home/Transfer -d amount=5000", "/Home/Back?to=/orders #! curl -si '127.0.0.1:5000/Home/Back?to=/orders' | grep Location", "/Home/Back?to=https://evil.com #! curl -si '127.0.0.1:5000/Home/Back?to=https://evil.com' | grep Location")` }],
["Change a part of the page with fetch · Fetch দিয়ে page-এর শুধু এক অংশ বদলানো",
"You do not need React for a live search or a like button. JavaScript asks the server with fetch, the controller sends back a small partial view, and you put it in its place. The page does not reload.",
"Live search বা like button-এর জন্য React লাগে না। JavaScript fetch দিয়ে server-কে জিজ্ঞেস করে, controller ছোট partial view পাঠায়, আপনি জায়গামতো বসান। Page reload হয় না।",
"You change one photo in the frame, not the whole wall.",
"পুরো দেয়াল নয়, frame-এর একটা ছবি বদলান।",
r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews(o => o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));
builder.Services.AddAntiforgery(o => o.HeaderName = "X-CSRF");                 // fetch sends the token in this header
var app = builder.Build();
app.UseStaticFiles();
app.MapDefaultControllerRoute();
app.Run();

public class Book(int id, string name) { public int Id => id; public string Name => name; public int Likes { get; set; } }
public class HomeController : Controller
{
    static readonly List<Book> books = [new(1, "C# for all"), new(2, "SQL made easy"), new(3, "Clean code")];
    static List<Book> Find(string? word) => books.FindAll(b => b.Name.Contains(word ?? "", StringComparison.OrdinalIgnoreCase));

    public IActionResult Index() => View(books);
    public async Task<IActionResult> Search(string? word)
    {
        await Task.Delay(word == "c" ? 400 : 50);                              // the first letter is slow, on purpose
        return PartialView("_List", Find(word));                               // only the list, no layout
    }
    [HttpPost] public IActionResult Like(int id) => books.Find(b => b.Id == id) is { } b ? Json(new { likes = ++b.Likes }) : NotFound();
}
// === Views/Home/_List.cshtml
@model List<Book>
@foreach (var b in Model) { <p><b>@b.Name</b> <button data-like="@b.Id">Like <span>@b.Likes</span></button></p> }
@if (Model.Count == 0) { <p>Nothing found</p> }
// === Views/Home/Index.cshtml
@model List<Book>
@inject Microsoft.AspNetCore.Antiforgery.IAntiforgery antiforgery
<input id="word" placeholder="Search a book" />
<div id="list"><partial name="_List" model="Model" /></div>
<p id="problem" role="alert"></p>
<script src="/books.js" data-token="@antiforgery.GetAndStoreTokens(Context).RequestToken"></script>
// === wwwroot/books.js
const token = document.currentScript.dataset.token;
const list = document.getElementById("list"), problem = document.getElementById("problem");
let timer, last;

document.getElementById("word").addEventListener("input", e => {
  clearTimeout(timer);
  timer = setTimeout(() => search(e.target.value), 200);        // wait until the typing stops
});

async function search(word) {
  last?.abort();                                                // the old question is not needed any more
  last = new AbortController();
  try {
    const answer = await fetch("/Home/Search?word=" + encodeURIComponent(word), { signal: last.signal });
    if (!answer.ok) throw new Error("Status " + answer.status);
    list.innerHTML = await answer.text();                       // HTML from our own Razor, already safe
    problem.textContent = "";
  } catch (e) {
    if (e.name !== "AbortError") problem.textContent = "Search does not work now. Try again.";
  }
}

list.addEventListener("click", async e => {                     // one listener for all buttons, also new ones
  const button = e.target.closest("[data-like]");
  if (!button) return;
  button.disabled = true;                                       // no double click
  const answer = await fetch("/Home/Like/" + button.dataset.like, { method: "POST", headers: { "X-CSRF": token } });
  if (answer.ok) button.querySelector("span").textContent = (await answer.json()).likes;
  button.disabled = false;
});`,
"Building HTML in JavaScript with + and a user's text. That is XSS. Let Razor make the HTML, or use textContent.",
"JavaScript-এ + দিয়ে user-এর লেখাসহ HTML বানানো। এটাই XSS। HTML Razor-কে বানাতে দিন, বা textContent ব্যবহার করুন।",
"When is it time for React or Angular?",
"React বা Angular কখন দরকার?",
"When the page keeps much state in the browser: many steps, drag and drop, work without internet. A few live parts do not need it.",
"Browser-এ অনেক state থাকলে: অনেক ধাপ, drag and drop, internet ছাড়া কাজ। অল্প কয়েকটা live অংশে লাগে না।",
{ n: 26, after: 11, lang: "csharp", check: r`from dotnet_lab import *
site("POST /Home/Like/1 without the token #! curl -s -o /dev/null -w '(%{http_code})' -X POST 127.0.0.1:5000/Home/Like/1", js="""
const names = async () => (await p.locator("#list b").allInnerTexts()).join(", "); let asked = []; p.on("request", r => { if (r.url().includes("Search")) asked.push(r.url().split("=")[1]); });
await p.goto(u); say("start: " + await names()); const w = p.getByPlaceholder("Search a book");
await w.fill("c"); await p.waitForTimeout(260); await w.fill("clean"); await p.waitForTimeout(700); say("typed c, then clean: " + await names() + "   (asked the server: " + asked.join(", ") + ")");
await p.getByRole("button").click(); await p.waitForFunction(() => document.querySelector("#list span").textContent === "1"); say("after a like: " + await p.innerText("#list button"));""")` }],
["One site in Bangla and English · এক site বাংলা ও English-এ",
"Do not make two sites. Give each text a key. Put the Bangla words in one file and the English in another. .NET takes the language from a cookie, or from the browser, and picks the right file.",
"দুটো site বানাবেন না। প্রতিটা লেখার একটা key দিন। বাংলা এক file-এ, English আরেকটায়। .NET cookie বা browser থেকে ভাষা জেনে ঠিক file-টা নেয়।",
"A menu card with two sides. The food is the same, only the words change.",
"দুই পিঠের menu card। খাবার একই, শুধু কথা আলাদা।",
r`using System.ComponentModel.DataAnnotations;
using System.Globalization;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddLocalization(o => o.ResourcesPath = "Resources");
builder.Services.AddControllersWithViews().AddDataAnnotationsLocalization(o =>
    o.DataAnnotationLocalizerProvider = (_, factory) => factory.Create(typeof(Texts)));       // error messages too
var app = builder.Build();
app.UseRequestLocalization(o => o.AddSupportedCultures("en-GB", "bn-BD").AddSupportedUICultures("en-GB", "bn-BD").SetDefaultCulture("en-GB"));
app.MapDefaultControllerRoute();
app.Run();

public class Texts;                                                                            // only a name for the files

public class Contact { [Required(ErrorMessage = "NameNeeded")] public string? Name { get; set; } }

public class HomeController : Controller
{
    [HttpGet] public IActionResult Index() => View(new Contact());
    [HttpPost] public IActionResult Index(Contact form) => View(form);

    [HttpPost] public IActionResult Language(string culture)
    {
        Response.Cookies.Append(CookieRequestCultureProvider.DefaultCookieName, CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture)),
            new() { Expires = DateTimeOffset.UtcNow.AddYears(1), IsEssential = true });
        return RedirectToAction("Index");
    }
}
// === Resources/Texts.en-GB.resx
<root>
  <resheader name="resmimetype"><value>text/microsoft-resx</value></resheader>
  <resheader name="version"><value>2.0</value></resheader>
  <resheader name="reader"><value>System.Resources.ResXResourceReader, System.Windows.Forms</value></resheader>
  <resheader name="writer"><value>System.Resources.ResXResourceWriter, System.Windows.Forms</value></resheader>
  <data name="Welcome"><value>Welcome, {0}!</value></data>
  <data name="Send"><value>Send</value></data>
  <data name="NameNeeded"><value>Please write your name</value></data>
</root>
// === Resources/Texts.bn-BD.resx
<root>
  <resheader name="resmimetype"><value>text/microsoft-resx</value></resheader>
  <resheader name="version"><value>2.0</value></resheader>
  <resheader name="reader"><value>System.Resources.ResXResourceReader, System.Windows.Forms</value></resheader>
  <resheader name="writer"><value>System.Resources.ResXResourceWriter, System.Windows.Forms</value></resheader>
  <data name="Welcome"><value>স্বাগতম, {0}!</value></data>
  <data name="Send"><value>পাঠান</value></data>
  <data name="NameNeeded"><value>আপনার নাম লিখুন</value></data>
</root>
// === Views/Home/Index.cshtml
@model Contact
@using Microsoft.Extensions.Localization
@using System.Globalization
@inject IStringLocalizer<Texts> T
<html lang="@CultureInfo.CurrentUICulture.TwoLetterISOLanguageName">
<h2>@T["Welcome", Model.Name ?? "..."]</h2>
<p id="day">@(new DateTime(2026, 12, 16).ToString("d MMMM yyyy"))</p>
<form asp-action="Index"><input asp-for="Name" /> <span asp-validation-for="Name"></span> <button id="send">@T["Send"]</button></form>
<form asp-action="Language"><button name="culture" value="bn-BD">বাংলা</button> <button name="culture" value="en-GB">English</button></form>
</html>`,
"Gluing sentences: T[\"Hello\"] + name + T[\"YouHave\"]. In Bangla the order of words is different. Use one full sentence with {0} and {1}.",
"বাক্য জোড়া দেওয়া: T[\"Hello\"] + name + T[\"YouHave\"]। বাংলায় শব্দের ক্রম আলাদা। {0} ও {1}-সহ এক পুরো বাক্য দিন।",
"Product names must be in two languages. Also in resx?",
"Product-এর নাম দুই ভাষায় লাগবে। সেটাও কি resx-এ?",
"No. resx is for fixed texts of the site. Data goes into the database: NameEn and NameBn, or a translation table.",
"না। resx হলো site-এর স্থায়ী লেখার জন্য। Data থাকবে database-এ: NameEn ও NameBn, বা translation table।",
{ n: 27, after: 12, lang: "csharp", check: r`from dotnet_lab import *
site(js="""
const all = async () => await p.innerText("h2") + " | " + await p.innerText("#day") + " | button: " + await p.innerText("#send");
await p.goto(u); say("first visit: " + await all()); await p.getByText("বাংলা").click(); say("after a click on বাংলা: " + await all());
await p.locator("#send").click(); say("sent empty: " + await p.innerText(".field-validation-error")); await p.locator("#Name").fill("সালমা"); await p.locator("#send").click(); say("with a name: " + await p.innerText("h2"));
await p.getByText("English").click(); say("back to English: " + await all());""")` }],
["Two people edit the same record · দুইজন একই record edit করছে",
"Salma and Rahim open the same customer. Salma saves. Then Rahim saves his old page and her work is lost, without any message. A version number in a hidden field finds this, and you show both values so he can decide.",
"Salma আর Rahim একই customer খুলেছে। Salma save করল। তারপর Rahim পুরোনো page save করলে Salma-র কাজ হারায়, কোনো message ছাড়াই। লুকানো field-এ version নম্বর এটা ধরে, আর দুটো মানই দেখালে সে ঠিক করতে পারে।",
"Two people fill the same paper register. Before you write, look if the line changed since you read it.",
"দুজন একই খাতায় লেখে। লেখার আগে দেখুন আপনি পড়ার পর লাইনটা বদলেছে কি না।",
r`using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddDbContext<Db>(o => o.UseSqlite("Data Source=bank.db"));
var app = builder.Build();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Db>(); db.Database.EnsureCreated();
    db.Add(new Customer { Name = "Karim", Phone = "01711000000" }); db.SaveChanges();
}
app.MapControllerRoute("default", "{controller=Customers}/{action=Edit}/{id=1}");
app.Run();

public class Customer { public int Id { get; set; } public string Name { get; set; } = ""; public string Phone { get; set; } = ""; public int Version { get; set; } = 1; }
public class Db(DbContextOptions<Db> o) : DbContext(o)
{
    public DbSet<Customer> Customers => Set<Customer>();
    protected override void OnModelCreating(ModelBuilder b) => b.Entity<Customer>().Property(c => c.Version).IsConcurrencyToken();
    // SQL Server:  public byte[] RowVersion { get; set; }  with  [Timestamp]  counts by itself
}
public class EditCustomer { public int Id { get; set; } public string Name { get; set; } = ""; public string Phone { get; set; } = ""; public int Version { get; set; } }

public class CustomersController(Db db) : Controller
{
    [HttpGet] public async Task<IActionResult> Edit(int id) =>
        await db.Customers.AsNoTracking().SingleOrDefaultAsync(c => c.Id == id) is { } c ? View(new EditCustomer { Id = c.Id, Name = c.Name, Phone = c.Phone, Version = c.Version }) : NotFound();

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(EditCustomer form)
    {
        var c = await db.Customers.FindAsync(form.Id);
        if (c is null) return NotFound();
        db.Entry(c).Property(x => x.Version).OriginalValue = form.Version;           // the version the user SAW
        (c.Name, c.Phone, c.Version) = (form.Name, form.Phone, form.Version + 1);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateConcurrencyException)
        {
            var now = await db.Customers.AsNoTracking().SingleAsync(x => x.Id == form.Id);
            if (now.Name != form.Name) ModelState.AddModelError("Name", "Now in the database: " + now.Name);
            if (now.Phone != form.Phone) ModelState.AddModelError("Phone", "Now in the database: " + now.Phone);
            ModelState.AddModelError("", "Somebody changed this customer. Press Save again to keep yours.");
            ModelState.Remove("Version");                                            // or the old number is shown again
            form.Version = now.Version;
            return View(form);
        }
        TempData["ok"] = "Saved";
        return RedirectToAction("Edit", new { form.Id });
    }
}
// === Views/Customers/Edit.cshtml
@model EditCustomer
<style>body{font:15px sans-serif;margin:16px} form>div{margin:10px 0} .field-validation-error,.validation-summary-errors{color:#b3261e}</style>
<p id="ok">@TempData["ok"]</p>
<form asp-action="Edit">
  <div asp-validation-summary="ModelOnly"></div>
  <input type="hidden" asp-for="Id" /> <input type="hidden" asp-for="Version" />
  <div><label asp-for="Name"></label> <input asp-for="Name" /> <span asp-validation-for="Name"></span></div>
  <div><label asp-for="Phone"></label> <input asp-for="Phone" /> <span asp-validation-for="Phone"></span></div>
  <button>Save</button>
</form>`,
"Locking the record when somebody opens it. He goes to lunch, and nobody can work for an hour.",
"কেউ খুললেই record lock করা। সে খেতে গেলে এক ঘণ্টা কেউ কাজ করতে পারে না।",
"Do I need this for every table?",
"সব table-এ কি এটা লাগবে?",
"No. For records that many people edit: customers, prices, limits. Not for a comment that only its owner changes.",
"না। যেগুলো অনেকে edit করে: customer, দাম, limit। শুধু মালিক বদলায় এমন comment-এ নয়।",
{ n: 28, after: 27, lang: "csharp", check: r`from dotnet_lab import *
site(js="""
const q = await p.context().newPage(); await p.goto(u); await q.goto(u); say("Salma and Rahim both open Karim");
await q.locator("#Phone").fill("01999000000"); await q.locator("button").click(); say("Salma changes the phone: " + await q.innerText("#ok"));
await p.locator("#Name").fill("Karim Uddin"); await p.locator("button").click(); say("Rahim changes the name: " + (await p.innerText(".validation-summary-errors")).trim()); say("under Phone: " + await p.innerText(".field-validation-error[data-valmsg-for=Phone]")); await shot();
await p.locator("#Phone").fill("01999000000"); await p.locator("button").click(); say("he takes her phone and saves: " + await p.innerText("#ok") + ", " + await p.inputValue("#Name") + ", " + await p.inputValue("#Phone"));""", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["An invoice with many lines in one form · এক form-এ অনেক লাইনের invoice",
"Order, invoice, salary sheet: one head and many lines, and the user adds lines while he types. The trick is the names. Inputs called Lines[0].Name, Lines[1].Name become a List in C#. JavaScript only copies an empty line from a <template>.",
"Order, invoice, বেতনের sheet: এক মাথা, অনেক লাইন, আর user লিখতে লিখতে লাইন যোগ করে। কৌশল হলো নামে। Lines[0].Name, Lines[1].Name নামের input C#-এ List হয়। JavaScript শুধু <template> থেকে খালি লাইন copy করে।",
"A shop memo: the name of the customer on top, then as many lines as he buys.",
"দোকানের memo: উপরে ক্রেতার নাম, নিচে যত জিনিস তত লাইন।",
"using System.ComponentModel.DataAnnotations;\nusing Microsoft.AspNetCore.Mvc;\nusing Microsoft.EntityFrameworkCore;\n\nvar builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddControllersWithViews().AddViewOptions(o =>\n    o.HtmlHelperOptions.FormInputRenderMode = Microsoft.AspNetCore.Mvc.Rendering.FormInputRenderMode.AlwaysUseCurrentCulture);      // no extra hidden inputs beside the numbers\nbuilder.Services.AddDbContext<ShopDb>(o => o.UseSqlite(\"Data Source=shop.db\"));\nvar app = builder.Build();\nusing (var scope = app.Services.CreateScope()) scope.ServiceProvider.GetRequiredService<ShopDb>().Database.EnsureCreated();\napp.UseStaticFiles();\napp.MapControllerRoute(\"default\", \"{controller=Invoices}/{action=Create}/{id?}\");\napp.Run();\n\npublic class Invoice { public int Id { get; set; } public required string Customer { get; set; } public int Total { get; set; } public List<InvoiceLine> Lines { get; set; } = []; }\npublic class InvoiceLine { public int Id { get; set; } public required string Product { get; set; } public int Quantity { get; set; } public int Price { get; set; } }\npublic class ShopDb(DbContextOptions<ShopDb> o) : DbContext(o) { public DbSet<Invoice> Invoices => Set<Invoice>(); }\n\npublic class InvoiceForm\n{\n    [Required] public string? Customer { get; set; }\n    [MinLength(1, ErrorMessage = \"Add at least one line\")] public List<LineForm> Lines { get; set; } = [];\n}\npublic class LineForm\n{\n    [Required(ErrorMessage = \"What?\")] public string? Product { get; set; }\n    [Range(1, 1000, ErrorMessage = \"1 to 1000\")] public int Quantity { get; set; } = 1;\n    [Range(1, 1_000_000, ErrorMessage = \"Price?\")] public int Price { get; set; }\n}\n\n[AutoValidateAntiforgeryToken]\npublic class InvoicesController(ShopDb db) : Controller\n{\n    [HttpGet] public IActionResult Create() => View(new InvoiceForm { Lines = [new()] });\n    [HttpPost] public async Task<IActionResult> Create(InvoiceForm form)\n    {\n        if (!ModelState.IsValid) return View(form);\n        var invoice = new Invoice { Customer = form.Customer!, Lines = form.Lines.ConvertAll(l => new InvoiceLine { Product = l.Product!, Quantity = l.Quantity, Price = l.Price }) };\n        invoice.Total = invoice.Lines.Sum(l => l.Quantity * l.Price);            // the server adds it up, never the browser\n        db.Add(invoice);\n        await db.SaveChangesAsync();                                             // head and lines together\n        return RedirectToAction(\"Show\", new { invoice.Id });\n    }\n    public async Task<IActionResult> Show(int id) => await db.Invoices.Include(i => i.Lines).SingleOrDefaultAsync(i => i.Id == id) is { } i\n        ? Content($\"Invoice {i.Id}, {i.Customer}: {string.Join(\", \", i.Lines.Select(l => $\"{l.Quantity} x {l.Product}\"))}. Total {i.Total}\") : NotFound();\n}\n// === Views/Invoices/_Line.cshtml\n@model LineForm\n<div class=\"line\">\n  <input asp-for=\"Product\" placeholder=\"Product\" /> <input asp-for=\"Quantity\" aria-label=\"Quantity\" /> <input asp-for=\"Price\" placeholder=\"Price\" aria-label=\"Price\" />\n  <button type=\"button\" class=\"remove\" aria-label=\"Remove line\">x</button>\n  <span asp-validation-for=\"Product\"></span> <span asp-validation-for=\"Quantity\"></span> <span asp-validation-for=\"Price\"></span>\n</div>\n// === Views/Invoices/Create.cshtml\n@model InvoiceForm\n<style>body{font:15px sans-serif;margin:16px} .line{margin:8px 0} .line input{width:90px} .field-validation-error{color:#b3261e;font-size:13px}</style>\n<h3>New invoice</h3>\n<form asp-action=\"Create\" id=\"invoice\">\n  <input asp-for=\"Customer\" placeholder=\"Customer\" /> <span asp-validation-for=\"Customer\"></span>\n  <div id=\"lines\">@for (int i = 0; i < Model.Lines.Count; i++) { <partial name=\"_Line\" for=\"Lines[i]\" /> }</div>\n  <span asp-validation-for=\"Lines\"></span>\n  <p><button type=\"button\" id=\"add\">+ line</button> Total: <b id=\"total\">0</b></p>\n  <button>Save</button>\n</form>\n<template id=\"empty\">@{ var blank = new InvoiceForm { Lines = [new()] }; }<partial name=\"_Line\" for=\"@blank.Lines[0]\" /></template>\n<script src=\"/invoice.js\"></script>\n// === wwwroot/invoice.js\nconst lines = document.getElementById(\"lines\"), empty = document.getElementById(\"empty\");\n\nfunction tidy() {                                                    // after each change: right numbers, right total\n  let total = 0;\n  [...lines.children].forEach((line, i) => {\n    const [product, quantity, price] = line.querySelectorAll(\"input\");\n    product.name = `Lines[${i}].Product`; quantity.name = `Lines[${i}].Quantity`; price.name = `Lines[${i}].Price`;\n    total += (+quantity.value || 0) * (+price.value || 0);\n  });\n  document.getElementById(\"total\").textContent = total.toLocaleString(\"en-IN\");\n}\ndocument.getElementById(\"add\").onclick = () => { lines.append(empty.content.cloneNode(true)); tidy(); lines.lastElementChild.querySelector(\"input\").focus(); };\nlines.addEventListener(\"click\", (e) => { if (e.target.matches(\".remove\")) { e.target.closest(\".line\").remove(); tidy(); } });\nlines.addEventListener(\"input\", tidy);\ntidy();",
"Making the HTML of a line again in JavaScript as text. Then every change must be made in two places.",
"JavaScript-এ লেখা হিসেবে লাইনের HTML আবার বানানো। তখন প্রতিটা বদল দুই জায়গায় করতে হয়।",
"In a real shop, does the price come from the form?",
"আসল দোকানে দাম কি form থেকে আসে?",
"No. Send only the product id and the quantity, and read the price from the database.",
"না। শুধু product id ও quantity পাঠান, দাম database থেকে পড়ুন।",
{ n: 29, after: 28, lang: "csharp", check: r`from dotnet_lab import *
site(js="""
const row = async (i, a, q, c) => { const x = p.locator(".line").nth(i).locator("input"); await x.nth(0).fill(a); await x.nth(1).fill(q); await x.nth(2).fill(c); };
await p.goto(u); await p.getByPlaceholder("Customer").fill("Rahim"); await row(0, "Pen", "10", "15"); await p.getByText("+ line").click(); await row(1, "Mistake", "1", "1"); await p.getByText("+ line").click(); await row(2, "Bag", "2", "900");
say("total while typing: " + await p.innerText("#total")); await p.getByLabel("Remove line").nth(1).click(); say("after removing line 2: " + await p.innerText("#total"));
say("names: " + (await p.locator(".line input:first-child").evaluateAll(x => x.map(i => i.name))).join(", ")); await p.getByText("+ line").click(); await p.getByText("Save").click();
say("one line is empty: " + (await p.locator(".field-validation-error").allInnerTexts()).join(" | ")); say("the good lines are still there: " + await p.locator(".line input").nth(3).inputValue()); await shot();
await p.getByLabel("Remove line").nth(2).click(); await p.getByText("Save").click(); await p.waitForURL("**/Show/**"); say(await p.innerText("body"));""", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
  ],
  job: [
["Error pages and going live with an MVC site · Error page, আর MVC site live করা",
"A user should never see a yellow page with code. Make one friendly page for crashes and one for 404. Give a number that the user can tell you, and find it in the log. Then follow the small list before you go live.",
"User যেন কখনো code-ভরা error page না দেখে। Crash-এর জন্য একটা সুন্দর page আর 404-এর জন্য একটা বানান। একটা নম্বর দিন যা user আপনাকে বলতে পারে, আর log-এ খুঁজে পান। তারপর live-এর আগে ছোট তালিকাটা মানুন।",
"A shop with a power cut puts a sign on the door: 'back in ten minutes', and not the wiring plan.",
"বিদ্যুৎ গেলে দোকানের দরজায় লেখা থাকে 'দশ মিনিটে আসছি', তারের নকশা নয়।",
r`using System.Diagnostics;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
if (app.Environment.IsDevelopment()) app.UseDeveloperExceptionPage();        // all details, only on your computer
else
{
    app.UseExceptionHandler("/oops");                                        // a crash: run this page instead
    app.UseHsts();
}
app.UseStatusCodePagesWithReExecute("/oops/{0}");                            // empty 404, 403...: this page, and the status stays 404
app.MapDefaultControllerRoute();
app.Run();

public class HomeController : Controller
{
    public IActionResult Index() => Content("home");
    public IActionResult Crash() => throw new InvalidOperationException("connection string: Server=10.0.0.5;Password=...");
    public IActionResult Lost() => NotFound();
}
public class OopsController(ILogger<OopsController> log) : Controller
{
    [Route("oops/{code:int?}"), ResponseCache(NoStore = true)]               // answers GET and POST: the crash may come from a form
    public IActionResult Index(int? code)
    {
        string number = Activity.Current?.TraceId.ToString()[..8] ?? HttpContext.TraceIdentifier;
        if (HttpContext.Features.Get<IExceptionHandlerPathFeature>() is { } crash)
            log.LogError("Crash {Number} at {Path}: {Reason}", number, crash.Path, crash.Error.GetType().Name);      // .NET logs the whole error itself
        return View((code ?? 500, number));
    }
}
// === Views/Oops/Index.cshtml
@model (int Code, string Number)
<h1>@(Model.Code switch { 404 => "This page is not here", 403 => "You may not open this page", _ => "Something went wrong" })</h1>
<p>@(Model.Code == 404 ? "Maybe the address has a mistake." : "We know about it. Please try again in a few minutes.")</p>
@if (Model.Code >= 500) { <p>Tell us this number: <b>@Model.Number</b></p> }
<a href="/">Go to the first page</a>
@*
   BEFORE AN MVC SITE GOES LIVE
   [ ] ASPNETCORE_ENVIRONMENT is Production       [ ] HTTPS works, HTTP goes to HTTPS
   [ ] try a wrong address and a crash            [ ] cookies: HttpOnly, Secure, SameSite
   [ ] every POST has the token                   [ ] login locks after wrong tries
   [ ] AddDataProtection().PersistKeysTo...       without it everybody is logged out after each update, or with 2 servers
   [ ] session and cache in Redis for 2 servers   [ ] files are not saved on the disk of the server
   [ ] css and js with asp-append-version         [ ] pages work on a phone and with the keyboard
   [ ] a backup that was tried once               [ ] an old version you can go back to in one minute
*@`,
"An error page that uses the normal layout with a database call in it. The database is down, so the error page crashes too.",
"Database call আছে এমন সাধারণ layout দিয়ে error page। Database বন্ধ, তাই error page-ও crash করে।",
"Should an API call get this HTML page?",
"API call কি এই HTML page পাবে?",
"No, give ProblemDetails there. Use app.UseWhen with the path /api to choose.",
"না, সেখানে ProblemDetails দিন। /api path দেখে বাছতে app.UseWhen ব্যবহার করুন।",
{ n: 30, after: 15, lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s -w ' (%{http_code})' 127.0.0.1:5000/"; g = " | sed -E 's/<b>[0-9a-f]{8}/<b>1a2b3c4d/' | grep -v '^\\s*$'"
site("GET /Home/Crash #! " + c + "Home/Crash" + g, "GET /Home/Lost #! " + c + "Home/Lost" + g, "GET /no/such/page/at/all #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/no/such/page/at/all", settings={"Logging__LogLevel__Default": "None"})
web("in Development you see everything: GET /Home/Crash | head -1 #! curl -s 127.0.0.1:5000/Home/Crash | head -1", environment="Development")` }],
  ],
};
