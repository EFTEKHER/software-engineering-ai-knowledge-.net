const r = String.raw;
// Made by scripts/add-lessons.py. Every lesson with a check runs on .NET 10 (scripts/dotnet_lab.py).
export default {
  basic: [
["Course map: every topic and where it is · Course-এর map: সব topic আর তা কোথায়",
"A full ASP.NET Core course has about 30 parts. This page lists them all, in the order to learn them, and says which section of this site teaches each part. Go from top to bottom. Do not skip the first ten.",
"পুরো ASP.NET Core course-এ প্রায় 30টা অংশ। এই পাতায় সব আছে, শেখার ক্রমে, আর এই site-এর কোন section-এ শেখানো হয় তা লেখা। উপর থেকে নিচে যান। প্রথম দশটা বাদ দেবেন না।",
"A metro map. You see the whole line before you get on the train.",
"Metro-র map। Train-এ ওঠার আগে পুরো লাইনটা দেখেন।",
r`THIS = this section    MVC, API, MIDDLEWARE... = the section with that name

BEGINNER
  1 What is ASP.NET Core, old and new      THIS 2
  2 Setup, Kestrel, launchSettings         THIS 3
  3 HTTP: request, response, status codes  THIS 4,  API "Why do we need an API?", "Postman"
  4 Middleware: Run, Use, order, UseWhen   MIDDLEWARE, all of it
  5 Routing, constraints, static files     THIS 5, 6,  MVC "Routes and areas"
  6 Controllers and all results            THIS 7
  7 Model binding, validation              THIS 10, 11,  API "Where does each value come from?",  MVC "Your own validation rules"
  8 Razor, layout, partial, components     MVC "Razor in one page", "Layout...",  THIS 12
  9 C# you need, LINQ                      THIS 8, 9,  C# section

INTERMEDIATE
 10 Configuration, environments, secrets   THIS 13,  API "Options pattern"
 11 SOLID and dependency inversion         THIS 14, 15,  API "DI lifetimes"
 12 HttpClient                             API "Call another company"
 13 Entity Framework Core                  THIS 16, 17, 18,  API "EF Core in a Web API"
 14 Repository, unit of work               THIS 19, 20
 15 CRUD, search, sort, pages              MVC "A table with search, sort and pages", "A form with checks"
 16 Tag helpers, checks in the browser     MVC "Your own tag helper",  THIS 26

ADVANCED
 17 Unit tests, Moq, AutoFixture           THIS 22,  TESTING
 18 Logging, Serilog, Seq                  THIS 24,  API "Logs, health and metrics"
 19 Filters, all kinds                     MVC "Filters",  THIS 23
 20 Errors                                 MIDDLEWARE "Catch every error",  API "Status codes and one place for errors"
 21 PDF, CSV, Excel                        THIS 25
 22 Clean architecture                     ARCHITECTURE,  API "Set up clean architecture"
 23 Identity, roles, policies, CSRF        MVC "ASP.NET Core Identity", "Four attacks",  API "Roles and policies"
 24 Web API with JWT, refresh tokens       THIS 27,  API "Register, login and JWT", "Refresh tokens"
 25 OpenAPI, versions                      THIS 28,  API "Versions"
 26 Angular and CORS                       THIS 29,  ANGULAR,  API "Guard the door"
 27 Minimal API, endpoint filters          API "Minimal APIs that stay tidy",  THIS 23

JOB READY
 28 A real project, five steps             THIS 33 to 37
 29 Practical tests, level 1 and 2         THIS 38, 39
 30 Interview questions                    THIS 40,  API and MVC have their own lists

A GOOD PLAN: one lesson a day. Read, type the code yourself, break it, repair it. 40 days for this section.`,
"Jumping to JWT and microservices in week one. Without HTTP, DI and async you copy code you cannot repair.",
"প্রথম সপ্তাহেই JWT আর microservice-এ লাফ। HTTP, DI ও async ছাড়া এমন code copy করবেন যা ঠিক করতে পারবেন না।",
"I only want Web API. What can I leave out?",
"শুধু Web API চাই। কী বাদ দেওয়া যায়?",
"Parts 8 and 16, the pages. All the rest is the same for MVC and Web API.",
"8 আর 16 নম্বর, মানে page-এর অংশ। বাকি সব MVC ও Web API-তে একই।",
{ lang: "text" }],
["WebForms, MVC, ASP.NET Core, and what .NET 10 brings · WebForms, MVC, ASP.NET Core, আর .NET 10-এ নতুন কী",
"Microsoft made three web tools. WebForms (2002) hid the web behind buttons. ASP.NET MVC (2009) was clean but only for Windows. ASP.NET Core (2016) is new from the ground: fast, open, for Windows, Linux and Mac. .NET 10 is its long-support version now.",
"Microsoft তিনটা web tool বানিয়েছে। WebForms (2002) button-এর আড়ালে web লুকিয়ে রাখত। ASP.NET MVC (2009) পরিষ্কার, কিন্তু শুধু Windows-এ। ASP.NET Core (2016) একদম নতুন করে বানানো: দ্রুত, open source, Windows, Linux ও Mac-এ চলে। .NET 10 এখন তার লম্বা support-এর version।",
"Three buses of one company: the old one, the better one that runs only in one city, and the new electric one that goes everywhere.",
"এক company-র তিন bus: পুরোনো, একটু ভালো কিন্তু এক শহরের, আর নতুন electric bus যা সব জায়গায় যায়।",
r`                 WebForms          ASP.NET MVC 5        ASP.NET Core
 born            2002              2009                 2016, now version 10
 runs on         Windows, IIS      Windows, IIS         Windows, Linux, Mac, Docker
 page            .aspx + events    controller + Razor   controller + Razor, Razor Pages, Blazor, API
 state           ViewState, heavy  none                 none
 DI              no                add a library        built in
 settings        Web.config        Web.config           appsettings.json, environment variables
 middleware      HTTP modules      HTTP modules         a simple list in Program.cs
 speed           slow              middle               very fast
 new project?    never             never                yes

VERSIONS: an even number = LTS, 3 years of support.   .NET 8 (2023)   .NET 10 (November 2025)
          an odd number  = STS, 2 years of support.   .NET 9 (2024)

NEW THINGS YOU WILL USE IN 10                                      SEEN IN
 AddValidation()          [Required] works in minimal APIs         API "Minimal APIs that stay tidy"
 TypedResults.ServerSentEvents   live news with one line           API "Stream"
 OpenAPI 3.1              built in, also as YAML                   THIS 28
 JsonPatch with System.Text.Json  no Newtonsoft any more           API "PATCH"
 C# 14  field             a property with a check, no extra variable
 C# 14  extension blocks  extension properties                     THIS 8
 C# 14  a?.B = 5          set only when a is not null
 EF Core 10               LeftJoin, named query filters            THIS 17
 dotnet run app.cs        one file, no project

MOVING AN OLD APP
 1 write tests for the old one   2 move the class libraries to .NET first   3 put YARP in front
 4 move page after page          5 switch the old one off when nobody uses it`,
"Learning from a video of 2017 with Startup.cs and wondering why it looks different. Since .NET 6 everything is in Program.cs. The ideas are the same.",
"2017-র Startup.cs-ওয়ালা video দেখে অবাক হওয়া। .NET 6 থেকে সব Program.cs-এ। ধারণা একই।",
"Is Blazor better than MVC?",
"Blazor কি MVC-র চেয়ে ভালো?",
"Different. Blazor writes live pages in C# in place of JavaScript. For normal office pages and for jobs, MVC and Web API are asked more.",
"আলাদা। Blazor-এ JavaScript-এর বদলে C#-এ live page লেখা যায়। সাধারণ অফিসের page আর চাকরিতে MVC ও Web API বেশি চায়।",
{ lang: "text" }],
["First app, Kestrel and launchSettings · প্রথম app, Kestrel ও launchSettings",
"Install the .NET 10 SDK, type three commands, and a website runs on your computer. The web server inside is called Kestrel. In real life Nginx or IIS often stands in front of it. launchSettings.json is only for your computer.",
".NET 10 SDK বসান, তিনটা command লিখুন, আপনার computer-এ website চলবে। ভেতরের web server-এর নাম Kestrel। বাস্তবে প্রায়ই তার সামনে Nginx বা IIS থাকে। launchSettings.json শুধু আপনার computer-এর জন্য।",
"Kestrel is the cook. Nginx or IIS is the man at the gate who sends guests to the cook.",
"Kestrel রাঁধুনি। Nginx বা IIS গেটের লোক, যে অতিথিকে রাঁধুনির কাছে পাঠায়।",
r`// 1. install: https://dotnet.microsoft.com        check: dotnet --version
// 2. editor:  Visual Studio (Windows) or VS Code + "C# Dev Kit" (all systems)
// 3. type:    dotnet new web -o Hello
//             cd Hello
//             dotnet watch                         starts again by itself after each change
var builder = WebApplication.CreateBuilder(args);              // settings, logging, DI, Kestrel

builder.WebHost.ConfigureKestrel(o =>
{
    o.Limits.MaxRequestBodySize = 10 * 1024 * 1024;            // 10 MB, then 413
    o.AddServerHeader = false;                                 // do not tell the world what we use
});

var app = builder.Build();                                     // from here: the pipeline

app.MapGet("/", (HttpContext http, IWebHostEnvironment env) =>
    $"Hello! Server: {(http.Request.Host)}, environment: {env.EnvironmentName}, .NET {Environment.Version.Major}");

app.MapPost("/upload", async (HttpRequest request) =>          // reads the body and counts the letters
{
    using var reader = new StreamReader(request.Body);
    return (await reader.ReadToEndAsync()).Length;
});

app.Run();                                                     // waits for requests. Ctrl+C stops it

/*  Properties/launchSettings.json      read by "dotnet run" and Visual Studio, never on the server
{
  "profiles": {
    "http": {
      "commandName": "Project",                                          run with Kestrel
      "applicationUrl": "http://localhost:5000",
      "launchBrowser": true,
      "environmentVariables": { "ASPNETCORE_ENVIRONMENT": "Development" }
    },
    "IIS Express": { "commandName": "IISExpress" }                       Windows only
  }
}

    THE SERVERS
    Kestrel        inside every app, all systems, very fast
    IIS            Windows Server. The app runs inside it (in-process) and it starts the app again
    Nginx, Apache  Linux, in front of Kestrel: HTTPS, many sites on one machine
    IIS Express    a small IIS, only for development                                             */`,
"Changing the port in launchSettings and expecting it on the server. There use the variable ASPNETCORE_URLS or ASPNETCORE_HTTP_PORTS.",
"launchSettings-এ port বদলে server-এ তা আশা করা। সেখানে ASPNETCORE_URLS বা ASPNETCORE_HTTP_PORTS variable দিন।",
"Can Kestrel stand alone on the internet?",
"Kestrel কি একা internet-এ দাঁড়াতে পারে?",
"Yes, it is safe enough today. A proxy in front is still nice for certificates, many sites and load balancing.",
"হ্যাঁ, এখন যথেষ্ট নিরাপদ। তবু certificate, অনেক site ও load balancing-এর জন্য সামনে proxy ভালো।",
{ lang: "csharp", check: r`from dotnet_lab import *
site("curl -i localhost:5000 #! curl -si 127.0.0.1:5000/ | grep -v Date", "POST /upload with 5 letters #! curl -s 127.0.0.1:5000/upload -d hello", "POST /upload with 11 MB #! head -c 11000000 /dev/zero | curl -s -o /dev/null -w '(%{http_code})' -H 'Expect:' --data-binary @- 127.0.0.1:5000/upload; true")` }],
["HTTP by hand: read a request, write a response · হাতে HTTP: request পড়া, response লেখা",
"Every web tool is built on one simple text: a first line, headers, an empty line, a body. Here we read it and write it by hand with HttpContext. After this lesson controllers are no magic any more.",
"সব web tool দাঁড়িয়ে আছে এক সহজ লেখার উপর: প্রথম লাইন, header, ফাঁকা লাইন, body। এখানে HttpContext দিয়ে হাতে পড়ি ও লিখি। এই lesson-এর পর controller আর জাদু লাগবে না।",
"A letter: who it is for, some notes on the envelope, and the paper inside.",
"চিঠি: কার জন্য, খামের উপরে কিছু কথা, আর ভেতরে কাগজ।",
r`using Microsoft.Extensions.Primitives;

var app = WebApplication.Create(args);

app.Run(async (HttpContext http) =>                          // one function gets every request
{
    HttpRequest req = http.Request;
    HttpResponse res = http.Response;

    if (req.Path == "/show")                                 // print what came in
    {
        await res.WriteAsync($"method:  {req.Method}\npath:    {req.Path}\nquery:   {req.QueryString}\nagent:   {req.Headers.UserAgent}\n");
        return;
    }
    if (req.Path == "/calc" && req.Method == "GET")          // a small calculator: /calc?a=5&b=3&op=add
    {
        if (!int.TryParse(req.Query["a"], out int a) | !int.TryParse(req.Query["b"], out int b))
        {
            res.StatusCode = StatusCodes.Status400BadRequest;            // the status must come BEFORE the body
            await res.WriteAsync("a and b must be numbers");
            return;
        }
        int? answer = (string?)req.Query["op"] switch { "add" => a + b, "sub" => a - b, "mul" => a * b, _ => null };
        if (answer is null) { res.StatusCode = 400; await res.WriteAsync("op is add, sub or mul"); return; }
        res.ContentType = "text/html; charset=utf-8";                    // tells the browser how to read the body
        res.Headers["X-Lesson"] = "http";                                // your own header
        await res.WriteAsync($"<h1>{answer}</h1>");
        return;
    }
    if (req.Path == "/login" && req.Method == "POST")        // a POST carries data in the body
    {
        using var reader = new StreamReader(req.Body);
        string body = await reader.ReadToEndAsync();                     // email=a@b.com&password=123
        Dictionary<string, StringValues> form = Microsoft.AspNetCore.WebUtilities.QueryHelpers.ParseQuery(body);
        await res.WriteAsync(form.TryGetValue("email", out var email) ? $"hello {email}" : "no email");
        return;
    }
    res.StatusCode = 404;
    await res.WriteAsync("nothing here");
});
app.Run();

/*  GET                                     POST
    asks                                    sends
    data in the address, all can see it     data in the body
    can be saved as a link, can be cached   cannot
    never change data with it               for new things, login, files

    STATUS CODES   1xx wait   2xx good   3xx go there   4xx your mistake   5xx our mistake          */`,
"Printing text from the query straight into HTML. In MVC Razor makes it safe. By hand you must use HtmlEncoder.",
"Query-র লেখা সরাসরি HTML-এ দেখানো। MVC-তে Razor নিরাপদ করে। হাতে লিখলে HtmlEncoder লাগবে।",
"Is a POST secret because the data is in the body?",
"Data body-তে থাকলে POST কি গোপন?",
"No. Without HTTPS everybody on the way can read it. HTTPS hides the body and the path. Only the name of the site stays visible.",
"না। HTTPS ছাড়া পথে সবাই পড়তে পারে। HTTPS body ও path লুকায়। শুধু site-এর নামটা দেখা যায়।",
{ lang: "csharp", check: r`from dotnet_lab import *
site("curl 'localhost:5000/show?x=1' #! curl -s -A my-phone '127.0.0.1:5000/show?x=1'", "curl -i '/calc?a=5&b=3&op=add' #! curl -si '127.0.0.1:5000/calc?a=5&b=3&op=add' | grep -vE 'Date|Server|Transfer'", "/calc?a=five&b=3 #! curl -s -w ' (%{http_code})' '127.0.0.1:5000/calc?a=five&b=3'", "POST /login email=a@b.com #! curl -s 127.0.0.1:5000/login -d 'email=a@b.com&password=123'", "/other #! curl -s -w ' (%{http_code})' 127.0.0.1:5000/other")` }],
["Routing: parameters, rules, and who wins · Routing: parameter, নিয়ম, আর কে জেতে",
"Routing connects an address to your code. A parameter {id} is a hole in the address. A rule after : says what fits into it. You can also write your own rule. When two addresses fit, the more exact one wins.",
"Routing address-কে code-এর সঙ্গে জোড়ে। Parameter {id} হলো address-এর ফাঁকা ঘর। : এর পরের নিয়ম বলে কী বসবে। নিজের নিয়মও লেখা যায়। দুটো address মিললে যেটা বেশি নির্দিষ্ট সেটা জেতে।",
"A postman: 'House 5' beats 'any house', and 'the third floor' must be a number.",
"ডাকপিয়ন: 'যেকোনো বাড়ি'-র চেয়ে '5 নম্বর বাড়ি' আগে, আর তলা অবশ্যই সংখ্যা।",
r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRouting(o => o.ConstraintMap.Add("month", typeof(MonthRule)));        // give your rule a name
var app = builder.Build();

app.MapGet("/files/{name}.{ext}", (string name, string ext) => $"file {name}, type {ext}");       // two holes
app.MapGet("/staff/{name=nobody}", (string name) => $"staff: {name}");                            // a default value
app.MapGet("/products/{id?}", (int? id) => id is null ? "all products" : $"product {id}");        // may be missing

// RULES
app.MapGet("/orders/{id:int:min(1)}", (int id) => $"order {id}");
app.MapGet("/bill/{day:datetime}", (DateTime day) => $"bill of {day:dd MMM yyyy}");
app.MapGet("/city/{id:guid}", (Guid id) => "city by guid");
app.MapGet("/user/{name:alpha:length(3,8)}", (string name) => $"user {name}");
app.MapGet("/code/{code:regex(^[A-Z]{{2}}\\d{{3}}$)}", (string code) => $"code {code}");          // {{ }} means one { }
app.MapGet("/report/{year:int:range(2000,2100)}/{month:month}", (int year, string month) => $"report {month} {year}");

// WHO WINS? exact text > with a rule > a plain hole > catch-all. The order in the file does not matter
#pragma warning disable ASP0022                              // the compiler asks "are you sure?". Yes, we want to see who wins
app.MapGet("/shop/{**rest}", (string? rest) => $"catch-all: {rest}");
app.MapGet("/shop/{name}", (string name) => $"plain hole: {name}");
app.MapGet("/shop/{id:int}", (int id) => $"with a rule: {id}");
app.MapGet("/shop/today", () => "exact text");

app.MapFallback(() => Results.NotFound("no such page"));                                          // nothing fits
app.Run();

public class MonthRule : IRouteConstraint                                                         // your own rule
{
    static readonly HashSet<string> good = new(["jan", "apr", "jul", "oct"], StringComparer.OrdinalIgnoreCase);
    public bool Match(HttpContext? http, IRouter? route, string key, RouteValueDictionary values, RouteDirection direction) =>
        values.TryGetValue(key, out var value) && good.Contains(value?.ToString() ?? "");
}`,
"Two addresses that are equally exact, like /a/{x} and /a/{y}. The app starts fine, but the first visitor gets 'AmbiguousMatchException'.",
"সমান নির্দিষ্ট দুটো address, যেমন /a/{x} আর /a/{y}। App চালু হয়, কিন্তু প্রথম visitor পায় 'AmbiguousMatchException'।",
"Where do I see all addresses of my app?",
"আমার app-এর সব address কোথায় দেখব?",
"In the OpenAPI page, or in Development with app.MapGet(\"/routes\", (IEnumerable<EndpointDataSource> s) => ...).",
"OpenAPI page-এ, বা Development-এ app.MapGet(\"/routes\", (IEnumerable<EndpointDataSource> s) => ...) দিয়ে।",
{ lang: "csharp", check: r`from dotnet_lab import *
import shlex
paths = ["/files/bill.pdf", "/staff", "/products", "/products/7", "/orders/0", "/bill/2026-12-25", "/user/Al", "/code/AB123", "/report/2026/apr", "/report/2026/may", "/shop/today", "/shop/5", "/shop/pen", "/shop/a/b/c"]
site("ask 14 addresses #! " + "; ".join("printf '%-20s ' " + p + "; curl -s -w ' (%{http_code})\\n' 127.0.0.1:5000" + p for p in paths))` }],
["Static files: css, pictures, downloads · Static file: css, ছবি, download",
"A file in the folder wwwroot goes out as it is. No C# runs. MapStaticAssets is the new way: it makes small compressed copies while you build. UseStaticFiles is for folders that change while the app runs.",
"wwwroot folder-এর file যেমন আছে তেমনই যায়। কোনো C# চলে না। MapStaticAssets নতুন উপায়: build-এর সময় ছোট compressed copy বানায়। App চলার সময় বদলায় এমন folder-এর জন্য UseStaticFiles।",
"The free newspapers at the door. Anybody takes one, nobody asks the manager.",
"দরজায় রাখা ফ্রি পত্রিকা। যে কেউ নেয়, manager-কে জিজ্ঞেস করে না।",
r`using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);
// another name than wwwroot:  WebApplication.CreateBuilder(new WebApplicationOptions { WebRootPath = "public" })
var app = builder.Build();

app.UseDefaultFiles();                                       // "/" means /index.html. Must stand before UseStaticFiles
app.UseStaticFiles(new StaticFileOptions                     // the folder wwwroot
{
    OnPrepareResponse = c => c.Context.Response.Headers.CacheControl = "public,max-age=604800"      // the browser keeps it for 7 days
});

string photos = Path.Combine(app.Environment.ContentRootPath, "uploads");
app.UseStaticFiles(new StaticFileOptions                     // a second folder, under another address
{
    FileProvider = new PhysicalFileProvider(photos),
    RequestPath = "/photos"
});

app.MapGet("/api/hello", () => "from C#");
app.Run();

/*  NEW APPS                                        app.MapStaticAssets();   in place of the first UseStaticFiles
                                                    app.MapControllerRoute(...).WithStaticAssets();
    WHICH FILES ARE PUBLIC?
    wwwroot/logo.png           /logo.png            yes
    appsettings.json           nobody               no, it is outside wwwroot
    wwwroot/backup.sql         /backup.sql          YES. Never put such a thing there
    private bills              a controller with [Authorize] and PhysicalFile                       */
// === wwwroot/index.html
<h1>Welcome</h1><link rel="stylesheet" href="/site.css">
// === wwwroot/site.css
h1 { color: teal }
// === uploads/cat.txt
a cat picture`,
"UseStaticFiles after UseAuthorization with a closed-by-default rule. Then the css of the login page needs a login too.",
"সব বন্ধ রাখার নিয়মসহ UseAuthorization-এর পরে UseStaticFiles। তখন login page-এর css-এও login লাগে।",
"Is a CDN better?",
"CDN কি ভালো?",
"For many visitors in many countries, yes. The files lie near the user and your server rests.",
"অনেক দেশের অনেক visitor হলে হ্যাঁ। File user-এর কাছেই থাকে, আপনার server বিশ্রাম পায়।",
{ lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s -w ' (%{http_code}, %{content_type})' 127.0.0.1:5000"
site("GET / #! " + c + "/ | tr -d '\\n'", "GET /site.css #! " + c + "/site.css | tr -d '\\n'", "its cache header #! curl -sI 127.0.0.1:5000/site.css | grep Cache", "GET /photos/cat.txt #! " + c + "/photos/cat.txt | tr -d '\\n'", "GET /appsettings.json #! " + c + "/appsettings.json", "GET /../appsettings.json #! curl -s --path-as-is -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/../appsettings.json")` }],
["Controllers and every kind of answer · Controller আর সব ধরনের উত্তর",
"A controller is a class with methods called actions. An action returns an IActionResult: text, JSON, a file, a status code, or 'go to another page'. Each has a ready method, so you never build it by hand.",
"Controller হলো class, তার method-কে বলে action। Action ফেরত দেয় IActionResult: লেখা, JSON, file, status code, বা 'অন্য page-এ যান'। প্রতিটার জন্য তৈরি method আছে, হাতে বানাতে হয় না।",
"A shop assistant can hand you a paper, a box, say 'we have none', or send you to the next shop.",
"দোকানের লোক কাগজ দিতে পারে, বাক্স দিতে পারে, 'নেই' বলতে পারে, বা পাশের দোকানে পাঠাতে পারে।",
r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();                           // finds all controllers by itself
var app = builder.Build();
app.MapControllers();
app.Run();

public record Book(int Id, string Name);

// A class is a controller when its name ends with Controller, or it has [ApiController]
[Route("[controller]/[action]")]                             // /answers/text
public class AnswersController : ControllerBase              // ControllerBase: for APIs.   Controller: adds View() for pages
{
    // TEXT, JSON
    public IActionResult Text() => Content("<b>hello</b>", "text/html");
    public IActionResult Json() => Ok(new Book(1, "C#"));    // 200 and JSON

    // FILES
    public IActionResult Memory() => File("id,name\n1,Rahim"u8.ToArray(), "text/csv", "staff.csv");      // from bytes, with a file name
    public IActionResult Disk() => PhysicalFile(Path.GetFullPath("appsettings.json"), "text/plain");     // from a full path. Never for real settings!
    // File("/logo.png", "image/png")     a file inside wwwroot (VirtualFileResult)

    // STATUS CODES
    [Route("{id:int}")]
    public ActionResult<Book> Find(int id) => id switch      // ActionResult<Book>: a Book or an error, and OpenAPI knows the type
    {
        < 1 => BadRequest("id starts at 1"),                 // 400
        1 => new Book(1, "C#"),                              // 200
        99 => Unauthorized(),                                // 401
        _ => NotFound()                                      // 404
    };
    public IActionResult Teapot() => StatusCode(418, "I am a teapot");
    public IActionResult Problem1() => Problem("The printer is on fire", statusCode: 503);

    // GO THERE
    public IActionResult Old() => RedirectToAction("Json");                              // 302, this app
    public IActionResult Moved() => RedirectToActionPermanent("Json");                   // 301, for ever: browsers and Google remember it
    public IActionResult Inside(string to) => LocalRedirect(to);                         // only our own site, or it throws
    public IActionResult Outside() => Redirect("https://learn.microsoft.com");           // any site, but only one that you wrote

    [NonAction] public string Helper() => "not an address";  // public, but not an action
}`,
"Returning null and hoping for a 404. Ok(null) gives 204, an empty success. Write NotFound().",
"null ফেরত দিয়ে 404 আশা করা। Ok(null) দেয় 204, মানে খালি সফলতা। NotFound() লিখুন।",
"Do I need [HttpGet] on each action?",
"প্রতি action-এ কি [HttpGet] লাগবে?",
"In real projects yes. Without it the action also answers POST and DELETE. This lesson leaves it out only to be short.",
"আসল project-এ হ্যাঁ। না দিলে action POST ও DELETE-এও উত্তর দেয়। এই lesson ছোট রাখতে বাদ দেওয়া।",
{ lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s -w ' (%{http_code}, %{content_type})' 127.0.0.1:5000/answers/"; r = lambda x: "curl -si '127.0.0.1:5000/answers/" + x + "' | grep -E 'HTTP|Location' | tr -d '\\r' | paste -sd' '"
site("/answers/text #! " + c + "text", "/answers/json #! " + c + "json", "/answers/memory #! curl -si 127.0.0.1:5000/answers/memory | grep -E 'HTTP|Disposition|Rahim'", "/answers/find/0 #! " + c + "find/0", "/answers/find/1 #! " + c + "find/1", "/answers/find/7 #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/answers/find/7", "/answers/teapot #! " + c + "teapot", "/answers/problem1 #! " + c + "problem1 | sed -E 's/,.traceId.:.[^}]*//'", "/answers/old #! " + r("old"), "/answers/moved #! " + r("moved"), "/answers/helper #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/answers/helper")` }],
["C# you meet every day: extension, delegate, lambda, dictionary, interface · প্রতিদিনের C#: extension, delegate, lambda, dictionary, interface",
"Program.cs is full of these five things. builder.Services.AddControllers() is an extension method. app.MapGet(\"/\", () => \"hi\") takes a lambda. AddScoped<IShop, Shop>() uses an interface. Learn them once here.",
"Program.cs এই পাঁচ জিনিসে ভরা। builder.Services.AddControllers() হলো extension method। app.MapGet(\"/\", () => \"hi\") একটা lambda নেয়। AddScoped<IShop, Shop>() interface ব্যবহার করে। এখানে একবার শিখে নিন।",
"Five tools in one small box. You use them on every job.",
"ছোট বাক্সে পাঁচটা যন্ত্র। প্রতিটা কাজে লাগে।",
r`// 0. TOP-LEVEL STATEMENTS: no class, no Main. The compiler writes them for you

// 1. EXTENSION METHOD: a new method on a type that is not yours
Console.WriteLine("salma khatun".ToTitle());
Console.WriteLine(1250000m.Taka + ", rich: " + 1250000m.IsRich);        // C# 14: an extension property too

// 2. FROM DELEGATE TO LAMBDA: a variable that holds a method. Four ways to write the same
Check a = IsAdult;                                          // a named method
Check b = delegate (int age) { return age >= 18; };         // an anonymous method (old)
Check c = (int age) => { return age >= 18; };               // a lambda with a body
Func<int, bool> d = age => age >= 18;                       // short lambda, ready type. Use this one
Console.WriteLine($"{a(20)} {b(20)} {c(20)} {d(12)}");
static bool IsAdult(int age) => age >= 18;

// 3. DICTIONARY: find by key at once, no searching
var phones = new Dictionary<string, string> { ["Rahim"] = "01711", ["Salma"] = "01999" };
phones["Karim"] = "01555";                                  // add or change
Console.WriteLine(phones.TryGetValue("Mina", out var phone) ? phone : "Mina: not in the book");
foreach (var (name, number) in phones) Console.Write($"{name}={number} ");
Console.WriteLine();

// 4. OBJECTS THAT KNOW EACH OTHER
var it = new Department("IT");                              // one department...
it.Hire(new("Rahim", 50000)); it.Hire(new("Salma", 70000)); // ...has many people
Console.WriteLine($"{it.Staff[0].Name} works in {it.Staff[0].Department?.Name}, the team costs {it.Staff.Sum(s => s.Salary)}");

// 5. INTERFACE: a promise. The code below does not know which one it gets
ISender[] senders = [new Sms(), new Email()];
foreach (ISender s in senders) Console.WriteLine(s.Send("Your loan is ready"));

// 6. NULL: ? says "may be empty", and the compiler watches you
string? middle = null;
Console.WriteLine((middle?.Length ?? 0) + " letters");      // ?. stops at null, ?? gives another value

delegate bool Check(int age);
public static class TextTools
{
    public static string ToTitle(this string text) =>       // "this" makes it an extension
        string.Join(" ", text.Split(' ').Select(w => char.ToUpper(w[0]) + w[1..]));
    extension(decimal amount)                               // C# 14 extension block
    {
        public string Taka => $"{amount:N0} taka";
        public bool IsRich => amount > 1_000_000;
    }
}
public class Person(string name, int salary) { public string Name => name; public int Salary => salary; public Department? Department { get; set; } }
public class Department(string name)
{
    readonly List<Person> staff = [];
    public string Name => name;
    public IReadOnlyList<Person> Staff => staff;            // others may look, only Hire may add
    public void Hire(Person p) { p.Department = this; staff.Add(p); }
}
public interface ISender { string Send(string text); }
public class Sms : ISender { public string Send(string text) => "SMS: " + text; }
public class Email : ISender { public string Send(string text) => "Email: " + text; }`,
"Writing ! everywhere to silence null warnings. The ! only closes your eyes. Check for null, or make the type right.",
"null-এর warning থামাতে সব জায়গায় ! লেখা। ! শুধু চোখ বন্ধ করে। null যাচাই করুন, বা type ঠিক করুন।",
"Interface or abstract class?",
"Interface নাকি abstract class?",
"Interface for a promise that different classes keep. Abstract class when they also share real code and fields.",
"আলাদা class একই কথা রাখলে interface। তারা আসল code ও field-ও ভাগ করলে abstract class।",
{ lang: "csharp", check: r`from dotnet_lab import *
console()` }],
["LINQ: every operator you will use · LINQ: যত operator লাগবে",
"LINQ asks questions to a list: which ones, in what order, how many, what sum. The same words work on a List in memory and on a database table with EF Core. Learn First, Single and their OrDefault brothers well.",
"LINQ list-কে প্রশ্ন করে: কোনগুলো, কোন ক্রমে, কয়টা, মোট কত। একই শব্দ memory-র List আর EF Core-এর database table, দুটোতেই চলে। First, Single আর তাদের OrDefault ভাইদের ভালো করে শিখুন।",
"A clever assistant with a pile of cards: he picks, sorts, counts and makes groups.",
"কার্ডের স্তূপ নিয়ে চালাক সহকারী: বাছে, সাজায়, গোনে, দল বানায়।",
r`List<Sale> sales = [new(1, "Rahim", "Pen", 50), new(2, "Salma", "Bag", 900), new(3, "Rahim", "Bag", 900), new(4, "Karim", "Pen", 20), new(5, "Salma", "Khata", 120)];
List<Customer> customers = [new("Rahim", "Dhaka"), new("Salma", "Rajshahi"), new("Mina", "Khulna")];
void Show(string what, object? x) => Console.WriteLine($"{what,-22} {(x is System.Collections.IEnumerable e and not string ? string.Join(", ", e.Cast<object>()) : x ?? "null")}");

// CHOOSE AND SHAPE
Show("Where", sales.Where(s => s.Total > 100).Select(s => s.Id));
Show("Select", sales.Select(s => $"{s.Product}:{s.Total}"));
Show("Distinct", sales.Select(s => s.Product).Distinct());

// ORDER, PARTS
Show("OrderBy, ThenBy", sales.OrderByDescending(s => s.Total).ThenBy(s => s.Customer).Select(s => s.Customer));
Show("Skip, Take", sales.Skip(2).Take(2).Select(s => s.Id));

// ONE ITEM                        none found          more than one found
//   First                         throws              the first
//   FirstOrDefault                null                the first
//   Single                        throws              throws
//   SingleOrDefault               null                throws
//   Last, LastOrDefault           like First, from the end
//   ElementAt(1), ElementAtOrDefault(9)   by position
Show("First", sales.First(s => s.Product == "Bag").Id);
Show("FirstOrDefault", sales.FirstOrDefault(s => s.Product == "Car"));
Show("Last", sales.Last(s => s.Product == "Pen").Id);
Show("ElementAtOrDefault(9)", sales.ElementAtOrDefault(9));
try { sales.Single(s => s.Product == "Bag"); } catch (InvalidOperationException e) { Show("Single", e.Message); }

// NUMBERS, YES OR NO
Show("Sum, Average", $"{sales.Sum(s => s.Total)}, {sales.Average(s => s.Total)}");
Show("Min, Max, MaxBy", $"{sales.Min(s => s.Total)}, {sales.Max(s => s.Total)}, {sales.MaxBy(s => s.Total)!.Id}");
Show("Any, All, Count", $"{sales.Any(s => s.Total > 500)}, {sales.All(s => s.Total > 500)}, {sales.Count(s => s.Total > 500)}");

// GROUPS AND JOINS
Show("GroupBy", sales.GroupBy(s => s.Customer).Select(g => $"{g.Key} {g.Sum(s => s.Total)}"));
Show("CountBy", sales.CountBy(s => s.Product).Select(x => $"{x.Key} x{x.Value}"));
Show("Join", sales.Join(customers, s => s.Customer, c => c.Name, (s, c) => $"{s.Id}-{c.City}"));
Show("LeftJoin", customers.LeftJoin(sales, c => c.Name, s => s.Customer, (c, s) => $"{c.Name}:{s?.Total ?? 0}"));      // .NET 10

// LAZY: a question is not an answer yet
var big = sales.Where(s => s.Total > 800);
sales.Add(new(6, "Mina", "Bag", 900));
Show("asked after Add", big.Count());                         // the question runs now, so it sees the new sale
Show("ToLookup", sales.ToLookup(s => s.Product)["Bag"].Count() + " bags");

record Sale(int Id, string Customer, string Product, int Total);
record Customer(string Name, string City);`,
"if (list.Count() > 0) on a big query. It counts all. Any() stops at the first one.",
"বড় query-তে if (list.Count() > 0)। সব গোনে। Any() প্রথমটা পেলেই থামে।",
"Does LINQ on a database run in C#?",
"Database-এ LINQ কি C#-এ চলে?",
"No, EF Core turns it into SQL. If it cannot, it throws and does not load everything in secret.",
"না, EF Core তাকে SQL বানায়। না পারলে exception দেয়, লুকিয়ে সব load করে না।",
{ lang: "csharp", check: r`from dotnet_lab import *
console()` }],
  ],
  mid: [
["All validation attributes, ModelState and BindNever · সব validation attribute, ModelState ও BindNever",
"Put the rules on the model with small names in [ ]. .NET checks them before your action runs and writes every mistake into ModelState. With [ApiController] the 400 answer is made for you.",
"Model-এর উপর [ ] এর ভেতরে নিয়ম লিখুন। Action চলার আগেই .NET যাচাই করে আর সব ভুল ModelState-এ লেখে। [ApiController] থাকলে 400 উত্তর নিজে থেকেই তৈরি হয়।",
"The machine at the station gate checks the ticket, before you see the train.",
"Station-এর গেটের যন্ত্র ticket দেখে, train দেখার আগেই।",
r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.ModelBinding.Validation;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

public class LoanRequest
{
    [Required(ErrorMessage = "{0} is needed")]                              // {0} = the name of the field
    [StringLength(40, MinimumLength = 3, ErrorMessage = "{0}: {2} to {1} letters")]
    [Display(Name = "Full name")]           public string? Name { get; set; }
    [Required, EmailAddress]                public string? Email { get; set; }
    [Phone]                                 public string? Phone { get; set; }        // not required: empty is fine
    [RegularExpression(@"^\d{10}(\d{3})?(\d{4})?$", ErrorMessage = "NID has 10, 13 or 17 digits")] public string? Nid { get; set; }
    [Range(1000, 500_000)]                  public decimal Amount { get; set; }
    [AllowedValues("home", "car", "study")] public string Purpose { get; set; } = "home";
    [Url]                                   public string? Website { get; set; }
    [Required, MinLength(8)]                public string? Password { get; set; }
    [Compare(nameof(Password), ErrorMessage = "The passwords are different")] public string? Again { get; set; }
    [Length(1, 3)]                          public List<string> Papers { get; set; } = [];       // 1 to 3 items
    [CreditCard]                            public string? Card { get; set; }
    [BindNever]                             public string Status { get; set; } = "new";          // nobody can set it from outside
    [ValidateNever]                         public string? Note { get; set; }                    // skip the check
}

[Route("loans")]                                                            // no [ApiController] here, to see ModelState by hand
public class LoansController : ControllerBase
{
    [HttpPost]
    public IActionResult Create([FromForm] LoanRequest loan)
    {
        if (loan.Purpose == "car" && loan.Amount > 300_000)
            ModelState.AddModelError(nameof(loan.Amount), "A car loan is at most 300,000");       // a rule you write yourself

        if (!ModelState.IsValid)
            return BadRequest(ModelState.Where(x => x.Value!.Errors.Count > 0).ToDictionary(x => x.Key, x => x.Value!.Errors[0].ErrorMessage));
        return Ok(new { loan.Name, loan.Amount, loan.Status });
    }

    [HttpPost("short")]                                                     // [Bind]: take only these fields
    public IActionResult Short([FromForm, Bind("Name", "Email")] LoanRequest loan) => Ok(new { loan.Name, loan.Email, loan.Amount });
}`,
"Trusting [BindNever] with JSON. It works for forms and queries only. For a JSON body use a DTO without that field.",
"JSON-এ [BindNever]-এর উপর ভরসা। এটা শুধু form ও query-তে চলে। JSON body-তে ওই field ছাড়া DTO দিন।",
"[Required] on an int does nothing. Why?",
"int-এর উপর [Required] কিছু করে না কেন?",
"An int is never empty, it is 0. Write int? so that 'missing' becomes null.",
"int কখনো খালি নয়, 0 হয়। int? লিখুন, তাহলে 'না থাকা' null হবে।",
{ lang: "csharp", check: r`from dotnet_lab import *
P = "curl -s -w ' (%{http_code})' 127.0.0.1:5000/loans"
site("everything wrong #! " + P + " -d 'Name=Al&Email=abc&Phone=xx&Nid=12&Amount=5&Purpose=party&Website=abc&Password=biryani1&Again=other&Card=123' | sed 's/,\"/,\\n \"/g'", "a car loan of 400,000 #! " + P + " -d 'Name=Rahim&Email=a@b.com&Amount=400000&Purpose=car&Password=biryani1&Again=biryani1&Papers=nid'", "all good, and Status=approved is added #! " + P + " -d 'Name=Rahim&Email=a@b.com&Amount=5000&Password=biryani1&Again=biryani1&Papers=nid&Status=approved'", "POST /loans/short with an amount #! " + P + "/short -d 'Name=Rahim&Email=a@b.com&Amount=9000'")` }],
["Your own model binder and formatter · নিজের model binder ও formatter",
"Sometimes the data comes in a strange shape: '10,20' for a point on the map, or CSV in the body. A model binder turns strange text into your object. An input formatter does the same for a whole body.",
"কখনো data অদ্ভুত চেহারায় আসে: map-এর বিন্দু '10,20', বা body-তে CSV। Model binder অদ্ভুত লেখাকে আপনার object বানায়। Input formatter পুরো body-র জন্য একই কাজ করে।",
"A translator at the door. The guest speaks another language, and you hear your own.",
"দরজায় দোভাষী। অতিথি অন্য ভাষায় বলে, আপনি নিজের ভাষায় শোনেন।",
r`using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Formatters;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.ModelBinding.Binders;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers(o =>
{
    o.ModelBinderProviders.Insert(0, new PeriodProvider());          // first in the row, before the normal ones
    o.InputFormatters.Add(new CsvInput());
});
var app = builder.Build();
app.MapControllers();
app.Run();

// ---- 1. BINDER: "2026-01-01..2026-01-31" becomes a Period ----
public record Period(DateOnly From, DateOnly To) { public int Days => To.DayNumber - From.DayNumber + 1; }

public class PeriodBinder : IModelBinder
{
    public Task BindModelAsync(ModelBindingContext context)
    {
        string? text = context.ValueProvider.GetValue(context.ModelName).FirstValue;       // looks in route, query and form
        if (string.IsNullOrEmpty(text)) return Task.CompletedTask;                         // nothing there: leave it null

        string[] parts = text.Split("..");
        if (parts.Length == 2 && DateOnly.TryParse(parts[0], out var from) && DateOnly.TryParse(parts[1], out var to) && from <= to)
            context.Result = ModelBindingResult.Success(new Period(from, to));
        else
            context.ModelState.AddModelError(context.ModelName, "Write it like 2026-01-01..2026-01-31");
        return Task.CompletedTask;
    }
}
public class PeriodProvider : IModelBinderProvider                   // "who can read a Period?" - "I can"
{
    public IModelBinder? GetBinder(ModelBinderProviderContext context) =>
        context.Metadata.ModelType == typeof(Period) ? new BinderTypeModelBinder(typeof(PeriodBinder)) : null;
}

// ---- 2. FORMATTER: a CSV body becomes a list ----
public record Student(string Name, int Marks);
public class CsvInput : TextInputFormatter
{
    public CsvInput() { SupportedMediaTypes.Add("text/csv"); SupportedEncodings.Add(Encoding.UTF8); }
    protected override bool CanReadType(Type type) => type == typeof(List<Student>);
    public override async Task<InputFormatterResult> ReadRequestBodyAsync(InputFormatterContext context, Encoding encoding)
    {
        using var reader = new StreamReader(context.HttpContext.Request.Body, encoding);
        var list = new List<Student>();
        while (await reader.ReadLineAsync() is { } line)
            if (line.Split(',') is [var name, var marks] && int.TryParse(marks, out int n)) list.Add(new(name, n));
            else { context.ModelState.AddModelError("line", $"Bad line: {line}"); return await InputFormatterResult.FailureAsync(); }
        return await InputFormatterResult.SuccessAsync(list);
    }
}

[ApiController, Route("[controller]")]
public class SchoolController : ControllerBase
{
    [HttpGet("report")] public IActionResult Report([FromQuery] Period period) => Ok(new { period.From, period.To, period.Days });
    [HttpPost("students")] public IActionResult Import(List<Student> students) => Ok(new { count = students.Count, best = students.MaxBy(s => s.Marks) });

    // COLLECTIONS come without any extra work:  ?ids=1&ids=2     ?marks[math]=80&marks[bangla]=70
    [HttpGet("many")] public IActionResult Many([FromQuery] int[] ids, [FromQuery] Dictionary<string, int> marks) => Ok(new { ids, marks });
}`,
"Writing a binder for everything. In nine of ten cases a normal class with [FromQuery] is enough.",
"সবকিছুর জন্য binder লেখা। দশটার নয়টায় [FromQuery]-সহ সাধারণ class-ই যথেষ্ট।",
"Can the answer be CSV too?",
"উত্তরও কি CSV হতে পারে?",
"Yes, with an output formatter. See 'Content negotiation' in the Web API section.",
"হ্যাঁ, output formatter দিয়ে। Web API section-এ 'Content negotiation' দেখুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s -g -w ' (%{http_code})' '127.0.0.1:5000/school/"; e = " | sed -E 's/.*errors.:(.*),.traceId.*\\((.*)\\)/\\1 (\\2)/'"
site("GET /school/report?period=2026-01-01..2026-01-31 #! " + c + "report?period=2026-01-01..2026-01-31'", "GET /school/report?period=january #! " + c + "report?period=january'" + e, "POST a CSV body #! " + c.replace("curl", "printf 'Rahim,70\\nSalma,91' | curl", 1) + "students' -H 'Content-Type: text/csv' --data-binary @-", "the same body as JSON type #! " + c + "students' -H 'Content-Type: application/json' -d '[{\"name\":\"Mina\",\"marks\":55}]'", "POST a bad CSV line #! " + c + "students' -H 'Content-Type: text/csv' -d 'Rahim'" + e, "GET /school/many?ids=1&ids=2&marks[math]=80&marks[bangla]=70 #! " + c + "many?ids=1&ids=2&marks[math]=80&marks[bangla]=70'")` }],
["Nested layouts, sections, components with parameters · Layout-এর ভেতরে layout, section, parameter-সহ component",
"Many pages share a frame: that is the layout. A part of the site can have its own frame inside the big one: a nested layout. A view component is a small box with its own data, like 'last 3 loans', and it takes parameters.",
"অনেক page এক কাঠামো ভাগ করে: সেটাই layout। Site-এর এক অংশের নিজের কাঠামো থাকতে পারে বড়টার ভেতরে: nested layout। View component হলো নিজের data-সহ ছোট বাক্স, যেমন 'শেষ 3 loan', আর তা parameter নেয়।",
"A picture frame inside a bigger frame, and small stickers you can put anywhere.",
"বড় frame-এর ভেতরে ছোট frame, আর যেখানে খুশি লাগানোর sticker।",
r`using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<LoanStore>();
var app = builder.Build();
app.MapDefaultControllerRoute();
app.Run();

public class LoanStore { public List<string> All { get; } = ["Home 500", "Car 300", "Study 90", "Shop 40"]; }
public class HomeController : Controller
{
    public IActionResult Index() => View();
    public IActionResult Report() => View();
    public IActionResult Box(int count) => ViewComponent("LastLoans", new { count });        // only the box, for a fetch call
}
public class LastLoansViewComponent(LoanStore store) : ViewComponent                          // has DI, like a controller
{
    public IViewComponentResult Invoke(int count, string title = "Last loans")                // use InvokeAsync for a database
    {
        ViewData["Title2"] = title;
        return View(store.All.TakeLast(count).ToList());                                      // Views/Shared/Components/LastLoans/Default.cshtml
    }
}
// === Views/_ViewStart.cshtml
@{
    Layout = (string?)Context.Request.Query["print"] == "1" ? "_Print" : "_Layout";           // choose the frame while running
}
// === Views/Shared/_Print.cshtml
PRINT @RenderBody()
@{ IgnoreSection("Side"); }
// === Views/Shared/_Layout.cshtml
<header>Bank</header>
@if (IsSectionDefined("Side"))
{
    <aside>@RenderSection("Side")</aside>
}
else
{
    <aside>normal menu</aside>
}
<main>@RenderBody()</main>
// === Views/Shared/_ReportLayout.cshtml
@{ Layout = "_Layout"; }
@section Side { @RenderSection("Side", required: false) <b>report menu</b> }
<div class="paper">
@RenderBody()
</div>
// === Views/Shared/Components/LastLoans/Default.cshtml
@model List<string>
<div class="box"><b>@ViewData["Title2"]</b> @string.Join(" | ", Model)</div>
// === Views/Shared/_Hello.cshtml
@model string
<i>Hello @Model, theme @ViewData["theme"]</i>
// === Views/Home/Index.cshtml
@inject LoanStore Store
<vc:last-loans count="2" title="Newest" />
<partial name="_Hello" model='"Salma"' view-data='new ViewDataDictionary(ViewData) { ["theme"] = "dark" }' />
<p>There are @Store.All.Count loans</p>
<environment include="Development"><p>only on my computer</p></environment>
<environment exclude="Development"><p>only live</p></environment>
// === Views/Home/Report.cshtml
@{ Layout = "_ReportLayout"; }
@section Side { <a href="#top">Top</a> }
<p>The numbers</p>`,
"A component that reads the database, used inside a loop of 50 rows. That is 50 queries.",
"Database পড়া component 50 row-এর loop-এ ব্যবহার। মানে 50টা query।",
"Can one site have a layout for phones and one for computers?",
"এক site-এ phone আর computer-এর আলাদা layout?",
"You can choose in _ViewStart, but do not. One layout with CSS that bends (responsive) is less work.",
"_ViewStart-এ বাছা যায়, কিন্তু করবেন না। বাঁকতে পারে এমন CSS (responsive)-সহ এক layout-এ কাজ কম।",
{ lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s '127.0.0.1:5000/"; g = "' | sed 's/^ *//' | grep -v '^$'"
site("GET / #! " + c + g, "GET /?print=1 #! " + c + "?print=1" + g + " | head -3", "GET /Home/Report #! " + c + "Home/Report" + g, "GET /Home/Box?count=1 #! " + c + "Home/Box?count=1" + g)` }],
["Environments, configuration and secrets · Environment, configuration ও secret",
"Settings come from many places, stacked like paper. The top one wins: appsettings.json, then appsettings.Production.json, then secrets, then environment variables, then the command line. You can add your own file too.",
"Setting আসে অনেক জায়গা থেকে, কাগজের মতো একটার উপর আরেকটা। উপরেরটা জেতে: appsettings.json, তারপর appsettings.Production.json, তারপর secret, তারপর environment variable, তারপর command line। নিজের file-ও যোগ করা যায়।",
"A rule on the wall, a sticky note over it, and the boss's phone call over both.",
"দেয়ালে নিয়ম, তার উপর চিরকুট, দুটোর উপরে boss-এর phone।",
r`using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("fees.json", optional: true, reloadOnChange: true);        // your own file goes on top of the stack

builder.Services.AddOptions<BankOptions>().BindConfiguration("Bank")                          // settings as a class
    .Validate(b => b.MaxLoan > 0, "Bank:MaxLoan must be more than 0").ValidateOnStart();      // a bad setting stops the app at once

var app = builder.Build();
if (app.Environment.IsDevelopment()) app.MapGet("/debug", (IConfiguration c) => ((IConfigurationRoot)c).GetDebugView());
if (app.Environment.IsEnvironment("Staging")) app.MapGet("/staging", () => "a third environment, with your own name");

app.MapGet("/", (IConfiguration config, IOptions<BankOptions> bank, IWebHostEnvironment env) => new
{
    env.EnvironmentName,
    name = bank.Value.Name,                                   // appsettings.json
    maxLoan = bank.Value.MaxLoan,                             // changed by appsettings.Production.json
    phone = config["Bank:Contact:Phone"],                     // a deep value: write the way with :
    branches = bank.Value.Branches,                           // a list: Bank:Branches:0, Bank:Branches:1
    smsFee = config.GetValue<decimal>("SmsFee"),              // fees.json
    missing = config["No:Such:Key"] ?? "null, no error",
    apiKey = config["Sms:ApiKey"] is { Length: > 0 } k ? k[..3] + "..." : "none"      // environment variable Sms__ApiKey
});
app.Run();

public class BankOptions { public string Name { get; set; } = ""; public decimal MaxLoan { get; set; } public string[] Branches { get; set; } = []; }

/*  SECRETS ON YOUR COMPUTER (never in Git)          ON THE SERVER
    dotnet user-secrets init                          environment variable:   Sms__ApiKey=...
    dotnet user-secrets set "Sms:ApiKey" "abc"        Docker:                 -e Sms__ApiKey=...
    dotnet user-secrets list                          cloud:                  Azure Key Vault, AWS Secrets Manager
    read only in Development                          IIS:                    Configuration Editor

    dotnet run --environment Staging                  dotnet run --Bank:MaxLoan=5                                 */
// === appsettings.json
{ "Bank": { "Name": "Efte Bank", "MaxLoan": 50000, "Contact": { "Phone": "16100" }, "Branches": ["Dhaka", "Rajshahi"] } }
// === appsettings.Production.json
{ "Bank": { "MaxLoan": 500000 } }
// === fees.json
{ "SmsFee": 0.5 }`,
"A secret in appsettings.json that was pushed once. Deleting it is not enough, Git remembers. Change the secret itself.",
"appsettings.json-এর secret একবার push হয়ে গেছে। মুছলেই হয় না, Git মনে রাখে। Secret-টাই বদলে ফেলুন।",
"Where do I put the port of the database for the test server?",
"Test server-এর database port কোথায় রাখব?",
"In appsettings.Staging.json, if it is no secret. The password goes into an environment variable.",
"Secret না হলে appsettings.Staging.json-এ। Password environment variable-এ।",
{ lang: "csharp", check: r`from dotnet_lab import *
S = {"Sms__ApiKey": "secret-123"}
try:
    site("GET / #! curl -s 127.0.0.1:5000/ | sed 's/,\"/,\\n \"/g'", "GET /debug in Production #! curl -s -o /dev/null -w '(%{http_code})' 127.0.0.1:5000/debug", settings=S)
    print("\n--- now ASPNETCORE_ENVIRONMENT=Development and Bank__MaxLoan=7")
    os.environ["LESSON"] = os.environ["LESSON"].replace("/tmp/dotnet-lab/Program.cs", "") or "/tmp/dotnet-lab/Program.cs"
    web("GET / #! curl -s 127.0.0.1:5000/ | cut -c1-70", "GET /debug, two lines #! curl -s 127.0.0.1:5000/debug | grep -E 'MaxLoan|SmsFee' | sed 's/^ *//'", environment="Development", settings={**S, "Bank__MaxLoan": "7"})
finally:
    a = pathlib.Path("/tmp/dotnet-lab/app"); (a / "appsettings.json").write_text('{ "Logging": { "LogLevel": { "Default": "Information", "Microsoft.AspNetCore": "Warning" } }, "AllowedHosts": "*" }\n')
    for x in ("fees.json", "appsettings.Production.json"): (a / x).unlink(missing_ok=True)` }],
["SOLID: five rules with small code · SOLID: ছোট code দিয়ে পাঁচ নিয়ম",
"SOLID is five ideas for code that is easy to change. S: one class, one job. O: add new code, do not touch old code. L: a child must keep the promise of the parent. I: small interfaces. D: depend on a promise and not on a tool.",
"SOLID হলো সহজে বদলানো যায় এমন code-এর পাঁচ ধারণা। S: এক class, এক কাজ। O: নতুন code যোগ করুন, পুরোনো ছোঁবেন না। L: child parent-এর কথা রাখবে। I: ছোট interface। D: tool নয়, কথার উপর নির্ভর।",
"A kitchen: one cook for rice, a new dish does not need a new kitchen, every gas stove fits every gas bottle.",
"রান্নাঘর: ভাতের জন্য এক রাঁধুনি, নতুন পদের জন্য নতুন রান্নাঘর লাগে না, সব চুলায় সব cylinder লাগে।",
r`// ===== S: Single Responsibility =====
// Bad: class Loan { Calculate(); SaveToDatabase(); SendSms(); PrintPdf(); }    four reasons to change
class LoanMath { public decimal Monthly(decimal amount, int months) => Math.Round(amount * 1.1m / months, 2); }
class LoanPrinter { public string Print(string name, decimal monthly) => $"{name} pays {monthly} a month"; }

// ===== O: Open for new, Closed for change =====
// Bad: if (type == "student") ... else if (type == "senior") ... and you open this file for each new type
interface IDiscount { bool Fits(int age); decimal Percent { get; } }
class StudentDiscount : IDiscount { public bool Fits(int age) => age < 25; public decimal Percent => 10; }
class SeniorDiscount : IDiscount { public bool Fits(int age) => age >= 60; public decimal Percent => 20; }
class PriceList(IEnumerable<IDiscount> discounts)                // a new discount = a new class, this one stays closed
{
    public decimal For(decimal price, int age) => price * (100 - (discounts.Where(d => d.Fits(age)).MaxBy(d => d.Percent)?.Percent ?? 0)) / 100;
}

// ===== L: Liskov. A child works everywhere the parent works =====
// Bad: class FixedDeposit : Account { override Withdraw() => throw new NotSupportedException(); }   the caller did not expect that
abstract class Account(decimal balance) { public decimal Balance { get; protected set; } = balance; }
interface ICanWithdraw { void Withdraw(decimal amount); }
class Savings(decimal b) : Account(b), ICanWithdraw { public void Withdraw(decimal amount) => Balance -= amount; }
class FixedDeposit(decimal b) : Account(b);                      // makes no promise that it cannot keep

// ===== I: Interface Segregation. Many small ones, not one fat one =====
// Bad: interface IMachine { Print(); Scan(); Fax(); }           a simple printer must write empty methods
interface IPrinter { string Print(string s); }
interface IScanner { string Scan(); }
class SmallPrinter : IPrinter { public string Print(string s) => "small: " + s; }
class OfficeMachine : IPrinter, IScanner { public string Print(string s) => "big: " + s; public string Scan() => "scan"; }

// ===== D: Dependency Inversion. The next lesson goes deep =====
interface ISms { void Send(string text); }
class LoanOffice(ISms sms) { public void Approve(string name) => sms.Send($"{name}, your loan is approved"); }      // no "new RobiSms()" here
class ConsoleSms : ISms { public void Send(string text) => Console.WriteLine("D  SMS: " + text); }

class Program
{
    static void Main()
    {
        Console.WriteLine("S  " + new LoanPrinter().Print("Rahim", new LoanMath().Monthly(12000, 12)));
        var prices = new PriceList([new StudentDiscount(), new SeniorDiscount()]);
        Console.WriteLine($"O  age 20: {prices.For(100, 20)}, age 40: {prices.For(100, 40)}, age 70: {prices.For(100, 70)}");
        foreach (Account a in new Account[] { new Savings(500), new FixedDeposit(900) })
        {
            if (a is ICanWithdraw w) w.Withdraw(100);            // the type says what is possible
            Console.WriteLine($"L  {a.GetType().Name}: {a.Balance}");
        }
        foreach (IPrinter p in new IPrinter[] { new SmallPrinter(), new OfficeMachine() }) Console.WriteLine("I  " + p.Print("bill"));
        new LoanOffice(new ConsoleSms()).Approve("Salma");
    }
}`,
"Making an interface for every class 'because of SOLID'. If there will only ever be one, and no test needs a fake, a class is enough.",
"'SOLID-এর জন্য' প্রতিটা class-এর interface বানানো। একটাই থাকবে আর test-এ fake লাগবে না, তাহলে class-ই যথেষ্ট।",
"Which one do interviewers ask most?",
"Interview-এ কোনটা বেশি জিজ্ঞেস করে?",
"D and O. Have one example from your own project ready for each.",
"D আর O। প্রতিটার জন্য নিজের project থেকে একটা উদাহরণ তৈরি রাখুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
console()` }],
["Dependency inversion, step by step · Dependency inversion, ধাপে ধাপে",
"Three names that people mix up. Dependency inversion is the rule: the important code owns the interface, and the tool follows it. Inversion of control is the idea: somebody else makes your objects. Dependency injection is the way: the objects come in through the constructor.",
"তিনটা নাম মানুষ গুলিয়ে ফেলে। Dependency inversion হলো নিয়ম: জরুরি code interface-এর মালিক, tool তাকে মানে। Inversion of control হলো ধারণা: অন্য কেউ আপনার object বানায়। Dependency injection হলো উপায়: object আসে constructor দিয়ে।",
"The wall socket. The lamp does not know the power station. Both follow the shape of the socket.",
"দেয়ালের socket। বাতি বিদ্যুৎকেন্দ্র চেনে না। দুজনেই socket-এর আকার মানে।",
r`using Microsoft.Extensions.DependencyInjection;

// ---------- STEP 1: the problem ----------
//   class PaymentService
//   {
//       public void Pay(int amount) { new SqlPaymentStore().Save(amount); new RobiSms().Send("Paid"); }
//   }
//   PaymentService ----> SqlPaymentStore, RobiSms        the important code hangs on two tools
//   A test needs a real SQL Server and sends a real SMS. To change the SMS company you open PaymentService.

// ---------- STEP 2: the important code says what it NEEDS ----------
public interface IPaymentStore { void Save(int amount); int Total(); }       // these interfaces live NEXT TO PaymentService,
public interface ISms { void Send(string text); }                            // not next to the tools. That is the "inversion"

// ---------- STEP 3: ask for it in the constructor ----------
public class PaymentService(IPaymentStore store, ISms sms)                   // no "new" of a tool anywhere
{
    public void Pay(int amount)
    {
        if (amount <= 0) throw new ArgumentException("Amount must be more than 0");
        store.Save(amount);
        sms.Send($"Paid {amount}. Total today: {store.Total()}");
    }
}

// ---------- STEP 4: the tools keep the promise ----------
public class MemoryStore : IPaymentStore { readonly List<int> all = []; public void Save(int a) => all.Add(a); public int Total() => all.Sum(); }
public class RobiSms : ISms { public void Send(string t) => Console.WriteLine("ROBI  " + t); }
public class TwoCompanies(RobiSms first) : ISms { public void Send(string t) { first.Send(t); Console.WriteLine("GP    " + t + " (copy)"); } }

// ---------- STEP 5: one place makes everything ----------
public static class Program
{
    public static void Main(string[] args)
    {
        // by hand. This is already dependency injection, no library needed
        new PaymentService(new MemoryStore(), new RobiSms()).Pay(100);

        // with the DI container of .NET. In a web app this list is builder.Services
        var services = new ServiceCollection();
        services.AddSingleton<IPaymentStore, MemoryStore>();                 // "when somebody asks for IPaymentStore, give a MemoryStore"
        services.AddTransient<RobiSms>();
        services.AddTransient<ISms, TwoCompanies>();                         // changed the company: ONE line, PaymentService is untouched
        services.AddScoped<PaymentService>();
        using var box = services.BuildServiceProvider(new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = true });
        using (var scope = box.CreateScope())
        {
            scope.ServiceProvider.GetRequiredService<PaymentService>().Pay(200);          // the box makes 4 objects in the right order
            scope.ServiceProvider.GetRequiredService<PaymentService>().Pay(300);
        }

        // STEP 6: the prize. A test without SQL Server and without SMS
        var fake = new FakeSms();
        new PaymentService(new MemoryStore(), fake).Pay(50);
        Console.WriteLine("TEST  one SMS was sent: " + (fake.Sent.Count == 1));

        // forgot a line? ValidateOnBuild tells you at the start
        try { new ServiceCollection().AddScoped<PaymentService>().BuildServiceProvider(new ServiceProviderOptions { ValidateOnBuild = true }); }
        catch (AggregateException e) { Console.WriteLine("ERROR " + e.InnerExceptions[0].Message.Split(": ")[^1]); }
    }
    class FakeSms : ISms { public List<string> Sent { get; } = []; public void Send(string t) => Sent.Add(t); }
}
/*  BEFORE   PaymentService --------------> RobiSms              the arrow goes to the tool
    AFTER    PaymentService --> ISms <----- RobiSms              the tool's arrow has turned around        */`,
"An interface that looks like the tool: ISqlPaymentStore with a method RunSql. Then the tool still rules. Name the need, not the tool.",
"Tool-এর মতো দেখতে interface: RunSql method-সহ ISqlPaymentStore। তখনও tool-ই রাজা। দরকারের নাম দিন, tool-এর নয়।",
"What do I say in an interview for DIP, IoC and DI?",
"Interview-এ DIP, IoC, DI কীভাবে বলব?",
"DIP: both sides depend on an interface. IoC: the framework makes and calls my objects. DI: they come in through the constructor. DI is one way to do IoC, and it helps to follow DIP.",
"DIP: দুই পক্ষই interface-এর উপর নির্ভর করে। IoC: framework আমার object বানায় ও ডাকে। DI: সেগুলো constructor দিয়ে আসে। DI হলো IoC-র এক উপায়, আর DIP মানতে সাহায্য করে।",
{ lang: "csharp", check: r`from dotnet_lab import *
console()` }],
["EF Core: Fluent API, seed data and migrations · EF Core: Fluent API, seed data ও migration",
"Three ways to start: code first (you write classes, EF makes tables), database first (the tables exist, EF writes classes), and a mix. In code first a migration is a file that says how the tables change. Fluent API describes the table exactly.",
"শুরু করার তিন উপায়: code first (আপনি class লেখেন, EF table বানায়), database first (table আছে, EF class লেখে), আর মিশ্র। Code first-এ migration হলো এমন file যা বলে table কীভাবে বদলাবে। Fluent API table-এর খুঁটিনাটি বলে।",
"A building plan. Each change is a new sheet with a date, and anybody can build the same house from the sheets.",
"বাড়ির নকশা। প্রতিটা বদল তারিখসহ নতুন পাতা, আর পাতাগুলো দেখে যে কেউ একই বাড়ি বানাতে পারে।",
r`using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<BankDb>(o => o.UseSqlite(builder.Configuration.GetConnectionString("Db") ?? "Data Source=bank.db")
    .UseAsyncSeeding(async (db, _, stop) =>                              // test data, runs after "database update" and EnsureCreated
    {
        if (!await db.Set<Customer>().AnyAsync(stop)) { db.Add(new Customer { Name = "Rahim", Nid = "1234567890", BranchId = 1 }); await db.SaveChangesAsync(stop); }
    })
    .UseSeeding((db, _) => { if (!db.Set<Customer>().Any()) { db.Add(new Customer { Name = "Rahim", Nid = "1234567890", BranchId = 1 }); db.SaveChanges(); } }));
var app = builder.Build();
app.MapGet("/", (BankDb db) => db.Customers.Select(c => new { c.Name, c.Nid, branch = c.Branch!.Name, c.Status, c.Level }).ToListAsync());
app.Run();

public enum CustomerStatus { New, Active, Closed }
public class Branch { public int Id { get; set; } public required string Name { get; set; } }
public class Customer
{
    public int Id { get; set; }
    [MaxLength(60)] public required string Name { get; set; }            // an attribute: short, for simple rules
    public required string Nid { get; set; }
    public CustomerStatus Status { get; set; }
    public int BranchId { get; set; }
    public Branch? Branch { get; set; }
    public string Level { get; set; } = "normal";                        // added later, by the second migration
}
public class BankDb(DbContextOptions<BankDb> o) : DbContext(o)
{
    public DbSet<Customer> Customers => Set<Customer>();
    protected override void OnModelCreating(ModelBuilder b) => b.ApplyConfigurationsFromAssembly(typeof(BankDb).Assembly);      // finds all classes below
}
public class CustomerTable : IEntityTypeConfiguration<Customer>          // Fluent API: one file for each table
{
    public void Configure(EntityTypeBuilder<Customer> t)
    {
        t.ToTable("Customers", x => x.HasCheckConstraint("CK_Nid", "length(Nid) in (10, 13, 17)"));
        t.Property(c => c.Nid).HasMaxLength(17).IsUnicode(false);
        t.HasIndex(c => c.Nid).IsUnique();
        t.Property(c => c.Status).HasConversion<string>().HasMaxLength(10);                        // "Active" in the table, not 1
        t.Property(c => c.Level).HasDefaultValue("normal").HasColumnName("CustomerLevel");
        t.HasOne(c => c.Branch).WithMany().OnDelete(DeleteBehavior.Restrict);                      // a branch with customers cannot be deleted
    }
}
public class BranchTable : IEntityTypeConfiguration<Branch>
{
    public void Configure(EntityTypeBuilder<Branch> t) => t.HasData(new Branch { Id = 1, Name = "Gulshan" }, new Branch { Id = 2, Name = "Rajshahi" });      // fixed data, part of the migration
}
/*  dotnet tool install --global dotnet-ef
    dotnet ef migrations add Start             make the file.  READ IT before you go on
    dotnet ef database update                  do it
    dotnet ef database update Start            go back to an older one
    dotnet ef migrations remove                delete the last file, if it is not in the database yet
    dotnet ef migrations script --idempotent   SQL for the live server: safe to run twice
    dotnet ef migrations bundle                one exe that does the update in your CI
    dotnet ef dbcontext scaffold "..." Microsoft.EntityFrameworkCore.SqlServer      database first           */`,
"Changing a migration that is already on the live server. Make a new one. The old file is history.",
"Live server-এ চলে যাওয়া migration বদলানো। নতুন একটা বানান। পুরোনো file এখন ইতিহাস।",
"Add a NOT NULL column to a table with a million rows?",
"দশ লাখ row-এর table-এ NOT NULL column যোগ?",
"In three steps: add it as NULL, fill it in small parts, then make it NOT NULL.",
"তিন ধাপে: আগে NULL হিসেবে যোগ, ছোট ভাগে ভরা, তারপর NOT NULL।",
{ lang: "csharp", check: r`from dotnet_lab import *
def go(app):
    ef = os.path.expanduser("~/.dotnet/tools/dotnet-ef"); p = app / "Program.cs"; full = p.read_text()
    p.write_text(re.sub(r'.*public string Level.*\n|.*c => c\.Level.*\n', "", full).replace(", c.Level", ""))
    run(ef + " migrations add Start", app, quiet=True); run(ef + " database update", app, quiet=True); print("$ dotnet ef migrations add Start\n$ dotnet ef database update\nDone.")
    p.write_text(full); run(ef + " migrations add AddLevel", app, quiet=True); f = next((app / "Migrations").glob("*_AddLevel.cs")).read_text()
    print("\n$ dotnet ef migrations add AddLevel      (we added the property Level)"); print("\n".join(l[8:] for l in f[f.index("        protected override void Up"):].splitlines()[:-2] if l.strip()))
    print("\n$ dotnet ef database update"); run(ef + " database update", app, quiet=True); print("Done.\n\n$ dotnet ef migrations list"); print("\n".join(re.sub(r"^\d+", "<time>", l) for l in run(ef + " migrations list", app, quiet=True).splitlines() if re.match(r"\d+_", l)))
if not os.path.exists(os.path.expanduser("~/.dotnet/tools/dotnet-ef")): run("dotnet tool install --global dotnet-ef --version 10.0.*", "/tmp", quiet=True)
site("curl localhost:5000 #! curl -s 127.0.0.1:5000/", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"), before=go)` }],
["EF Core relations and loading: one, many, many-many · EF Core সম্পর্ক ও load: এক, অনেক, অনেক-অনেক",
"Tables are connected in three ways: one to one, one to many, many to many. When you read, you decide what comes along: Include brings the whole friends, Select brings only the columns you need. Reading friends one by one in a loop is the famous N+1 mistake.",
"Table তিনভাবে জোড়া থাকে: এক-এক, এক-অনেক, অনেক-অনেক। পড়ার সময় ঠিক করেন সঙ্গে কী আসবে: Include পুরো বন্ধুদের আনে, Select শুধু দরকারি column। Loop-এ এক এক করে বন্ধু পড়া হলো বিখ্যাত N+1 ভুল।",
"You need 20 things from the shop. One trip with a list, not 20 trips.",
"দোকান থেকে 20টা জিনিস লাগবে। তালিকা নিয়ে একবার যান, 20 বার নয়।",
r`using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

var count = new Counter();
var options = new DbContextOptionsBuilder<SchoolDb>().UseSqlite("Data Source=:memory:").AddInterceptors(count).Options;
using var db = new SchoolDb(options);
db.Database.OpenConnection(); db.Database.EnsureCreated();
var cs = new Course { Name = "C#" }; var sql = new Course { Name = "SQL" };
db.AddRange(new Student { Name = "Rahim", Card = new() { Number = "S-1" }, Courses = [cs, sql], Payments = [new() { Amount = 500 }, new() { Amount = 300 }] },
            new Student { Name = "Salma", Courses = [cs], Payments = [new() { Amount = 900 }] }, new Student { Name = "Karim", IsGone = true });
db.SaveChanges();
void Fresh() { db.ChangeTracker.Clear(); count.Queries = 0; }

// 1. N+1: one query for the list, then one more for each student
Fresh();
foreach (var s in db.Students.ToList()) db.Entry(s).Collection(x => x.Payments).Load();         // "explicit loading" in a loop
Console.WriteLine($"loop:         {count.Queries} queries");

// 2. Include: everything with one query
Fresh();
var all = db.Students.Include(s => s.Payments).Include(s => s.Courses).ToList();
Console.WriteLine($"Include:      {count.Queries} query, {all[0].Name} has {all[0].Payments.Count} payments and {all[0].Courses.Count} courses");

// 3. Two lists in one query multiply the rows: 2 payments x 2 courses. Split asks one query for each list
Fresh();
_ = db.Students.Include(s => s.Payments).Include(s => s.Courses).AsSplitQuery().ToList();
Console.WriteLine($"AsSplitQuery: {count.Queries} queries, no double rows");

// 4. Select: only what the screen shows. The best for lists
Fresh();
var rows = db.Students.Select(s => new { s.Name, Paid = s.Payments.Sum(p => p.Amount), Card = s.Card!.Number ?? "no card", Courses = s.Courses.Count }).ToList();
Console.WriteLine($"Select:       {count.Queries} query\n   " + string.Join("\n   ", rows));

// 5. many to many: just add to the list. EF writes the table in the middle
var salma = db.Students.Include(s => s.Courses).Single(s => s.Name == "Salma");
salma.Courses.Add(db.Courses.Single(c => c.Name == "SQL")); db.SaveChanges();
Console.WriteLine("SQL has now:  " + string.Join(", ", db.Courses.Where(c => c.Name == "SQL").SelectMany(c => c.Students).Select(s => s.Name)));

// 6. the filter hides students who left. Switch it off when you need them
Console.WriteLine($"filter:       {db.Students.Count()} students, without the filter {db.Students.IgnoreQueryFilters().Count()}");

public class Student
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public bool IsGone { get; set; }
    public Card? Card { get; set; }                          // one to one
    public List<Payment> Payments { get; set; } = [];        // one to many
    public List<Course> Courses { get; set; } = [];          // many to many
}
public class Card { public int Id { get; set; } public required string Number { get; set; } public int StudentId { get; set; } }
public class Payment { public int Id { get; set; } public int Amount { get; set; } public int StudentId { get; set; } }
public class Course { public int Id { get; set; } public required string Name { get; set; } public List<Student> Students { get; set; } = []; }
public class SchoolDb(DbContextOptions<SchoolDb> o) : DbContext(o)
{
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Course> Courses => Set<Course>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Student>().HasQueryFilter(s => !s.IsGone);                       // added to every query
        b.Entity<Student>().HasMany(s => s.Courses).WithMany(c => c.Students).UsingEntity("StudentCourses");      // the name of the middle table
    }
}
public class Counter : DbCommandInterceptor                  // counts the queries, for this lesson
{
    public int Queries;
    public override InterceptionResult<DbDataReader> ReaderExecuting(DbCommand c, CommandEventData d, InterceptionResult<DbDataReader> r) { Queries++; return r; }
}`,
"Turning on lazy loading 'to make it easy'. Then every dot in a view can be a hidden query.",
"'সহজ হবে' ভেবে lazy loading চালু করা। তখন view-এর প্রতিটা dot লুকানো query হতে পারে।",
"When do I need my own class for the middle table?",
"মাঝের table-এর নিজের class কখন লাগে?",
"When the connection has its own data, like the date the student joined the course or his marks.",
"সম্পর্কের নিজের data থাকলে, যেমন student কবে course-এ এল বা তার নম্বর।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["EF Core: stored procedures, raw SQL, transactions, bulk · EF Core: stored procedure, raw SQL, transaction, bulk",
"EF Core is not a wall. You can call a stored procedure, write your own SQL, put many steps into one transaction, and change a million rows with one command. This lesson runs on a real SQL Server.",
"EF Core দেয়াল নয়। Stored procedure ডাকা যায়, নিজের SQL লেখা যায়, অনেক ধাপ এক transaction-এ রাখা যায়, এক command-এ দশ লাখ row বদলানো যায়। এই lesson আসল SQL Server-এ চলে।",
"An automatic car that also lets you change gears by hand on a steep hill.",
"Automatic গাড়ি, কিন্তু খাড়া পাহাড়ে হাতে gear বদলানো যায়।",
r`using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

using var db = new BankDb(Environment.GetEnvironmentVariable("ConnectionStrings__Db")!);

// 1. A stored procedure that returns rows
string branch = "Dhaka";
var rich = await db.Accounts.FromSql($"EXEC dbo.RichAccounts @branch = {branch}, @min = {500}").AsNoTracking().ToListAsync();      // { } become parameters
Console.WriteLine("procedure:   " + string.Join(", ", rich.Select(a => $"{a.Owner} {a.Balance:0}")));

// 2. A stored procedure with an OUTPUT parameter
var total = new SqlParameter("@total", SqlDbType.Decimal) { Direction = ParameterDirection.Output, Precision = 18, Scale = 2 };
await db.Database.ExecuteSqlRawAsync("EXEC dbo.BranchTotal @branch, @total OUTPUT", new SqlParameter("@branch", branch), total);
Console.WriteLine($"output:      {total.Value:0}");

// 3. Your own SQL into any class, then LINQ on top of it
var top = await db.Database.SqlQuery<BranchRow>($"SELECT Branch, SUM(Balance) AS Total FROM Accounts GROUP BY Branch").OrderByDescending(x => x.Total).FirstAsync();
Console.WriteLine($"SqlQuery:    {top.Branch} {top.Total:0}");

// 4. Injection: the text stays a text
string evil = "x' OR 1=1 --";
Console.WriteLine($"injection:   {await db.Accounts.FromSql($"SELECT * FROM Accounts WHERE Owner = {evil}").CountAsync()} rows");

// 5. Many rows, one command. Nothing is loaded
int changed = await db.Accounts.Where(a => a.Branch == "Dhaka").ExecuteUpdateAsync(s => s.SetProperty(a => a.Balance, a => a.Balance * 1.05m));
int gone = await db.Accounts.Where(a => a.Balance == 0).ExecuteDeleteAsync();
Console.WriteLine($"bulk:        {changed} got interest, {gone} empty ones deleted");

// 6. A transaction: both or none
await MoveAsync("Rahim", "Salma", 100);
await MoveAsync("Rahim", "Nobody", 100);
Console.WriteLine("at the end:  " + string.Join(", ", await db.Accounts.AsNoTracking().OrderBy(a => a.Id).Select(a => $"{a.Owner} {a.Balance:0}").ToListAsync()));

async Task MoveAsync(string from, string to, decimal amount)
{
    await using var tx = await db.Database.BeginTransactionAsync();
    int took = await db.Accounts.Where(a => a.Owner == from && a.Balance >= amount).ExecuteUpdateAsync(s => s.SetProperty(a => a.Balance, a => a.Balance - amount));
    int gave = await db.Accounts.Where(a => a.Owner == to).ExecuteUpdateAsync(s => s.SetProperty(a => a.Balance, a => a.Balance + amount));
    if (took == 1 && gave == 1) await tx.CommitAsync(); else await tx.RollbackAsync();
    Console.WriteLine($"transaction: {from} -> {to}: {(took == 1 && gave == 1 ? "done" : "all taken back")}");
}

public class Account { public int Id { get; set; } public string Owner { get; set; } = ""; public string Branch { get; set; } = ""; public decimal Balance { get; set; } }
public record BranchRow(string Branch, decimal Total);
public class BankDb(string connection) : DbContext
{
    public DbSet<Account> Accounts => Set<Account>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlServer(connection);
    protected override void OnModelCreating(ModelBuilder b) => b.Entity<Account>().Property(a => a.Balance).HasPrecision(18, 2);
}
// === setup.sql
CREATE TABLE Accounts (Id INT IDENTITY PRIMARY KEY, Owner NVARCHAR(50) NOT NULL, Branch NVARCHAR(30) NOT NULL, Balance DECIMAL(18,2) NOT NULL);
INSERT INTO Accounts VALUES ('Rahim', 'Dhaka', 1000), ('Salma', 'Rajshahi', 700), ('Karim', 'Dhaka', 200), ('Mina', 'Dhaka', 0);
GO
CREATE PROCEDURE dbo.RichAccounts @branch NVARCHAR(30), @min DECIMAL(18,2) AS
  SELECT Id, Owner, Branch, Balance FROM Accounts WHERE Branch = @branch AND Balance >= @min;
GO
CREATE PROCEDURE dbo.BranchTotal @branch NVARCHAR(30), @total DECIMAL(18,2) OUTPUT AS
  SELECT @total = SUM(Balance) FROM Accounts WHERE Branch = @branch;
GO`,
"A transaction around one SaveChanges. It has its own already. You need yours only for several commands together.",
"একটা SaveChanges-এর চারপাশে transaction। তার নিজেরই আছে। কয়েকটা command একসঙ্গে হলে তবেই নিজেরটা লাগে।",
"EF Core, Dapper or stored procedures in a bank?",
"Bank-এ EF Core, Dapper নাকি stored procedure?",
"Often all three. EF Core for normal screens, Dapper for heavy reports, procedures where the database team owns the rule.",
"প্রায়ই তিনটাই। সাধারণ screen-এ EF Core, ভারী report-এ Dapper, আর database team নিয়মের মালিক হলে procedure।",
{ lang: "csharp", check: r`from dotnet_lab import *
import dotnet_lab as L
setup_sql(); f = split(pathlib.Path(os.environ["LESSON"]).read_text(), "Program.cs")
q = pathlib.Path("/tmp/dotnet-lab/P.cs"); q.write_text(f["Program.cs"]); os.environ["LESSON"] = str(q); L.env.update(SQL)
console(packages=("Microsoft.EntityFrameworkCore.SqlServer@10.0.16",))` }],
["Repository pattern, step by step · Repository pattern, ধাপে ধাপে",
"A repository is a class that hides where the data lives. The service says 'give me the late loans' and does not know SQL, EF Core or tables. You can test the service without a database, and queries live in one place.",
"Repository এমন class যা data কোথায় থাকে তা লুকায়। Service বলে 'দেরি হওয়া loan দাও', সে SQL, EF Core বা table চেনে না। Database ছাড়াই service test করা যায়, আর query এক জায়গায় থাকে।",
"A librarian. You ask for a book, you do not walk into the store room.",
"Librarian। আপনি বই চান, গুদামে ঢোকেন না।",
r`using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<BankDb>(o => o.UseSqlite("Data Source=loans.db"));
builder.Services.AddScoped<ILoanRepository, EfLoanRepository>();        // STEP 4: connect promise and tool
builder.Services.AddScoped<LoanService>();
builder.Services.AddSingleton(TimeProvider.System);
var app = builder.Build();
using (var scope = app.Services.CreateScope()) scope.ServiceProvider.GetRequiredService<BankDb>().Database.EnsureCreated();

app.MapPost("/loans/{name}/{amount:int}", async (string name, int amount, LoanService s, CancellationToken stop) => { try { return Results.Ok(await s.OpenAsync(name, amount, stop)); } catch (InvalidOperationException e) { return Results.Conflict(e.Message); } });
app.MapPost("/loans/{id:int}/pay/{amount:int}", async (int id, int amount, LoanService s, CancellationToken stop) => await s.PayAsync(id, amount, stop) is { } l ? Results.Ok(l) : Results.NotFound());
app.MapGet("/loans/late", (LoanService s, CancellationToken stop) => s.LateAsync(stop));

// the prize: the same service with a fake, no database at all
app.MapGet("/test", async () =>
{
    var fake = new FakeLoans(); var service = new LoanService(fake, TimeProvider.System);
    await service.OpenAsync("Test", 100, default);
    try { await service.OpenAsync("Test", 100, default); return "BUG"; } catch (InvalidOperationException) { return $"rule works, saved {fake.All.Count} loan, SaveAsync was called {fake.Saves} time"; }
});
app.Run();

// STEP 1: the entity
public class Loan { public int Id { get; set; } public required string Customer { get; set; } public int Left { get; set; } public DateTime DueAt { get; set; } }

// STEP 2: the promise. Words of the business, no words of the database
public interface ILoanRepository
{
    Task<Loan?> FindAsync(int id, CancellationToken stop);
    Task<bool> HasOpenLoanAsync(string customer, CancellationToken stop);
    Task<List<Loan>> LateAsync(DateTime now, CancellationToken stop);       // a List, not an IQueryable
    void Add(Loan loan);
    Task SaveAsync(CancellationToken stop);
}

// STEP 3: the tool. ALL EF Core code about loans is here
public class EfLoanRepository(BankDb db) : ILoanRepository
{
    public Task<Loan?> FindAsync(int id, CancellationToken stop) => db.Loans.SingleOrDefaultAsync(l => l.Id == id, stop);
    public Task<bool> HasOpenLoanAsync(string customer, CancellationToken stop) => db.Loans.AnyAsync(l => l.Customer == customer && l.Left > 0, stop);
    public Task<List<Loan>> LateAsync(DateTime now, CancellationToken stop) => db.Loans.AsNoTracking().Where(l => l.Left > 0 && l.DueAt < now).OrderBy(l => l.DueAt).Take(100).ToListAsync(stop);
    public void Add(Loan loan) => db.Loans.Add(loan);
    public Task SaveAsync(CancellationToken stop) => db.SaveChangesAsync(stop);
}
public class BankDb(DbContextOptions<BankDb> o) : DbContext(o) { public DbSet<Loan> Loans => Set<Loan>(); }

// STEP 5: the service holds the RULES and only knows the promise
public class LoanService(ILoanRepository loans, TimeProvider clock)
{
    public async Task<Loan> OpenAsync(string customer, int amount, CancellationToken stop)
    {
        if (await loans.HasOpenLoanAsync(customer, stop)) throw new InvalidOperationException($"{customer} must pay the old loan first");
        var loan = new Loan { Customer = customer, Left = amount, DueAt = clock.GetUtcNow().UtcDateTime.AddDays(amount > 1000 ? 30 : -1) };      // -1: late at once, for the lesson
        loans.Add(loan);
        await loans.SaveAsync(stop);
        return loan;
    }
    public async Task<Loan?> PayAsync(int id, int amount, CancellationToken stop)
    {
        var loan = await loans.FindAsync(id, stop);
        if (loan is null) return null;
        loan.Left = Math.Max(0, loan.Left - amount);
        await loans.SaveAsync(stop);
        return loan;
    }
    public Task<List<Loan>> LateAsync(CancellationToken stop) => loans.LateAsync(clock.GetUtcNow().UtcDateTime, stop);
}
public class FakeLoans : ILoanRepository
{
    public List<Loan> All { get; } = []; public int Saves;
    public Task<Loan?> FindAsync(int id, CancellationToken s) => Task.FromResult(All.Find(l => l.Id == id));
    public Task<bool> HasOpenLoanAsync(string c, CancellationToken s) => Task.FromResult(All.Exists(l => l.Customer == c && l.Left > 0));
    public Task<List<Loan>> LateAsync(DateTime now, CancellationToken s) => Task.FromResult(All.FindAll(l => l.DueAt < now));
    public void Add(Loan l) => All.Add(l);
    public Task SaveAsync(CancellationToken s) { Saves++; return Task.CompletedTask; }
}`,
"A repository with 40 methods, one for each screen. Then make small query classes for the screens and keep the repository for the rules.",
"প্রতি screen-এর জন্য একটা করে 40 method-এর repository। তখন screen-এর জন্য ছোট query class বানান, repository রাখুন নিয়মের জন্য।",
"Pros and cons in one sentence each?",
"ভালো ও মন্দ দিক এক বাক্যে?",
"Good: easy tests, queries in one place, the tool can change. Bad: more files, and features of EF Core are hidden.",
"ভালো: সহজ test, query এক জায়গায়, tool বদলানো যায়। মন্দ: file বেশি, আর EF Core-এর সুবিধা ঢাকা পড়ে।",
{ lang: "csharp", check: r`from dotnet_lab import *
P = "curl -s -w ' (%{http_code})' -X POST 127.0.0.1:5000/loans/"; cut = " | sed -E 's/,.dueAt.:.[^}]*//g'"
site("POST /loans/Rahim/500 #! " + P + "Rahim/500" + cut, "Rahim again #! " + P + "Rahim/900", "POST /loans/Salma/5000 #! " + P + "Salma/5000" + cut, "GET /loans/late #! curl -s 127.0.0.1:5000/loans/late" + cut, "Rahim pays 500 #! " + P + "1/pay/500" + cut, "GET /loans/late #! curl -s 127.0.0.1:5000/loans/late", "GET /test #! curl -s 127.0.0.1:5000/test", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["Generic repository, unit of work, specification · Generic repository, unit of work, specification",
"Ten tables need the same Add, Find and Remove. Write them once as Repository<T>. Unit of work means: many repositories, one Save. A specification is a query with a name, so 'gold customers' is written in one place.",
"দশটা table-এ একই Add, Find, Remove লাগে। Repository<T> হিসেবে একবার লিখুন। Unit of work মানে: অনেক repository, এক Save। Specification হলো নামওয়ালা query, তাই 'gold customer' এক জায়গায় লেখা থাকে।",
"One key cutter for all doors. One bill for the whole table. And a filter with a label on it.",
"সব দরজার জন্য এক চাবির কারিগর। পুরো টেবিলের এক bill। আর নাম লেখা ছাঁকনি।",
r`using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;

using var db = new ShopDb(); db.Database.OpenConnection(); db.Database.EnsureCreated();
IUnitOfWork work = new UnitOfWork(db);

// one Save for two tables: both rows, or none
work.Customers.Add(new() { Name = "Rahim", Points = 1500, City = "Dhaka" });
work.Customers.Add(new() { Name = "Salma", Points = 300, City = "Dhaka" });
work.Customers.Add(new() { Name = "Karim", Points = 2500, City = "Khulna" });
work.Orders.Add(new() { Customer = "Rahim", Total = 900 });
Console.WriteLine($"one Save, {await work.SaveAsync()} rows");

// a query with a name
Console.WriteLine("gold:            " + Names(await work.Customers.ListAsync(new GoldCustomers())));
Console.WriteLine("gold in Dhaka:   " + Names(await work.Customers.ListAsync(new GoldCustomers("Dhaka"))));
Console.WriteLine("first page of 2: " + Names(await work.Customers.ListAsync(new CustomerPage(1, 2))));

// the same methods for another table
Console.WriteLine($"order 1:         {(await work.Orders.FindAsync(1))?.Total}");
static string Names(List<Customer> l) => string.Join(", ", l.Select(c => c.Name));

// ---- GENERIC REPOSITORY: T is any entity ----
public interface IEntity { int Id { get; } }
public interface IRepository<T> where T : class, IEntity
{
    ValueTask<T?> FindAsync(int id);
    Task<List<T>> ListAsync(Spec<T> spec);
    void Add(T item);
    void Remove(T item);                                      // no Save here! Saving is the job of the unit of work
}
public class Repository<T>(DbContext db) : IRepository<T> where T : class, IEntity
{
    public ValueTask<T?> FindAsync(int id) => db.Set<T>().FindAsync(id);
    public Task<List<T>> ListAsync(Spec<T> spec) => spec.Apply(db.Set<T>().AsNoTracking()).ToListAsync();
    public void Add(T item) => db.Set<T>().Add(item);
    public void Remove(T item) => db.Set<T>().Remove(item);
}

// ---- UNIT OF WORK: all repositories share ONE DbContext ----
public interface IUnitOfWork { IRepository<Customer> Customers { get; } IRepository<Order> Orders { get; } Task<int> SaveAsync(); }
public class UnitOfWork(ShopDb db) : IUnitOfWork
{
    public IRepository<Customer> Customers { get; } = new Repository<Customer>(db);
    public IRepository<Order> Orders { get; } = new Repository<Order>(db);
    public Task<int> SaveAsync() => db.SaveChangesAsync();
}
//  in a web app:   builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));      open generic: one line for all tables
//                  builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

// ---- SPECIFICATION: the WHERE, the order and the page as an object ----
public abstract class Spec<T>
{
    protected List<Expression<Func<T, bool>>> Where { get; } = [];
    protected Expression<Func<T, object>>? OrderBy { get; set; }
    protected (int Skip, int Take)? Page { get; set; }
    public IQueryable<T> Apply(IQueryable<T> q)
    {
        foreach (var w in Where) q = q.Where(w);
        if (OrderBy is not null) q = q.OrderBy(OrderBy);
        if (Page is var (skip, take)) q = q.Skip(skip).Take(take);
        return q;
    }
}
public class GoldCustomers : Spec<Customer>
{
    public GoldCustomers(string? city = null)
    {
        Where.Add(c => c.Points >= 1000);                     // the ONE place that says what "gold" is
        if (city is not null) Where.Add(c => c.City == city);
        OrderBy = c => c.Name;
    }
}
public class CustomerPage : Spec<Customer> { public CustomerPage(int page, int size) { OrderBy = c => c.Name; Page = ((page - 1) * size, size); } }

public class Customer : IEntity { public int Id { get; set; } public required string Name { get; set; } public int Points { get; set; } public string City { get; set; } = ""; }
public class Order : IEntity { public int Id { get; set; } public required string Customer { get; set; } public int Total { get; set; } }
public class ShopDb : DbContext
{
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=:memory:");
    protected override void OnModelCreating(ModelBuilder b) { b.Entity<Customer>(); b.Entity<Order>(); }
}`,
"Calling Save inside every repository method. If the second one fails, the first is already saved, and half of the work is in the database.",
"প্রতিটা repository method-এ Save ডাকা। দ্বিতীয়টা ব্যর্থ হলে প্রথমটা আগেই save, অর্ধেক কাজ database-এ।",
"Is there a ready library for specifications?",
"Specification-এর তৈরি library আছে?",
"Yes, Ardalis.Specification. But write a small one first, to understand it.",
"হ্যাঁ, Ardalis.Specification। কিন্তু বুঝতে আগে নিজে ছোট একটা লিখুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
  ],
  adv: [
["Strategy, factory, decorator: patterns you will meet · Strategy, factory, decorator: যে pattern-গুলো পাবেন",
"Three patterns stand in almost every .NET project. Strategy: many ways to do one job, chosen while running. Factory: one place that picks the right one. Decorator: a wrapper that adds something, like a cache or a log, without touching the inside.",
"তিনটা pattern প্রায় সব .NET project-এ থাকে। Strategy: এক কাজের অনেক উপায়, চলার সময় বাছা হয়। Factory: এক জায়গা যে ঠিকটা বেছে দেয়। Decorator: মোড়ক যা কিছু যোগ করে, যেমন cache বা log, ভেতরটা না ছুঁয়ে।",
"Pay by cash, bKash or card (strategy). The cashier who asks which one (factory). Gift paper around the box (decorator).",
"Cash, bKash বা card-এ দাম (strategy)। Cashier জিজ্ঞেস করে কোনটা (factory)। বাক্সের গায়ে উপহারের কাগজ (decorator)।",
r`using System.Collections.Concurrent;
using System.Diagnostics;

var builder = WebApplication.CreateBuilder(args);
// STRATEGY with a key: the same promise, three classes
builder.Services.AddKeyedScoped<IPayment, Cash>("cash");
builder.Services.AddKeyedScoped<IPayment, Bkash>("bkash");
builder.Services.AddKeyedScoped<IPayment, Card>("card");
builder.Services.AddScoped<PaymentFactory>();
// DECORATOR: the real one, then a cache around it, then a log around both
builder.Services.AddSingleton<SlowRates>();
builder.Services.AddSingleton<IRates>(s => new LoggedRates(new CachedRates(s.GetRequiredService<SlowRates>())));
var app = builder.Build();

app.MapPost("/pay/{way}/{amount:decimal}", (string way, decimal amount, PaymentFactory factory) =>
    factory.Get(way) is { } p ? Results.Ok(new { p.Name, fee = p.Fee(amount), total = amount + p.Fee(amount) }) : Results.BadRequest("Ways: cash, bkash, card"));
app.MapGet("/rate/{currency}", async (string currency, IRates rates) => await rates.GetAsync(currency));
app.Run();

// ---- strategy ----
public interface IPayment { string Name { get; } decimal Fee(decimal amount); }
public class Cash : IPayment { public string Name => "Cash"; public decimal Fee(decimal a) => 0; }
public class Bkash : IPayment { public string Name => "bKash"; public decimal Fee(decimal a) => Math.Round(a * 0.0185m, 2); }
public class Card : IPayment { public string Name => "Card"; public decimal Fee(decimal a) => Math.Max(10, a * 0.02m); }

// ---- factory: the only place with the choice ----
public class PaymentFactory(IServiceProvider services)
{
    public IPayment? Get(string way) => services.GetKeyedService<IPayment>(way.ToLowerInvariant());
}

// ---- decorator: each one IS an IRates and HAS an IRates ----
public interface IRates { Task<decimal> GetAsync(string currency); }
public class SlowRates : IRates { public async Task<decimal> GetAsync(string c) { await Task.Delay(200); return c == "usd" ? 121.5m : 140m; } }
public class CachedRates(IRates inner) : IRates
{
    readonly ConcurrentDictionary<string, decimal> cache = new();
    public async Task<decimal> GetAsync(string c) => cache.TryGetValue(c, out var rate) ? rate : cache[c] = await inner.GetAsync(c);
}
public class LoggedRates(IRates inner) : IRates
{
    public async Task<decimal> GetAsync(string c)
    {
        long start = Stopwatch.GetTimestamp();
        var rate = await inner.GetAsync(c);
        Console.WriteLine($"{c} = {rate}, {(Stopwatch.GetElapsedTime(start).TotalMilliseconds > 100 ? "slow" : "fast")}");
        return rate;
    }
}`,
"Using patterns to look clever. Two if lines do not need a factory. Wait for the third case.",
"চালাক দেখাতে pattern ব্যবহার। দুটো if-এর জন্য factory লাগে না। তৃতীয়টা আসা পর্যন্ত অপেক্ষা করুন।",
"Where does .NET itself use the decorator?",
".NET নিজে decorator কোথায় ব্যবহার করে?",
"Middleware is one long decorator, and a GZipStream around a FileStream is another.",
"Middleware একটা লম্বা decorator, আর FileStream-এর চারপাশে GZipStream আরেকটা।",
{ lang: "csharp", check: r`from dotnet_lab import *
P = "curl -s -w ' (%{http_code})' -X POST 127.0.0.1:5000/pay/"
site("POST /pay/bkash/1000 #! " + P + "bkash/1000", "POST /pay/card/100 #! " + P + "card/100", "POST /pay/gold/100 #! " + P + "gold/100", "GET /rate/usd #! curl -s 127.0.0.1:5000/rate/usd", "GET /rate/usd again #! curl -s 127.0.0.1:5000/rate/usd")` }],
["Unit tests with Moq, AutoFixture and FluentAssertions · Moq, AutoFixture ও FluentAssertions দিয়ে unit test",
"Three helpers make tests short. Moq builds a fake object from an interface. AutoFixture fills objects with values, so you write only what matters. FluentAssertions reads like a sentence and gives clear error messages.",
"তিন সাহায্যকারী test ছোট করে। Moq interface থেকে নকল object বানায়। AutoFixture object-এ মান ভরে দেয়, আপনি শুধু জরুরিটা লেখেন। FluentAssertions বাক্যের মতো পড়া যায়, error message-ও পরিষ্কার।",
"A film: a stunt man plays the hero (Moq), extras fill the street (AutoFixture), and the critic writes what he saw (assertions).",
"সিনেমা: নায়কের বদলে stuntman (Moq), রাস্তা ভরায় extra-রা (AutoFixture), আর সমালোচক যা দেখল লেখে (assertion)।",
r`// dotnet add package Moq
// dotnet add package AutoFixture.AutoMoq
// dotnet add package FluentAssertions --version 7.2.2       7 is free. From 8 on companies must pay
using AutoFixture;
using AutoFixture.AutoMoq;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using Moq;

// ---- the code under test ----
public class Person { public int Id { get; set; } public string Name { get; set; } = ""; public string Email { get; set; } = ""; public DateTime Birthday { get; set; } }
public interface IPersonRepository { Task<Person?> FindAsync(int id); Task<bool> EmailUsedAsync(string email); Task AddAsync(Person p); }
public interface IMailer { Task SendAsync(string to, string text); }
public class PersonService(IPersonRepository people, IMailer mailer)
{
    public async Task<Person> AddAsync(Person p)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(p.Name);
        if (await people.EmailUsedAsync(p.Email)) throw new InvalidOperationException("Email is used");
        await people.AddAsync(p);
        await mailer.SendAsync(p.Email, "Welcome " + p.Name);
        return p;
    }
}
public class PeopleController(IPersonRepository people) : Controller
{
    public async Task<IActionResult> Details(int id) => await people.FindAsync(id) is { } p ? View(p) : RedirectToAction("Index");
}

// ---- the tests: Arrange, Act, Assert ----
public class PersonTests
{
    readonly IFixture make = new Fixture().Customize(new AutoMoqCustomization());
    readonly Mock<IPersonRepository> people;
    readonly Mock<IMailer> mailer;
    readonly PersonService service;
    public PersonTests()
    {
        people = make.Freeze<Mock<IPersonRepository>>();           // Freeze: everybody gets this same fake
        mailer = make.Freeze<Mock<IMailer>>();
        service = make.Create<PersonService>();                    // the constructor is filled with the fakes
    }

    [Fact] public async Task A_new_person_is_saved_and_gets_a_mail()
    {
        var person = make.Build<Person>().With(p => p.Email, "a@b.com").Create();       // Name, Id, Birthday are filled by themselves
        people.Setup(r => r.EmailUsedAsync("a@b.com")).ReturnsAsync(false);             // teach the fake

        var saved = await service.AddAsync(person);

        saved.Should().BeEquivalentTo(person);                                          // same values, not the same address
        people.Verify(r => r.AddAsync(person), Times.Once);                             // was it really called?
        mailer.Verify(m => m.SendAsync("a@b.com", It.Is<string>(t => t.StartsWith("Welcome"))), Times.Once);
    }

    [Fact] public async Task A_used_email_is_refused_and_nothing_is_saved()
    {
        people.Setup(r => r.EmailUsedAsync(It.IsAny<string>())).ReturnsAsync(true);
        Func<Task> act = () => service.AddAsync(make.Create<Person>());

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("*used*");
        people.Verify(r => r.AddAsync(It.IsAny<Person>()), Times.Never);
    }

    [Theory, InlineData(null), InlineData(""), InlineData("  ")] public async Task A_name_is_needed(string? name) =>
        await service.Invoking(s => s.AddAsync(new Person { Name = name! })).Should().ThrowAsync<ArgumentException>();

    [Fact] public async Task The_controller_shows_the_view_or_goes_back()
    {
        var list = make.CreateMany<Person>(3).ToList();                                 // three people with random values
        people.Setup(r => r.FindAsync(It.IsAny<int>())).ReturnsAsync((int id) => list.Find(p => p.Id == id));
        var controller = new PeopleController(people.Object);

        (await controller.Details(list[1].Id)).Should().BeOfType<ViewResult>().Which.Model.Should().Be(list[1]);
        (await controller.Details(-1)).Should().BeOfType<RedirectToActionResult>().Which.ActionName.Should().Be("Index");
    }
}`,
"Mocking everything, also DbContext. The test then only checks your mocks. For EF Core code use SQLite in memory, see the integration test lesson in the Web API section.",
"সবকিছু mock করা, DbContext-ও। তখন test শুধু আপনার mock-ই যাচাই করে। EF Core code-এর জন্য memory-র SQLite নিন, Web API section-এর integration test lesson দেখুন।",
"Moq or NSubstitute?",
"Moq নাকি NSubstitute?",
"Both are good and do the same. Moq is asked more in jobs. NSubstitute has shorter code.",
"দুটোই ভালো, কাজ এক। চাকরিতে Moq বেশি চায়। NSubstitute-এর code ছোট।",
{ lang: "csharp", check: r`from dotnet_lab import *
tests("Microsoft.AspNetCore.Mvc.Testing@10.0.16", "Moq@4.21.0", "AutoFixture.AutoMoq@4.18.1", "FluentAssertions@7.2.2")` }],
["Filters in depth: order, result, authorization, factory, endpoint filter · Filter গভীরে: ক্রম, result, authorization, factory, endpoint filter",
"The MVC section shows the first filters. Here is the rest: in what order they run, a filter that touches the answer, one that checks a right, one that takes arguments and services, one that can be switched off, and the filter of minimal APIs.",
"MVC section-এ প্রথম filter-গুলো আছে। এখানে বাকিটা: কোন ক্রমে চলে, উত্তর বদলানো filter, অনুমতি দেখার filter, argument ও service নেওয়া filter, বন্ধ করা যায় এমন filter, আর minimal API-র filter।",
"Airport doors: ticket check, bag check, passport, gate. The same doors in the other direction when you come back.",
"Airport-এর দরজা: ticket, ব্যাগ, passport, gate। ফেরার সময় উল্টো ক্রমে একই দরজা।",
r`using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Clock>();
builder.Services.AddTransient<Stamp>();
builder.Services.AddControllers(o =>
{
    o.Filters.Add(new Trace("global"));
    o.Filters.Add(new Trace("global, Order = -1") { Order = -1 });       // smaller = further outside
});
var app = builder.Build();
app.MapControllers();

// ENDPOINT FILTER: the same idea for minimal APIs
app.MapPost("/minimal", (Money m) => $"paid {m.Amount}")
   .AddEndpointFilter<PositiveAmount>()                                  // a class
   .AddEndpointFilter(async (c, next) => { var r = await next(c); return r is string s ? s + " (checked)" : r; });      // or a lambda
app.Run();

public record Money(int Amount);
public class PositiveAmount(Clock clock) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext c, EndpointFilterDelegate next) =>
        c.GetArgument<Money>(0).Amount > 0 ? await next(c) : Results.BadRequest($"Must be positive ({clock.Year})");
}
public class Clock { public int Year => 2026; }

