const r = String.raw;
// check builds and starts the shown Program.cs with the real SDK (scripts/dotnet_lab.py).
const net = (commands, more) => ({ lang: "csharp", check: `from dotnet_lab import web\nweb(${commands})`, ...more });
const u = "http://localhost:5000";
export default {
  basic: [
["What is middleware? · Middleware কী?","Every request walks through a row of small parts before it reaches your code. Each part is a middleware. The answer walks back through the same parts.","প্রতিটি request আপনার code-এ পৌঁছানোর আগে ছোট ছোট অংশের সারি পার হয়। প্রতিটি অংশ একটি middleware। উত্তর একই পথে ফেরে।","Entering a bank: the guard, the queue machine, then the counter. You go out past the same guard.","Bank-এ ঢোকা: দারোয়ান, token machine, তারপর counter। বের হওয়ার সময় আবার সেই দারোয়ান।",r`request  --->  [ errors ] ---> [ https ] ---> [ login ] ---> [ your endpoint ]
                                                                    |
answer   <---  [ errors ] <--- [ https ] <--- [ login ] <-----------+

Each middleware can
  1. do something before the next one
  2. call the next one, or stop here and answer itself
  3. do something after the next one is finished

Used for: errors, https, files, login, limits, logs, CORS`,"Copying the same check into every endpoint. One middleware does it for all.","একই যাচাই প্রতিটি endpoint-এ লেখা। একটি middleware সবার জন্য করে।","Is 'check the login' a job for middleware?","'Login যাচাই' কি middleware-এর কাজ?","Yes, because almost every request needs it.","হ্যাঁ, কারণ প্রায় সব request-এ এটি লাগে।",{lang:"text"}],
["Your first middleware · প্রথম middleware","app.Use adds a middleware. Code above await next() runs on the way in. Code below it runs on the way out.","app.Use একটি middleware যোগ করে। await next()-এর উপরের code যাওয়ার পথে, নিচের code ফেরার পথে চলে।","A corridor with two doors: you pass door 1, door 2, the room, then door 2 and door 1 again.","দুই দরজার বারান্দা: দরজা ১, দরজা ২, ঘর, তারপর আবার দরজা ২, দরজা ১।",r`var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.Use(async (context, next) =>
{
    Console.WriteLine("1 in");
    await next();
    Console.WriteLine("1 out");
});

app.Use(async (context, next) =>
{
    Console.WriteLine("  2 in");
    await next();
    Console.WriteLine("  2 out");
});

app.MapGet("/", () =>
{
    Console.WriteLine("    endpoint");
    return "Hello";
});

app.Run();`,"Forgetting await before next(). The code below runs too early and errors get lost.","next()-এর আগে await ভুলে যাওয়া। নিচের code আগেই চলে, error হারিয়ে যায়।","Where do you put code that measures time?","সময় মাপার code কোথায় দেবেন?","Start above next() and stop below it.","next()-এর উপরে শুরু, নিচে শেষ।",net(`"curl -s ${u}/"`)],
["Stop the request · Request থামানো","If a middleware does not call next(), the request ends there. This is called short-circuiting.","Middleware next() না ডাকলে request সেখানেই শেষ। একে short-circuit বলে।","The guard says 'we are closed', and nobody reaches the counter.","দারোয়ান বলেন 'আজ বন্ধ', কেউ counter-এ পৌঁছায় না।",r`var app = WebApplication.Create(args);
var closed = true;                       // could come from settings

app.Use(async (context, next) =>
{
    if (closed && !context.Request.Path.StartsWithSegments("/health"))
    {
        context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        context.Response.Headers.RetryAfter = "600";
        await context.Response.WriteAsync("We are back in 10 minutes.");
        return;                          // no next(): the request stops here
    }
    await next();
});

app.MapGet("/", () => { Console.WriteLine("endpoint was reached"); return "Hello"; });
app.MapGet("/health", () => "ok");
app.Run();`,"Writing an answer and then calling next() as well. Two parts then write into one answer.","উত্তর লিখে আবার next()-ও ডাকা। তখন দুই অংশ এক উত্তরে লেখে।","Why is /health let through?","/health যেতে দেওয়া হয় কেন?","The load balancer must still see that the server is alive.","Load balancer-কে জানতে হবে server বেঁচে আছে।",net(`'curl -s -w " [%{http_code}]" ${u}/', "curl -s ${u}/health"`)],
["Use, Run and Map · Use, Run ও Map","Use can pass the request on. Run always ends it. Map makes a side road for one path.","Use request এগিয়ে দিতে পারে। Run সব সময় শেষ করে। Map এক path-এর জন্য আলাদা রাস্তা বানায়।","A road with a toll gate, a dead end, and a side street.","রাস্তায় toll gate, কানা গলি আর পাশের গলি।",r`var app = WebApplication.Create(args);

app.Use(async (context, next) =>                 // everybody passes here
{
    context.Response.Headers["X-Shop"] = "Asha Tea";
    await next();
});

app.Map("/admin", admin =>                       // a side road for /admin
{
    admin.Use(async (context, next) =>
    {
        await context.Response.WriteAsync("admin area, path is now " + context.Request.Path + "\n");
        await next();
    });
    admin.Run(context => context.Response.WriteAsync("end of the side road"));
});

app.Run(context => context.Response.WriteAsync("main road"));     // always the end
app.Run();                                       // this one starts the server`,"Putting something below app.Run(context => ...). It is never reached.","app.Run(context => ...)-এর নিচে কিছু লেখা। সেখানে কখনো পৌঁছায় না।","Two Run calls stand here. What is the difference?","এখানে দুটি Run। পার্থক্য কী?","Run with a function is the last middleware. Run() without one starts the server.","Function-সহ Run হলো শেষ middleware। খালি Run() server চালু করে।",net(`"curl -s ${u}/admin/users", "curl -s ${u}/tea", "curl -sI ${u}/tea | grep X-Shop #! curl -s -D - -o /dev/null ${u}/tea | grep X-Shop"`)],
["The order decides · ক্রমই আসল","Middleware runs in the order you write it. The same two parts in another order can be a security hole.","যে ক্রমে লেখেন সেই ক্রমে চলে। একই দুই অংশ উল্টো ক্রমে নিরাপত্তার ফাঁক হতে পারে।","Shoes before socks: every part is there, but it does not work.","মোজার আগে জুতা: সবই আছে, কিন্তু কাজ হয় না।",r`var app = WebApplication.Create(args);

app.Map("/wrong", road =>
{
    road.Use(SecretFile);          // answers first
    road.Use(CheckLogin);          // too late
});
app.Map("/right", road =>
{
    road.Use(CheckLogin);          // guard first
    road.Use(SecretFile);
});
app.Run();

static async Task CheckLogin(HttpContext context, RequestDelegate next)
{
    if (context.Request.Headers["X-User"] == "asha") { await next(context); return; }
    context.Response.StatusCode = 401;
    await context.Response.WriteAsync("please log in");
}
static Task SecretFile(HttpContext context, RequestDelegate next) =>
    context.Response.WriteAsync("the secret salary file");`,"Thinking the framework sorts them for you. It does exactly what you wrote.","Framework নিজে সাজিয়ে নেবে ভাবা। আপনি যা লেখেন ঠিক তা-ই করে।","UseStaticFiles stands before UseAuthorization. Are the files protected?","UseStaticFiles আছে UseAuthorization-এর আগে। File কি সুরক্ষিত?","No. Everyone can read them. Fine for CSS, not for reports.","না। সবাই পড়তে পারে। CSS-এ ঠিক, report-এ নয়।",net(`"curl -s ${u}/wrong", "curl -s ${u}/right", "curl -s -H 'X-User: asha' ${u}/right"`)],
  ],
  mid: [
["Your own middleware class · নিজের middleware class","For real work make a class. It takes RequestDelegate next in the constructor and has a method InvokeAsync(HttpContext). An extension method gives it a nice name.","আসল কাজে class বানান। Constructor-এ RequestDelegate next, আর একটি method InvokeAsync(HttpContext)। Extension method দিয়ে সুন্দর নাম দিন।","From a note on paper to a stamp you can use everywhere.","কাগজের লেখা থেকে সব জায়গায় ব্যবহারের সিল।",r`using System.Diagnostics;

var app = WebApplication.Create(args);
app.UseTiming();                                 // reads like the built-in ones
app.MapGet("/fast", () => "fast");
app.MapGet("/slow", async () => { await Task.Delay(120); return "slow"; });
app.Run();

public class TimingMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var watch = Stopwatch.StartNew();
        await next(context);
        var ms = watch.ElapsedMilliseconds;
        Console.WriteLine($"{context.Request.Method} {context.Request.Path} {context.Response.StatusCode} {(ms > 100 ? "SLOW" : "ok")}");
    }
}

public static class TimingExtensions
{
    public static IApplicationBuilder UseTiming(this IApplicationBuilder app) =>
        app.UseMiddleware<TimingMiddleware>();
}`,"Keeping request data in a field of the class. One object serves all users at the same time.","Class-এর field-এ request-এর data রাখা। একই object একসাথে সব user-কে সেবা দেয়।","How many TimingMiddleware objects are made for 1000 requests?","১০০০ request-এ কয়টি TimingMiddleware object হয়?","One. It is made when the app starts.","একটি। App চালু হওয়ার সময় বানানো হয়।",net(`"curl -s ${u}/fast", "curl -s ${u}/slow", "curl -s ${u}/none"`)],
["Services inside middleware · Middleware-এ service","Singletons and ILogger can go in the constructor. A scoped service such as DbContext must go in InvokeAsync, because it lives for one request.","Singleton ও ILogger constructor-এ দেওয়া যায়। DbContext-এর মতো scoped service InvokeAsync-এ দিতে হয়, কারণ এটি এক request পর্যন্ত বাঁচে।","The guard stays all year. The visitor's badge is new each time.","দারোয়ান সারা বছর থাকেন। অতিথির badge প্রতিবার নতুন।",r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<Basket>();            // one for each request
builder.Services.AddSingleton<Counter>();        // one for the whole app
var app = builder.Build();

app.UseMiddleware<CountMiddleware>();
app.MapGet("/", (Basket basket) => $"visit {basket.Visit}");
app.Run();

public class Counter { private int n; public int Next() => Interlocked.Increment(ref n); }
public class Basket { public int Visit; }

public class CountMiddleware(RequestDelegate next, Counter counter)      // singleton: here
{
    public async Task InvokeAsync(HttpContext context, Basket basket)    // scoped: here
    {
        basket.Visit = counter.Next();           // the endpoint gets this same basket
        await next(context);
    }
}`,"A DbContext in the constructor. You get an error at the start, or one shared context for all users.","Constructor-এ DbContext। শুরুতেই error আসে, বা সব user একটিই context পান।","Why Interlocked and not n++?","n++ নয়, Interlocked কেন?","Many requests run at the same time, and n++ can lose a count.","একসাথে অনেক request চলে, n++-এ গণনা হারাতে পারে।",net(`"curl -s ${u}/", "curl -s ${u}/"`)],
["Catch every error in one place · সব error এক জায়গায়","Put an error handler first in the row. It catches errors from everything after it, writes a log and gives a clean answer.","Error handler সবার আগে দিন। পরের সব কিছুর error ধরে, log লেখে, পরিষ্কার উত্তর দেয়।","A net under the whole rope, not under one step.","পুরো দড়ির নিচে জাল, এক ধাপের নিচে নয়।",r`using Microsoft.AspNetCore.Diagnostics;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<BankErrors>();
var app = builder.Build();

app.UseExceptionHandler();                       // first in the row
app.MapGet("/pay", string () => throw new NotEnoughMoney(500));
app.MapGet("/bug", string () => throw new Exception("password=123 at server 7"));
app.Run();

public class NotEnoughMoney(int missing) : Exception($"You need {missing} taka more.");

public class BankErrors(IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception error, CancellationToken stop)
    {
        Console.WriteLine($"LOG {error.GetType().Name}: {error.Message}");      // the full story for us
        context.Response.StatusCode = error is NotEnoughMoney ? 409 : 500;
        return await problems.TryWriteAsync(new()
        {
            HttpContext = context,
            ProblemDetails = { Title = error is NotEnoughMoney ? error.Message : "Something went wrong" }
        });
    }
}`,"Sending error.Message to the user for every error. It can show passwords and server names.","সব error-এ error.Message user-কে দেখানো। Password ও server-এর নাম বেরিয়ে যেতে পারে।","An error happens in a middleware above UseExceptionHandler. Is it caught?","UseExceptionHandler-এর উপরের middleware-এ error হলো। ধরা পড়বে?","No. It protects only what comes after it.","না। শুধু পরের অংশ রক্ষা করে।",net(`"curl -s ${u}/pay #! curl -s ${u}/pay | sed -E 's/,\\"traceId.*/}/'", "curl -s ${u}/bug #! curl -s ${u}/bug | sed -E 's/,\\"traceId.*/}/'"`)],
["Only for some requests · শুধু কিছু request-এ","UseWhen adds middleware for matching requests and then returns to the main road. MapWhen takes a side road and does not come back.","UseWhen মিলে যাওয়া request-এ middleware দিয়ে মূল রাস্তায় ফেরে। MapWhen পাশের রাস্তায় নেয়, আর ফেরে না।","A detour that joins the road again, and an exit.","ঘুরপথ যা আবার রাস্তায় মেশে, আর বের হওয়ার পথ।",r`var app = WebApplication.Create(args);

app.UseWhen(
    context => context.Request.Path.StartsWithSegments("/api"),
    api => api.Use(async (context, next) =>
    {
        context.Response.Headers.CacheControl = "no-store";     // only for /api
        await next();
    }));

app.MapWhen(
    context => context.Request.Query.ContainsKey("old"),
    old => old.Run(context => context.Response.WriteAsync("this version is closed")));

app.MapGet("/api/balance", () => "5000");
app.MapGet("/home", () => "home");
app.Run();`,"Checking with Path.Value.Contains(\"api\"). It also matches /rapid. Use StartsWithSegments.","Path.Value.Contains(\"api\") দিয়ে যাচাই। /rapid-ও মিলে যায়। StartsWithSegments নিন।","Which one do you use to add a login check to /admin pages only?","শুধু /admin page-এ login যাচাই দিতে কোনটি?","UseWhen, because the page itself must still run.","UseWhen, কারণ page-টিও চলতে হবে।",net(`"curl -si ${u}/api/balance | grep -iE 'cache|^[0-9]'", "curl -si ${u}/home | grep -iE 'cache|home'", "curl -s ${u}/home?old=1"`)],
["The usual order · প্রচলিত ক্রম","Most apps use the same row of built-in middleware. Learn this order once.","বেশির ভাগ app-এ একই সারির built-in middleware। ক্রমটি একবার শিখে নিন।","The morning: wake up, wash, dress, eat, go. The order makes sense.","সকাল: ওঠা, মুখ ধোয়া, জামা, নাশতা, বের হওয়া। ক্রমের কারণ আছে।",r`var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins("https://shop.test")));
builder.Services.AddAuthentication("Cookies").AddCookie("Cookies", o => o.Events.OnRedirectToLogin = c =>
{
    c.Response.StatusCode = 401;                 // an API answers 401, not a login page
    return Task.CompletedTask;
});
builder.Services.AddAuthorization();
builder.Services.AddRateLimiter(_ => { });
var app = builder.Build();

