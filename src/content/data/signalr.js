const r = String.raw;
// Every program is a real server with real clients, on .NET 10 (scripts/dotnet_lab.py).
const PK = '("Microsoft.AspNetCore.SignalR.Client@10.0.16", "Microsoft.AspNetCore.SignalR.Protocols.MessagePack@10.0.16", "Microsoft.AspNetCore.SignalR.StackExchangeRedis@10.0.16", "Microsoft.AspNetCore.Authentication.JwtBearer@10.0.16")';
const cs = (more) => ({ lang: "csharp", check: `from dotnet_lab import console\nconsole(packages=${PK})`, ...more });
const text = { lang: "text" };
export default {
  basic: [
["What is real time? · Real time কী?","Normal HTTP: the browser asks, the server answers. The server can never speak first. For chat, live scores or 'your food is on the way', the server must speak first. SignalR keeps a line open, so it can.","সাধারণ HTTP: browser জিজ্ঞেস করে, server উত্তর দেয়। Server আগে কথা বলতে পারে না। Chat, live score বা 'খাবার আসছে'-র জন্য server-কে আগে বলতে হয়। SignalR লাইন খোলা রাখে, তাই পারে।","HTTP is a letter. SignalR is a phone call that stays open.","HTTP হলো চিঠি। SignalR হলো চালু থাকা phone call।",r`HOW TO GET NEWS FROM A SERVER
Polling       "Anything new?" every 5 seconds      easy, but wastes a lot
Long polling  the server holds the question        old browsers
SSE           an open line, server -> client only  news, progress, AI text
WebSocket     an open line, both ways              chat, games, live maps

SignalR uses WebSocket. If a network blocks it, it tries SSE, then long polling.
You write the same code for all three.

Polling cost: 10,000 users x 1 question every 5 s = 2,000 requests per second,
              and most answers are "nothing new".

Words you need
  HUB          a C# class on the server. Clients call its methods
  CONNECTION   one open tab or one phone. It has a ConnectionId
  GROUP        a room: "order-7", "branch-dhaka"
  USER         one person. He may have 3 connections (phone, laptop, tablet)`,"Using SignalR for data that changes once a day. A normal API call is enough.","দিনে একবার বদলায় এমন data-তে SignalR নেওয়া। সাধারণ API call-ই যথেষ্ট।","Does SignalR save messages?","SignalR কি message জমা রাখে?","No. If you are not connected, you miss it. Save important things in a database.","না। Connected না থাকলে পাবেন না। জরুরি জিনিস database-এ রাখুন।",text],
["Your first hub · প্রথম hub","A hub is a class with methods. A client calls 'Send'. The hub calls 'Receive' on all clients. Server and client talk by method names. SignalR is already inside ASP.NET Core; only the client needs a package.","Hub হলো method-ওয়ালা একটি class। Client 'Send' ডাকে। Hub সব client-এর 'Receive' ডাকে। দুই পাশ method-এর নামে কথা বলে। SignalR ASP.NET Core-এর ভিতরেই আছে, শুধু client-এ package লাগে।","A village microphone. One person speaks, everybody hears.","গ্রামের মাইক। একজন বলে, সবাই শোনে।",r`// client: dotnet add package Microsoft.AspNetCore.SignalR.Client
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<ChatHub>("/chat");
app.Urls.Add("http://127.0.0.1:5200");
await app.StartAsync();                          // a real server only needs: app.Run();

// ---- two clients ----
await using var rahim = await Join("Rahim");
await using var salma = await Join("Salma");
await rahim.InvokeAsync("Send", "Rahim", "Hello everybody!");
await Task.Delay(200);

async Task<HubConnection> Join(string name)
{
    var connection = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5200/chat").Build();
    connection.On<string, string>("Receive", (from, text) => Console.WriteLine($"[{name}'s screen] {from}: {text}"));
    await connection.StartAsync();
    return connection;
}

class ChatHub : Hub
{
    public async Task Send(string from, string text) => await Clients.All.SendAsync("Receive", from, text);
}`,"Keeping data in a field of the hub. SignalR makes a new hub object for every call, so the field is always empty.","Hub-এর field-এ data রাখা। প্রতি call-এ SignalR নতুন hub object বানায়, তাই field সবসময় খালি।","InvokeAsync or SendAsync on the client?","Client-এ InvokeAsync নাকি SendAsync?","InvokeAsync waits for the answer and shows errors. SendAsync throws the message and goes on.","InvokeAsync উত্তরের অপেক্ষা করে, error দেখায়। SendAsync ছুঁড়ে দিয়ে এগিয়ে যায়।",cs()],
["The JavaScript client · JavaScript client","In a web page you use the package '@microsoft/signalr'. The steps are the same: build, on, start, invoke. Always write 'on' before 'start', so you miss nothing.","Web page-এ '@microsoft/signalr' package নিন। ধাপ একই: build, on, start, invoke। সবসময় 'start'-এর আগে 'on' লিখুন, যাতে কিছু বাদ না যায়।","Two phones of different brands can still call each other.","ভিন্ন brand-এর দুই phone-ও একে অন্যকে call করতে পারে।",r`// === Program.cs
using Microsoft.AspNetCore.SignalR;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSignalR();
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));   // your React or Angular site
var app = builder.Build();
app.UseCors();
app.MapHub<ChatHub>("/chat");
app.Run();

class ChatHub : Hub
{
    public Task Send(string from, string text) => Clients.All.SendAsync("Receive", from, text, DateTime.UtcNow.Year);
}
// === chat.js
// npm install @microsoft/signalr      then: import * as signalR from "@microsoft/signalr";
const connection = new signalR.HubConnectionBuilder()
  .withUrl("http://localhost:5000/chat")
  .withAutomaticReconnect()
  .configureLogging(signalR.LogLevel.Error)
  .build();

connection.on("Receive", (from, text, year) => {
  console.log(from + ": " + text + " (" + year + ")");      // in a page: add a <li> with textContent
});

async function main() {
  await connection.start();
  console.log("state: " + connection.state);
  await connection.invoke("Send", "Salma", "Hi from JavaScript");
  await connection.stop();
}
main();`,"Showing a message with innerHTML. A bad user can then send a script to everybody. Use textContent.","innerHTML দিয়ে message দেখানো। খারাপ user তখন সবাইকে script পাঠাতে পারে। textContent নিন।","The browser says 'CORS error'. Why?","Browser 'CORS error' দেখায়। কেন?","The page and the API have different addresses. Name the page in WithOrigins and add AllowCredentials.","Page ও API-র address আলাদা। WithOrigins-এ page-এর address দিন, AllowCredentials যোগ করুন।",{lang:"csharp",check:`from dotnet_lab import with_js\nwith_js(${PK})`}],
["Who should hear it? · কে শুনবে?","The hub can speak to: All, Caller (the one who asked), Others (all but him), one Client by id, one User, or a Group. Choose the smallest circle that works.","Hub কথা বলতে পারে: All, Caller (যে ডেকেছে), Others (সে বাদে সবাই), id দিয়ে এক Client, এক User, বা একটি Group। যত ছোট বৃত্তে কাজ হয় তত ছোট নিন।","In class: speak to all, answer one student, or talk to one bench.","Class-এ: সবাইকে বলা, একজনকে উত্তর, বা এক বেঞ্চের সঙ্গে কথা।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<Room>("/room");
app.Urls.Add("http://127.0.0.1:5201");
await app.StartAsync();

var heard = new System.Collections.Concurrent.ConcurrentQueue<string>();
await using var a = await Join("A"); await using var b = await Join("B"); await using var c = await Join("C");
foreach (var method in new[] { "ToAll", "ToCaller", "ToOthers" }) await Try(method);
await Try("ToOne", c.ConnectionId!);

async Task Try(string method, params object[] more)
{
    heard.Clear();
    await a.InvokeCoreAsync(method, more);                       // A always speaks
    await Task.Delay(150);
    Console.WriteLine($"A calls {method,-9} -> heard by {string.Join(", ", heard.Order())}");
}
async Task<HubConnection> Join(string name)
{
    var x = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5201/room").Build();
    x.On("Ping", () => heard.Enqueue(name));
    await x.StartAsync();
    return x;
}

class Room : Hub
{
    public Task ToAll() => Clients.All.SendAsync("Ping");
    public Task ToCaller() => Clients.Caller.SendAsync("Ping");
    public Task ToOthers() => Clients.Others.SendAsync("Ping");
    public Task ToOne(string connectionId) => Clients.Client(connectionId).SendAsync("Ping");
}`,"Clients.All with private data. Everybody gets it, even if the page hides it.","Clients.All দিয়ে ব্যক্তিগত data পাঠানো। Page লুকালেও সবাই পেয়ে যায়।","Can I save a ConnectionId in the database for a user?","User-এর ConnectionId কি database-এ রাখব?","No. It changes after every reconnect. Use Clients.User or a group.","না। প্রতি reconnect-এ বদলায়। Clients.User বা group নিন।",cs()],
["Groups: chat rooms · Group: chat room","A group is a name. Put a connection in it, and send to the name. You do not create or delete groups. When a connection ends, it leaves all groups by itself.","Group শুধু একটি নাম। Connection-কে তাতে রাখুন, নামে পাঠান। Group বানাতে বা মুছতে হয় না। Connection শেষ হলে নিজেই সব group ছাড়ে।","WhatsApp groups. A message in 'Family' does not go to 'Office'.","WhatsApp group। 'Family'-র message 'Office'-এ যায় না।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<OrderHub>("/orders");
app.Urls.Add("http://127.0.0.1:5202");
await app.StartAsync();

await using var rahim = await Follow("Rahim", 7);
await using var salma = await Follow("Salma", 8);
await using var kitchen = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5202/orders").Build();
await kitchen.StartAsync();

await kitchen.InvokeAsync("Change", 7, "cooking");
await kitchen.InvokeAsync("Change", 8, "on the way");
await rahim.InvokeAsync("Unfollow", 7);
await kitchen.InvokeAsync("Change", 7, "delivered");              // Rahim left, nobody hears it
await Task.Delay(200);

async Task<HubConnection> Follow(string name, int order)
{
    var x = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5202/orders").Build();
    x.On<int, string>("Status", (id, status) => Console.WriteLine($"{name}: order {id} is {status}"));
    await x.StartAsync();
    await x.InvokeAsync("Follow", order);
    return x;
}

class OrderHub : Hub
{
    public Task Follow(int order) => Groups.AddToGroupAsync(Context.ConnectionId, $"order-{order}");      // real life: check it is HIS order
    public Task Unfollow(int order) => Groups.RemoveFromGroupAsync(Context.ConnectionId, $"order-{order}");
    public Task Change(int order, string status) => Clients.Group($"order-{order}").SendAsync("Status", order, status);
}`,"Letting anybody join any group. Then Salma can follow Rahim's order. Check the owner in Follow.","যে কেউ যেকোনো group-এ ঢুকতে পারা। তখন সালমা রহিমের order দেখতে পারে। Follow-এ মালিক check করুন।","After a reconnect, am I still in the group?","Reconnect-এর পর কি group-এ থাকি?","No. A reconnect makes a new connection. Join again.","না। Reconnect মানে নতুন connection। আবার join করুন।",cs()],
  ],
  mid: [
["No more magic strings: typed hubs · Magic string বাদ: typed hub","SendAsync(\"Recieve\") has a typing mistake and no error. With Hub<IClient> you write an interface of what clients can hear. Now the compiler finds the mistake.","SendAsync(\"Recieve\")-এ বানান ভুল, অথচ error নেই। Hub<IClient> নিলে client কী কী শুনতে পারে তার interface লেখেন। তখন compiler ভুল ধরে।","A menu with fixed dishes. You cannot order something that is not there.","নির্দিষ্ট পদের menu। যা নেই তা order করা যায় না।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<PriceHub>("/prices");
app.Urls.Add("http://127.0.0.1:5203");
await app.StartAsync();

await using var client = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5203/prices").Build();
client.On<Price>(nameof(IPriceClient.PriceChanged), p => Console.WriteLine($"{p.Item}: {p.Taka} taka"));
client.On<string>(nameof(IPriceClient.Notice), Console.WriteLine);
await client.StartAsync();
await client.InvokeAsync(nameof(PriceHub.SetPrice), new Price("rice", 72));
await Task.Delay(150);

public record Price(string Item, decimal Taka);

public interface IPriceClient                    // put this in a shared project
{
    Task PriceChanged(Price price);
    Task Notice(string text);
}

public class PriceHub : Hub<IPriceClient>
{
    public async Task SetPrice(Price price)
    {
        await Clients.All.PriceChanged(price);                       // checked by the compiler
        await Clients.Caller.Notice("saved");
    }
}`,"Sending your database entity. It carries secret fields and changes with the table. Send a small record.","Database entity পাঠানো। এতে গোপন field থাকে, আর table বদলালে বদলায়। ছোট record পাঠান।","Many parameters or one object?","অনেক parameter নাকি এক object?","One object. You can add a field later and old clients still work.","এক object। পরে field যোগ করলেও পুরনো client চলে।",cs()],
["Speak from anywhere: IHubContext · যেকোনো জায়গা থেকে বলা: IHubContext","Usually the news does not start in a hub. It starts in an API, a BackgroundService or a RabbitMQ consumer. Inject IHubContext and send from there.","খবর সাধারণত hub-এ শুরু হয় না। শুরু হয় API, BackgroundService বা RabbitMQ consumer-এ। IHubContext inject করে সেখান থেকে পাঠান।","The station master can use the station speaker from his own room.","Station master নিজের ঘর থেকেই station-এর মাইক ব্যবহার করতে পারেন।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
builder.Services.AddHostedService<Clock>();
var app = builder.Build();
app.MapHub<NewsHub>("/news");
app.MapPost("/transfer/{amount:int}", async (int amount, IHubContext<NewsHub, INewsClient> hub) =>      // from an API
{
    await hub.Clients.All.News($"{amount} taka sent");
    return Results.NoContent();
});
app.Urls.Add("http://127.0.0.1:5204");
await app.StartAsync();

await using var screen = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5204/news").Build();
int ticks = 0; var twice = new TaskCompletionSource();
screen.On<string>("News", text => { Console.WriteLine(text); if (text.StartsWith("tick") && ++ticks == 2) twice.TrySetResult(); });
await screen.StartAsync();
await new HttpClient().PostAsync("http://127.0.0.1:5204/transfer/500", null);
await twice.Task;

public interface INewsClient { Task News(string text); }
public class NewsHub : Hub<INewsClient>;

class Clock(IHubContext<NewsHub, INewsClient> hub) : BackgroundService                                    // from background work
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(400));
        while (await timer.WaitForNextTickAsync(stop)) await hub.Clients.All.News("tick from the background");
    }
}`,"Injecting the hub class itself, or making 'new NewsHub()'. It has no connections.","Hub class নিজেকেই inject করা, বা 'new NewsHub()'। তার কোনো connection নেই।","Is 'Clients.Caller' there?","'Clients.Caller' কি আছে?","No. Outside the hub nobody called, so there is no caller.","না। Hub-এর বাইরে কেউ call করেনি, তাই caller নেই।",cs()],
["Who is online? · কে online?","SignalR tells you when a connection starts and ends. One person can have two tabs, so count the connections. He is offline only when the last one closes.","Connection শুরু ও শেষ হলে SignalR জানায়। একজনের দুটি tab থাকতে পারে, তাই connection গুনুন। শেষটি বন্ধ হলে তবেই সে offline।","A house is empty only when the last person leaves, not the first.","প্রথমজন নয়, শেষজন বের হলে তবেই বাড়ি খালি।",r`using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
builder.Services.AddSingleton<Presence>();
var app = builder.Build();
app.MapHub<OnlineHub>("/online");
app.Urls.Add("http://127.0.0.1:5205");
await app.StartAsync();

var phone = await Open("rahim"); var laptop = await Open("rahim"); var salma = await Open("salma");
await phone.StopAsync();  await Task.Delay(150); Console.WriteLine("   (Rahim closed his phone)");
await laptop.StopAsync(); await Task.Delay(150);
await salma.StopAsync();

async Task<HubConnection> Open(string name)
{
    var x = new HubConnectionBuilder().WithUrl($"http://127.0.0.1:5205/online?name={name}").Build();
    await x.StartAsync(); await Task.Delay(100); return x;
}

class Presence
{
    readonly ConcurrentDictionary<string, int> open = new();
    public bool CameOnline(string name) => open.AddOrUpdate(name, 1, (_, n) => n + 1) == 1;
    public bool WentOffline(string name) => open.AddOrUpdate(name, 0, (_, n) => n - 1) == 0;
}

class OnlineHub(Presence presence) : Hub
{
    string Name => Context.GetHttpContext()!.Request.Query["name"]!;       // only for the demo. Real life: the login (see the JWT lesson)
    public override async Task OnConnectedAsync()
    {
        if (presence.CameOnline(Name)) { Console.WriteLine($"{Name} is online"); await Clients.Others.SendAsync("Online", Name); }
        await base.OnConnectedAsync();
    }
    public override async Task OnDisconnectedAsync(Exception? error)
    {
        if (presence.WentOffline(Name)) { Console.WriteLine($"{Name} is offline"); await Clients.Others.SendAsync("Offline", Name); }
        await base.OnDisconnectedAsync(error);
    }
}`,"Trusting this list with two servers. Each server knows only its own people. Then keep the numbers in Redis.","দুই server-এ এই list-এ ভরসা করা। প্রতিটি server শুধু নিজের লোক চেনে। তখন সংখ্যা Redis-এ রাখুন।","The phone loses its network. When do I know?","Phone-এর network গেল। কখন জানব?","After about 30 seconds without a sign of life (ClientTimeoutInterval). It is never instant.","প্রায় ৩০ সেকেন্ড কোনো সাড়া না পেলে (ClientTimeoutInterval)। সঙ্গে সঙ্গে নয়।",cs()],
["The line breaks: reconnect and catch up · লাইন কাটলে: আবার যুক্ত ও বাদ পড়া জানা","WithAutomaticReconnect tries again after 0, 2, 10 and 30 seconds. But messages sent in between are lost. So remember the last number you saw, and after the reconnect ask: 'what did I miss?'","WithAutomaticReconnect ০, ২, ১০ ও ৩০ সেকেন্ড পরে চেষ্টা করে। তবে মাঝের message হারায়। তাই শেষ যে নম্বর দেখেছেন মনে রাখুন, আবার যুক্ত হয়ে জিজ্ঞেস করুন: 'কী বাদ গেল?'","You leave the cricket match for a minute and ask your friend what happened.","খেলার মাঝে এক মিনিট বাইরে গেলেন, ফিরে বন্ধুকে জিজ্ঞেস করলেন কী হলো।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
builder.Services.AddSingleton<Score>();
var app = builder.Build();
app.MapHub<ScoreHub>("/score");
app.Urls.Add("http://127.0.0.1:5206");
await app.StartAsync();
var score = app.Services.GetRequiredService<Score>();

int last = 0;                                                          // the last number I saw
await using var fan = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5206/score")
    .WithAutomaticReconnect([TimeSpan.FromMilliseconds(600), TimeSpan.FromSeconds(2), TimeSpan.FromSeconds(10)]).Build();
fan.On<Ball>("Ball", Show);
fan.Reconnecting += _ => { Console.WriteLine("   ... offline, trying again"); return Task.CompletedTask; };
fan.Reconnected += async _ =>
{
    foreach (var ball in await fan.InvokeAsync<List<Ball>>("Since", last)) Show(ball);
    Console.WriteLine("   ... online, nothing missed");
};
fan.Closed += _ => { Console.WriteLine("   ... closed"); return Task.CompletedTask; };
await fan.StartAsync();

await score.Add("4 runs");
await Task.Delay(100);
await fan.InvokeAsync("CutMe").ContinueWith(_ => { });                  // the network breaks
await Task.Delay(150);
await score.Add("OUT!");                                                // he is offline now
await Task.Delay(1500);
await score.Add("6 runs");
await Task.Delay(200);

void Show(Ball b) { if (b.No <= last) return; last = b.No; Console.WriteLine($"ball {b.No}: {b.What}"); }

public record Ball(int No, string What);
public class Score(IHubContext<ScoreHub> hub)
{
    readonly List<Ball> all = [];                                        // real life: a database table
    public Task Add(string what) { Ball b; lock (all) all.Add(b = new(all.Count + 1, what)); return hub.Clients.All.SendAsync("Ball", b); }
    public List<Ball> Since(int no) { lock (all) return all.Where(x => x.No > no).ToList(); }
}
public class ScoreHub(Score score) : Hub
{
    public List<Ball> Since(int no) => score.Since(no);
    public void CutMe() => Context.GetHttpContext()!.Abort();            // only for the demo
}`,"Thinking automatic reconnect also helps the first start. It does not. Write your own try-again loop for StartAsync.","ভাবা যে automatic reconnect প্রথম start-এও কাজ করে। করে না। StartAsync-এর জন্য নিজে loop লিখুন।","All 4 tries failed. What now?","৪ বারই ব্যর্থ। এরপর?","'Closed' runs. Show a 'Connect again' button, or start a slow loop with random waits.","'Closed' চলে। 'আবার connect' button দেখান, বা এলোমেলো বিরতিতে ধীর loop চালান।",cs()],
["Login: only the right person hears · Login: শুধু সঠিক মানুষ শোনে","Put [Authorize] on the hub and send the JWT when you connect. A WebSocket in a browser cannot send headers, so the token comes in the address (access_token). Then Clients.User(\"101\") reaches every device of that person.","Hub-এ [Authorize] দিন, connect করার সময় JWT পাঠান। Browser-এর WebSocket header পাঠাতে পারে না, তাই token address-এ আসে (access_token)। তারপর Clients.User(\"101\") ওই মানুষের সব device-এ পৌঁছায়।","The bank says your balance only to you, on all your phones.","ব্যাংক আপনার balance শুধু আপনাকেই বলে, আপনার সব phone-এ।",r`using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes("a-long-secret-from-your-secret-store-1234"));      // never in real code
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.TokenValidationParameters = new() { ValidIssuer = "bank", ValidAudience = "app", IssuerSigningKey = key };
    o.Events = new JwtBearerEvents { OnMessageReceived = c =>
    {
        if (c.HttpContext.Request.Path.StartsWithSegments("/account")) c.Token ??= c.Request.Query["access_token"];     // only for the hub
        return Task.CompletedTask;
    }};
});
builder.Services.AddAuthorization();
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();
app.MapHub<AccountHub>("/account");
app.Urls.Add("http://127.0.0.1:5207");
await app.StartAsync();