// 1. ORDER. A filter that only prints
public class Trace(string name) : ActionFilterAttribute
{
    public override void OnActionExecuting(ActionExecutingContext c) => Console.WriteLine("in  " + name);
    public override void OnActionExecuted(ActionExecutedContext c) => Console.WriteLine("out " + name);
}
// 2. AUTHORIZATION filter: runs first of all
public class NeedKeyAttribute(string key) : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext c)
    {
        if (c.HttpContext.Request.Headers["X-Key"] != key) c.Result = new UnauthorizedResult();
    }
}
// 3. RESULT filter with a service. [ServiceFilter<Stamp>] takes it from DI
public class Stamp(Clock clock) : IAsyncResultFilter
{
    public Task OnResultExecutionAsync(ResultExecutingContext c, ResultExecutionDelegate next)
    {
        c.HttpContext.Response.Headers["X-Year"] = clock.Year.ToString();        // headers must be written BEFORE next
        return next();
    }
}
// 4. ALWAYS runs, also when another filter stopped the request
public class NoCacheAttribute : Attribute, IAlwaysRunResultFilter
{
    public void OnResultExecuting(ResultExecutingContext c) => c.HttpContext.Response.Headers.CacheControl = "no-store";
    public void OnResultExecuted(ResultExecutedContext c) { }
}
// 5. FACTORY: an attribute with an argument AND a service
public class MinYearAttribute(int year) : Attribute, IFilterFactory
{
    public bool IsReusable => true;
    public IFilterMetadata CreateInstance(IServiceProvider services) => new Check(services.GetRequiredService<Clock>(), year);
    class Check(Clock clock, int year) : IActionFilter
    {
        public void OnActionExecuting(ActionExecutingContext c) { if (clock.Year < year) c.Result = new ObjectResult($"Opens in {year}") { StatusCode = 403 }; }      // short circuit
        public void OnActionExecuted(ActionExecutedContext c) { }
    }
}
// 6. A filter that looks if somebody switched it off
public class SkipLimitAttribute : Attribute, IFilterMetadata;
public class LimitAttribute : ActionFilterAttribute
{
    public override void OnActionExecuting(ActionExecutingContext c)
    {
        if (c.Filters.OfType<SkipLimitAttribute>().Any()) return;
        c.Result = new ObjectResult("Limit reached") { StatusCode = 429 };
    }
}