app.UseForwardedHeaders();                       // 1 behind Nginx or IIS: the real visitor
app.UseExceptionHandler();                       // 2 catch errors from everything below
if (!app.Environment.IsDevelopment()) app.UseHsts();
app.UseHttpsRedirection();                       // 3 http to https
app.UseStaticFiles();                            // 4 CSS, JS and pictures need no login
app.UseRouting();                                // 5 which endpoint is it?
app.UseCors();                                   // 6 may this website call us?
app.UseAuthentication();                         // 7 who are you?
app.UseAuthorization();                          // 8 may you do this?
app.UseRateLimiter();                            // 9 not too often

app.MapGet("/", () => "public");
app.MapGet("/account", () => "private").RequireAuthorization();
app.Run();`,"UseAuthorization before UseAuthentication. Nobody is known yet, so everybody is refused.","UseAuthentication-এর আগে UseAuthorization। তখনো কাউকে চেনা যায়নি, তাই সবাই বাদ।","Authentication or Authorization: which answers 'may you do this?'","Authentication না Authorization: 'এটি করতে পারেন কি?' কোনটির উত্তর?","Authorization.","Authorization।",net(`'curl -s -w " [%{http_code}]" ${u}/', 'curl -s -w "[%{http_code}]" ${u}/account'`)],
  ],
  adv: [
["Check an API key · API key যাচাই","A small guard for a service that other programs call. Compare secrets in a way that takes the same time for right and wrong keys.","অন্য program ডাকে এমন service-এর ছোট পাহারা। গোপন key এমনভাবে মেলান যাতে ঠিক ও ভুল দুটিতেই সমান সময় লাগে।","A guard who looks at the whole ticket, not only the first letter.","দারোয়ান যিনি পুরো ticket দেখেন, শুধু প্রথম অক্ষর নয়।",r`using System.Security.Cryptography;
using System.Text;