await using var phone = await Open("Rahim's phone", "101", "customer");
await using var laptop = await Open("Rahim's laptop", "101", "customer");
await using var salma = await Open("Salma's phone", "202", "customer");
await using var staff = await Open("Staff", "900", "staff");
await app.Services.GetRequiredService<IHubContext<AccountHub>>().Clients.User("101").SendAsync("Balance", 4500);
await staff.InvokeAsync("Notice", "The bank closes at 4 pm"); await Task.Delay(200);
try { await salma.InvokeAsync("Notice", "Free money!"); } catch (HubException e) { Console.WriteLine("Salma: " + e.Message); }
try { await new HubConnectionBuilder().WithUrl("http://127.0.0.1:5207/account").Build().StartAsync(); }
catch (HttpRequestException e) { Console.WriteLine("no token: " + (int)e.StatusCode!); }

async Task<HubConnection> Open(string name, string id, string role)
{
    var x = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5207/account", o => o.AccessTokenProvider = () => Task.FromResult<string?>(Token(id, role))).Build();
    x.On<int>("Balance", b => Console.WriteLine($"{name}: balance {b}"));
    x.On<string>("Notice", n => { if (id != "900") Console.WriteLine($"{name}: {n}"); });
    await x.StartAsync(); return x;
}
string Token(string id, string role) => new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
{
    Issuer = "bank", Audience = "app", Expires = DateTime.UtcNow.AddMinutes(10), SigningCredentials = new(key, SecurityAlgorithms.HmacSha256),
    Subject = new ClaimsIdentity([new(ClaimTypes.NameIdentifier, id), new(ClaimTypes.Role, role)])
});