[Route("[action]"), Trace("controller"), NoCache]
public class DemoController : ControllerBase
{
    [HttpGet, Trace("action")] public string Order() { Console.WriteLine("    THE ACTION"); return "ok"; }
    [HttpGet, NeedKey("abc"), ServiceFilter<Stamp>] public string Secret() => "the secret";
    [HttpGet, MinYear(2030)] public string Future() => "welcome";
    [HttpGet, Limit] public string Limited() => "never";
    [HttpGet, Limit, SkipLimit] public string Free() => "no limit here";
}`,
"Writing your own authorization filter for real rights. Use [Authorize] and policies. An own one is for small things like an API key.",
"আসল অনুমতির জন্য নিজের authorization filter। [Authorize] ও policy নিন। নিজেরটা API key-র মতো ছোট কাজের জন্য।",
"Filter or middleware?",
"Filter নাকি middleware?",
"Middleware for every request, also files. Filter when you need the action, its arguments or its result.",
"সব request-এ, file-সহ: middleware। Action, তার argument বা ফল লাগলে filter।",
{ lang: "csharp", check: r`from dotnet_lab import *
c = "curl -s -w ' (%{http_code})' 127.0.0.1:5000/"; h = "curl -si 127.0.0.1:5000/"; g = " | grep -E 'HTTP|X-Year|Cache|secret' | tr -d '\\r' | paste -sd' '"; q = " | tail -40"
J = " -H 'Content-Type: application/json' -d "
os.environ.pop("X", None)
site("GET /order #! " + c + "order", "GET /secret #! " + h + "secret" + g, "GET /secret with the key #! " + h + "secret -H 'X-Key: abc'" + g, "GET /future #! " + c + "future > /tmp/f; cat /tmp/f", "POST /minimal 5 #! " + c + "minimal" + J + "'{\"amount\":5}'", "POST /minimal -5 #! " + c + "minimal" + J + "'{\"amount\":-5}'", "GET /limited, GET /free #! " + c + "limited; echo; " + c + "free")` }],
["Serilog: files, database, Seq, and one line per request · Serilog: file, database, Seq, আর প্রতি request-এ এক লাইন",
"ILogger is the pen, Serilog decides where the ink goes: console, file, database, Seq. A place is called a sink. Serilog also adds facts to each line by itself, like the user and the request id, and writes one good line for each request.",
"ILogger হলো কলম, Serilog ঠিক করে কালি কোথায় যাবে: console, file, database, Seq। একেকটা জায়গার নাম sink। প্রতি লাইনে নিজে থেকেই তথ্য যোগ করে, যেমন user ও request id, আর প্রতি request-এ একটা ভালো লাইন লেখে।",
"One reporter, many newspapers. He writes once, and it is printed everywhere.",
"এক সাংবাদিক, অনেক পত্রিকা। একবার লেখেন, সব জায়গায় ছাপে।",
r`// dotnet add package Serilog.AspNetCore       and one package for each sink: Serilog.Sinks.SQLite, Serilog.Sinks.MSSqlServer, Serilog.Sinks.Seq
using Microsoft.AspNetCore.HttpLogging;
using Serilog;
using Serilog.Context;
using Serilog.Events;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((context, services, log) => log
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)           // the framework talks too much
    .Enrich.FromLogContext()                                                        // RequestId and what you push
    .Enrich.WithProperty("App", "BankApi")                                          // on every line
    .WriteTo.Console(outputTemplate: "[{Level:u3}] {Message:lj} | user={UserName} app={App}{NewLine}{Exception}")
    .WriteTo.File("logs/bank-.log", rollingInterval: RollingInterval.Day, retainedFileCountLimit: 30, fileSizeLimitBytes: 50_000_000)
    .WriteTo.SQLite(Path.GetFullPath("logs.db"), tableName: "Logs", batchSize: 1)
    // .WriteTo.Seq("http://localhost:5341")      docker run -d -e ACCEPT_EULA=Y -p 5341:80 datalust/seq      search in the browser
);
builder.Services.AddHttpLogging(o =>                                                // built in, without Serilog: the raw requests
{
    o.LoggingFields = HttpLoggingFields.RequestMethod | HttpLoggingFields.RequestPath | HttpLoggingFields.ResponseStatusCode;
    o.CombineLogs = true;                                                           // never log bodies of login or payment
});
builder.Services.AddScoped<PaymentService>();
var app = builder.Build();