var app = WebApplication.Create(args);
app.UseMiddleware<ApiKeyMiddleware>();
app.MapGet("/", () => "open for all").WithMetadata(new OpenToAll());
app.MapGet("/rates", () => new { usd = 122.5 });
app.Run();

public class OpenToAll : Attribute;

public class ApiKeyMiddleware(RequestDelegate next, IConfiguration settings)
{
    private readonly byte[] right = SHA256.HashData(Encoding.UTF8.GetBytes(
        settings["ApiKey"] ?? throw new InvalidOperationException("ApiKey is missing in the settings")));

    public async Task InvokeAsync(HttpContext context)
    {
        if (context.GetEndpoint()?.Metadata.GetMetadata<OpenToAll>() is null)
        {
            var given = SHA256.HashData(Encoding.UTF8.GetBytes(context.Request.Headers["X-Api-Key"].ToString()));
            if (!CryptographicOperations.FixedTimeEquals(given, right))
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsJsonAsync(new { error = "wrong or missing API key" });
                return;
            }
        }
        await next(context);
    }
}`,"The key in the URL (?key=...). It ends up in logs and browser history. Use a header.","URL-এ key (?key=...)। Log ও browser history-তে থেকে যায়। Header নিন।","For people who log in, is this enough?","মানুষের login-এর জন্য কি এটি যথেষ্ট?","No. Use the built-in authentication with cookies or JWT.","না। Cookie বা JWT-সহ built-in authentication নিন।",net(`"curl -s ${u}/", "curl -s ${u}/rates", "curl -s -H 'X-Api-Key: test-key' ${u}/rates", settings={"ApiKey": "test-key"}`)],
["One number for each request · প্রতি request-এর এক নম্বর","A correlation id joins all log lines of one request, also across several services. Take it from the caller or make a new one.","Correlation id এক request-এর সব log লাইন জোড়ে, কয়েক service হলেও। Caller দিলে সেটি নিন, না হলে নতুন বানান।","A parcel number: every office writes the same number.","Parcel নম্বর: সব অফিস একই নম্বর লেখে।",r`var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders().AddSimpleConsole(o => { o.IncludeScopes = true; o.SingleLine = true; });
var app = builder.Build();