[Authorize]
public class AccountHub : Hub
{
    [Authorize(Roles = "staff")]
    public Task Notice(string text) => Clients.All.SendAsync("Notice", text);
}`,"Taking the user id from a parameter: Join(userId). Anybody can write another number. Read Context.UserIdentifier.","Parameter থেকে user id নেওয়া: Join(userId)। যে কেউ অন্যের নম্বর লিখতে পারে। Context.UserIdentifier পড়ুন।","The token is in the address. Is that a risk?","Token address-এ থাকে। ঝুঁকি আছে?","Yes, addresses land in log files. Use HTTPS, short tokens, and do not log the query of the hub path.","হ্যাঁ, address log file-এ যায়। HTTPS ও ছোট মেয়াদের token নিন, hub path-এর query log করবেন না।",cs()],
["Errors, checks and a filter · Error, যাচাই ও filter","If a hub method fails, the client only sees 'an error happened', so secrets stay safe. Throw HubException when the user should read the text. A hub filter is like middleware: it runs around every hub call.","Hub method ব্যর্থ হলে client শুধু 'error হয়েছে' দেখে, তাই গোপন কথা বের হয় না। User-কে লেখা দেখাতে চাইলে HubException দিন। Hub filter middleware-এর মতো: প্রতিটি hub call-এর চারপাশে চলে।","The waiter says 'sorry, no fish today', not what broke in the kitchen.","Waiter বলে 'আজ মাছ নেই', রান্নাঘরে কী ভাঙল তা বলে না।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR(o => o.AddFilter<Guard>());
var app = builder.Build();
app.MapHub<ChatHub>("/chat");
app.Urls.Add("http://127.0.0.1:5208");
await app.StartAsync();

await using var client = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5208/chat").Build();
await client.StartAsync();
await Try("Send", "hello"); await Try("Send", ""); await Try("Crash", "x");
for (int i = 0; i < 5; i++) await Try("Send", "spam " + i);

async Task Try(string method, string text)
{
    try { Console.WriteLine($"{method}('{text}') -> {await client.InvokeAsync<string>(method, text)}"); }
    catch (HubException e) { Console.WriteLine($"{method}('{text}') -> ERROR {e.Message}"); }
}

class ChatHub : Hub
{
    public string Send(string text) => string.IsNullOrWhiteSpace(text) ? throw new HubException("Please write something") : "sent";
    public string Crash(string _) => throw new InvalidOperationException("password of the database is 1234");       // must not leave the server
}

class Guard : IHubFilter                                     // one filter for all hubs
{
    public async ValueTask<object?> InvokeMethodAsync(HubInvocationContext call, Func<HubInvocationContext, ValueTask<object?>> next)
    {
        var times = (Queue<DateTime>)(call.Context.Items["times"] ??= new Queue<DateTime>());      // Items lives as long as the connection
        while (times.Count > 0 && times.Peek() < DateTime.UtcNow.AddSeconds(-10)) times.Dequeue();
        if (times.Count >= 6) throw new HubException("Too fast. Wait a little");
        times.Enqueue(DateTime.UtcNow);
        try { return await next(call); }
        catch (Exception e) when (e is not HubException) { Console.WriteLine($"   log: {call.HubMethodName} failed: {e.GetType().Name}"); throw; }
    }
}`,"EnableDetailedErrors = true on the live server. Then everybody can read your inside errors.","Live server-এ EnableDetailedErrors = true। তখন সবাই ভিতরের error পড়তে পারে।","Does ASP.NET Core rate limiting also stop spam in a hub?","ASP.NET Core-এর rate limiting কি hub-এর spam থামায়?","It counts only the connect request, not each message. So you need a filter like this.","এটি শুধু connect request গোনে, প্রতিটি message নয়। তাই এমন filter লাগে।",cs()],
  ],
  adv: [
["Streaming: piece by piece · Streaming: টুকরো টুকরো করে","Do not wait for the whole answer. Return IAsyncEnumerable and the client sees each piece at once, like text from an AI. The client can stream to the server too, for example a big file or GPS points.","পুরো উত্তরের অপেক্ষা করবেন না। IAsyncEnumerable return করুন, client প্রতিটি টুকরো সঙ্গে সঙ্গে দেখে, যেমন AI-র লেখা। Client-ও server-এ stream করতে পারে, যেমন বড় file বা GPS।","Water from a tap, not one big bucket at the end.","শেষে এক বালতি নয়, কলের পানির মতো।",r`using System.Runtime.CompilerServices;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<StreamHub>("/stream");
app.Urls.Add("http://127.0.0.1:5209");
await app.StartAsync();
await using var client = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5209/stream").Build();
await client.StartAsync();

// 1. server -> client
await foreach (var word in client.StreamAsync<string>("Answer", "Your loan is ready")) Console.Write(word + " | ");
Console.WriteLine();

// 2. stop early: the server stops too
using var stop = new CancellationTokenSource();
try { await foreach (var n in client.StreamAsync<int>("Forever", stop.Token)) if (n == 3) stop.Cancel(); }
catch (OperationCanceledException) { }
await Task.Delay(200);

// 3. client -> server
Console.WriteLine($"driver drove {await client.InvokeAsync<double>("Drive", Points())} km");
static async IAsyncEnumerable<double> Points() { foreach (var km in new[] { 0.5, 1.2, 0.8 }) { await Task.Delay(50); yield return km; } }

class StreamHub : Hub
{
    public async IAsyncEnumerable<string> Answer(string text, [EnumeratorCancellation] CancellationToken stop)
    {
        foreach (var word in text.Split(' ')) { await Task.Delay(50, stop); yield return word; }
    }
    public async IAsyncEnumerable<int> Forever([EnumeratorCancellation] CancellationToken stop)
    {
        int i = 0;
        try { while (true) { await Task.Delay(20, stop); yield return ++i; } }
        finally { Console.WriteLine("server: the client left, I stopped"); }
    }
    public async Task<double> Drive(IAsyncEnumerable<double> points)
    {
        double total = 0; await foreach (var km in points) total += km; return total;
    }
}`,"No CancellationToken. The user closes the page and the server works on for nobody.","CancellationToken না নেওয়া। User page বন্ধ করলেও server খামোখা কাজ করতে থাকে।","Can one connection do two streams at once?","এক connection-এ কি একসঙ্গে দুটি stream চলে?","Yes. Streams run side by side. Normal calls of one client go one after another by default.","হ্যাঁ। Stream পাশাপাশি চলে। এক client-এর সাধারণ call default-এ একটির পর একটি চলে।",cs()],
["The server asks the client · Server client-কে প্রশ্ন করে","Usually the client asks. With client results, the server asks one client and waits for the answer: 'Do you accept this ride?' Always give a time limit, because people forget to answer.","সাধারণত client প্রশ্ন করে। Client results দিয়ে server একজন client-কে প্রশ্ন করে উত্তরের অপেক্ষা করে: 'এই ride নেবেন?' সময়সীমা দিন, কারণ মানুষ উত্তর দিতে ভোলে।","The office calls the driver: 'Can you go to Mirpur?' No answer in 15 seconds? Call the next one.","Office driver-কে ফোন দেয়: 'মিরপুর যাবেন?' ১৫ সেকেন্ডে উত্তর না এলে পরের জন।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<DriverHub>("/drivers");
app.Urls.Add("http://127.0.0.1:5210");
await app.StartAsync();

await using var a = await Driver("Asif", async _ => { await Task.Delay(5000); return true; });     // does not look at his phone
await using var b = await Driver("Babul", _ => Task.FromResult(false));                            // busy
await using var c = await Driver("Chan", _ => Task.FromResult(true));

var hub = app.Services.GetRequiredService<IHubContext<DriverHub, IDriver>>();
foreach (var (name, id) in new[] { ("Asif", a.ConnectionId!), ("Babul", b.ConnectionId!), ("Chan", c.ConnectionId!) })
{
    using var limit = new CancellationTokenSource(TimeSpan.FromMilliseconds(500));
    string answer;
    try { answer = await hub.Clients.Client(id).AcceptRide("Mirpur", limit.Token) ? "YES" : "no"; }
    catch (Exception) when (limit.IsCancellationRequested) { answer = "no answer"; }
    Console.WriteLine($"{name}: {answer}");
    if (answer == "YES") break;
}

async Task<HubConnection> Driver(string name, Func<string, Task<bool>> answer)
{
    var x = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5210/drivers").Build();
    x.On("AcceptRide", answer);                              // this handler gives a value back
    await x.StartAsync(); return x;
}

public interface IDriver { Task<bool> AcceptRide(string place, CancellationToken stop); }
public class DriverHub : Hub<IDriver>;`,"Asking Clients.All or a Group. Many answers can come, so only one Client is allowed.","Clients.All বা Group-কে প্রশ্ন করা। অনেক উত্তর আসতে পারে, তাই শুধু একজন Client চলে।","The hub method waits for its own caller and hangs. Why?","Hub method নিজের caller-এর উত্তরের অপেক্ষায় ঝুলে যায়। কেন?","One client's calls run one by one, so the answer waits behind the question. Set MaximumParallelInvocationsPerClient higher than 1.","এক client-এর call একটি একটি করে চলে, তাই উত্তর প্রশ্নের পিছনে আটকে থাকে। MaximumParallelInvocationsPerClient ১-এর বেশি দিন।",cs()],
["Smaller messages: MessagePack · ছোট message: MessagePack","SignalR sends JSON text. MessagePack is the same data in bytes, so it is smaller. Good for many small messages, like GPS points. One line on each side turns it on.","SignalR JSON লেখা পাঠায়। MessagePack একই data byte-এ, তাই ছোট। অনেক ছোট message-এ ভালো, যেমন GPS। দুই পাশে এক লাইনেই চালু।","The same clothes, but packed in a vacuum bag.","একই কাপড়, তবে vacuum bag-এ চাপা।",r`// dotnet add package Microsoft.AspNetCore.SignalR.Protocols.MessagePack      (server and client)
using System.Buffers;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.AspNetCore.SignalR.Protocol;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR().AddMessagePackProtocol();               // JSON clients still work too
var app = builder.Build();
app.MapHub<GpsHub>("/gps");
app.Urls.Add("http://127.0.0.1:5211");
await app.StartAsync();

await using var driver = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5211/gps").AddMessagePackProtocol().Build();
driver.On<Point>("Moved", p => Console.WriteLine($"received {p.Lat}, {p.Lon}"));
await driver.StartAsync();
await driver.InvokeAsync("Move", new Point(7, 23.8103, 90.4125, 1766480400));
await Task.Delay(150);

// How big is one message on the wire?
var message = new InvocationMessage("Moved", [new Point(7, 23.8103, 90.4125, 1766480400)]);
int json = new JsonHubProtocol().GetMessageBytes(message).Length;
int pack = new MessagePackHubProtocol().GetMessageBytes(message).Length;
Console.WriteLine($"JSON {json} bytes, MessagePack {pack} bytes ({100 - pack * 100 / json}% smaller)");
Console.WriteLine($"1,000 drivers, 1 message a second, 1 day: {json * 86_400_000L / 1e9:0.0} GB or {pack * 86_400_000L / 1e9:0.0} GB");

public record Point(int Driver, double Lat, double Lon, long Time);
public class GpsHub : Hub { public Task Move(Point p) => Clients.All.SendAsync("Moved", p); }`,"Turning it on only on the client. The connection then fails. Both sides must know it.","শুধু client-এ চালু করা। তখন connection হয় না। দুই পাশকেই জানতে হয়।","Should I use it from day one?","প্রথম দিন থেকেই নেব?","No. JSON is easy to read in the browser tools. Change when you have measured a problem.","না। JSON browser tool-এ সহজে পড়া যায়। মেপে সমস্যা পেলে বদলান।",cs()],
["Two servers: the Redis backplane · দুই server: Redis backplane","Rahim is connected to server 1, Salma to server 2. Server 1 does not know Salma, so she hears nothing. With a Redis backplane, each message goes through Redis to all servers.","রহিম server 1-এ, সালমা server 2-এ। Server 1 সালমাকে চেনে না, তাই সে কিছু শোনে না। Redis backplane থাকলে প্রতিটি message Redis হয়ে সব server-এ যায়।","Two rooms with two speakers. A cable between them lets both rooms hear the same words.","দুই ঘরে দুই মাইক। মাঝে একটি তার দিলে দুই ঘরেই একই কথা শোনা যায়।",r`// dotnet add package Microsoft.AspNetCore.SignalR.StackExchangeRedis
// docker run -d -p 6379:6379 redis:7-alpine
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;
using StackExchange.Redis;

foreach (bool redis in new[] { false, true })
{
    Console.WriteLine(redis ? "WITH Redis" : "WITHOUT Redis");
    await using var server1 = await Server(5212, redis);
    await using var server2 = await Server(5213, redis);
    await using var rahim = await Join("Rahim", 5212);
    await using var salma = await Join("Salma", 5213);
    await rahim.InvokeAsync("Send", "Is anybody there?");
    await Task.Delay(400);
}

async Task<WebApplication> Server(int port, bool redis)
{
    var builder = WebApplication.CreateBuilder();
    builder.Logging.ClearProviders();
    var signalr = builder.Services.AddSignalR();
    if (redis) signalr.AddStackExchangeRedis("localhost:6379", o => o.Configuration.ChannelPrefix = RedisChannel.Literal("shop"));
    var app = builder.Build();
    app.MapHub<ChatHub>("/chat");
    app.Urls.Add($"http://127.0.0.1:{port}");
    await app.StartAsync();
    return app;
}
async Task<HubConnection> Join(string name, int port)
{
    var x = new HubConnectionBuilder().WithUrl($"http://127.0.0.1:{port}/chat").Build();
    x.On<string>("Receive", text => Console.WriteLine($"   {name} (server {port}) hears: {text}"));
    await x.StartAsync(); return x;
}
public class ChatHub : Hub { public Task Send(string text) => Clients.All.SendAsync("Receive", text); }`,"Forgetting sticky sessions. Connecting takes more than one request, and all must reach the same server. If you allow only WebSockets and skip negotiation, you do not need them.","Sticky session ভুলে যাওয়া। Connect করতে একাধিক request লাগে, সব একই server-এ যেতে হবে। শুধু WebSocket রেখে negotiation বাদ দিলে এটি লাগে না।","Redis stops for a minute. What happens?","Redis এক মিনিট বন্ধ থাকলে?","Messages between servers are lost for that minute. That is one more reason for 'what did I miss?' after a reconnect.","ওই এক মিনিট server-দের মাঝের message হারায়। 'কী বাদ গেল?' জিজ্ঞেস করার আরেক কারণ এটি।",cs({check:`from dotnet_lab import console, redis\nredis(); console(packages=${PK})`})],
["Limits, timeouts and memory · সীমা, timeout ও memory","Every open connection uses memory, and a bad client can send huge messages. Set limits. Stateful reconnect keeps a small buffer on both sides, so a short network break loses nothing.","প্রতিটি খোলা connection memory নেয়, আর খারাপ client বিশাল message পাঠাতে পারে। সীমা দিন। Stateful reconnect দুই পাশে ছোট buffer রাখে, তাই অল্প সময়ের network কাটায় কিছু হারায় না।","A bus has a seat limit, a bag limit and a time table.","বাসে আসন, ব্যাগ ও সময়ের সীমা থাকে।",r`using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR(o =>
{
    o.KeepAliveInterval = TimeSpan.FromSeconds(15);          // server says "I am here" (default 15)
    o.ClientTimeoutInterval = TimeSpan.FromSeconds(30);      // silent for so long = gone (default 30, keep it 2x)
    o.HandshakeTimeout = TimeSpan.FromSeconds(15);
    o.MaximumReceiveMessageSize = 32 * 1024;                 // 32 KB from a client (default). Files go through an API
    o.StreamBufferCapacity = 10;
    o.MaximumParallelInvocationsPerClient = 1;
    o.StatefulReconnectBufferSize = 100_000;                 // bytes kept for each connection
});
var app = builder.Build();
app.MapHub<ChatHub>("/chat", o => o.AllowStatefulReconnects = true);
app.Urls.Add("http://127.0.0.1:5214");
await app.StartAsync();

await using var client = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5214/chat")
    .WithStatefulReconnect().WithAutomaticReconnect().Build();
var closed = new TaskCompletionSource(); client.Reconnecting += _ => { closed.TrySetResult(); return Task.CompletedTask; };
await client.StartAsync();

Console.WriteLine($"10 KB: {await client.InvokeAsync<int>("Size", new string('x', 10_000))} letters arrived");
try { await client.InvokeAsync<int>("Size", new string('x', 50_000)); }
catch (Exception) { Console.WriteLine("50 KB: refused, and the server closed the connection"); }

// memory of 2,000 open connections in this one process (server + clients together)
GC.Collect(); long before = GC.GetTotalMemory(true);
var many = await Task.WhenAll(Enumerable.Range(0, 2000).Select(async _ =>
{
    var x = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5214/chat").Build(); await x.StartAsync(); return x;
}));
double kb = (GC.GetTotalMemory(true) - before) / 1024.0 / many.Length;
Console.WriteLine($"{many.Length} connections open, under 200 KB each: {kb < 200}");

public class ChatHub : Hub { public int Size(string text) => text.Length; }`,"Raising the message size to 100 MB to send photos. Upload the file with an API and send only its link.","ছবি পাঠাতে message size ১০০ MB করা। API দিয়ে file upload করুন, শুধু link পাঠান।","Automatic reconnect or stateful reconnect?","Automatic নাকি stateful reconnect?","Stateful keeps the same connection for a short break. Automatic makes a new one after a long break. Use both, plus 'what did I miss?'.","অল্প সময়ের কাটায় stateful একই connection রাখে। লম্বা কাটায় automatic নতুনটি বানায়। দুটোই নিন, সঙ্গে 'কী বাদ গেল?'।",cs()],
  ],
  job: [
["Put it live behind Nginx · Nginx-এর পিছনে live করা","A WebSocket starts as HTTP and then 'upgrades'. Nginx drops the Upgrade header unless you pass it on. Without these lines SignalR still works, but in a slower way (SSE or long polling). Look at the result: the same client, two addresses.","WebSocket HTTP হিসেবে শুরু হয়, পরে 'upgrade' হয়। বলে না দিলে Nginx Upgrade header ফেলে দেয়। এই লাইন ছাড়াও SignalR চলে, তবে ধীর উপায়ে (SSE বা long polling)। ফল দেখুন: একই client, দুই address।","The guard at the gate must be told: 'this guest stays for the whole day'.","গেটের দারোয়ানকে বলে দিতে হয়: 'এই মেহমান সারাদিন থাকবেন'।",r`# === nginx.conf
events {}
http {
  map $http_upgrade $connection_upgrade { default upgrade; '' close; }

  upstream app { ip_hash; server 127.0.0.1:5000; }      # ip_hash = sticky: the same user goes to the same server

  server {
    listen 8080;
    location /hub {
      proxy_pass http://app;
      proxy_http_version 1.1;
      proxy_set_header Upgrade $http_upgrade;           # the two important lines
      proxy_set_header Connection $connection_upgrade;
      proxy_set_header Host $host;
      proxy_buffering off;                              # SSE needs this
      proxy_read_timeout 100s;                          # longer than KeepAliveInterval
    }
  }
  server {                                              # the wrong way, to compare
    listen 8081;
    location /hub { proxy_pass http://app; proxy_buffering off; }
  }
}
# === Program.cs
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.SignalR;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSignalR();
var app = builder.Build();
app.MapHub<WhoHub>("/hub");
app.Run();
class WhoHub : Hub
{
    public string How() => Context.Features.Get<Microsoft.AspNetCore.Http.Connections.Features.IHttpTransportFeature>()!.TransportType.ToString();
}
# === chat.js
async function main() {
  for (const port of [8080, 8081]) {
    const c = new signalR.HubConnectionBuilder().withUrl("http://127.0.0.1:" + port + "/hub").configureLogging(signalR.LogLevel.None).build();
    await c.start();
    console.log("port " + port + ": " + (await c.invoke("How")));
    await c.stop();
  }
}
main();`,"Only checking 'it works'. It works on long polling too, with many more requests. Look at which transport is used.","শুধু 'চলছে' দেখা। Long polling-এও চলে, তবে অনেক বেশি request লাগে। কোন transport চলছে দেখুন।","On IIS, what do I need?","IIS-এ কী লাগবে?","Turn on the Windows feature 'WebSocket Protocol'. The rest is the normal hosting bundle.","Windows feature 'WebSocket Protocol' চালু করুন। বাকিটা সাধারণ hosting bundle।",{lang:"nginx",check:`from dotnet_lab import split, with_js
import os, pathlib, subprocess, time
f = os.environ["LESSON"]; files = split(open(f).read(), "x")
pathlib.Path("/tmp/dotnet-lab/ng.conf").write_text("pid /tmp/dotnet-lab/ng.pid;\\nerror_log /tmp/dotnet-lab/ng.log;\\n" + files["nginx.conf"])
open(f, "w").write("// === Program.cs\\n" + files["Program.cs"] + "// === chat.js\\n" + files["chat.js"])
p = subprocess.Popen(["nginx", "-c", "/tmp/dotnet-lab/ng.conf", "-g", "daemon off;"]); time.sleep(1)
try: with_js(${PK})
finally: p.terminate()`}],
["Test a hub · Hub test করা","Start the whole app in memory with WebApplicationFactory, connect a real client and check what it hears. Do not wait with Delay. Wait for the message itself, with a limit.","WebApplicationFactory দিয়ে পুরো app memory-তে চালান, আসল client যুক্ত করুন, কী শোনে দেখুন। Delay দিয়ে অপেক্ষা নয়। Message-এর জন্যই অপেক্ষা করুন, সীমা দিয়ে।","You test a phone by making a call, not by looking at it.","Phone দেখে নয়, call করে পরীক্ষা করেন।",r`using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

public class RoomHub : Hub
{
    public Task Join(string room) => Groups.AddToGroupAsync(Context.ConnectionId, room);
    public Task Send(string room, string text) => text.Length > 200 ? throw new HubException("Too long") : Clients.OthersInGroup(room).SendAsync("Receive", text);
}

public class RoomHubTests : IAsyncLifetime
{
    WebApplication app = null!;
    public async Task InitializeAsync()
    {
        var builder = WebApplication.CreateBuilder();
        builder.Logging.ClearProviders();
        builder.WebHost.UseTestServer();                  // no port, everything in memory
        builder.Services.AddSignalR();
        app = builder.Build();
        app.MapHub<RoomHub>("/room");
        await app.StartAsync();
    }
    public async Task DisposeAsync() => await app.DisposeAsync();

    async Task<(HubConnection, TaskCompletionSource<string>)> Join(string room)
    {
        var c = new HubConnectionBuilder().WithUrl("http://test/room", o =>
        {
            o.HttpMessageHandlerFactory = _ => app.GetTestServer().CreateHandler();
            o.Transports = HttpTransportType.LongPolling;             // the in-memory server has no real socket
        }).Build();
        var heard = new TaskCompletionSource<string>();
        c.On<string>("Receive", t => heard.TrySetResult(t));
        await c.StartAsync(); await c.InvokeAsync("Join", room);
        return (c, heard);
    }

    [Fact]
    public async Task Same_room_hears_and_other_room_does_not()
    {
        var (a, _) = await Join("dhaka"); var (_, same) = await Join("dhaka"); var (_, other) = await Join("sylhet");
        await a.InvokeAsync("Send", "dhaka", "hi");
        Assert.Equal("hi", await same.Task.WaitAsync(TimeSpan.FromSeconds(5)));
        Assert.False(other.Task.IsCompleted);
    }

    [Fact]
    public async Task Long_text_is_refused()
    {
        var (a, _) = await Join("dhaka");
        var error = await Assert.ThrowsAsync<HubException>(() => a.InvokeAsync("Send", "dhaka", new string('x', 201)));
        Assert.Contains("Too long", error.Message);
    }
}`,"Testing only the happy way. The most important test is: the wrong person hears nothing.","শুধু ভালো পথ test করা। সবচেয়ে জরুরি test: ভুল মানুষ কিছু শোনে না।","Do I also need a test with a real browser?","আসল browser দিয়েও কি test লাগে?","One or two, with Playwright: open two pages, write in one, see it in the other.","একটি-দুটি, Playwright দিয়ে: দুটি page খুলুন, একটিতে লিখুন, অন্যটিতে দেখুন।",{lang:"csharp",check:`from dotnet_lab import tests\ntests("Microsoft.AspNetCore.TestHost@10.0.16", "Microsoft.AspNetCore.SignalR.Client@10.0.16")`}],
["Do you need SignalR? SSE in .NET 10 · SignalR কি লাগবেই? .NET 10-এ SSE","If only the server speaks, Server-Sent Events may be enough. .NET 10 has it built in, and the browser needs no library. Choose the smallest tool that does the job.","শুধু server কথা বললে Server-Sent Events যথেষ্ট হতে পারে। .NET 10-এ এটি built in, browser-এ library লাগে না। কাজ হয় এমন সবচেয়ে ছোট tool নিন।","For listening to news you need a radio, not a telephone.","খবর শুনতে radio লাগে, telephone নয়।",r`using System.Net.ServerSentEvents;
using System.Runtime.CompilerServices;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/progress", (HttpRequest request, CancellationToken stop) =>
{
    int from = int.TryParse(request.Headers["Last-Event-ID"], out var last) ? last : 0;        // the browser sends it after a break
    return TypedResults.ServerSentEvents(Steps(from, stop));
});
app.Run();

static async IAsyncEnumerable<SseItem<string>> Steps(int from, [EnumeratorCancellation] CancellationToken stop)
{
    string[] steps = ["reading the file", "checking 5,000 rows", "saved"];
    for (int i = from; i < steps.Length; i++)
    {
        await Task.Delay(100, stop);
        yield return new SseItem<string>(steps[i], "step") { EventId = (i + 1).ToString() };
    }
}
/* Browser, no library:
     const line = new EventSource("/progress");
     line.addEventListener("step", e => console.log(e.data));

   Only the server speaks (progress, news, AI text)     -> SSE
   Both speak, rooms, users, many clients               -> SignalR
   Two servers talk to each other                       -> gRPC (now) or RabbitMQ (later)
   Changes once in minutes                              -> polling is fine
   You do not want to run the servers for it            -> Azure SignalR Service */`,"SSE over old HTTP/1.1: a browser opens only about 6 lines to one site. Use HTTP/2.","পুরনো HTTP/1.1-এ SSE: browser এক site-এ প্রায় ৬টি লাইনই খোলে। HTTP/2 নিন।","How does the browser know where to go on?","কোথা থেকে শুরু করবে browser কীভাবে জানে?","It sends the last id in 'Last-Event-ID'. See the second call in the result.","শেষ id 'Last-Event-ID'-তে পাঠায়। ফলের দ্বিতীয় call দেখুন।",{lang:"csharp",check:`from dotnet_lab import web\nweb("curl -N localhost:5000/progress #! curl -sN 127.0.0.1:5000/progress", "curl -N -H 'Last-Event-ID: 2' localhost:5000/progress #! curl -sN -H 'Last-Event-ID: 2' 127.0.0.1:5000/progress", packages=${PK})`}],
["Project: live customer support chat · Project: customer-এর সঙ্গে live chat","A real support desk. A customer opens a chat, the first free agent takes it, both see 'typing', all messages are saved, and after a network break you get what you missed. Only the two of them (by login) can read the room.","আসল support desk। Customer chat খোলে, প্রথম free agent নেয়, দুজনেই 'typing' দেখে, সব message save হয়, network কাটলে বাদ পড়া message ফেরত আসে। Room পড়তে পারে শুধু ওই দুজন (login ধরে)।","The help counter of a bank, but on your phone.","ব্যাংকের help counter, তবে আপনার phone-এ।",r`using System.Collections.Concurrent;
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddAuthentication("demo").AddScheme<AuthenticationSchemeOptions, DemoLogin>("demo", null);     // real life: the JWT lesson
builder.Services.AddAuthorization();
builder.Services.AddSignalR();
builder.Services.AddSingleton<Desk>();
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization();
app.MapHub<SupportHub>("/support");
app.Urls.Add("http://127.0.0.1:5215");
await app.StartAsync();

// ---- one real day ----
await using var agent = await Open("agent-mina", "agent");
await using var rahim = await Open("rahim", "customer");
await using var thief = await Open("thief", "customer");
int chat = await rahim.InvokeAsync<int>("OpenChat", "My card is lost");
await agent.InvokeAsync("Take", chat);
await agent.InvokeAsync("Typing", chat);
await agent.InvokeAsync("Send", chat, "I blocked it. A new card comes in 3 days.");
await Refused("the thief reads", () => thief.InvokeAsync<List<Line>>("Since", chat, 0));
await Refused("the thief takes a chat", () => thief.InvokeAsync("Take", chat));
await rahim.StopAsync();                                                       // Rahim goes into the lift
await agent.InvokeAsync("Send", chat, "Do you need anything else?");
await rahim.StartAsync();                                                      // back again: he saw 3 lines
foreach (var line in await rahim.InvokeAsync<List<Line>>("Since", chat, 3)) Console.WriteLine($"rahim missed: {line.From}: {line.Text}");
await agent.InvokeAsync("Close", chat);
await Refused("rahim writes after the end", () => rahim.InvokeAsync("Send", chat, "thanks"));

static async Task Refused(string what, Func<Task> action)
{
    try { await action(); Console.WriteLine($"{what}: ALLOWED (bad!)"); }
    catch (HubException e) { Console.WriteLine($"{what}: refused - {e.Message[(e.Message.IndexOf("HubException: ") + 14)..]}"); }
}
async Task<HubConnection> Open(string name, string role)
{
    var x = new HubConnectionBuilder().WithUrl("http://127.0.0.1:5215/support", o => { o.Headers["X-User"] = name; o.Headers["X-Role"] = role; }).Build();
    x.On<int, string>("NewChat", (id, topic) => Console.WriteLine($"{name}'s screen: new chat {id}: {topic}"));
    x.On<Line>("Line", l => Console.WriteLine($"{name}'s screen: {l.From}: {l.Text}"));
    x.On<string>("Typing", who => Console.WriteLine($"{name}'s screen: {who} is typing..."));
    await x.StartAsync(); return x;
}

public record Line(int No, string From, string Text);
public class Chat(int id, string customer)
{
    public int Id => id; public string Customer => customer; public string? Agent; public bool Closed; public List<Line> Lines { get; } = [];
    public bool Allows(string user) => user == customer || user == Agent;
}
public class Desk                                                              // real life: a database behind the same methods
{
    readonly ConcurrentDictionary<int, Chat> chats = new(); int last;
    public Chat Open(string customer) { var c = new Chat(Interlocked.Increment(ref last), customer); return chats[c.Id] = c; }
    public Chat Get(int id, string user) => chats.TryGetValue(id, out var c) && c.Allows(user) ? c : throw new HubException("No such chat");      // the same words for both, so nobody can guess
    public Chat Take(int id, string agent)
    {
        if (!chats.TryGetValue(id, out var c)) throw new HubException("No such chat");
        lock (c) { if (c.Agent is not null) throw new HubException("Somebody was faster"); c.Agent = agent; }
        return c;
    }
}

public interface ISupportClient { Task NewChat(int id, string topic); Task Line(Line line); Task Typing(string who); }

[Authorize]
public class SupportHub(Desk desk) : Hub<ISupportClient>
{
    string Me => Context.UserIdentifier!;
    public override async Task OnConnectedAsync() { if (Context.User!.IsInRole("agent")) await Groups.AddToGroupAsync(Context.ConnectionId, "agents"); }

    public async Task<int> OpenChat(string topic)
    {
        var chat = desk.Open(Me); await Say(chat, topic);
        await Clients.Group("agents").NewChat(chat.Id, topic);
        return chat.Id;
    }
    public async Task Take(int id)
    {
        if (!Context.User!.IsInRole("agent")) throw new HubException("Agents only");
        await Say(desk.Take(id, Me), "Hello, I am here to help.");
    }
    public Task Send(int id, string text) => Say(desk.Get(id, Me), text);
    public Task Typing(int id) { var c = desk.Get(id, Me); return Clients.User(Me == c.Customer ? c.Agent! : c.Customer).Typing(Me); }
    public List<Line> Since(int id, int no) { var c = desk.Get(id, Me); lock (c) return c.Lines.Where(l => l.No > no).ToList(); }
    public void Close(int id) => desk.Get(id, Me).Closed = true;

    async Task Say(Chat chat, string text)
    {
        if (string.IsNullOrWhiteSpace(text) || text.Length > 1000) throw new HubException("Write 1 to 1000 letters");
        Line line;
        lock (chat) { if (chat.Closed) throw new HubException("This chat is closed"); chat.Lines.Add(line = new(chat.Lines.Count + 1, Me, text)); }     // save first
        string? other = Me == chat.Customer ? chat.Agent : chat.Customer;
        if (other is not null) await Clients.User(other).Line(line);                                                                                     // then tell
    }
}

public class DemoLogin(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e) : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        string name = Request.Headers["X-User"].ToString(); if (name == "") return Task.FromResult(AuthenticateResult.NoResult());
        var id = new ClaimsIdentity([new(ClaimTypes.NameIdentifier, name), new(ClaimTypes.Role, Request.Headers["X-Role"].ToString())], "demo");
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(id), "demo")));
    }
}`,"The demo login trusts a header. Never put it on a live site. Change only that class to JWT; the hub stays the same.","Demo login একটি header বিশ্বাস করে। Live site-এ কখনো দেবেন না। শুধু ওই class বদলে JWT দিন, hub একই থাকে।","What is the next step to make it big?","বড় করতে পরের ধাপ কী?","A database for Desk, Redis for two servers, and an alarm when a chat waits longer than 2 minutes.","Desk-এর জন্য database, দুই server-এর জন্য Redis, আর chat ২ মিনিটের বেশি অপেক্ষা করলে alarm।",cs({note:["CV line: 'Built a live support chat with SignalR on .NET 10: typed hubs, login per user, history and catch-up after reconnect.'","CV-তে লিখুন: 'Built a live support chat with SignalR on .NET 10: typed hubs, login per user, history and catch-up after reconnect.'"]})],
["SignalR interview questions · SignalR interview প্রশ্ন","The favourite topics are: many servers, lost messages and security. Know these three well and you can answer almost everything.","প্রিয় বিষয়: অনেক server, হারানো message ও নিরাপত্তা। এই তিনটি ভালো জানলে প্রায় সব উত্তর দিতে পারবেন।","Three keys open most doors in this house.","এই বাড়ির বেশিরভাগ দরজা তিন চাবিতেই খোলে।",r`Q  What does SignalR add on top of WebSocket?
A  Fallback (SSE, long polling), method names, groups, users, reconnect, scaling.