app.Use(async (http, next) =>
{
    using (LogContext.PushProperty("UserName", http.Request.Query["user"].FirstOrDefault() ?? "guest")) await next();      // all lines inside get it
});
app.UseSerilogRequestLogging(o =>                                                   // ONE line for each request, with the time
{
    o.MessageTemplate = "{RequestMethod} {RequestPath} gave {StatusCode}";          // the usual one also has {Elapsed}
    o.GetLevel = (http, ms, error) => error is not null || http.Response.StatusCode >= 500 ? LogEventLevel.Error : ms > 500 ? LogEventLevel.Warning : LogEventLevel.Information;
});
app.MapPost("/pay/{amount:int}", async (int amount, PaymentService s) => await s.PayAsync(amount));
app.Run();

public class PaymentService(ILogger<PaymentService> log, IDiagnosticContext diagnostic)
{
    public async Task<string> PayAsync(int amount)
    {
        log.LogInformation("Paying {Amount} to {@Shop}", amount, new { Id = 7, Name = "Efte Store" });      // @ keeps the object as an object
        await Task.Delay(amount > 1000 ? 600 : 10);                                 // big payments are slow here
        diagnostic.Set("Amount", amount);                                           // goes into the request line of this request
        if (amount == 13) { log.LogError(new InvalidOperationException("bank is down"), "Payment of {Amount} failed", amount); return "failed"; }
        return "paid";
    }
}
/*  THE SAME IN appsettings.json, so you can change it live:   log.ReadFrom.Configuration(context.Configuration)
    { "Serilog": { "MinimumLevel": { "Default": "Information", "Override": { "Microsoft": "Warning" } },
                   "WriteTo": [ { "Name": "Console" }, { "Name": "File", "Args": { "path": "logs/bank-.log", "rollingInterval": "Day" } } ] } }      */`,
"LogInformation($\"Paying {amount}\"). The $ makes one flat text, and you lose the search by Amount.",
"LogInformation($\"Paying {amount}\")। $ একটা চ্যাপ্টা লেখা বানায়, Amount দিয়ে খোঁজা যায় না।",
"File, database or Seq?",
"File, database নাকি Seq?",
"Small server: files. Team: Seq or Grafana Loki. A database only when a rule asks for it, because it grows fast.",
"ছোট server: file। Team: Seq বা Grafana Loki। Database শুধু নিয়মে চাইলে, কারণ দ্রুত বড় হয়।",
{ lang: "csharp", check: r`from dotnet_lab import *
import shutil, sqlite3
PK = ("Serilog.AspNetCore@11.0.1", "Serilog.Sinks.SQLite@7.0.0"); import dotnet_lab as L; project(PK); a = L.app; shutil.rmtree(a / "logs", ignore_errors=True)
P = lambda n, u: f"curl -s -X POST '127.0.0.1:5000/pay/{n}?user={u}'"
site("POST /pay/300?user=rahim #! " + P(300, "rahim"), "POST /pay/5000?user=salma #! " + P(5000, "salma"), "POST /pay/13?user=mina #! " + P(13, "mina"), "ls logs #! sleep 1; ls " + str(a / "logs") + " | sed -E 's/[0-9]{8}/<date>/'", "the last line of the file #! tail -1 " + str(a / "logs") + "/*.log | cut -c32-", packages=PK, settings={"Logging__LogLevel__Default": "Information"})
time.sleep(1); d = sqlite3.connect(str(a / "logs.db")); print("$ SELECT Level, RenderedMessage FROM Logs WHERE Level <> 'Information'")
for r in d.execute("SELECT Level, RenderedMessage FROM Logs WHERE Level <> 'Information'"): print(" | ".join(r))
print("$ all lines about Amount = 5000"); print(d.execute("SELECT Properties FROM Logs WHERE json_extract(Properties, '$.Amount') = 5000 LIMIT 1").fetchone()[0][:110] + "...")` }],
["Export and import: CSV, Excel and PDF · Export ও import: CSV, Excel ও PDF",
"Every office asks: 'can I have it in Excel?'. CSV is plain text and easy. Excel comes from ClosedXML, PDF from QuestPDF. For the way back, the user uploads an Excel file and you check every row before you save.",
"সব অফিসে বলে: 'Excel-এ পাব?'। CSV সাধারণ লেখা, সহজ। Excel বানায় ClosedXML, PDF বানায় QuestPDF। উল্টো পথে user Excel file দেয়, আর save-এর আগে প্রতিটা row যাচাই করেন।",
"The same list written on three papers: a note, a table with a frame, and a letter with a stamp.",
"একই তালিকা তিন কাগজে: চিরকুট, ছক করা table, আর সিল দেওয়া চিঠি।",
r`// dotnet add package ClosedXML            dotnet add package QuestPDF
using System.Text;
using ClosedXML.Excel;
using Microsoft.AspNetCore.Mvc;
using QuestPDF.Fluent;
using QuestPDF.Helpers;

QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;      // free for small companies. Read their license first
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

public record Staff(string Name, decimal Salary, DateTime Joined);

[Route("staff")]
public class StaffController : ControllerBase
{
    static readonly List<Staff> all = [new("Rahim, Uddin", 50000, new(2024, 1, 5)), new("Salma", 70000, new(2025, 3, 9)), new("=1+1", 10, new(2026, 1, 1))];

    [HttpGet("csv")]
    public IActionResult Csv()
    {
        static string Safe(string s)
        {
            if (s.Length > 0 && "=+-@\t".Contains(s[0])) s = "'" + s;                          // Excel must not run it as a formula
            return s.Contains(',') || s.Contains('"') || s.Contains('\n') ? $"\"{s.Replace("\"", "\"\"")}\"" : s;
        }
        var text = new StringBuilder("Name,Salary,Joined\n");
        foreach (var s in all) text.Append($"{Safe(s.Name)},{s.Salary},{s.Joined:yyyy-MM-dd}\n");
        byte[] bytes = [.. Encoding.UTF8.GetPreamble(), .. Encoding.UTF8.GetBytes(text.ToString())];      // the mark at the start: Excel then shows Bangla correctly
        return File(bytes, "text/csv", "staff.csv");
    }

    [HttpGet("excel")]
    public IActionResult Excel()
    {
        using var book = new XLWorkbook();
        var sheet = book.AddWorksheet("Staff");
        sheet.Cell(1, 1).InsertTable(all);                                                       // titles, rows and filter buttons in one line
        sheet.Column(2).Style.NumberFormat.Format = "#,##0";
        sheet.Column(3).Style.DateFormat.Format = "dd-MMM-yyyy";
        int end = all.Count + 2;
        sheet.Cell(end, 1).Value = "Total";
        sheet.Cell(end, 2).FormulaA1 = $"SUM(B2:B{end - 1})";                                    // a real formula, it lives on in Excel
        sheet.Row(end).Style.Font.Bold = true;
        sheet.Columns().AdjustToContents();
        var stream = new MemoryStream();
        book.SaveAs(stream); stream.Position = 0;                                                // back to the start, or the file is empty
        return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "staff.xlsx");
    }

    [HttpGet("pdf")]
    public IActionResult Pdf() => File(Document.Create(d => d.Page(page =>
    {
        page.Size(PageSizes.A4); page.Margin(40);
        page.Header().Text("Staff list").FontSize(20).Bold();
        page.Content().PaddingVertical(10).Table(t =>
        {
            t.ColumnsDefinition(c => { c.RelativeColumn(3); c.RelativeColumn(1); });
            foreach (var s in all) { t.Cell().BorderBottom(1).Padding(5).Text(s.Name); t.Cell().BorderBottom(1).Padding(5).AlignRight().Text($"{s.Salary:N0}"); }
        });
        page.Footer().AlignCenter().Text(x => { x.Span("Page "); x.CurrentPageNumber(); x.Span(" / "); x.TotalPages(); });
    })).GeneratePdf(), "application/pdf", "staff.pdf");

    [HttpPost("import"), RequestSizeLimit(2_000_000)]
    public IActionResult Import(IFormFile file)
    {
        if (Path.GetExtension(file.FileName).ToLowerInvariant() != ".xlsx") return BadRequest("Send an .xlsx file");
        var good = new List<Staff>(); var errors = new List<string>();
        using var stream = file.OpenReadStream(); using var book = new XLWorkbook(stream);
        foreach (var row in book.Worksheet(1).RowsUsed().Skip(1).Take(5000))                     // skip the titles, not more than 5000
        {
            string name = row.Cell(1).GetString().Trim();
            if (name == "") errors.Add($"Row {row.RowNumber()}: no name");
            else if (!row.Cell(2).TryGetValue(out decimal salary) || salary <= 0) errors.Add($"Row {row.RowNumber()}: '{row.Cell(2).GetString()}' is not a salary");
            else good.Add(new(name, salary, row.Cell(3).TryGetValue(out DateTime d) ? d : DateTime.Today));
        }
        if (errors.Count > 0) return BadRequest(new { errors });                                 // all or nothing
        all.AddRange(good);                                                                      // with EF Core: AddRange and one SaveChanges
        return Ok(new { added = good.Count });
    }
}`,
"Making an Excel file with 500,000 rows in memory during a request. Make it in the background and send a link, see 'Long work' in the Web API section.",
"Request-এর মধ্যে memory-তে 500,000 row-এর Excel বানানো। Background-এ বানিয়ে link দিন, Web API section-এ 'লম্বা কাজ' দেখুন।",
"Which free libraries are safe in a company?",
"Company-তে কোন free library নিরাপদ?",
"ClosedXML is MIT, free for all. EPPlus and QuestPDF have rules for bigger companies. Read the license page before you add a package.",
"ClosedXML হলো MIT, সবার জন্য free। EPPlus ও QuestPDF-এ বড় company-র জন্য নিয়ম আছে। Package যোগ করার আগে license পড়ুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
import openpyxl
b = openpyxl.Workbook(); w = b.active
for r in (["Name", "Salary"], ["Karim", 40000], ["", 5], ["Mina", "abc"]): w.append(r)
b.save("/tmp/bad.xlsx"); w.delete_rows(3, 2); b.save("/tmp/good.xlsx")
u = "127.0.0.1:5000/staff/"
site("GET /staff/csv #! curl -s " + u + "csv | tail -c +4", "GET /staff/excel, opened again #! curl -s " + u + "excel -o /tmp/s.xlsx; python3 -c \"import openpyxl; [print([str(c)[:12] for c in r]) for r in openpyxl.load_workbook('/tmp/s.xlsx').active.values]\"", "GET /staff/pdf, the text inside #! curl -s " + u + "pdf -o /tmp/s.pdf; pdftotext -layout /tmp/s.pdf - | grep -v '^\\s*$'", "POST /staff/import with bad rows #! curl -s " + u + "import -F file=@/tmp/bad.xlsx", "POST /staff/import a good file #! curl -s " + u + "import -F file=@/tmp/good.xlsx", packages=("ClosedXML@0.105.1", "QuestPDF@2026.9.2"))` }],
["Client checks, script fallback, active menu · Browser-এ যাচাই, script fallback, active menu",
"Small things that make a site feel finished. The browser checks the form before sending. Files get a version, so users never see old css. When a CDN is down, a local copy is used. The menu shows where you are.",
"ছোট জিনিস যা site-কে পূর্ণ করে। পাঠানোর আগে browser form যাচাই করে। File-এর version থাকে, তাই user পুরোনো css দেখে না। CDN বন্ধ থাকলে নিজের copy চলে। Menu দেখায় আপনি কোথায়।",
"A shop that is not only full of goods, but also has light, signs and a clean floor.",
"দোকানে শুধু মাল নয়, আলো, চিহ্ন আর পরিষ্কার মেঝেও আছে।",
r`using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.MapDefaultControllerRoute();
app.Run();

public class Join { [Required, StringLength(20, MinimumLength = 3)] public string? Name { get; set; } [Range(18, 60)] public int Age { get; set; } }
public class HomeController : Controller
{
    [HttpGet] public IActionResult Index() => View(new Join());
    [HttpPost] public IActionResult Index(Join form) => ModelState.IsValid ? Content("saved by the server: " + form.Name) : View(form);
    public IActionResult About() => View();
}

// <a nav asp-controller="Home" asp-action="About">  gets class="active" on its own page
[HtmlTargetElement("a", Attributes = "nav")]
public class NavTagHelper : TagHelper
{
    [ViewContext, HtmlAttributeNotBound] public ViewContext View { get; set; } = null!;
    [HtmlAttributeName("asp-action")] public string? Action { get; set; }
    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        output.Attributes.RemoveAll("nav");
        if (string.Equals(View.RouteData.Values["action"]?.ToString(), Action, StringComparison.OrdinalIgnoreCase))
        {
            output.Attributes.SetAttribute("class", "active");
            output.Attributes.SetAttribute("aria-current", "page");                    // for people who listen to the page
        }
    }
}
// === Views/Shared/_Layout.cshtml
<!doctype html><html lang="en"><head><title>Club</title>
<link rel="stylesheet" href="~/site.css" asp-append-version="true" />
</head><body>
<nav><a nav asp-controller="Home" asp-action="Index">Join</a> <a nav asp-controller="Home" asp-action="About">About</a></nav>
@RenderBody()
<img src="~/logo.svg" asp-append-version="true" alt="Club logo" />
<script src="https://cdn.example.com/check.js"
        asp-fallback-src="~/check.js" asp-fallback-test="window.checkForms"></script>
</body></html>
// === Views/Home/Index.cshtml
@model Join
<form asp-action="Index" novalidate>
  <input asp-for="Name" placeholder="Name" /> <span asp-validation-for="Name"></span>
  <input asp-for="Age" /> <span asp-validation-for="Age"></span>
  <button>Join</button>
</form>
// === Views/Home/About.cshtml
<p>We play chess.</p>
// === wwwroot/site.css
.active { font-weight: bold } .field-validation-error { color: #b3261e }
// === wwwroot/logo.svg
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="9" fill="teal"/></svg>
// === wwwroot/check.js
// A small version of jquery.validate.unobtrusive: it reads the data-val-* attributes that asp-for wrote
window.checkForms = true;
function check(input) {
  const d = input.dataset, v = input.value.trim(), n = +v;
  const wrong = d.valRequired && !v ? d.valRequired
    : d.valLength && v && (v.length < +(d.valLengthMin ?? 0) || v.length > +d.valLengthMax) ? d.valLength
    : d.valRange && (Number.isNaN(n) || n < +d.valRangeMin || n > +d.valRangeMax) ? d.valRange : "";
  const place = document.querySelector('[data-valmsg-for="' + input.name + '"]');
  place.textContent = wrong; place.className = wrong ? "field-validation-error" : "field-validation-valid";
  return !wrong;
}
document.querySelectorAll("form").forEach(form => {
  const inputs = [...form.querySelectorAll('[data-val="true"]')];
  inputs.forEach(i => i.addEventListener("blur", () => check(i)));
  form.addEventListener("submit", e => { if (!inputs.map(check).every(Boolean)) e.preventDefault(); });
});`,
"Only client checks. curl does not run JavaScript. The server must check again, always.",
"শুধু browser-এর যাচাই। curl JavaScript চালায় না। Server-কে সবসময় আবার যাচাই করতে হবে।",
"Why novalidate on the form?",
"Form-এ novalidate কেন?",
"The browser has its own bubbles for errors. novalidate turns them off, so only our messages are seen.",
"Browser-এর নিজের error bubble আছে। novalidate তা বন্ধ করে, তাই শুধু আমাদের message দেখা যায়।",
{ lang: "csharp", check: r`from dotnet_lab import *
site("what asp-for writes #! curl -s 127.0.0.1:5000/ | grep -o '<input[^>]*placeholder[^>]*>'", "version numbers #! curl -s 127.0.0.1:5000/ | grep -oE '(site.css|logo.svg)\\?v=.{6}'", js="""
let posts = 0; p.on("request", r => { if (r.method() === "POST") posts++; }); await p.route("https://cdn.example.com/**", r => r.abort());
await p.goto(u); say("the CDN is down, our copy runs: " + await p.evaluate(() => window.checkForms)); say("menu: " + await p.innerText("nav .active"));
await p.getByPlaceholder("Name").fill("Al"); await p.locator("#Age").fill("9"); await p.getByRole("button").click();
say("two errors: " + (await p.locator(".field-validation-error").allInnerTexts()).join(" | ")); say("sent to the server: " + posts + " times");
await p.getByPlaceholder("Name").fill("Salma"); await p.locator("#Age").fill("22"); await p.locator("#Age").blur(); await p.getByRole("button").click(); await p.getByText("saved by the server").waitFor(); say(await p.innerText("body")); await p.goto(u + "/Home/About"); say("menu: " + await p.innerText("nav .active"));""")` }],
["Identity with a Web API: register, login, JWT · Web API-তে Identity: register, login, JWT",
"In MVC Identity gives a cookie. A phone app wants a token. Keep the same user tables, check the password with Identity, and make a JWT with the user's id and roles. The API checks the signature on every request and asks no database.",
"MVC-তে Identity cookie দেয়। Phone app চায় token। একই user table রাখুন, Identity দিয়ে password যাচাই করুন, আর user-এর id ও role দিয়ে JWT বানান। API প্রতি request-এ শুধু সই যাচাই করে, database লাগে না।",
"The office checks your papers once and gives you a stamped card. The guards only look at the stamp.",
"Office একবার কাগজ দেখে সিল দেওয়া card দেয়। পাহারাদার শুধু সিল দেখে।",
r`using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var jwt = builder.Configuration.GetSection("Jwt");
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!));                       // 32 letters or more, from a secret

builder.Services.AddDbContext<Db>(o => o.UseSqlite("Data Source=api-users.db"));
builder.Services.AddIdentityCore<IdentityUser>(o => { o.User.RequireUniqueEmail = true; o.Password.RequireNonAlphanumeric = false; o.Password.RequireUppercase = false; })
    .AddRoles<IdentityRole>().AddEntityFrameworkStores<Db>().AddSignInManager();               // "Core" = without the cookie pages
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;                                                                // keep the short names: sub, role
    o.TokenValidationParameters = new() { ValidIssuer = jwt["Issuer"], ValidAudience = jwt["Audience"], IssuerSigningKey = key, NameClaimType = "email", RoleClaimType = "role", ClockSkew = TimeSpan.FromSeconds(30) };
});
builder.Services.AddAuthorization();
builder.Services.AddValidation();
builder.Services.AddScoped<TokenMaker>();
var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
using (var scope = app.Services.CreateScope())
{
    await scope.ServiceProvider.GetRequiredService<Db>().Database.EnsureCreatedAsync();
    await scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>().CreateAsync(new("customer"));
}

app.MapPost("/register", async (Register body, UserManager<IdentityUser> users, TokenMaker tokens) =>
{
    var user = new IdentityUser { UserName = body.Email, Email = body.Email };
    var made = await users.CreateAsync(user, body.Password);
    if (!made.Succeeded) return Results.ValidationProblem(made.Errors.GroupBy(e => e.Code).ToDictionary(g => g.Key, g => g.Select(e => e.Description).ToArray()));
    await users.AddToRoleAsync(user, "customer");
    return Results.Ok(await tokens.MakeAsync(user));
});
app.MapPost("/login", async (Login body, UserManager<IdentityUser> users, SignInManager<IdentityUser> signIn, TokenMaker tokens) =>
{
    var user = await users.FindByEmailAsync(body.Email);
    if (user is null) return Results.Unauthorized();
    var result = await signIn.CheckPasswordSignInAsync(user, body.Password, lockoutOnFailure: true);      // counts wrong tries, makes no cookie
    return result.Succeeded ? Results.Ok(await tokens.MakeAsync(user)) : Results.Unauthorized();
});
app.MapGet("/me", (ClaimsPrincipal me) => new { email = me.Identity!.Name, id = me.FindFirst("sub")!.Value[..4] + "...", customer = me.IsInRole("customer") }).RequireAuthorization();
app.MapGet("/admin", () => "secret").RequireAuthorization(p => p.RequireRole("admin"));
app.Run();

public record Register([Required, EmailAddress] string Email, [Required] string Password);
public record Login([Required] string Email, [Required] string Password);
public class Db(DbContextOptions<Db> o) : IdentityDbContext<IdentityUser>(o);
public class TokenMaker(UserManager<IdentityUser> users, IConfiguration config)
{
    public async Task<object> MakeAsync(IdentityUser user)
    {
        var claims = new List<Claim> { new("sub", user.Id), new("email", user.Email!), new("jti", Guid.NewGuid().ToString()) };
        claims.AddRange((await users.GetRolesAsync(user)).Select(r => new Claim("role", r)));
        var ends = DateTime.UtcNow.AddMinutes(10);
        string token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = config["Jwt:Issuer"], Audience = config["Jwt:Audience"], Expires = ends, Subject = new ClaimsIdentity(claims),
            SigningCredentials = new(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!)), SecurityAlgorithms.HmacSha256)
        });
        return new { token, ends };
    }
}`,
"Putting the phone number or the salary into the token. It is only signed and not hidden.",
"Token-এ phone নম্বর বা বেতন রাখা। এটা শুধু সই করা, লুকানো নয়।",
"How do I log somebody out at once?",
"কাউকে সঙ্গে সঙ্গে logout করাব কীভাবে?",
"Close his refresh token and wait at most 10 minutes. For a bank, also check the jti against a black list in Redis.",
"তার refresh token বন্ধ করুন, সর্বোচ্চ 10 মিনিট অপেক্ষা। Bank হলে Redis-এর black list-এ jti-ও দেখুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
import json
J = " -H 'Content-Type: application/json' -d '"; u = "127.0.0.1:5000"; B = lambda e, p: J + json.dumps(dict(email=e, password=p)) + "'"
W = "curl -s -w ' (%{http_code})' " + u; cut = " | sed -E 's/(eyJ.{6})[^\"]*/\\1.../; s/,.ends.:.[^\"]*.//; s/.*errors.:/errors: /; s/,.traceId.[^}]*//'"
T = "T=$(curl -s " + u + "/login" + B("rahim@mail.com", "biryani-123") + " | cut -d'\"' -f4); "; A = " -H \"Authorization: Bearer $T\""
site("POST /register with a short password #! " + W + "/register" + B("rahim@mail.com", "abc") + cut, "POST /register #! " + W + "/register" + B("rahim@mail.com", "biryani-123") + cut, "POST /login, wrong password #! " + W + "/login" + B("rahim@mail.com", "x") + cut, "POST /login #! " + W + "/login" + B("rahim@mail.com", "biryani-123") + cut, "the middle part of the token #! " + T + "echo $T | cut -d. -f2 | python3 -c \"import sys,base64,json; d=json.loads(base64.urlsafe_b64decode(sys.stdin.read().strip()+'==')); print({k: d[k] for k in ('email','role','iss')})\"", "GET /me with the token #! " + T + W + "/me" + A, "GET /admin with the token #! " + T + W + "/admin" + A, "GET /me without a token #! " + W + "/me", packages=("Microsoft.AspNetCore.Identity.EntityFrameworkCore@10.0.16", "Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.AspNetCore.Authentication.JwtBearer@10.0.16"), settings={"Jwt__Key": "only-for-this-lesson-0123456789-0123456789", "Jwt__Issuer": "bank", "Jwt__Audience": "bank-app"})` }],
["OpenAPI and Swagger: a page that explains your API · OpenAPI ও Swagger: যে page আপনার API বোঝায়",
"OpenAPI is a file that lists every address, what goes in and what comes out. .NET 10 writes it from your code and from the /// comments. Swagger UI or Scalar turns the file into a page with 'Try it' buttons. Other teams can make a client from it.",
"OpenAPI এমন file যা প্রতিটা address, কী ঢোকে, কী বের হয় তা লেখে। .NET 10 আপনার code আর /// comment থেকে তা বানায়। Swagger UI বা Scalar file-টাকে 'Try it' button-সহ page বানায়। অন্য team তা থেকে client বানাতে পারে।",
"The menu card of a restaurant, with a picture, the price, and what is inside.",
"Restaurant-এর menu card, ছবি, দাম আর ভেতরে কী আছে তা-সহ।",
r`// in the .csproj:  <GenerateDocumentationFile>true</GenerateDocumentationFile>      so the /// comments are used
// dotnet add package Microsoft.AspNetCore.OpenApi
// the page:  dotnet add package Scalar.AspNetCore           app.MapScalarApiReference();                          /scalar
//       or:  dotnet add package Swashbuckle.AspNetCore.SwaggerUI    app.UseSwaggerUI(o => o.SwaggerEndpoint("/openapi/v1.json", "v1"));   /swagger
using Microsoft.AspNetCore.Mvc;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddOpenApi("v1", o =>
{
    o.AddDocumentTransformer((doc, context, stop) =>
    {
        doc.Info = new() { Title = "Bank API", Version = "v1", Description = "Accounts of Efte Bank", Contact = new() { Email = "api@bank.com" } };
        doc.Components ??= new();
        doc.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
        {
            ["Bearer"] = new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT" }      // the page gets a lock button
        };
        return Task.CompletedTask;
    });
});
var app = builder.Build();
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();                             // /openapi/v1.json
    app.MapOpenApi("/openapi/{documentName}.yaml");
}
app.MapControllers();
app.Run();