app.Use(async (context, next) =>
{
    const string Name = "X-Correlation-ID";
    var id = context.Request.Headers[Name].ToString();
    if (id.Length is 0 or > 64 || !id.All(c => char.IsAsciiLetterOrDigit(c) || c == '-'))
        id = Guid.NewGuid().ToString("N");       // never trust strange text in your logs
    context.Response.Headers[Name] = id;

    var log = context.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger("Shop");
    using (log.BeginScope("id {Id}", id))        // every log line inside gets the id
        await next();
});

app.MapGet("/pay", (ILoggerFactory logs) =>
{
    var log = logs.CreateLogger("Shop");
    log.LogInformation("money checked");
    log.LogInformation("money sent");
    return "done";
});
app.Run();`,"Forgetting to send the id to the next service. The chain breaks there.","পরের service-এ id না পাঠানো। শিকল সেখানেই ছিঁড়ে যায়।","A customer calls with an error. How does the id help?","Customer error নিয়ে ফোন করলেন। id কীভাবে কাজে লাগে?","Show the id on the error page. You find all log lines in one search.","Error page-এ id দেখান। এক খোঁজেই সব log লাইন পাবেন।",net(`"curl -si -H 'X-Correlation-ID: call-77' ${u}/pay | grep -iE 'corr|done'", settings={"Logging__LogLevel__Default": "None", "Logging__LogLevel__Shop": "Information"}`)],
["Read the body safely · নিরাপদে body পড়া","The body is a stream that can be read once. EnableBuffering lets you read it and put it back to the start for the next part.","Body হলো stream, একবারই পড়া যায়। EnableBuffering দিলে পড়ে আবার শুরুতে নেওয়া যায়, পরের অংশও পড়তে পারে।","A cassette tape: play it, then rewind it for the next listener.","Cassette: শুনে পরের জনের জন্য rewind করা।",r`using System.Security.Cryptography;
using System.Text;