Q  How do you run it on 5 servers?
A  Redis backplane (or Azure SignalR Service) + sticky sessions.
   Without the backplane a message reaches only the people on the same server.

Q  Is delivery guaranteed?
A  No. Save first, send second. Give each message a number. After a reconnect ask for the rest.

Q  Where do you keep state? In the hub?
A  No. A new hub object is made for every call. Use a database, Redis or a singleton.

Q  How do you send from a background job?
A  IHubContext<THub, TClient>.

Q  How do you protect a hub?
A  [Authorize], user id from the token and never from a parameter, check the owner before
   joining a group, message size limit, a filter against spam, HTTPS.

Q  ConnectionId, User, Group: which one?
A  ConnectionId = one tab, changes often. User = one person, all devices. Group = one topic.

Q  RabbitMQ and SignalR: are they the same?
A  No. RabbitMQ is between servers and keeps the message. SignalR is server to screen and forgets.
   Together: the service sends an event -> RabbitMQ -> the notify service -> SignalR -> the phone.

Q  How do you test how many users it can hold?
A  A load test with thousands of real connections. Watch memory, open sockets and CPU.`,"Saying 'I would use SignalR' for every live thing. First ask: does the client also speak?","সব live কাজে 'SignalR নেব' বলা। আগে জিজ্ঞেস করুন: client-ও কি কথা বলে?","What should I build to show this?","এটি দেখাতে কী বানাব?","The support chat above, or the live order screen in the big .NET project.","উপরের support chat, বা বড় .NET project-এর live order screen।",text],
  ],
};