/// <summary>One bank account</summary>
public class Account
{
    /// <summary>The number on the card</summary>
    /// <example>ACC-1001</example>
    public required string Number { get; set; }
    /// <summary>Money in taka</summary>
    /// <example>900.50</example>
    public decimal Balance { get; set; }
}

[ApiController, Route("api/accounts"), Produces("application/json"), Tags("Accounts")]
public class AccountsController : ControllerBase
{
    /// <summary>Find one account</summary>
    /// <remarks>Only the owner may see it.</remarks>
    /// <param name="number">For example ACC-1001</param>
    /// <response code="200">The account</response>
    /// <response code="404">No such number</response>
    [HttpGet("{number}", Name = "GetAccount")]
    [ProducesResponseType<Account>(200), ProducesResponseType<ProblemDetails>(404)]
    public ActionResult<Account> One(string number) => number == "ACC-1001" ? new Account { Number = number, Balance = 900 } : NotFound();

    [HttpGet("old"), Obsolete("Use GetAccount")] public string Old() => "old";       // shown with a line through it
    [HttpGet("hidden"), ApiExplorerSettings(IgnoreApi = true)] public string Hidden() => "not on the page";
}
/*  A CLIENT IN ONE COMMAND, no hand-written HttpClient
    dotnet tool install --global Microsoft.OpenApi.Kiota
    kiota generate -l CSharp -d http://localhost:5000/openapi/v1.json -o Client -c BankClient
    for Angular or React:  npx openapi-typescript http://localhost:5000/openapi/v1.json -o api.ts      */`,
"A Name that changes later. Generated clients use it as the method name, so all of them break.",
"Name পরে বদলে ফেলা। Generate করা client এটাকে method-এর নাম বানায়, তাই সব ভেঙে যায়।",
"Swashbuckle, NSwag or the built-in one?",
"Swashbuckle, NSwag নাকি built-in?",
"New project: the built-in one for the file, plus Scalar or Swagger UI for the page. Old projects mostly have Swashbuckle, and it is still fine.",
"নতুন project: file-এর জন্য built-in, page-এর জন্য Scalar বা Swagger UI। পুরোনো project-এ বেশি Swashbuckle, সেটাও চলে।",
{ lang: "csharp", check: r`from dotnet_lab import *
def docs(app):
    f = app / "app.csproj"; t = f.read_text()
    if "GenerateDocumentationFile" not in t: f.write_text(t.replace("</PropertyGroup>", "<GenerateDocumentationFile>true</GenerateDocumentationFile><NoWarn>$(NoWarn);CS1591</NoWarn></PropertyGroup>", 1))