var app = WebApplication.Create(args);

app.UseWhen(c => c.Request.Path.StartsWithSegments("/webhook"), road => road.Use(async (context, next) =>
{
    if (context.Request.ContentLength is null or > 10_000)
    {
        context.Response.StatusCode = 413; return;
    }
    context.Request.EnableBuffering();
    using var reader = new StreamReader(context.Request.Body, leaveOpen: true);
    var body = await reader.ReadToEndAsync();
    context.Request.Body.Position = 0;           // rewind for the endpoint

    var right = Convert.ToHexString(HMACSHA256.HashData("test-secret"u8, Encoding.UTF8.GetBytes(body)));
    if (!CryptographicOperations.FixedTimeEquals(
            Encoding.ASCII.GetBytes(right), Encoding.ASCII.GetBytes(context.Request.Headers["X-Sign"].ToString().ToUpperInvariant())))
    {
        context.Response.StatusCode = 401;
        await context.Response.WriteAsync("wrong signature");
        return;
    }
    await next();
}));

app.MapPost("/webhook", (Payment payment) => $"got {payment.Amount} for {payment.Order}");
app.Run();

record Payment(string Order, int Amount);`,"Reading the body and not setting Position = 0. The endpoint then gets an empty body.","Body পড়ে Position = 0 না করা। Endpoint তখন খালি body পায়।","Why limit the size before reading?","পড়ার আগে মাপের সীমা কেন?","A huge body could fill the memory.","বিশাল body memory ভরে ফেলতে পারে।",net(`"""curl -s -H 'Content-Type: application/json' -H 'X-Sign: wrong' -d '{"order":"A7","amount":500}' ${u}/webhook""", """curl -s -H 'Content-Type: application/json' -H "X-Sign: $SIGN" -d '{"order":"A7","amount":500}' ${u}/webhook #! SIGN=$(printf '{"order":"A7","amount":500}' | openssl dgst -sha256 -hmac test-secret | sed 's/.* //'); curl -s -H 'Content-Type: application/json' -H "X-Sign: $SIGN" -d '{"order":"A7","amount":500}' ${u}/webhook"""`,{note:["SIGN is the HMAC-SHA256 of the body, made with the secret both sides know. In a real app the secret comes from the settings.","SIGN হলো body-র HMAC-SHA256, দুই পক্ষের জানা secret দিয়ে বানানো। আসল app-এ secret আসে settings থেকে।"]})],
["Change headers at the right time · ঠিক সময়ে header বদলানো","Headers go out before the body. After the first byte you cannot change them. Response.OnStarting runs at the last safe moment.","Body-র আগে header যায়। প্রথম byte যাওয়ার পর বদলানো যায় না। Response.OnStarting শেষ নিরাপদ মুহূর্তে চলে।","Writing the address on an envelope: do it before you post it.","খামে ঠিকানা লেখা: পোস্ট করার আগেই লিখুন।",r`var app = WebApplication.Create(args);

app.Use(async (context, next) =>
{
    context.Response.OnStarting(() =>            // just before the headers leave
    {
        context.Response.Headers["X-Status-Was"] = context.Response.StatusCode.ToString();
        return Task.CompletedTask;
    });
    await next();

    Console.WriteLine($"already started: {context.Response.HasStarted}");
    try { context.Response.Headers["X-Late"] = "too late"; }
    catch (InvalidOperationException) { Console.WriteLine("cannot add a header now"); }
});

app.MapGet("/", () => Results.Text("Hello", statusCode: 202));
app.Run();`,"Setting StatusCode after next(). You see 'response has already started' in the log.","next()-এর পরে StatusCode দেওয়া। Log-এ 'response has already started' দেখবেন।","Which property tells you if it is too late?","দেরি হয়ে গেছে কি না কোন property বলে?","context.Response.HasStarted","context.Response.HasStarted",net(`"curl -si ${u}/ | grep -iE 'HTTP|x-|Hello'"`)],
["Limit how often · কত ঘন ঘন তার সীমা","The rate limiter is built in. Give each user their own limit, and answer 429 when it is used up.","Rate limiter built-in। প্রতি user-কে আলাদা সীমা দিন, শেষ হলে 429 উত্তর দিন।","A water tap with a meter for each house.","প্রতি বাড়ির আলাদা meter-সহ পানির কল।",r`using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("login", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",       // one limit for each address
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 3, Window = TimeSpan.FromMinutes(1) }));
    options.OnRejected = async (rejected, stop) =>
        await rejected.HttpContext.Response.WriteAsync("Too many tries. Wait one minute.", stop);
});
var app = builder.Build();

app.UseRateLimiter();
app.MapPost("/login", () => "wrong password").RequireRateLimiting("login");
app.MapGet("/", () => "no limit here");
app.Run();`,"One limit for all users together. One bad visitor then blocks everybody.","সবার জন্য একটিই সীমা। একজন খারাপ দর্শক তখন সবাইকে আটকে দেয়।","The app runs on 3 servers. What is the real limit?","App চলে ৩টি server-এ। আসল সীমা কত?","Up to 9, because each server counts alone. Use Nginx or Redis for one shared count.","৯ পর্যন্ত, কারণ প্রতি server আলাদা গোনে। এক গণনার জন্য Nginx বা Redis নিন।",net(`"for i in 1 2 3 4; do curl -s -X POST ${u}/login; echo; done", "curl -s ${u}/"`)],
["Middleware or filter? · Middleware না filter?","Middleware sees every request and knows only HTTP. An endpoint filter runs for chosen endpoints and can see the C# values.","Middleware সব request দেখে, শুধু HTTP জানে। Endpoint filter বাছাই করা endpoint-এ চলে ও C#-এর মান দেখতে পায়।","The guard at the gate, and the clerk at one desk who reads your form.","গেটের দারোয়ান, আর এক টেবিলের কর্মী যিনি আপনার form পড়েন।",r`var app = WebApplication.Create(args);

app.Use(async (context, next) =>
{
    Console.WriteLine($"middleware: {context.Request.Path}");              // only HTTP things
    await next();
});