PK = ("Microsoft.AspNetCore.OpenApi@10.0.16",); project(PK)
pathlib.Path("/tmp/dotnet-lab/see.py").write_text("""import json, sys
d = json.load(sys.stdin); print("openapi", d["openapi"], "|", d["info"]["title"], "|", d["info"]["description"])
for p, ops in d["paths"].items():
    for m, o in ops.items():
        print(m.upper(), p, "|", o.get("summary", "-"), "| old" if o.get("deprecated") else "")
        for x in o.get("parameters", []): print("   in: ", x["name"], "-", x.get("description"))
        for c, r in o["responses"].items(): print("   out:", c, "-", r["description"])
a = d["components"]["schemas"]["Account"]; print("Account:", a.get("description")); [print("  ", k, "-", v.get("description"), "|", v.get("examples") or v.get("example") or v.get("default")) for k, v in a["properties"].items()]
print("lock button:", d["components"]["securitySchemes"]["Bearer"]["scheme"])""")
site("GET /openapi/v1.json, in short #! curl -s 127.0.0.1:5000/openapi/v1.json | python3 /tmp/dotnet-lab/see.py", "GET /openapi/v1.yaml | head -5 #! curl -s 127.0.0.1:5000/openapi/v1.yaml | head -5", packages=PK, environment="Development", before=docs)` }],
["Angular and .NET: full list, add, change, delete · Angular ও .NET: পুরো list, যোগ, বদল, মোছা",
"Two programs work together: Angular in the browser on port 4200, the API on port 5000. The browser asks the API first: may this page call you? That is CORS. Then GET, POST, PUT and DELETE go over with HttpClient.",
"দুই program একসঙ্গে কাজ করে: browser-এ Angular port 4200-এ, API port 5000-এ। Browser আগে API-কে জিজ্ঞেস করে: এই page কি তোমাকে ডাকতে পারে? সেটাই CORS। তারপর HttpClient দিয়ে GET, POST, PUT, DELETE যায়।",
"A shop window and a store room, in two buildings. A boy runs between them, and the guard knows his face.",
"দোকানের সামনের অংশ আর গুদাম দুই বাড়িতে। একটা ছেলে মাঝে দৌড়ায়, পাহারাদার তার মুখ চেনে।",
"using System.ComponentModel.DataAnnotations;\n\nvar builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddValidation();\nbuilder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(\"http://localhost:4200\").WithMethods(\"GET\", \"POST\", \"PUT\", \"DELETE\").WithHeaders(\"Content-Type\", \"Authorization\")));\nvar app = builder.Build();\napp.UseCors();                                                    // before the endpoints\n\nvar cities = new List<City> { new(1, \"Dhaka\"), new(2, \"Rajshahi\") };\nvar api = app.MapGroup(\"/api/cities\");\napi.MapGet(\"/\", () => cities.OrderBy(c => c.Name));\napi.MapPost(\"/\", (SaveCity body) => { var c = new City(cities.Select(x => x.Id).DefaultIfEmpty().Max() + 1, body.Name); cities.Add(c); return Results.Created(\"/api/cities/\" + c.Id, c); });\napi.MapPut(\"/{id:int}\", (int id, SaveCity body) => { int i = cities.FindIndex(c => c.Id == id); if (i < 0) return Results.NotFound(); cities[i] = new(id, body.Name); return Results.NoContent(); });\napi.MapDelete(\"/{id:int}\", (int id) => cities.RemoveAll(c => c.Id == id) > 0 ? Results.NoContent() : Results.NotFound());\napp.Run();\n\npublic record City(int Id, string Name);\npublic record SaveCity([Required, StringLength(40, MinimumLength = 2)] string Name);      // must be public! Without it the check is skipped, with no error\n// === angular/src/app/cities.service.ts\nimport { HttpClient } from \"@angular/common/http\";\nimport { Injectable, inject } from \"@angular/core\";\n\nexport interface City { id: number; name: string; }\n\n@Injectable({ providedIn: \"root\" })\nexport class CitiesService {                                      // all talk with the server is here\n  private http = inject(HttpClient);\n  private url = \"http://localhost:5000/api/cities\";\n  list() { return this.http.get<City[]>(this.url); }\n  add(name: string) { return this.http.post<City>(this.url, { name }); }\n  change(city: City) { return this.http.put<void>(`${this.url}/${city.id}`, { name: city.name }); }\n  remove(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }\n}\n// === angular/src/app/app.ts\nimport { Component, inject, signal } from \"@angular/core\";\nimport { FormsModule } from \"@angular/forms\";\nimport { Observable } from \"rxjs\";\nimport { CitiesService, City } from \"./cities.service\";\n\n@Component({\n  selector: \"app-root\",\n  imports: [FormsModule],\n  template: `\n    <h1>Cities</h1>\n    <form (ngSubmit)=\"add()\"><input name=\"name\" [(ngModel)]=\"newName\" placeholder=\"New city\" /> <button>Add</button></form>\n    @if (error()) { <p role=\"alert\">{{ error() }}</p> }\n    <ul>\n      @for (city of cities(); track city.id) {\n        <li>\n          @if (editing()?.id === city.id) {\n            <input [(ngModel)]=\"editName\" aria-label=\"City name\" /> <button (click)=\"save(city)\">Save</button>\n          } @else {\n            <span>{{ city.name }}</span> <button (click)=\"edit(city)\">Edit</button> <button (click)=\"remove(city)\">Delete</button>\n          }\n        </li>\n      } @empty { <li>No cities yet</li> }\n    </ul>`,\n})\nexport class App {\n  private api = inject(CitiesService);\n  cities = signal<City[]>([]);\n  editing = signal<City | null>(null);\n  error = signal(\"\");\n  newName = \"\"; editName = \"\";\n\n  constructor() { this.load(); }\n  load() { this.api.list().subscribe({ next: (c) => this.cities.set(c), error: () => this.error.set(\"The server does not answer\") }); }\n  add() { this.run(this.api.add(this.newName), () => (this.newName = \"\")); }\n  edit(c: City) { this.editing.set(c); this.editName = c.name; }\n  save(c: City) { this.run(this.api.change({ ...c, name: this.editName }), () => this.editing.set(null)); }\n  remove(c: City) { this.run(this.api.remove(c.id)); }\n\n  private run(call: Observable<unknown>, after = () => {}) {       // one place for \"do it, then load again, or show the error\"\n    this.error.set(\"\");\n    call.subscribe({ next: () => { after(); this.load(); }, error: (e) => this.error.set(Object.values(e.error?.errors ?? { x: [\"Something went wrong\"] }).flat().join(\" \")) });\n  }\n}\n// === angular/src/app/app.config.ts\nimport { ApplicationConfig } from \"@angular/core\";\nimport { provideHttpClient, withFetch } from \"@angular/common/http\";\nexport const appConfig: ApplicationConfig = { providers: [provideHttpClient(withFetch())] };",
"'It works in Postman but not in the browser'. That is CORS. Postman does not ask, the browser does.",
"'Postman-এ চলে, browser-এ চলে না'। এটা CORS। Postman জিজ্ঞেস করে না, browser করে।",
"Can both live on one address, without CORS?",
"দুটো কি এক address-এ, CORS ছাড়া চলতে পারে?",
"Yes. Build Angular into wwwroot, or let Nginx send /api to .NET. For live this is the easiest way.",
"হ্যাঁ। Angular build করে wwwroot-এ রাখুন, বা Nginx দিয়ে /api .NET-এ পাঠান। Live-এ এটাই সবচেয়ে সহজ।",
{ lang: "csharp", check: r`from dotnet_lab import *
import angular_page
angular_page.run()` }],
["Who changed it? Audit and soft delete by themselves · কে বদলাল? Audit ও soft delete নিজে থেকেই",
"Every bank asks: who changed this, when, and what was there before? An interceptor stands between SaveChanges and the database. It sees every change, writes the history, and turns a delete into a mark. No service has to remember it.",
"সব bank জিজ্ঞেস করে: কে বদলাল, কখন, আগে কী ছিল? Interceptor দাঁড়ায় SaveChanges আর database-এর মাঝখানে। সব বদল দেখে, ইতিহাস লেখে, আর মোছাকে শুধু চিহ্ন বানায়। কোনো service-কে মনে রাখতে হয় না।",
"A camera over the counter. Nobody has to write a diary, the camera sees it all.",
"Counter-এর উপরে camera। কাউকে diary লিখতে হয় না, camera সব দেখে।",
r`using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<AuditInterceptor>();
builder.Services.AddDbContext<BankDb>((services, o) => o.UseSqlite("Data Source=audit.db").AddInterceptors(services.GetRequiredService<AuditInterceptor>()));
var app = builder.Build();
using (var scope = app.Services.CreateScope()) scope.ServiceProvider.GetRequiredService<BankDb>().Database.EnsureCreated();

app.MapPost("/customers/{name}", async (string name, BankDb db) => { db.Add(new Customer { Name = name, Limit = 1000 }); await db.SaveChangesAsync(); });
app.MapPut("/customers/{id:int}/limit/{limit:int}", async (int id, int limit, BankDb db) => { (await db.Customers.SingleAsync(c => c.Id == id)).Limit = limit; await db.SaveChangesAsync(); });
app.MapDelete("/customers/{id:int}", async (int id, BankDb db) => { db.Remove(await db.Customers.SingleAsync(c => c.Id == id)); await db.SaveChangesAsync(); });
app.MapGet("/customers", (BankDb db) => db.Customers.Select(c => c.Name).ToListAsync());
app.MapGet("/history", (BankDb db) => db.History.OrderBy(h => h.Id).Select(h => $"{h.Who} {h.Action} {h.Table} {h.Key}: {h.Changes}").ToListAsync());
app.Run();

public interface IAudited { DateTime ChangedAt { get; set; } string ChangedBy { get; set; } }
public interface ISoftDelete { bool IsDeleted { get; set; } }
public class Customer : IAudited, ISoftDelete
{
    public int Id { get; set; } public required string Name { get; set; } public int Limit { get; set; }
    public DateTime ChangedAt { get; set; } public string ChangedBy { get; set; } = ""; public bool IsDeleted { get; set; }
}
public class History { public int Id { get; set; } public string Who { get; set; } = ""; public DateTime At { get; set; } public string Action { get; set; } = ""; public string Table { get; set; } = ""; public string Key { get; set; } = ""; public string Changes { get; set; } = ""; }

public class BankDb(DbContextOptions<BankDb> o) : DbContext(o)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<History> History => Set<History>();
    protected override void OnModelCreating(ModelBuilder b) => b.Entity<Customer>().HasQueryFilter(c => !c.IsDeleted);      // deleted ones are not seen
}

public class AuditInterceptor(IHttpContextAccessor http) : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(DbContextEventData e, InterceptionResult<int> result, CancellationToken stop = default)
    {
        var db = e.Context!; string who = http.HttpContext?.Request.Headers["X-User"].FirstOrDefault() ?? "system"; var now = DateTime.UtcNow;      // real app: User.Identity.Name
        foreach (EntityEntry entry in db.ChangeTracker.Entries().ToList())                      // everything that is about to be saved
        {
            if (entry.Entity is History || entry.State is EntityState.Unchanged or EntityState.Detached) continue;
            string action = entry.State.ToString();
            if (entry is { State: EntityState.Deleted, Entity: ISoftDelete soft })
            {
                entry.State = EntityState.Unchanged;                                            // do not delete...
                soft.IsDeleted = true;                                                          // ...only mark it
                db.ChangeTracker.DetectChanges();
            }
            var changes = entry.Properties.Where(p => p.IsModified && p.Metadata.Name is not ("ChangedAt" or "ChangedBy")).ToDictionary(p => p.Metadata.Name, p => new[] { p.OriginalValue, p.CurrentValue });
            if (entry.Entity is IAudited a) (a.ChangedAt, a.ChangedBy) = (now, who);
            db.Add(new History { Who = who, At = now, Action = action, Table = entry.Metadata.GetTableName()!, Key = entry.State == EntityState.Added ? "new" : entry.Property("Id").CurrentValue!.ToString()!, Changes = JsonSerializer.Serialize(changes) });
        }
        return base.SavingChangesAsync(e, result, stop);                                        // history and change: one transaction
    }
}`,
"A unique index on the email together with soft delete. The deleted row still blocks the email. Use a filtered index: WHERE IsDeleted = 0.",
"Soft delete-এর সঙ্গে email-এ unique index। মোছা row-ও email আটকে রাখে। Filtered index দিন: WHERE IsDeleted = 0।",
"Must personal data stay for ever then?",
"তাহলে ব্যক্তিগত data কি চিরকাল থাকবে?",
"No. When the law or the user asks, really delete it or remove the name, also from the history.",
"না। আইন বা user চাইলে সত্যিই মুছুন বা নাম সরান, ইতিহাস থেকেও।",
{ lang: "csharp", check: r`from dotnet_lab import *
C = lambda m, p, u: f"curl -s -X {m} 127.0.0.1:5000/customers/{p} -H 'X-User: {u}'"
site("mina adds Rahim #! " + C("POST", "Rahim", "mina"), "karim changes the limit to 5000 #! " + C("PUT", "1/limit/5000", "karim"), "boss deletes him #! " + C("DELETE", "1", "boss"), "GET /customers #! curl -s 127.0.0.1:5000/customers", "GET /history #! curl -s 127.0.0.1:5000/history | sed 's/\",\"/\",\\n \"/g; s/\\\\u0022/\"/g'", packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.16", "Microsoft.EntityFrameworkCore.Design@10.0.16"))` }],
["CQRS with a small mediator, and mapping · ছোট mediator দিয়ে CQRS, আর mapping",
"CQRS: a command changes something, a query only reads. Each has its own small class with one handler. A mediator takes the message to the right handler, and steps like validation and logging stand around all of them. Many teams use MediatR for this. Here you build one, so you understand it.",
"CQRS: command কিছু বদলায়, query শুধু পড়ে। প্রতিটার নিজের ছোট class আর এক handler। Mediator message ঠিক handler-এ নিয়ে যায়, আর validation ও log-এর মতো ধাপ সবার চারপাশে থাকে। অনেক team MediatR ব্যবহার করে। এখানে নিজে বানান, তাহলে বুঝবেন।",
"A post office. You write the address, and you do not know which postman goes.",
"Post office। আপনি ঠিকানা লেখেন, কোন ডাকপিয়ন যাবে তা জানেন না।",
r`// dotnet add package Riok.Mapperly          writes the mapping code while you build
using System.Reflection;
using Riok.Mapperly.Abstractions;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Shelf>();
builder.Services.AddMediator(typeof(Program).Assembly);
builder.Services.AddScoped(typeof(IStep<,>), typeof(TimeStep<,>));                      // steps for ALL messages, in this order
builder.Services.AddScoped(typeof(IStep<,>), typeof(CheckStep<,>));
var app = builder.Build();

app.MapPost("/books", async (AddBook command, Mediator m, CancellationToken stop) =>
{
    try { return Results.Ok(new { id = await m.Send(command, stop) }); }
    catch (ArgumentException e) { return Results.BadRequest(e.Message); }
});
app.MapGet("/books", (Mediator m, CancellationToken stop) => m.Send(new CheapBooks(300), stop));
app.Run();

public class Book { public int Id { get; set; } public string Title { get; set; } = ""; public int Price { get; set; } public string Secret { get; set; } = "cost 90"; }
public class Shelf : List<Book>;

// ===== one feature = one file: message + handler =====
public record AddBook(string Title, int Price) : IMessage<int>, ICheck                   // COMMAND: changes, gives back an id
{
    public string? Problem() => Title.Length < 2 ? "Title is too short" : Price <= 0 ? "Price must be more than 0" : null;
}
public class AddBookHandler(Shelf shelf) : IHandler<AddBook, int>
{
    public Task<int> Handle(AddBook c, CancellationToken stop) { var b = BookMap.ToBook(c); b.Id = shelf.Count + 1; shelf.Add(b); return Task.FromResult(b.Id); }
}
public record BookDto(int Id, string Title, int Price);
public record CheapBooks(int Max) : IMessage<List<BookDto>>;                             // QUERY: only reads
public class CheapBooksHandler(Shelf shelf) : IHandler<CheapBooks, List<BookDto>>
{
    public Task<List<BookDto>> Handle(CheapBooks q, CancellationToken stop) => Task.FromResult(shelf.Where(b => b.Price <= q.Max).Select(BookMap.ToDto).ToList());
}

// ===== mapping: you write the names, Mapperly writes the bodies =====
[Mapper]
public static partial class BookMap
{
    [MapperIgnoreSource(nameof(Book.Secret))] public static partial BookDto ToDto(Book b);                              // Secret stays inside
    [MapperIgnoreTarget(nameof(Book.Id)), MapperIgnoreTarget(nameof(Book.Secret))] public static partial Book ToBook(AddBook c);
}

// ===== the mediator, 25 lines =====
public interface IMessage<TAnswer>;
public interface ICheck { string? Problem(); }
public interface IHandler<TMessage, TAnswer> where TMessage : IMessage<TAnswer> { Task<TAnswer> Handle(TMessage message, CancellationToken stop); }
public interface IStep<TMessage, TAnswer> { Task<TAnswer> Run(TMessage message, Func<Task<TAnswer>> next); }
public class Mediator(IServiceProvider services)
{
    public Task<TAnswer> Send<TAnswer>(IMessage<TAnswer> message, CancellationToken stop) =>
        ((IRunner<TAnswer>)Activator.CreateInstance(typeof(Runner<,>).MakeGenericType(message.GetType(), typeof(TAnswer)))!).Run(message, services, stop);
    interface IRunner<TAnswer> { Task<TAnswer> Run(IMessage<TAnswer> m, IServiceProvider s, CancellationToken stop); }
    class Runner<TMessage, TAnswer> : IRunner<TAnswer> where TMessage : IMessage<TAnswer>
    {
        public Task<TAnswer> Run(IMessage<TAnswer> m, IServiceProvider s, CancellationToken stop)
        {
            Func<Task<TAnswer>> call = () => s.GetRequiredService<IHandler<TMessage, TAnswer>>().Handle((TMessage)m, stop);
            foreach (var step in s.GetServices<IStep<TMessage, TAnswer>>().Reverse()) { var inner = call; call = () => step.Run((TMessage)m, inner); }      // wrap, like an onion
            return call();
        }
    }
}
public static class MediatorSetup
{
    public static void AddMediator(this IServiceCollection services, Assembly where)
    {
        services.AddScoped<Mediator>();
        foreach (var t in where.GetTypes().Where(t => t is { IsAbstract: false, IsInterface: false }))
            foreach (var i in t.GetInterfaces().Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IHandler<,>))) services.AddScoped(i, t);
    }
}
public class CheckStep<TMessage, TAnswer> : IStep<TMessage, TAnswer>
{
    public Task<TAnswer> Run(TMessage m, Func<Task<TAnswer>> next) => m is ICheck c && c.Problem() is { } p ? throw new ArgumentException(p) : next();
}
public class TimeStep<TMessage, TAnswer> : IStep<TMessage, TAnswer>
{
    public async Task<TAnswer> Run(TMessage m, Func<Task<TAnswer>> next) { Console.WriteLine("-> " + typeof(TMessage).Name); try { return await next(); } finally { Console.WriteLine("<- " + typeof(TMessage).Name); } }
}`,
"CQRS for a small app with ten tables. A service with clear methods is easier to read.",
"দশ table-এর ছোট app-এ CQRS। পরিষ্কার method-সহ service পড়তে সহজ।",
"Does CQRS need two databases?",
"CQRS-এ কি দুটো database লাগে?",
"No. Two kinds of classes are enough. Two databases come only with very heavy reading.",
"না। দুই ধরনের class-ই যথেষ্ট। দুটো database আসে শুধু খুব বেশি পড়ার চাপ থাকলে।",
{ lang: "csharp", check: r`from dotnet_lab import *
P = lambda t, p: "curl -s -w ' (%{http_code})' 127.0.0.1:5000/books -H 'Content-Type: application/json' -d '{\"title\":\"" + t + "\",\"price\":" + str(p) + "}'"
site("POST SQL, 250 #! " + P("SQL", 250), "POST Clean Code, 900 #! " + P("Clean Code", 900), "POST X, 5 #! " + P("X", 5), "GET /books  (up to 300) #! curl -s 127.0.0.1:5000/books", packages=("Riok.Mapperly@4.3.1",))` }],
["Work at a fixed time: PeriodicTimer and Quartz · নির্দিষ্ট সময়ে কাজ: PeriodicTimer ও Quartz",
"'Every night at 2 calculate the interest.' For simple repeats a BackgroundService with PeriodicTimer is enough. For real plans, like 'the first day of the month at 9', use Quartz. It understands cron, tries again, and can work with many servers.",
"'প্রতি রাতে 2টায় সুদ হিসাব।' সহজ পুনরাবৃত্তির জন্য PeriodicTimer-সহ BackgroundService যথেষ্ট। আসল পরিকল্পনার জন্য, যেমন 'মাসের প্রথম দিন 9টায়', Quartz নিন। এটা cron বোঝে, আবার চেষ্টা করে, অনেক server-এও চলে।",
"A kitchen timer, and a secretary with a calendar.",
"রান্নাঘরের timer, আর calendar হাতে সেক্রেটারি।",
r`// dotnet add package Quartz.Extensions.Hosting
using Quartz;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHostedService<Cleaner>();
builder.Services.AddScoped<InterestService>();
builder.Services.AddQuartz(q =>
{
    q.ScheduleJob<InterestJob>(t => t.WithIdentity("interest").WithCronSchedule("0/2 * * * * ?"));      // every 2 seconds, for the lesson
    //                                                                            0 0 2 * * ?      every night at 2:00
    //                                                                            0 0 9 1 * ?      the first of the month at 9:00
    //                                                                            0 0/15 9-17 ? * SUN-THU   every 15 minutes in office hours
    //                                      add  x => x.InTimeZone(TimeZoneInfo.FindSystemTimeZoneById("Asia/Dhaka")),  servers often live in UTC
});
builder.Services.AddQuartzHostedService(o => o.WaitForJobsToComplete = true);          // a clean stop: let the job finish
var app = builder.Build();
app.MapGet("/", () => "running");
app.Run();

// ---- simple: every X seconds ----
public class Cleaner : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(1.5));
        while (await timer.WaitForNextTickAsync(stop))                                  // waits, blocks no thread
        {
            try { Console.WriteLine("cleaner: old files removed"); }
            catch (Exception e) { Console.WriteLine("cleaner: " + e.Message); }          // go on next time
        }
    }
}
// ---- planned: Quartz ----
[DisallowConcurrentExecution]                                                           // still working? then do not start a second one
public class InterestJob(InterestService service) : IJob
{
    public async ValueTask Execute(IJobExecutionContext context, CancellationToken stop) => await service.RunAsync(new DateOnly(2026, 12, 25), stop);
    // Quartz 3 (older projects):  public Task Execute(IJobExecutionContext context)
}
public class InterestService
{
    static readonly HashSet<DateOnly> done = [];                                        // real app: a table with a unique day
    public Task RunAsync(DateOnly day, CancellationToken stop)
    {
        Console.WriteLine(done.Add(day) ? $"interest: calculated for {day:yyyy-MM-dd}" : $"interest: {day:yyyy-MM-dd} was done already, nothing to do");
        return Task.CompletedTask;
    }
}
/*  Quartz      free, cron, jobs can be kept in a database, many servers
    Hangfire    a web page with all jobs and a "try again" button. Good for "do this in 10 minutes"
    cron / Kubernetes CronJob     starts a small console program. Very simple, nothing runs in between      */`,
"Planning a job for 2:00 on a server that thinks in UTC. In Dhaka it is then 8 in the morning, and the office is waiting.",
"UTC-তে চলা server-এ 2:00-তে কাজ রাখা। Dhaka-য় তখন সকাল 8টা, অফিস বসে আছে।",
"IIS stops my app at night, and the job does not run. Why?",
"IIS রাতে app থামায়, কাজ চলে না। কেন?",
"IIS sleeps after 20 minutes without visitors. Set Idle Time-out to 0 and Start Mode to AlwaysRunning, or use a Windows service.",
"20 মিনিট কেউ না এলে IIS ঘুমায়। Idle Time-out 0 আর Start Mode AlwaysRunning দিন, বা Windows service নিন।",
{ lang: "csharp", check: r`from dotnet_lab import *
site("wait 5 seconds #! sleep 5", packages=("Quartz.Extensions.Hosting@4.10.1",))` }],
  ],
  job: [
["Project 1: plan the coaching center app · Project ১: coaching center app-এর পরিকল্পনা",
"A real job: a coaching center writes fees in a paper book. Money is lost, nobody knows who owes what. We build an app: admit students, take fees, see dues, send an SMS, download Excel, and an API for the teachers' phones. All 5 parts are one project you can run.",
"একটা আসল কাজ: coaching center খাতায় বেতন লেখে। টাকা হারায়, কার কত বাকি কেউ জানে না। আমরা app বানাব: ছাত্র ভর্তি, বেতন নেওয়া, বাকি দেখা, SMS, Excel download, আর শিক্ষকের phone-এর জন্য API। 5টা অংশ মিলে এক project, চালানো যায়।",
"Before you build a house you talk to the family: how many rooms, who sleeps where.",
"বাড়ি বানানোর আগে পরিবারের সঙ্গে কথা: কয় ঘর, কে কোথায় ঘুমাবে।",
r`WHO USES IT           WHAT THEY DO                                     RULES
 Teacher               admit a student, take a fee, search              a batch has a number of seats
 Admin (office)        all of that + the dues list + Excel              due = months since joining x fee - paid
 Phone app             log in, see a student, see dues (JSON)           never take more than the due
 Guardian              gets an SMS after each payment                   a double click pays only once

THE FOLDERS (samples/coaching-center in the source of this site)
 Coaching.slnx
 Directory.Build.props              .NET 10, nullable on, every warning is an error, for all projects
 src/Coaching.Core                  Entities.cs, Ports.cs (interfaces), CoachingService.cs        the rules
 src/Coaching.Infrastructure        CoachingDb.cs, EfStudents.cs, Setup.cs (SMS, Excel)           the tools
 src/Coaching.Web                   Program.cs, Controllers, Views, PhoneApi.cs, RuleFilter.cs    the doors
 tests/Coaching.Tests               FeeTests.cs (rules), WebTests.cs (the whole app)

WHO KNOWS WHOM
 Web  -->  Infrastructure  -->  Core  <--  nobody goes out from Core

HOW TO START YOUR OWN
 dotnet new sln -n Coaching
 dotnet new classlib -o src/Coaching.Core
 dotnet new classlib -o src/Coaching.Infrastructure
 dotnet new mvc      -o src/Coaching.Web
 dotnet new xunit    -o tests/Coaching.Tests
 dotnet add src/Coaching.Infrastructure reference src/Coaching.Core
 dotnet add src/Coaching.Web reference src/Coaching.Infrastructure
 dotnet add tests/Coaching.Tests reference src/Coaching.Web

IN WHICH ORDER TO WRITE
 1 the rules and their tests   2 the database   3 the pages   4 login   5 the phone API   6 Docker`,
"Starting with the login page and the colours. After two weeks you have a beautiful login and no fees.",
"Login page আর রং দিয়ে শুরু করা। দুই সপ্তাহ পর সুন্দর login আছে, বেতন নেই।",
"Is Clean Architecture too much for a coaching center?",
"Coaching center-এর জন্য Clean Architecture কি বেশি?",
"Three projects are fine here, because the money rules need tests. For five pages without rules one project is enough.",
"এখানে তিন project ঠিক আছে, কারণ টাকার নিয়মের test দরকার। নিয়ম ছাড়া পাঁচ page হলে এক project-ই যথেষ্ট।",
{ lang: "csharp", check: r`from dotnet_lab import *
import coaching
coaching.references()` }],
["Project 2: the rules, with tests · Project ২: নিয়ম, test-সহ",
"Core has three small files. The entities protect themselves, the interfaces say what we need, the service does the steps. There is no database yet, but the tests already prove that the money is right.",
"Core-এ তিনটা ছোট file। Entity নিজেকে রক্ষা করে, interface বলে কী লাগবে, service ধাপগুলো করে। এখনো database নেই, তবু test প্রমাণ করে টাকার হিসাব ঠিক।",
"You practise the wedding dance at home, before the hall is ready.",
"হলঘর তৈরি হওয়ার আগেই বাড়িতে নাচের মহড়া।",
r`// === coaching-center/src/Coaching.Core/Entities.cs
namespace Coaching.Core;

public class RuleBroken(string message) : Exception(message);            // a rule of the coaching center said no

public class Batch
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public decimal MonthlyFee { get; set; }
    public int Seats { get; set; }
}

public class Student
{
    Student() { }                                                        // only EF Core uses this one
    public Student(string name, string phone, Batch batch, int seatsTaken, DateOnly joined)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new RuleBroken("Write the name of the student");
        if (phone.Length != 11 || !phone.StartsWith("01") || !phone.All(char.IsAsciiDigit)) throw new RuleBroken("The phone must be like 01711000000");
        if (seatsTaken >= batch.Seats) throw new RuleBroken($"{batch.Name} is full ({batch.Seats} seats)");
        (Name, GuardianPhone, BatchId, Joined) = (name.Trim(), phone, batch.Id, joined);
    }
    public int Id { get; private set; }
    public string Name { get; private set; } = "";
    public string GuardianPhone { get; private set; } = "";
    public int BatchId { get; private set; }
    public Batch? Batch { get; private set; }
    public DateOnly Joined { get; private set; }
    public List<Payment> Payments { get; private set; } = [];
}

public class Payment
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public decimal Amount { get; set; }
    public required string TakenBy { get; set; }
    public DateTime At { get; set; }
    public Guid FormId { get; set; }                                     // one number for each open form: a double click pays once
}

// Everything about the money of one student. The due is never saved, it is always calculated
public record StudentFee(int Id, string Name, string Phone, string Batch, decimal MonthlyFee, DateOnly Joined, decimal Paid)
{
    public decimal Due(DateOnly today)
    {
        int months = Math.Max(0, (today.Year - Joined.Year) * 12 + today.Month - Joined.Month + 1);      // the first month counts too
        return months * MonthlyFee - Paid;
    }
}
// === coaching-center/src/Coaching.Core/Ports.cs
namespace Coaching.Core;

// What the Core NEEDS from the outside. The outside (Infrastructure) keeps these promises
public interface IStudents
{
    Task<List<Batch>> BatchesAsync(CancellationToken stop);
    Task<int> CountInBatchAsync(int batchId, CancellationToken stop);
    Task<(List<StudentFee> Items, int Total)> SearchAsync(string? word, int page, int size, CancellationToken stop);
    Task<List<StudentFee>> AllFeesAsync(CancellationToken stop);
    Task<StudentFee?> FeeAsync(int id, CancellationToken stop);
    Task<bool> FormUsedAsync(Guid formId, CancellationToken stop);
    void Add(Student student);
    void Add(Payment payment);
    Task SaveAsync(CancellationToken stop);
}
public interface ISms { Task SendAsync(string phone, string text, CancellationToken stop); }
public interface IExcel { byte[] Table<T>(string title, IEnumerable<T> rows); }
// === coaching-center/src/Coaching.Core/CoachingService.cs
namespace Coaching.Core;

public record NewStudent(string Name, string Phone, int BatchId);
public record DueRow(string Name, string Batch, string Phone, decimal Due);

public class CoachingService(IStudents students, ISms sms, TimeProvider clock)
{
    public DateOnly Today => DateOnly.FromDateTime(clock.GetLocalNow().DateTime);

    public async Task<int> AdmitAsync(NewStudent form, CancellationToken stop)
    {
        var batch = (await students.BatchesAsync(stop)).Find(b => b.Id == form.BatchId) ?? throw new RuleBroken("Choose a batch");
        var student = new Student(form.Name, form.Phone, batch, await students.CountInBatchAsync(batch.Id, stop), Today);
        students.Add(student);
        await students.SaveAsync(stop);
        return student.Id;
    }

    // Gives back what is still due
    public async Task<decimal> TakeFeeAsync(int studentId, decimal amount, Guid formId, string takenBy, CancellationToken stop)
    {
        var fee = await students.FeeAsync(studentId, stop) ?? throw new RuleBroken("No such student");
        decimal due = fee.Due(Today);
        if (await students.FormUsedAsync(formId, stop)) return due;                         // a double click: already done
        if (amount <= 0) throw new RuleBroken("The amount must be more than 0");
        if (amount > due) throw new RuleBroken($"The due is only {due:0}");

        students.Add(new Payment { StudentId = studentId, Amount = amount, FormId = formId, TakenBy = takenBy, At = clock.GetUtcNow().UtcDateTime });
        await students.SaveAsync(stop);
        await sms.SendAsync(fee.Phone, $"{fee.Name}: {amount:0} taka received. Due: {due - amount:0}", stop);
        return due - amount;
    }

    public async Task<List<DueRow>> DuesAsync(CancellationToken stop) =>
        [.. (await students.AllFeesAsync(stop)).Select(f => new DueRow(f.Name, f.Batch, f.Phone, f.Due(Today))).Where(d => d.Due > 0).OrderByDescending(d => d.Due)];
}
// === coaching-center/tests/Coaching.Tests/FeeTests.cs   (a part)
readonly Fake fake = new();
readonly CoachingService service;
public FeeTests() => service = new(fake, fake, new Clock());

[Fact] public void The_first_month_counts() => Assert.Equal(1000, Fee(paid: 0, joined: new(2026, 12, 20)).Due(new(2026, 12, 25)));
[Fact] public void Three_months_minus_what_is_paid() => Assert.Equal(2500, Fee(paid: 500, joined: new(2026, 10, 31)).Due(new(2026, 12, 1)));
[Fact] public void A_new_year_is_no_problem() => Assert.Equal(2000, Fee(paid: 0, joined: new(2026, 12, 1)).Due(new(2027, 1, 1)));

[Fact] public async Task Paying_a_part_gives_the_rest_and_sends_an_sms()
{
    fake.One = Fee(0, new(2026, 12, 1));
    Assert.Equal(600, await service.TakeFeeAsync(1, 400, Guid.NewGuid(), "teacher", default));
    Assert.Equal("Rahim: 400 taka received. Due: 600", Assert.Single(fake.Sms));
}
[Theory, InlineData(0), InlineData(-5), InlineData(1001)] public async Task A_wrong_amount_is_refused(decimal amount)
{
    fake.One = Fee(0, new(2026, 12, 1));
    await Assert.ThrowsAsync<RuleBroken>(() => service.TakeFeeAsync(1, amount, Guid.NewGuid(), "teacher", default));
    Assert.Empty(fake.Payments);
}
[Fact] public async Task A_double_click_pays_once()
        // the rest is in samples/coaching-center/tests`,
"Testing with DateTime.Now. The test is green today and red on the first of next month. Give the clock from outside.",
"DateTime.Now দিয়ে test। আজ সবুজ, আগামী মাসের এক তারিখে লাল। ঘড়ি বাইরে থেকে দিন।",
"Why does Core throw an exception for a rule and not return a result?",
"নিয়ম ভাঙলে Core result না দিয়ে exception দেয় কেন?",
"It is the shorter way for a small app, and one filter shows them all. In a big one many teams return a Result object.",
"ছোট app-এ এটা ছোট পথ, এক filter সব দেখায়। বড় app-এ অনেক team Result object ফেরত দেয়।",
{ lang: "csharp", check: r`from dotnet_lab import *
import coaching
coaching.tests("FeeTests")` }],
["Project 3: database, repository, Excel and SMS · Project ৩: database, repository, Excel ও SMS",
"Infrastructure keeps the promises of Core. EF Core saves the students, ClosedXML writes the Excel file, and a small class writes the SMS into the log until you have an SMS company. One method, AddInfrastructure, connects everything.",
"Infrastructure Core-এর কথা রাখে। EF Core ছাত্র save করে, ClosedXML Excel লেখে, আর SMS company না পাওয়া পর্যন্ত ছোট একটা class SMS log-এ লেখে। AddInfrastructure নামের এক method সব জোড়ে।",
"The electrician connects the lamps to the sockets. The sockets were planned before.",
"বিদ্যুৎমিস্ত্রি socket-এ বাতি লাগায়। Socket আগেই নকশায় ছিল।",
r`// === coaching-center/src/Coaching.Infrastructure/CoachingDb.cs
using Coaching.Core;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Coaching.Infrastructure;

public class CoachingDb(DbContextOptions<CoachingDb> options) : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Batch> Batches => Set<Batch>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);                                          // the login tables. Forget this line and Identity breaks
        b.Entity<Student>().Property(s => s.Name).HasMaxLength(80);
        b.Entity<Student>().HasOne(s => s.Batch).WithMany().OnDelete(DeleteBehavior.Restrict);
        b.Entity<Student>().HasMany(s => s.Payments).WithOne().HasForeignKey(p => p.StudentId).OnDelete(DeleteBehavior.Restrict);
        b.Entity<Payment>().HasIndex(p => p.FormId).IsUnique();           // the last guard against paying twice
        b.Entity<Batch>().HasData(
            new Batch { Id = 1, Name = "SSC Math", MonthlyFee = 1000, Seats = 30 },
            new Batch { Id = 2, Name = "HSC Physics", MonthlyFee = 1500, Seats = 2 });
        // SQLite cannot add up decimals, so it gets a double. On SQL Server write HasPrecision(10, 2) instead
        b.Entity<Payment>().Property(p => p.Amount).HasConversion<double>();
        b.Entity<Batch>().Property(x => x.MonthlyFee).HasConversion<double>();
    }
}
// === coaching-center/src/Coaching.Infrastructure/EfStudents.cs
using System.Linq.Expressions;
using Coaching.Core;
using Microsoft.EntityFrameworkCore;

namespace Coaching.Infrastructure;

public class EfStudents(CoachingDb db) : IStudents
{
    public Task<List<Batch>> BatchesAsync(CancellationToken stop) => db.Batches.AsNoTracking().OrderBy(b => b.Name).ToListAsync(stop);
    public Task<int> CountInBatchAsync(int batchId, CancellationToken stop) => db.Students.CountAsync(s => s.BatchId == batchId, stop);

    public async Task<(List<StudentFee> Items, int Total)> SearchAsync(string? word, int page, int size, CancellationToken stop)
    {
        var q = db.Students.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(word)) q = q.Where(s => s.Name.Contains(word) || s.GuardianPhone.Contains(word));
        int total = await q.CountAsync(stop);
        return (await q.OrderBy(s => s.Name).ThenBy(s => s.Id).Skip((page - 1) * size).Take(size).Select(ToFee).ToListAsync(stop), total);
    }
    public Task<List<StudentFee>> AllFeesAsync(CancellationToken stop) => db.Students.AsNoTracking().Select(ToFee).ToListAsync(stop);
    public Task<StudentFee?> FeeAsync(int id, CancellationToken stop) => db.Students.AsNoTracking().Where(s => s.Id == id).Select(ToFee).SingleOrDefaultAsync(stop);
    public Task<bool> FormUsedAsync(Guid formId, CancellationToken stop) => db.Payments.AnyAsync(p => p.FormId == formId, stop);
    public void Add(Student student) => db.Students.Add(student);
    public void Add(Payment payment) => db.Payments.Add(payment);
    public Task SaveAsync(CancellationToken stop) => db.SaveChangesAsync(stop);

    // One place that turns a row into a StudentFee. The database makes the sum
    static readonly Expression<Func<Student, StudentFee>> ToFee = s =>
        new StudentFee(s.Id, s.Name, s.GuardianPhone, s.Batch!.Name, s.Batch.MonthlyFee, s.Joined, (decimal)s.Payments.Sum(p => (double)p.Amount));
}
// === coaching-center/src/Coaching.Infrastructure/Setup.cs
using ClosedXML.Excel;
using Coaching.Core;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Coaching.Infrastructure;

public static class Setup
{
    // Program.cs calls this one line and does not know which classes are inside
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<CoachingDb>(o => o.UseSqlite(config.GetConnectionString("Db") ?? "Data Source=coaching.db"));
        services.AddScoped<IStudents, EfStudents>();
        services.AddScoped<ISms, LogSms>();
        services.AddSingleton<IExcel, ClosedXmlExcel>();
        return services;
    }
}
public class LogSms(ILogger<LogSms> log) : ISms                           // later: a class that calls the SMS company
{
    public Task SendAsync(string phone, string text, CancellationToken stop)
    {
        log.LogInformation("SMS to {Phone}: {Text}", phone[..5] + "****" + phone[^2..], text);
        return Task.CompletedTask;
    }
}
public class ClosedXmlExcel : IExcel
{
    public byte[] Table<T>(string title, IEnumerable<T> rows)
    {
        using var book = new XLWorkbook();
        var sheet = book.AddWorksheet(title);
        sheet.Cell(1, 1).InsertTable(rows);
        sheet.Columns().AdjustToContents();
        using var stream = new MemoryStream();
        book.SaveAs(stream);
        return stream.ToArray();
    }
}`,
"Sending the SMS inside the database transaction. The SMS company is slow, and all other payments wait.",
"Database transaction-এর ভেতরে SMS পাঠানো। SMS company ধীর, বাকি সব payment অপেক্ষা করে।",
"The SMS fails after the payment is saved. What now?",
"Payment save হওয়ার পর SMS ব্যর্থ। এখন?",
"The money is right, that is the main thing. To be sure of the SMS, write it into a table first (outbox) and let a background service send it.",
"টাকা ঠিক আছে, সেটাই আসল। SMS নিশ্চিত করতে আগে table-এ লিখুন (outbox), background service পাঠাবে।",
{ lang: "csharp", check: r`from dotnet_lab import *
import coaching
coaching.tests("WebTests")` }],
["Project 4: pages, login and roles · Project ৪: page, login ও role",
"Now the doors. Program.cs closes every page by default and opens only the login. The controllers are thin: read, call the service, choose a page. A broken rule becomes a red message by one filter. Watch a real browser use it.",
"এবার দরজা। Program.cs সব page শুরুতেই বন্ধ রাখে, খোলা শুধু login। Controller পাতলা: পড়ে, service ডাকে, page বাছে। নিয়ম ভাঙলে এক filter লাল message বানায়। আসল browser-এ চলতে দেখুন।",
"The front desk is friendly, but the money box and the rules are in the back room.",
"সামনের desk হাসিমুখে কথা বলে, কিন্তু টাকার বাক্স আর নিয়ম ভেতরের ঘরে।",
r`// === coaching-center/src/Coaching.Web/Program.cs
using System.Threading.RateLimiting;
using Coaching.Core;
using Coaching.Infrastructure;
using Coaching.Web;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((context, log) => log.ReadFrom.Configuration(context.Configuration).Enrich.FromLogContext());

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddScoped<CoachingService>();
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddIdentity<IdentityUser, IdentityRole>(o => { o.Password.RequiredLength = 10; o.Password.RequireNonAlphanumeric = false; o.Password.RequireUppercase = false; o.Lockout.MaxFailedAccessAttempts = 5; })
    .AddEntityFrameworkStores<CoachingDb>().AddDefaultTokenProviders();
builder.Services.AddAuthentication().AddBearerToken(IdentityConstants.BearerScheme);             // tokens for the phone app
builder.Services.ConfigureApplicationCookie(o => { o.LoginPath = "/Account/Login"; o.AccessDeniedPath = "/Account/Denied"; });
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())     // every page needs a login
    .AddPolicy("Office", p => p.RequireRole("Admin"));

builder.Services.AddControllersWithViews(o => { o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()); o.Filters.Add<RuleFilter>(); });
builder.Services.AddProblemDetails();
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.AddPolicy("login", http => RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress, _ => new() { PermitLimit = 20, Window = TimeSpan.FromMinutes(1) }));
});
builder.Services.AddHealthChecks();

var app = builder.Build();
if (!app.Environment.IsDevelopment()) { app.UseExceptionHandler("/Account/Error"); app.UseHsts(); }
app.UseSerilogRequestLogging();
app.MapStaticAssets().AllowAnonymous();
app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapHealthChecks("/health").AllowAnonymous();
app.MapControllerRoute("default", "{controller=Students}/{action=Index}/{id?}");
app.MapPhoneApi();
await FirstData.AddAsync(app);
app.Run();

public partial class Program;                                             // so the tests can find this app
// === coaching-center/src/Coaching.Web/Controllers/StudentsController.cs
using System.ComponentModel.DataAnnotations;
using Coaching.Core;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Coaching.Web.Controllers;

public class AdmitForm
{
    [Required, StringLength(80)] public string Name { get; set; } = "";
    [Required, Display(Name = "Guardian phone"), RegularExpression(@"^01\d{9}$", ErrorMessage = "Like 01711000000")] public string Phone { get; set; } = "";
    [Range(1, int.MaxValue, ErrorMessage = "Choose a batch")] public int BatchId { get; set; }
}
public record ListPage(List<StudentFee> Items, int Total, int Page, string? Word, DateOnly Today) { public int Last => Math.Max(1, (Total + 9) / 10); }

public class StudentsController(IStudents students, CoachingService service, IExcel excel) : Controller
{
    public async Task<IActionResult> Index(string? word, CancellationToken stop, int page = 1)
    {
        page = Math.Max(1, page);
        var (items, total) = await students.SearchAsync(word, page, 10, stop);
        return View(new ListPage(items, total, page, word, service.Today));
    }

    [HttpGet] public async Task<IActionResult> Admit(CancellationToken stop) { ViewBag.Batches = await students.BatchesAsync(stop); return View(new AdmitForm()); }
    [HttpPost] public async Task<IActionResult> Admit(AdmitForm form, CancellationToken stop)
    {
        if (!ModelState.IsValid) { ViewBag.Batches = await students.BatchesAsync(stop); return View(form); }
        int id = await service.AdmitAsync(new(form.Name, form.Phone, form.BatchId), stop);
        TempData["ok"] = form.Name + " is admitted";
        return RedirectToAction("Fee", new { id });
    }

    [HttpGet] public async Task<IActionResult> Fee(int id, CancellationToken stop)
    {
        ViewBag.Today = service.Today;
        return await students.FeeAsync(id, stop) is { } fee ? View(fee) : NotFound();
    }
    [HttpPost] public async Task<IActionResult> Fee(int id, decimal amount, Guid formId, CancellationToken stop)
    {
        decimal due = await service.TakeFeeAsync(id, amount, formId, User.Identity!.Name!, stop);
        TempData["ok"] = $"{amount:0} taka received. Due now: {due:0}";
        return RedirectToAction("Fee", new { id });                       // after a POST always go to a GET
    }

    [Authorize("Office")] public async Task<IActionResult> Dues(CancellationToken stop) => View(await service.DuesAsync(stop));
    [Authorize("Office")] public async Task<IActionResult> DuesExcel(CancellationToken stop) =>
        File(excel.Table("Dues", await service.DuesAsync(stop)), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"dues-{service.Today:yyyy-MM}.xlsx");
}
// === coaching-center/src/Coaching.Web/RuleFilter.cs   (a part)
public class RuleFilter(ITempDataDictionaryFactory tempData) : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        if (context.Exception is not RuleBroken e) return;
        tempData.GetTempData(context.HttpContext)["error"] = e.Message;
        context.Result = new RedirectResult(context.HttpContext.Request.Path);          // the same address with GET
        context.ExceptionHandled = true;
    }
}
// === coaching-center/src/Coaching.Web/Views/Students/Fee.cshtml
@model StudentFee
@{ decimal due = Model.Due((DateOnly)ViewBag.Today); }
<h1>@Model.Name</h1>
<p>@Model.Batch, since @Model.Joined.ToString("MMM yyyy")<br>Paid so far: @Model.Paid.ToString("N0")</p>
<p class="big @(due > 0 ? "due" : "paid")">@(due > 0 ? $"Due {due:N0}" : "Nothing due")</p>
@if (due > 0)
{
  <form asp-action="Fee" asp-route-id="@Model.Id">
    <input type="hidden" name="formId" value="@Guid.NewGuid()">
    <label>Amount <input name="amount" type="number" step="1" min="1" value="@due.ToString("0")"></label>
    <button>Take fee</button>
  </form>
}
// === coaching-center/src/Coaching.Web/Views/Students/Index.cshtml
@model ListPage
<h1>Students</h1>
<form method="get" class="row"><input name="word" value="@Model.Word" placeholder="Name or phone"> <button>Search</button></form>
@if (Model.Items.Count == 0) { <p>Nobody found.</p> }
<table>
  @foreach (var s in Model.Items)
  {
    decimal due = s.Due(Model.Today);
    <tr><td><a asp-action="Fee" asp-route-id="@s.Id">@s.Name</a><br><small>@s.Batch</small></td>
        <td class="money @(due > 0 ? "due" : "paid")">@(due > 0 ? due.ToString("N0") + " due" : "paid")</td></tr>
  }
</table>
<p>@for (int i = 1; i <= Model.Last; i++) { <a asp-route-word="@Model.Word" asp-route-page="@i">@i</a> } <small>@Model.Total students</small></p>`,
"Hiding a button and thinking the page is safe. The teacher can type the address.",
"Button লুকিয়ে page নিরাপদ ভাবা। শিক্ষক address লিখে ঢুকতে পারে।",
"Where does the first admin password come from?",
"প্রথম admin password কোথা থেকে আসে?",
"From the setting FirstPassword, an environment variable. It is in no file and no Git. Change it after the first login.",
"FirstPassword setting থেকে, মানে environment variable। কোনো file বা Git-এ নেই। প্রথম login-এর পর বদলে ফেলুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
import coaching
from PIL import Image
pathlib.Path("/tmp/dotnet-lab/shot.png").unlink(missing_ok=True)
log = coaching.site("""
const login = async (w) => { await p.getByLabel("Email").fill(w + "@coaching.com"); await p.getByLabel("Password").fill("lesson-pass-1"); await p.getByRole("button", { name: "Log in" }).click(); await p.getByRole("heading", { name: /Students|Dues/ }).waitFor(); };
const admit = async (n, ph, b) => { await p.getByRole("link", { name: "Admit" }).click(); await p.getByLabel("Name").fill(n); await p.getByLabel("Guardian phone").fill(ph); await p.getByLabel("Batch").selectOption({ index: b }); await p.getByRole("button", { name: "Admit" }).click(); await p.waitForLoadState(); };
await p.goto(u); say("a stranger lands on: " + new URL(p.url()).pathname); await login("teacher");
await admit("Rahim", "12345", 1); say("a bad phone: " + await p.innerText(".field-validation-error"));
await admit("Rahim", "01711000000", 1); say(await p.innerText(".ok") + ", " + await p.innerText(".big")); await admit("Salma", "01999000000", 1); await admit("Karim", "01555000000", 1); say("a third one in a batch with 2 seats: " + await p.innerText(".error"));
await p.goto(u + "/Students/Fee/1"); await p.getByLabel("Amount").fill("9999"); await p.getByRole("button", { name: "Take fee" }).click(); say("take 9999: " + await p.innerText(".error"));
await p.getByLabel("Amount").fill("500"); await p.getByRole("button", { name: "Take fee" }).click(); await p.locator(".ok").waitFor(); say("take 500: " + await p.innerText(".ok")); await p.goto(u); await shot();
await p.goto(u + "/Students/Dues"); say("the teacher opens Dues: " + await p.innerText("h1")); await p.getByText("Log out").click();
await login("admin"); await p.getByRole("link", { name: "Dues" }).click(); await p.getByRole("heading", { name: /Dues/ }).waitFor(); say("the admin opens Dues: " + await p.innerText("h1"));
const [file] = await Promise.all([p.waitForEvent("download"), p.getByText("Download Excel").click()]); say("Excel: " + file.suggestedFilename().replace(/[0-9-]+/, "-<month>"));""")
print("$ the log"); print("\n".join(l for l in log.splitlines() if "SMS" in l))
Image.open("/tmp/dotnet-lab/shot.png").save(os.environ["CHART"], "WEBP", quality=85)` }],
["Project 5: phone API, Docker, and what comes next · Project ৫: phone API, Docker, আর এরপর কী",
"The same service now talks JSON to a phone. No rule is written twice, that is the reward for the clean core. Then the app goes into a container. At the end is a list of ideas to make this project your own, good for your CV.",
"একই service এবার phone-এর সঙ্গে JSON-এ কথা বলে। কোনো নিয়ম দুইবার লেখা হয়নি, এটাই পরিষ্কার core-এর পুরস্কার। তারপর app container-এ যায়। শেষে আছে project-টা নিজের করার ধারণা, CV-র জন্য ভালো।",
"One kitchen, two counters: one for guests in the hall, one for delivery.",
"এক রান্নাঘর, দুই counter: একটা হলের অতিথির, একটা delivery-র।",
"// === coaching-center/src/Coaching.Web/PhoneApi.cs\nusing Coaching.Core;\nusing Microsoft.AspNetCore.Authorization;\nusing Microsoft.AspNetCore.Identity;\n\nnamespace Coaching.Web;\n\npublic record PhoneLogin(string Email, string Password);\n\npublic static class PhoneApi                                             // JSON for the phone app of the teachers\n{\n    public static void MapPhoneApi(this WebApplication app)\n    {\n        app.MapPost(\"/api/login\", async (PhoneLogin body, SignInManager<IdentityUser> signIn) =>\n        {\n            signIn.AuthenticationScheme = IdentityConstants.BearerScheme;         // a token in place of a cookie\n            var result = await signIn.PasswordSignInAsync(body.Email, body.Password, false, lockoutOnFailure: true);\n            return result.Succeeded ? Results.Empty : Results.Unauthorized();     // Identity has already written the token\n        }).AllowAnonymous().RequireRateLimiting(\"login\");\n\n        var api = app.MapGroup(\"/api\").RequireAuthorization(new AuthorizeAttribute { AuthenticationSchemes = IdentityConstants.BearerScheme });\n        api.MapGet(\"/students/{id:int}\", async (int id, IStudents students, CoachingService service, CancellationToken stop) =>\n            await students.FeeAsync(id, stop) is { } f ? Results.Ok(new { f.Id, f.Name, f.Batch, due = f.Due(service.Today) }) : Results.NotFound());\n        api.MapGet(\"/dues\", (CoachingService service, CancellationToken stop) => service.DuesAsync(stop));\n    }\n}\n// === coaching-center/tests/Coaching.Tests/WebTests.cs\nusing System.Net;\nusing System.Net.Http.Headers;\nusing System.Net.Http.Json;\nusing System.Text.Json;\nusing Coaching.Core;\nusing Coaching.Infrastructure;\nusing Microsoft.AspNetCore.Hosting;\nusing Microsoft.AspNetCore.Mvc.Testing;\nusing Microsoft.Extensions.DependencyInjection;\n\nnamespace Coaching.Tests;\n\npublic class App : WebApplicationFactory<Program>                        // the real app with its own database file\n{\n    readonly string file = Path.Combine(Path.GetTempPath(), Guid.NewGuid() + \".db\");\n    protected override void ConfigureWebHost(IWebHostBuilder b) => b.UseSetting(\"ConnectionStrings:Db\", \"Data Source=\" + file).UseSetting(\"FirstPassword\", \"test-pass-123\");\n}\npublic class WebTests(App app) : IClassFixture<App>\n{\n    [Fact] public async Task A_stranger_is_sent_to_the_login()\n    {\n        var answer = await app.CreateClient(new() { AllowAutoRedirect = false }).GetAsync(\"/\");\n        Assert.Equal(HttpStatusCode.Redirect, answer.StatusCode);\n        Assert.Contains(\"/Account/Login\", answer.Headers.Location!.ToString());\n    }\n    [Fact] public async Task The_phone_api_needs_a_token() => Assert.Equal(HttpStatusCode.Unauthorized, (await app.CreateClient().GetAsync(\"/api/dues\")).StatusCode);\n\n    [Fact] public async Task A_payment_changes_the_due_in_the_real_database()\n    {\n        using var scope = app.Services.CreateScope();\n        var service = scope.ServiceProvider.GetRequiredService<CoachingService>();\n        int id = await service.AdmitAsync(new(\"Salma\", \"01999000000\", 1), default);\n        await service.TakeFeeAsync(id, 300, Guid.NewGuid(), \"test\", default);\n\n        var client = app.CreateClient();\n        var login = await (await client.PostAsJsonAsync(\"/api/login\", new { email = \"teacher@coaching.com\", password = \"test-pass-123\" })).Content.ReadFromJsonAsync<JsonElement>();\n        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(\"Bearer\", login.GetProperty(\"accessToken\").GetString());\n        var student = await client.GetFromJsonAsync<JsonElement>(\"/api/students/\" + id);\n        Assert.Equal(700, student.GetProperty(\"due\").GetDecimal());\n    }\n}\n# === coaching-center/Dockerfile\nFROM mcr.microsoft.com/dotnet/sdk:10.0 AS build\nWORKDIR /src\nCOPY . .\nRUN dotnet publish src/Coaching.Web -c Release -o /out\n\nFROM mcr.microsoft.com/dotnet/aspnet:10.0\nWORKDIR /app\nCOPY --from=build /out .\nRUN mkdir -p /data /app/logs && chown -R app /data /app/logs\nUSER app\nENV ConnectionStrings__Db=\"Data Source=/data/coaching.db\"\nENTRYPOINT [\"dotnet\", \"Coaching.Web.dll\"]\n# === coaching-center/compose.yaml\nservices:\n  web:\n    build: .\n    ports: [\"8080:8080\"]\n    environment:\n      FirstPassword: ${FIRST_PASSWORD:?write FIRST_PASSWORD in the file .env}\n    volumes: [data:/data]\n    restart: unless-stopped\nvolumes:\n  data:\n/*  RUN IT\n    FirstPassword=choose-one-123 dotnet run --project src/Coaching.Web          Linux, Mac\n    $env:FirstPassword=\"choose-one-123\"; dotnet run --project src/Coaching.Web  Windows PowerShell\n    log in as admin@coaching.com or teacher@coaching.com\n\n    MAKE IT YOURS, from easy to hard\n    1  a receipt as PDF                       lesson \"Export and import\"\n    2  Bangla and English                     MVC \"One site in Bangla and English\"\n    3  attendance, with a page for each day   the same steps: rule, test, table, page\n    4  SQL Server and migrations              lesson \"Fluent API, seed data and migrations\"\n    5  an SMS on the 5th of each month        lesson \"Work at a fixed time\"\n    6  who changed what                       lesson \"Who changed it?\"\n    7  bKash payment with a webhook           API \"Webhooks\", \"Idempotency key\"\n\n    FOR YOUR CV\n    \"Built a fee system in ASP.NET Core 10 with Clean Architecture, EF Core, Identity with roles, bearer tokens,\n     Serilog and Docker. Payments are safe against double clicks. 12 automatic tests.\"                          */",
"A container without a volume for the database. The next update throws all payments away.",
"Database-এর volume ছাড়া container। পরের update-এ সব payment মুছে যায়।",
"How do I show this project in an interview?",
"Interview-এ এই project কীভাবে দেখাব?",
"Run it in two minutes, take a fee, click twice, show that it is paid once, then show the test for it. Talk about why, not about how many files.",
"দুই মিনিটে চালান, বেতন নিন, দুইবার click করুন, দেখান একবারই কাটা হলো, তারপর তার test দেখান। কয়টা file তা নয়, কেন তা বলুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
import coaching, json
J = " -H 'Content-Type: application/json' -d '"; u = "127.0.0.1:5000"
T = "T=$(curl -s " + u + "/api/login" + J + json.dumps(dict(email="teacher@coaching.com", password="lesson-pass-1")) + "' | python3 -c \"import sys,json; print(json.load(sys.stdin)['accessToken'])\"); "
coaching.site("", "curl /api/dues  without a token #! curl -s -o /dev/null -w '(%{http_code})' " + u + "/api/dues", "curl /api/login, wrong password #! curl -s -o /dev/null -w '(%{http_code})' " + u + "/api/login" + J + json.dumps(dict(email="teacher@coaching.com", password="x")) + "'", "curl /api/login #! curl -s " + u + "/api/login" + J + json.dumps(dict(email="teacher@coaching.com", password="lesson-pass-1")) + "' | sed -E 's/(Token\":\".{6})[^\"]*/\\1.../g'", "curl /api/dues  with the token #! " + T + "curl -s -w ' (%{http_code})' " + u + "/api/dues -H \"Authorization: Bearer $T\"", "curl /api/students/9  with the token #! " + T + "curl -s -o /dev/null -w '(%{http_code})' " + u + "/api/students/9 -H \"Authorization: Bearer $T\"", "curl /health #! curl -s " + u + "/health")` }],
["Practical test, level 1: can you do it alone? · Practical test, level 1: একা পারবেন?",
"Ten small tasks. Close all lessons, open a new project, and give yourself two hours. The last lines say what a right answer must show and where to look if you are stuck. Eight of ten is a pass.",
"দশটা ছোট কাজ। সব lesson বন্ধ করুন, নতুন project খুলুন, নিজেকে দুই ঘণ্টা দিন। শেষের লাইনগুলো বলে ঠিক উত্তরে কী দেখা যাবে আর আটকালে কোথায় দেখবেন। দশে আট পেলে পাস।",
"A driving test in an empty field, before the real road.",
"আসল রাস্তার আগে খালি মাঠে গাড়ির পরীক্ষা।",
r`MAKE A PROJECT "Library" WITH BOOKS (Id, Title, Author, Copies)

 1  GET /            shows "Library is open" and the name of the environment
 2  GET /books/{id}  only for whole numbers from 1. /books/abc must give 404
 3  A controller with List, One, Create, Update, Delete. Status codes 200, 201, 204, 400, 404
 4  Title is needed, 2 to 100 letters. Copies 0 to 1000. A wrong form gives 400 with the field names
 5  A service class with an interface. The controller has no "new" in it
 6  EF Core with SQLite and one migration. The data is still there after a restart
 7  GET /books?search=c&page=2  5 books on a page, sorted by title
 8  A middleware that writes the method, the path and the time in ms to the log
 9  A page with a form to add a book, errors in red, and a redirect after saving
10  Two unit tests for the service: a good book, a book without a title

HOW TO CHECK YOURSELF
 1  curl -i localhost:5000                                         ->  200
 2  curl -i localhost:5000/books/abc                               ->  404
 3  curl -i -X POST ... then look for the header Location          ->  201
 4  send {"title":""}                                              ->  400, "Title" in the answer
 5  search your controller for the word "new "                     ->  only new { ... }
 6  stop the app, start it, GET the list                           ->  same books
 7  add 12 books, ask page 3                                       ->  2 books
 8  look at the console                                            ->  GET /books 12 ms
 9  press F5 after saving                                          ->  no second book
10  dotnet test                                                    ->  Passed: 2

STUCK?  2 lesson 5   3 lesson 7, API "Your first Web API"   4 lesson 10   5 lesson 15   6 lesson 16   7 API "Pages, search and sort"   8 MIDDLEWARE   9 MVC "A form with checks"   10 lesson 22`,
"Looking at the lesson after two minutes. Try for fifteen. The struggle is what stays in your head.",
"দুই মিনিট পরই lesson দেখা। পনেরো মিনিট চেষ্টা করুন। কষ্টটাই মাথায় থেকে যায়।",
"I got five of ten. What now?",
"দশে পাঁচ পেয়েছি। এখন?",
"Good, you know exactly which five lessons to repeat. Do the test again in three days with 'Students' in place of books.",
"ভালো, এখন জানেন ঠিক কোন পাঁচটা lesson আবার করবেন। তিন দিন পর book-এর বদলে 'Student' দিয়ে আবার দিন।",
{ lang: "text" }],
["Practical test, level 2: like the first task at a job · Practical test, level 2: চাকরির প্রথম কাজের মতো",
"This is close to what companies send you after an interview: a small system with money, login and tests. You have two days. The list at the end is how a senior reads your code.",
"Interview-এর পর company যা পাঠায় তার কাছাকাছি: টাকা, login ও test-সহ ছোট system। আপনার দুই দিন আছে। শেষের তালিকা বলে একজন senior আপনার code কীভাবে পড়েন।",
"Now you drive in the city, with other cars.",
"এবার শহরের রাস্তায়, অন্য গাড়ির মাঝে।",
r`THE TASK: "Wallet API"

 A user can register, log in, add money, send money to another user by phone number, and see his history.

 MUST
  1  .NET 10 Web API, EF Core, any database. README: how to run it in 3 commands
  2  JWT login. A user sees only his own wallet
  3  Send money: both sides or none. The balance never goes below 0, also with 20 requests at once
  4  The same Idempotency-Key pays once
  5  History with pages, newest first
  6  Errors as ProblemDetails. No stack trace outside
  7  Tests: not enough money, unknown phone, same key twice, somebody else's wallet
 NICE
  8  Refresh token   9  rate limit on login   10  Docker compose   11  logs with user id   12  OpenAPI page

HOW A SENIOR READS IT (100 points)
 25  Is the money right?      a transaction, one UPDATE with "Balance >= amount", a unique index on the key
 20  Is it safe?              owner check in the query, hashed passwords, no secret in Git
 20  Can I read it?           small methods, clear names, no dead code, controllers thin
 15  Tests                    they test the rules and not the framework
 10  Does it start?           the 3 commands from the README work on a clean computer
 10  Git history              ten small commits with sentences, not one "final"

A PLAN FOR TWO DAYS
 day 1 morning     entities, rules, tests of the rules              day 1 evening    EF Core, send money
 day 2 morning     login, owner check, ProblemDetails               day 2 evening    README, clean up, try it on another computer

THE 20-REQUESTS TEST, try it yourself
 for i in $(seq 20); do curl -s -X POST localhost:5000/api/send -H "Authorization: Bearer $T" -H "Idempotency-Key: k$i" -H "Content-Type: application/json" -d '{"phone":"01999000000","amount":100}' & done; wait
 with 500 in the wallet: exactly 5 say yes, 15 say no, the balance is 0`,
"Adding microservices, Kubernetes and CQRS to look senior. The reader asks: why? And there is no answer.",
"Senior দেখাতে microservice, Kubernetes, CQRS যোগ করা। তিনি জিজ্ঞেস করবেন: কেন? উত্তর থাকবে না।",
"Where are the parts explained?",
"অংশগুলো কোথায় শেখানো আছে?",
"Money and key: API 'Idempotency key'. Login: lesson 27. Tests: API 'Test the whole API'. A finished one to compare: API 'Order API with EF Core'.",
"টাকা ও key: API 'Idempotency key'। Login: lesson 27। Test: API 'Server ছাড়াই পুরো API test'। মিলিয়ে দেখতে: API 'EF Core দিয়ে order API'।",
{ lang: "text" }],
[".NET interview: 40 questions from the whole course · .NET interview: পুরো course থেকে ৪০ প্রশ্ন",
"One line for each question, the words the interviewer waits for. Cover the right side with your hand and say the answer aloud. If you cannot, the lesson is waiting for you.",
"প্রতি প্রশ্নে এক লাইন, interviewer যে শব্দ শুনতে চান। ডান পাশ হাতে ঢেকে জোরে উত্তর বলুন। না পারলে lesson আপনার অপেক্ষায়।",
"Actors do not read the play on the stage. They say it in the kitchen a hundred times.",
"অভিনেতা মঞ্চে নাটক পড়েন না। রান্নাঘরে একশোবার বলেন।",
r`START          1 ASP.NET Core or MVC 5?       cross-platform, fast, DI built in, middleware, no System.Web
               2 Kestrel?                     the web server inside the app. Nginx or IIS may stand in front
               3 launchSettings.json?         only for development. The server never reads it
HTTP           4 GET or POST?                 reads, address, can be cached / changes, body
               5 Middleware?                  a row of steps for each request. The order matters
               6 Use, Run, Map?               go on / end / a branch
ROUTING        7 Constraint?                  {id:int}. Not matching = 404, not 400
               8 Conventional or attribute?   one pattern for the site / on the action, for APIs
CONTROLLER     9 IActionResult or ActionResult<T>?   any answer / plus the type for OpenAPI
              10 Model binding order?         form, route, query. Body only for one parameter
              11 ModelState?                  values and errors. [ApiController] answers 400 itself
VIEWS         12 ViewData, ViewBag, TempData? dictionary / dynamic, same data / lives until the next request
              13 Partial or view component?   uses the page's data / brings its own
              14 Tag helper?                  C# class that makes HTML from a tag
DI            15 DIP, IoC, DI?                rule / idea / way
              16 Lifetimes?                   transient, scoped, singleton. No scoped inside a singleton
              17 Keyed services?              many classes for one interface, asked by name
CONFIG        18 Which setting wins?          json < json of the environment < secrets < variables < command line
              19 IOptions, Snapshot, Monitor? once / each request / live
EF CORE       20 Tracking?                    needed to change. AsNoTracking to read
              21 N+1?                         a query in a loop. Use Select or Include
              22 IQueryable or IEnumerable?   becomes SQL / runs in memory
              23 Migration on a live server?  a script or a bundle, once, after a backup
              24 Concurrency?                 RowVersion, DbUpdateConcurrencyException
              25 SQL injection in EF?         FromSql is safe, FromSqlRaw with glued text is not
PATTERNS      26 Repository, why?             tests, queries in one place. Not always needed
              27 Unit of work?                one Save for all. DbContext is one
              28 SOLID in one line?           small classes, new code not changed code, promises, small interfaces
              29 Strategy, decorator?         choose a way / wrap and add
FILTERS       30 Kinds and order?             authorization, resource, action, exception, result
              31 Filter or middleware?        knows the action / sees everything
ERRORS, LOGS  32 Global errors?               IExceptionHandler, ProblemDetails
              33 Structured logging?          {Amount}, not $"{amount}"
SECURITY      34 Cookie or JWT?               websites / phones and other systems
              35 CSRF, XSS?                   token in forms / Razor encodes, CSP
              36 Role, claim, policy?         group / fact about the user / named rule
              37 How are passwords kept?      slow hash with salt, PasswordHasher
API           38 Idempotent?                  the same result when repeated. GET, PUT, DELETE
              39 async, why?                  the thread is free while waiting. No .Result
              40 CORS?                        a rule for browsers. It does not protect the API`,
"Saying 'I know it' and stopping. Give the answer, one reason, one example. Then stop.",
"'জানি' বলে থেমে যাওয়া। উত্তর, এক কারণ, এক উদাহরণ দিন। তারপর থামুন।",
"I do not know the answer. What do I say?",
"উত্তর জানি না। কী বলব?",
"'I have not used it. I think it works like this, and I would look here.' Honest and calm is a good answer.",
"'এটা ব্যবহার করিনি। আমার ধারণা এভাবে চলে, আর এখানে খুঁজতাম।' সৎ ও শান্ত থাকাই ভালো উত্তর।",
{ lang: "text" }],
  ],
};