app.MapGet("/send/{amount:int}", (int amount) => $"sent {amount}")
   .AddEndpointFilter(async (call, next) =>
   {
       var amount = call.GetArgument<int>(0);                              // the C# value
       Console.WriteLine($"filter: amount is {amount}");
       return amount > 5000
           ? Results.Problem("Limit is 5000", statusCode: 400)
           : await next(call);
   });
app.MapGet("/", () => "home");
app.Run();`,"Reading the amount from the URL text inside a middleware. The filter gets it ready and checked.","Middleware-এ URL-এর লেখা থেকে amount বের করা। Filter সেটি তৈরি ও যাচাই করা অবস্থায় পায়।","Where do these go: https, validate a DTO, count all requests?","কোনটি কোথায়: https, DTO যাচাই, সব request গোনা?","Middleware, filter, middleware.","Middleware, filter, middleware।",net(`"curl -s ${u}/send/700", "curl -s -o /dev/null -w '[%{http_code}]' ${u}/send/9000", "curl -s ${u}/"`)],
  ],
  job: [
["Test a middleware · Middleware test করা","You can test it without a server: make a HttpContext, give a fake next, call InvokeAsync and look at the result.","Server ছাড়াই test করা যায়: HttpContext বানান, নকল next দিন, InvokeAsync ডেকে ফল দেখুন।","Testing a lock on the table before you put it in the door.","দরজায় লাগানোর আগে টেবিলে তালা পরীক্ষা।",r`await Check("closed: stops the request", async () =>
{
    var reached = false;
    var context = new DefaultHttpContext();
    await new ClosedMiddleware(_ => { reached = true; return Task.CompletedTask; }, closed: true).InvokeAsync(context);
    return context.Response.StatusCode == 503 && !reached;
});
await Check("open: goes on", async () =>
{
    var reached = false;
    await new ClosedMiddleware(_ => { reached = true; return Task.CompletedTask; }, closed: false)
        .InvokeAsync(new DefaultHttpContext());
    return reached;
});

static async Task Check(string name, Func<Task<bool>> test) =>
    Console.WriteLine($"{(await test() ? "passed" : "FAILED")}  {name}");

public class ClosedMiddleware(RequestDelegate next, bool closed)
{
    public Task InvokeAsync(HttpContext context)
    {
        if (!closed) return next(context);
        context.Response.StatusCode = 503;
        return Task.CompletedTask;
    }
}
// In a project use xUnit: [Fact] in place of Check, Assert.Equal in place of ==
// For the full row of middleware use WebApplicationFactory<Program>`,"Testing only the middleware alone. The order is wrong more often than the class. Test the full app too.","শুধু middleware একা test। Class-এর চেয়ে ক্রমে ভুল বেশি হয়। পুরো app-ও test করুন।","Why must we check 'reached' and not only 503?","শুধু 503 নয়, 'reached'-ও দেখি কেন?","It could set 503 and still let the request go on.","503 দিয়েও request এগিয়ে দিতে পারত।",{lang:"csharp",check:`from dotnet_lab import console\nconsole()`}],
["Full project: a bank API row · পুরো project: bank API-র সারি","This joins the parts: errors first, then an id, a time log, a key check, a limit and the endpoint.","সব একসাথে: আগে error, তারপর id, সময়ের log, key যাচাই, সীমা ও endpoint।","The full gate: camera, badge, metal check, queue, counter.","পুরো গেট: camera, badge, যাচাই, লাইন, counter।",r`using System.Diagnostics;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(c =>
        RateLimitPartition.GetFixedWindowLimiter((string?)c.Items["client"] ?? "nobody",
            _ => new() { PermitLimit = 3, Window = TimeSpan.FromMinutes(1) }));
});
var app = builder.Build();
var clients = new Dictionary<string, string> { ["key-app"] = "mobile-app", ["key-atm"] = "atm" };

app.UseExceptionHandler();
app.Use(async (context, next) =>                                  // id and log
{
    var id = Guid.NewGuid().ToString("N")[..8];
    context.Response.Headers["X-Request-ID"] = id;
    var start = Stopwatch.GetTimestamp();
    try { await next(); }
    finally
    {
        var slow = Stopwatch.GetElapsedTime(start) > TimeSpan.FromSeconds(1) ? " SLOW" : "";
        Console.WriteLine($"{context.Items["client"] ?? "nobody"} {context.Request.Path} {context.Response.StatusCode}{slow}");
    }
});
app.Use(async (context, next) =>                                  // who calls?
{
    if (!clients.TryGetValue(context.Request.Headers["X-Api-Key"].ToString(), out var name))
    {
        await Results.Problem("Unknown client", statusCode: 401).ExecuteAsync(context);
        return;
    }
    context.Items["client"] = name;                               // for the parts after this one
    await next();
});
app.UseRateLimiter();                                             // needs the client name

app.MapGet("/balance/{id:int}", (int id) => id == 1 ? Results.Ok(new { id, taka = 5000 }) : Results.NotFound());
app.MapGet("/broken", string () => throw new Exception("database is down"));
app.Run();`,"Putting the limiter before the key check. Then it does not know the client, and all share one limit.","Key যাচাইয়ের আগে limiter দেওয়া। তখন client চেনে না, সবাই এক সীমা ভাগ করে।","The log line for /broken shows 200, but the user got 500. Why?","/broken-এর log-এ 200, কিন্তু user পেয়েছেন 500। কেন?","The error handler stands outside. It sets 500 after our log line was written.","Error handler বাইরে আছে। আমাদের log লেখার পরে সে 500 বসায়।",net(`'curl -s -o /dev/null -w "[%{http_code}]" ${u}/balance/1', "curl -s -H 'X-Api-Key: key-app' ${u}/balance/1", """curl -s -o /dev/null -w "[%{http_code}]" -H 'X-Api-Key: key-app' ${u}/broken""", """for i in 1 2; do curl -s -o /dev/null -w "[%{http_code}]" -H 'X-Api-Key: key-app' ${u}/balance/1; done""", "curl -s -H 'X-Api-Key: key-atm' ${u}/balance/1"`)],
["Find the mistake · ভুল খুঁজুন","Most middleware bugs are one of these: wrong order, no await, no next, or a change after the answer has started.","Middleware-এর বেশির ভাগ bug এগুলোর একটি: ভুল ক্রম, await নেই, next নেই, বা উত্তর শুরু হওয়ার পর বদল।","A mechanic who checks fuel, battery and tyres first.","যে mechanic আগে তেল, battery ও চাকা দেখেন।",r`What you see                              What to check
401 for everybody                         UseAuthentication missing or after UseAuthorization
CORS error in the browser                 UseCors before UseAuthorization? right address?
CORS error only when the API fails        an error answer left without CORS headers
404 for every page                        a middleware that never calls next
Empty body in the endpoint                body was read and not set back to 0
"Response has already started"            StatusCode or header set after next()
Error page shows details to users         DeveloperExceptionPage in production
Everyone has IP 127.0.0.1                 UseForwardedHeaders missing or too late
Redirects for ever behind Nginx           X-Forwarded-Proto not read, so https looks like http
Data of one user seen by another          request data kept in a field of the middleware`,"Changing three things at once. Move one line, test, then the next.","একসাথে তিনটি বদলানো। এক লাইন সরান, test করুন, তারপর পরেরটি।","How do you see quickly which middleware stops a request?","কোন middleware request থামায় দ্রুত কীভাবে দেখবেন?","Add a small Use with a print between them, or set a breakpoint in each.","মাঝে মাঝে print-সহ ছোট Use দিন, বা প্রতিটিতে breakpoint দিন।",{lang:"text"}],
["Middleware interview practice · Middleware interview অনুশীলন","Draw the row on paper while you talk. Interviewers like to see that you know why the order matters.","বলতে বলতে কাগজে সারিটি আঁকুন। ক্রম কেন জরুরি তা জানেন কি না, interviewer দেখতে চান।","Show the map, then tell the story of one traveller.","আগে map দেখান, তারপর এক যাত্রীর গল্প বলুন।",r`1. What is middleware?
   A part in the row that every request and answer passes.
2. Use, Run or Map?
   Use can go on, Run ends, Map makes a side road for a path.
3. What is short-circuiting?
   A middleware answers itself and does not call next.
4. How do you write your own?
   A class with RequestDelegate in the constructor and InvokeAsync(HttpContext).
5. Why not put a DbContext in the constructor?
   The middleware lives as long as the app. DbContext lives for one request.
6. Where does the exception handler go?
   First, so it can catch errors from everything after it.
7. Middleware or filter?
   Middleware for all requests. Filter for some endpoints and their C# values.
8. When is it too late to change a header?
   After the answer has started. Use OnStarting.`,"Reciting the order without a reason for each place.","কারণ ছাড়া ক্রম মুখস্থ বলা।","Why does UseStaticFiles come before login?","Login-এর আগে UseStaticFiles কেন?","The login page itself needs its CSS, and files are served faster.","Login page-এরও CSS লাগে, আর file দ্রুত দেওয়া যায়।",{lang:"text"}],
  ],
};
