const r = String.raw;
// Every C# program here is built and run with the real SDK (scripts/dotnet_lab.py).
const cs = (more) => ({ lang: "csharp", check: "from dotnet_lab import console\nconsole()", ...more });
const text = { lang: "text" };
export default {
  basic: [
["What is software architecture? · Software architecture কী?","Architecture is the big choices that are hard to change later: the parts of a system, how they talk and what each part may know. A design pattern shapes a few classes. An architecture pattern shapes the whole system.","Architecture হলো বড় সিদ্ধান্ত, যা পরে বদলানো কঠিন: system-এর অংশ, তারা কীভাবে কথা বলে, কে কী জানতে পারে। Design pattern কয়েকটি class সাজায়, architecture pattern পুরো system সাজায়।","In a house you can move a chair any day. Moving the kitchen is hard. Architecture is where the kitchen goes.","বাড়িতে চেয়ার যেকোনো দিন সরানো যায়, রান্নাঘর সরানো কঠিন। Architecture হলো রান্নাঘর কোথায় হবে।",r`Ask these before you choose                        It pushes you to
How many people work on it?         3               one simple app
                                    60              parts that teams own
How often do the rules change?      every week      keep rules apart from the database
How many users at the peak?         200             one server is enough
                                    2 million       copies, cache, queues
What if it stops for an hour?       a bit annoying  keep it simple
                                    money is lost   no single point of failure

The words for "how good": speed, growth, safety, uptime, easy to change, easy to test, cost
You never get all of them. Architecture means choosing what to give up.`,"Copying the architecture of Netflix for an app with 50 users.","৫০ জন user-এর app-এ Netflix-এর architecture নকল করা।","Is choosing the database an architecture decision?","Database বাছা কি architecture-এর সিদ্ধান্ত?","Yes, because it is costly to change later.","হ্যাঁ, কারণ পরে বদলানো দামি।",text],
["All patterns on one page · এক পাতায় সব pattern","First see the whole map. Then the lessons show each one with code. Most real systems mix three or four of these.","আগে পুরো মানচিত্র দেখুন। তারপর পাঠগুলো প্রতিটি code-সহ দেখায়। বেশির ভাগ আসল system তিন-চারটি মেশায়।","A list of house types before you buy land.","জমি কেনার আগে বাড়ির ধরনের তালিকা।",r`INSIDE ONE APP                      Good for
Layered (3 layers)                  most small and medium apps
MVC                                 web pages
Clean / Hexagonal / Onion           many business rules, long life
Vertical slice                      many separate features
Modular monolith                    one app, several teams
Plugin (microkernel)                editors, tools that others extend
Pipes and filters                   data that goes step by step

MANY APPS TOGETHER
Microservices                       many teams, separate releases
Event-driven (pub/sub)              one thing happens, many react
CQRS                                reading and writing are very different
Event sourcing                      the history itself matters
Saga                                one business task over many services
Outbox                              save and send, never lose one of them
API gateway / BFF                   one door for phones and web
Strangler fig                       replace an old system slowly
Anti-corruption layer               live next to an ugly old system

STAY ALIVE
Circuit breaker, bulkhead, retry    a sick neighbour does not kill you
Cache-aside, queue levelling        big crowds
Sidecar, multi-tenant, serverless   ways to run it`,"Learning the names only. Learn which pain each one removes.","শুধু নাম মুখস্থ করা। কোনটি কোন কষ্ট দূর করে তা শিখুন।","Which one fits: 'one order, and stock, email and points all react'?","কোনটি মানায়: 'একটি order, আর stock, email, points সবাই সাড়া দেয়'?","Event-driven, also called publish/subscribe.","Event-driven, অর্থাৎ publish/subscribe।",text],
["Layered architecture · Layered architecture","Three layers: the screen or API, the business rules, and the data. Each layer calls only the one below. It is the first pattern everybody learns, and it is enough for many apps.","তিনটি layer: screen বা API, ব্যবসার নিয়ম, আর data। প্রতিটি layer শুধু নিচেরটিকে ডাকে। সবাই এটি আগে শেখে, অনেক app-এর জন্য এটিই যথেষ্ট।","A restaurant: waiter, cook, store room. The waiter never runs into the store room.","হোটেল: waiter, রাঁধুনি, ভাঁড়ার। Waiter কখনো ভাঁড়ারে যান না।",r`var api = new OrderApi(new OrderService(new OrderData()));
Console.WriteLine(api.Post("Rice", 3));
Console.WriteLine(api.Post("Rice", 0));

// 1. Presentation: only talks with the outside
class OrderApi(OrderService service)
{
    public string Post(string item, int qty)
    {
        try { return $"201 order {service.Place(item, qty)}"; }
        catch (ArgumentException e) { return $"400 {e.Message}"; }
    }
}
// 2. Business: only rules
class OrderService(OrderData data)
{
    public int Place(string item, int qty)
    {
        if (qty <= 0) throw new ArgumentException("Qty must be more than 0");
        return data.Save(item, qty);
    }
}
// 3. Data: only saving
class OrderData
{
    readonly List<(string, int)> rows = new();
    public int Save(string item, int qty) { rows.Add((item, qty)); return rows.Count; }
}`,"Writing the rule 'qty > 0' in the controller. The phone app then skips it.","'qty > 0' নিয়মটি controller-এ লেখা। Phone app তখন তা এড়িয়ে যায়।","What is the weak point here?","এর দুর্বল দিক কী?","The business layer knows the data layer. Changing the database can touch the rules.","Business layer, data layer-কে চেনে। Database বদলালে নিয়মেও হাত পড়তে পারে।",cs()],
["MVC · MVC","Model holds the data and rules. View draws it. Controller takes the click, asks the model and picks a view. So one model can have a web page, a phone screen and a PDF.","Model-এ data ও নিয়ম। View তা আঁকে। Controller click নেয়, model-কে জিজ্ঞাসা করে, view বাছে। তাই এক model-এর web পাতা, phone screen ও PDF হতে পারে।","TV: the programme is the model, the screen is the view, and the remote is the controller.","TV: অনুষ্ঠান হলো model, পর্দা হলো view, remote হলো controller।",r`var model = new Cart();
var controller = new CartController(model);
Console.WriteLine(controller.Handle("add Rice 70"));
Console.WriteLine(controller.Handle("add Tea 80"));
Console.WriteLine(controller.Handle("show json"));

class Cart                                            // Model
{
    public List<(string Name, int Price)> Items { get; } = new();
    public int Total => Items.Sum(i => i.Price);
    public void Add(string name, int price) => Items.Add((name, price));
}
static class Views                                    // View
{
    public static string Html(Cart c) => $"<ul>{string.Concat(c.Items.Select(i => $"<li>{i.Name}</li>"))}</ul> Total {c.Total}";
    public static string Json(Cart c) => $"{{\"items\":{c.Items.Count},\"total\":{c.Total}}}";
}
class CartController(Cart model)                      // Controller
{
    public string Handle(string request)
    {
        string[] p = request.Split(' ');
        if (p[0] == "add") model.Add(p[1], int.Parse(p[2]));
        return p[^1] == "json" ? Views.Json(model) : Views.Html(model);
    }
}`,"Fat controllers with SQL and rules inside. Keep them thin.","SQL ও নিয়মে ভরা মোটা controller। পাতলা রাখুন।","Where does the VAT rule go?","VAT-এর নিয়ম কোথায় যাবে?","In the model, so every view shows the same total.","Model-এ, তাহলে সব view একই মোট দেখায়।",cs()],
["Depend on a promise, not on a tool · Tool নয়, কথার উপর নির্ভর","This small idea carries most big patterns. Your rule asks for an interface. The database, the email or the test gives the real class. The arrow now points towards your rule.","এই ছোট ধারণার উপর বেশির ভাগ বড় pattern দাঁড়িয়ে। আপনার নিয়ম একটি interface চায়। Database, email বা test আসল class দেয়। তীর তখন আপনার নিয়মের দিকে।","You need 'someone who can drive', not 'my cousin Rafi'.","আপনার দরকার 'যিনি গাড়ি চালাতে পারেন', 'চাচাতো ভাই রাফি' নয়।",r`foreach (INotify way in new INotify[] { new Sms(), new Email(), new ForTest() })
    new Welcome(way).Send("Asha");

// The rule and its promise live together
interface INotify { void Tell(string who, string text); }
class Welcome(INotify notify) { public void Send(string who) => notify.Tell(who, $"Welcome {who}"); }

// Tools live outside and keep the promise
class Sms : INotify { public void Tell(string w, string t) => Console.WriteLine($"SMS   -> {t}"); }
class Email : INotify { public void Tell(string w, string t) => Console.WriteLine($"Email -> {t}"); }
class ForTest : INotify { public void Tell(string w, string t) => Console.WriteLine($"Test saw: {t}"); }`,"An interface for every class. Make one only where a second version is real.","প্রতিটি class-এর জন্য interface। দ্বিতীয় version সত্যিই থাকলে তবেই বানান।","What is this rule called?","এই নিয়মের নাম কী?","Dependency Inversion, the D in SOLID.","Dependency Inversion, SOLID-এর D।",cs()],
["Repository and Unit of Work · Repository ও Unit of Work","A repository looks like a list, so the rules do not see SQL. A unit of work saves all changes together, or none. In EF Core, DbSet is a repository and DbContext is a unit of work.","Repository দেখতে list-এর মতো, তাই নিয়ম SQL দেখে না। Unit of work সব বদল একসাথে save করে, নইলে কিছুই নয়। EF Core-এ DbSet হলো repository, DbContext হলো unit of work।","You put things in the basket, and pay once at the end.","ঝুড়িতে জিনিস রাখেন, শেষে একবার দাম দেন।",r`var work = new UnitOfWork();
work.Accounts.Get("asha").Balance -= 300;
work.Accounts.Get("rohan").Balance += 300;
work.Commit();
Console.WriteLine($"After commit: {work.Show()}");

work.Accounts.Get("asha").Balance -= 5000;             // goes below zero
try { work.Commit(); } catch (InvalidOperationException e) { Console.WriteLine($"{e.Message}: {work.Show()}"); }

class Account { public string Id = ""; public decimal Balance; }
class Accounts(Dictionary<string, decimal> table)
{
    public Dictionary<string, Account> Loaded { get; } = new();
    public Account Get(string id) => Loaded.TryGetValue(id, out var a) ? a : Loaded[id] = new() { Id = id, Balance = table[id] };
}
class UnitOfWork
{
    readonly Dictionary<string, decimal> table = new() { ["asha"] = 1000, ["rohan"] = 0 };   // the "database"
    public Accounts Accounts { get; private set; }
    public UnitOfWork() => Accounts = new(table);
    public void Commit()
    {
        var changed = Accounts.Loaded.Values.ToList();
        Accounts = new(table);                                    // start fresh
        if (changed.Any(a => a.Balance < 0)) throw new InvalidOperationException("Nothing saved");
        foreach (var a in changed) table[a.Id] = a.Balance;
    }
    public string Show() => string.Join(", ", table.Select(t => $"{t.Key} {t.Value}"));
}`,"A generic repository around EF Core that only renames its methods.","EF Core-এর উপর generic repository, যা শুধু method-এর নাম বদলায়।","When is your own repository worth it?","নিজের repository কখন কাজের?","When it has real names such as FindUnpaidOlderThan, or hides an unusual data source.","যখন FindUnpaidOlderThan-এর মতো অর্থপূর্ণ নাম থাকে, বা অদ্ভুত data source লুকায়।",cs()],
  ],
  mid: [
["Clean Architecture · Clean Architecture","Four circles. In the middle are the business things (Domain). Around it are the use cases (Application). Outside are the database and the web. Code may point only inwards. Onion architecture is almost the same idea.","চারটি বৃত্ত। মাঝে ব্যবসার জিনিস (Domain)। তার চারপাশে use case (Application)। বাইরে database ও web। Code শুধু ভেতরের দিকে তাকাতে পারে। Onion architecture প্রায় একই ধারণা।","The heart does not know which shirt you wear.","হৃদয় জানে না আপনি কোন জামা পরেছেন।",r`using Shop.Application;
using Shop.Infrastructure;
var useCase = new PlaceOrder(new MemoryOrders(), new ConsoleMail());     // the only place that knows everything
Console.WriteLine(useCase.Run("asha@mail.com", 3, 70));
Console.WriteLine(useCase.Run("asha@mail.com", 0, 70));

namespace Shop.Domain                       // knows nobody
{
    public class Order
    {
        public string Email { get; }
        public decimal Total { get; }
        public Order(string email, int qty, decimal price)
        {
            if (qty is < 1 or > 100) throw new ArgumentException("Qty must be 1 to 100");
            (Email, Total) = (email, qty * price);
        }
    }
}
namespace Shop.Application                  // knows Domain
{
    using Shop.Domain;
    public interface IOrders { int Save(Order o); }
    public interface IMail { void Send(string to, string text); }
    public class PlaceOrder(IOrders orders, IMail mail)
    {
        public string Run(string email, int qty, decimal price)
        {
            try
            {
                var order = new Order(email, qty, price);
                int id = orders.Save(order);
                mail.Send(email, $"Order {id}: {order.Total} taka");
                return $"placed {id}";
            }
            catch (ArgumentException e) { return $"refused: {e.Message}"; }
        }
    }
}
namespace Shop.Infrastructure               // knows Application and the outside world
{
    using Shop.Application;
    using Shop.Domain;
    public class MemoryOrders : IOrders { readonly List<Order> rows = new(); public int Save(Order o) { rows.Add(o); return rows.Count; } }
    public class ConsoleMail : IMail { public void Send(string to, string text) => Console.WriteLine($"mail to {to}: {text}"); }
}`,"Four projects and 40 files for a form with three fields.","তিনটি field-এর form-এর জন্য চার project, ৪০টি file।","Where do the interfaces IOrders and IMail live?","IOrders ও IMail interface কোথায় থাকে?","In Application, next to the use case that needs them. Infrastructure only fills them.","Application-এ, যে use case-এর দরকার তার পাশে। Infrastructure শুধু তা পূরণ করে।",cs()],
["Hexagonal: ports and adapters · Hexagonal: port ও adapter","The app is in the middle with ports, like the sockets of a phone. Adapters plug in from outside. Some drive the app (web, command line, test). Some are driven by it (database, SMS).","App মাঝখানে, চারপাশে port, phone-এর socket-এর মতো। Adapter বাইরে থেকে লাগে। কিছু app-কে চালায় (web, command line, test)। কিছুকে app চালায় (database, SMS)।","A phone: charger, headphones and car all use the same socket.","Phone: charger, headphone, গাড়ি, সব একই socket-এ লাগে।",r`IConvert app = new Converter(new FixedRates());
Console.WriteLine(new WebAdapter(app).Get("/convert?usd=10"));
Console.WriteLine(new CommandLineAdapter(app).Run("10"));
Console.WriteLine(new WebAdapter(new Converter(new BrokenRates())).Get("/convert?usd=10"));

interface IConvert { decimal ToTaka(decimal usd); }             // port in: what the app offers
interface IRates { decimal? Usd(); }                            // port out: what the app needs

class Converter(IRates rates) : IConvert                        // the inside
{
    public decimal ToTaka(decimal usd) => usd * (rates.Usd() ?? throw new InvalidOperationException("No rate today"));
}
class WebAdapter(IConvert app)                                  // drives the app
{
    public string Get(string url)
    {
        try { return $"200 {{\"taka\":{app.ToTaka(decimal.Parse(url.Split('=')[1]))}}}"; }
        catch (InvalidOperationException e) { return $"503 {e.Message}"; }
    }
}
class CommandLineAdapter(IConvert app) { public string Run(string arg) => $"{app.ToTaka(decimal.Parse(arg))} taka"; }
class FixedRates : IRates { public decimal? Usd() => 120; }     // driven by the app
class BrokenRates : IRates { public decimal? Usd() => null; }`,"Letting web words such as HttpContext or status codes into the inside.","HttpContext বা status code-এর মতো web-এর কথা ভেতরে ঢুকতে দেওয়া।","Clean or hexagonal: what is the difference?","Clean ও hexagonal-এর পার্থক্য কী?","Both protect the rules. Hexagonal talks about in and out. Clean adds named circles inside.","দুটিই নিয়ম রক্ষা করে। Hexagonal ভেতর-বাইরে নিয়ে বলে, Clean ভেতরে নামসহ বৃত্ত দেয়।",cs()],
["Vertical slice · Vertical slice","Do not cut by layer, cut by feature. Everything for 'cancel order' sits in one file: request, rule and answer. To change a feature you open one place. A small dispatcher sends each request to its handler.","Layer ধরে নয়, feature ধরে কাটুন। 'Order বাতিল'-এর সব এক file-এ: request, নিয়ম ও উত্তর। একটি feature বদলাতে একটি জায়গা খুলুন। ছোট dispatcher প্রতিটি request তার handler-এ পাঠায়।","Cut a cake downwards: each piece has all the layers.","কেক উপর থেকে নিচে কাটুন: প্রতি টুকরোয় সব স্তর থাকে।",r`var db = new Dictionary<int, string> { [1] = "new", [2] = "sent" };
var send = new Dispatcher();
send.Add(new CancelOrder.Handler(db));
send.Add(new CountOrders.Handler(db));
Console.WriteLine(send.Send(new CancelOrder.Request(1)));
Console.WriteLine(send.Send(new CancelOrder.Request(2)));
Console.WriteLine(send.Send(new CountOrders.Request("cancelled")));

static class CancelOrder                       // file: Features/CancelOrder.cs
{
    public record Request(int Id) : IRequest<string>;
    public class Handler(Dictionary<int, string> db) : IHandler<Request, string>
    {
        public string Handle(Request r)
        {
            if (db[r.Id] != "new") return $"Order {r.Id} is already {db[r.Id]}";
            db[r.Id] = "cancelled";
            return $"Order {r.Id} cancelled";
        }
    }
}
static class CountOrders                       // file: Features/CountOrders.cs
{
    public record Request(string State) : IRequest<int>;
    public class Handler(Dictionary<int, string> db) : IHandler<Request, int>
    {
        public int Handle(Request r) => db.Values.Count(s => s == r.State);
    }
}
interface IRequest<TAnswer>;
interface IHandler<TRequest, TAnswer> where TRequest : IRequest<TAnswer> { TAnswer Handle(TRequest r); }
class Dispatcher                               // what a mediator library does for you
{
    readonly Dictionary<Type, Func<object, object?>> handlers = new();
    public void Add<TR, TA>(IHandler<TR, TA> h) where TR : IRequest<TA> => handlers[typeof(TR)] = r => h.Handle((TR)r);
    public TA Send<TA>(IRequest<TA> r) => (TA)handlers[r.GetType()](r)!;
}`,"Copying the same business rule into five slices. Shared rules belong in a shared domain class.","একই নিয়ম পাঁচ slice-এ কপি করা। সাধারণ নিয়ম থাকবে সাধারণ domain class-এ।","When does it beat layers?","Layer-এর চেয়ে কখন ভালো?","With many features that change separately, and several people working at once.","অনেক feature আলাদাভাবে বদলালে, আর কয়েকজন একসাথে কাজ করলে।",cs()],
["Modular monolith · Modular monolith","One app, one deploy, but with real walls inside. Each module owns its data and shows only a small public door. If one part must grow later, you can take it out easily.","এক app, এক deploy, কিন্তু ভেতরে সত্যিকারের দেয়াল। প্রতিটি module নিজের data রাখে, বাইরে শুধু ছোট একটি দরজা। কোনো অংশ পরে বড় হলে সহজে আলাদা করা যায়।","One building with separate flats: same roof, own keys.","এক ভবনে আলাদা flat: এক ছাদ, নিজের চাবি।",r`var stock = new Stock.Module();
var orders = new Orders.Module(stock);
Console.WriteLine(orders.Place("rice", 4));
Console.WriteLine(orders.Place("rice", 9));
// stock.shelf["rice"] = 100;     does not compile: the shelf is private to its module

namespace Stock
{
    public interface IStock { bool Take(string item, int qty); }          // the only door
    public class Module : IStock
    {
        readonly Dictionary<string, int> shelf = new() { ["rice"] = 10 };
        public bool Take(string item, int qty)
        {
            if (shelf.GetValueOrDefault(item) < qty) return false;
            shelf[item] -= qty;
            return true;
        }
    }
}
namespace Orders
{
    public class Module(Stock.IStock stock)                               // knows the door, not the room
    {
        readonly List<string> rows = new();
        public string Place(string item, int qty)
        {
            if (!stock.Take(item, qty)) return "not enough stock";
            rows.Add($"{qty} {item}");
            return $"order {rows.Count}: {qty} {item}";
        }
    }
}`,"SQL joins across the tables of two modules. The wall is then only a drawing.","দুই module-এর table জুড়ে SQL join। দেয়াল তখন শুধু ছবি।","Why start here and not with microservices?","Microservice দিয়ে নয়, এখান থেকে শুরু কেন?","You get clear borders without network errors, and a wrong border is cheap to move.","Network error ছাড়াই পরিষ্কার সীমানা পান, ভুল সীমানা সরানোও সস্তা।",cs()],
["Domain-Driven Design blocks · Domain-Driven Design-এর অংশ","Speak the words of the business in code. A value object is known by its value, like money. An entity has an identity. An aggregate guards its own rules, so outside code cannot make it wrong.","Code-এ ব্যবসার ভাষায় কথা বলুন। Value object চেনা যায় মান দিয়ে, যেমন টাকা। Entity-র পরিচয় আছে। Aggregate নিজের নিয়ম নিজে পাহারা দেয়, তাই বাইরের code তাকে ভুল অবস্থায় নিতে পারে না।","A 100 taka note is any 100 taka note. Your passport is only yours.","১০০ টাকার নোট সব একই। কিন্তু আপনার passport শুধু আপনার।",r`var order = new Order(7);
order.Add("Rice", 2, new Money(70, "BDT"));
order.Add("Tea", 1, new Money(80, "BDT"));
Console.WriteLine($"Total {order.Total}");
order.Pay();
foreach (var e in order.Events) Console.WriteLine($"event: {e}");
Try(() => order.Add("Oil", 1, new Money(190, "BDT")));
Try(() => _ = new Money(5, "BDT") + new Money(5, "USD"));
Console.WriteLine(new Money(5, "BDT") == new Money(5, "BDT"));
static void Try(Action a) { try { a(); } catch (InvalidOperationException e) { Console.WriteLine($"refused: {e.Message}"); } }

record Money(decimal Amount, string Currency)                      // value object
{
    public static Money operator +(Money a, Money b) => a.Currency == b.Currency
        ? a with { Amount = a.Amount + b.Amount } : throw new InvalidOperationException("Different currency");
    public override string ToString() => $"{Amount} {Currency}";
}
record OrderPaid(int OrderId, Money Total);                        // domain event
class Order(int id)                                                // entity and aggregate root
{
    readonly List<(string Item, int Qty, Money Price)> lines = new();
    bool paid;
    public List<object> Events { get; } = new();
    public Money Total => lines.Select(l => l.Price with { Amount = l.Price.Amount * l.Qty }).Aggregate(new Money(0, "BDT"), (a, b) => a + b);
    public void Add(string item, int qty, Money price)
    {
        if (paid) throw new InvalidOperationException("A paid order cannot change");
        lines.Add((item, qty, price));
    }
    public void Pay()
    {
        if (lines.Count == 0) throw new InvalidOperationException("Empty order");
        paid = true;
        Events.Add(new OrderPaid(id, Total));
    }
}`,"Classes with only get and set, and all rules somewhere else. This is an anemic model.","শুধু get-set-ওয়ালা class, আর নিয়ম অন্য কোথাও। একে anemic model বলে।","Why not put Customer inside the Order aggregate?","Order aggregate-এর ভেতরে Customer রাখি না কেন?","Keep aggregates small. Save only the customer's Id, or every order locks the customer.","Aggregate ছোট রাখুন। শুধু customer-এর Id রাখুন, নইলে প্রতিটি order customer-কে lock করবে।",cs()],
["Event-driven: publish and subscribe · Event-driven: publish ও subscribe","The seller only says 'an order was placed'. Whoever cares, listens. You can add a new listener without touching the seller. One broken listener does not stop the others.","বিক্রেতা শুধু বলে 'order হয়েছে'। যার দরকার সে শোনে। বিক্রেতার code না ছুঁয়ে নতুন শ্রোতা যোগ করা যায়। এক শ্রোতা ভাঙলে অন্যরা থামে না।","The school bell rings once. Children, teachers and the tea seller all act.","স্কুলের ঘণ্টা একবার বাজে। ছাত্র, শিক্ষক, চা-ওয়ালা সবাই নিজের কাজ করে।",r`using System.Threading.Channels;
var bus = new Bus();
int points = 0;
bus.Subscribe<OrderPlaced>("email", e => Console.WriteLine($"  email: thank you for order {e.Id}"));
bus.Subscribe<OrderPlaced>("points", e => { points += (int)(e.Taka / 100); Console.WriteLine($"  points: {points}"); });
bus.Subscribe<OrderPlaced>("courier", e => throw new Exception("courier site is down"));

bus.Publish(new OrderPlaced(1, 700));                   // comes back at once
Console.WriteLine("Seller: done, next customer please");
await bus.Finish();

record OrderPlaced(int Id, decimal Taka);
class Bus                                                // real life: RabbitMQ, Kafka or Azure Service Bus
{
    readonly Channel<object> queue = Channel.CreateUnbounded<object>();
    readonly List<(Type Type, string Name, Action<object> Run)> listeners = new();
    public void Subscribe<T>(string name, Action<T> run) => listeners.Add((typeof(T), name, o => run((T)o)));
    public void Publish(object e) => queue.Writer.TryWrite(e);
    public async Task Finish()
    {
        queue.Writer.Complete();
        await foreach (var e in queue.Reader.ReadAllAsync())
            foreach (var l in listeners.Where(l => l.Type == e.GetType()))
                try { l.Run(e); }
                catch (Exception x) { Console.WriteLine($"  {l.Name}: {x.Message}, kept for a retry"); }
    }
}`,"Using an event when you need an answer now. Then a normal call is right.","এখনই উত্তর দরকার, তবু event। সেখানে সাধারণ call-ই ঠিক।","Event or command?","Event না command?","A command asks one receiver to do something. An event tells everyone that it happened.","Command একজনকে কিছু করতে বলে। Event সবাইকে জানায় যে কিছু ঘটেছে।",cs()],
["Pipes and filters · Pipes ও filters","Data goes through a row of small steps. Each step does one job and hands the result on. You can change the order, remove a step or test one alone. Middleware and Linux pipes work the same way.","Data ছোট ছোট ধাপের সারি পার হয়। প্রতিটি ধাপ এক কাজ করে পরেরটিকে দেয়। ক্রম বদলানো, একটি বাদ দেওয়া বা একা test করা যায়। Middleware ও Linux pipe এভাবেই চলে।","A juice shop: wash, cut, press, pour.","জুসের দোকান: ধোয়া, কাটা, চাপা, ঢালা।",r`string[] raw = { " asha ,500", "rohan,abc", "MINA,1200", " asha ,500" };
var pipeline = new Pipeline<Row>()
    .Then("clean", rows => rows.Select(r => r with { Name = r.Name.Trim().ToLower() }))
    .Then("valid", rows => rows.Where(r => r.Taka > 0))
    .Then("no doubles", rows => rows.Distinct())
    .Then("add vat", rows => rows.Select(r => r with { Taka = r.Taka * 1.15m }));

foreach (var row in pipeline.Run(raw.Select(Row.Parse))) Console.WriteLine($"{row.Name}: {row.Taka:0}");

record Row(string Name, decimal Taka)
{
    public static Row Parse(string line) { var p = line.Split(','); return new(p[0], decimal.TryParse(p[1], out var t) ? t : -1); }
}
class Pipeline<T>
{
    readonly List<(string Name, Func<IEnumerable<T>, IEnumerable<T>> Step)> steps = new();
    public Pipeline<T> Then(string name, Func<IEnumerable<T>, IEnumerable<T>> step) { steps.Add((name, step)); return this; }
    public List<T> Run(IEnumerable<T> data)
    {
        var now = data.ToList();
        foreach (var (name, step) in steps)
        {
            int before = now.Count;
            now = step(now).ToList();
            Console.WriteLine($"[{name}] {before} -> {now.Count}");
        }
        return now;
    }
}`,"One step that secretly needs a thing another step did. Pass it in the data.","এক ধাপ চুপিচুপি অন্য ধাপের কিছুর উপর নির্ভর করা। Data-র মধ্যে পাঠান।","Where should 'no doubles' go: before or after 'clean'?","'no doubles' কোথায়: 'clean'-এর আগে না পরে?","After. Before cleaning, ' asha ' and 'asha' look different.","পরে। পরিষ্কারের আগে ' asha ' আর 'asha' আলাদা দেখায়।",cs()],
["Plugin architecture (microkernel) · Plugin architecture (microkernel)","A small core plus plug-ins. The core does not know the plug-ins by name. It finds them and calls the same promise. VS Code, browsers and payment gateways work like this.","ছোট core, সাথে plugin। Core plugin-দের নামে চেনে না। খুঁজে বের করে একই কথা ধরে ডাকে। VS Code, browser ও payment gateway এভাবে চলে।","A mixer grinder: one motor, many jars.","Mixer grinder: এক motor, অনেক জার।",r`using System.Reflection;
var core = new PaymentCore(Assembly.GetExecutingAssembly());       // real life: load .dll files from a plugins folder
Console.WriteLine($"Found: {string.Join(", ", core.Names)}");
foreach (var (way, taka) in new[] { ("bkash", 500m), ("card", 500m), ("gold", 500m) })
    Console.WriteLine($"{way}: {core.Pay(way, taka)}");

public interface IPayment { string Name { get; } string Pay(decimal taka); }

class PaymentCore
{
    readonly Dictionary<string, IPayment> plugins;
    public PaymentCore(Assembly a) => plugins = a.GetTypes()
        .Where(t => typeof(IPayment).IsAssignableFrom(t) && t is { IsClass: true, IsAbstract: false })
        .Select(t => (IPayment)Activator.CreateInstance(t)!)
        .ToDictionary(p => p.Name);
    public IEnumerable<string> Names => plugins.Keys.Order();
    public string Pay(string way, decimal taka)
    {
        if (!plugins.TryGetValue(way, out var p)) return "no such plug-in";
        try { return p.Pay(taka); }
        catch (Exception e) { return $"plug-in failed ({e.Message}), the core is fine"; }
    }
}
// ---- plug-ins, written by other people ----
class Bkash : IPayment { public string Name => "bkash"; public string Pay(decimal t) => $"paid {t}, fee {t * 0.0185m:0.00}"; }
class Card : IPayment { public string Name => "card"; public string Pay(decimal t) => throw new TimeoutException("bank is slow"); }`,"Trusting every plug-in. It runs with your app's rights, so check who made it.","সব plugin বিশ্বাস করা। এটি আপনার app-এর ক্ষমতায় চলে, তাই কে বানিয়েছে দেখুন।","What must stay stable for years?","কী বছরের পর বছর একই থাকতে হবে?","The IPayment interface. A change there breaks every plug-in.","IPayment interface। এটি বদলালে সব plugin ভাঙে।",cs()],
  ],
  adv: [
["CQRS and event sourcing together · CQRS ও event sourcing একসাথে","Writes save events: what happened. Reads use a ready table made from those events. You can build a new report from old events, and even ask how it was last month.","লেখার দিকে event থাকে: কী ঘটেছে। পড়ার দিকে সেই event থেকে বানানো তৈরি table। পুরোনো event থেকে নতুন report বানানো যায়, গত মাসে কেমন ছিল তাও জানা যায়।","A cricket score sheet: write each ball, and make any table later.","Cricket-এর score sheet: প্রতিটি বল লিখুন, পরে যেকোনো table বানান।",r`var store = new List<Event>();                                     // write side: only add, never edit
var stock = new Dictionary<string, int>();                         // read side 1
void Save(Event e) { store.Add(e); Project(stock, e); }
static void Project(Dictionary<string, int> t, Event e) => t[e.Item] = t.GetValueOrDefault(e.Item) + e switch
    { Received r => r.Qty, Sold s => -s.Qty, _ => 0 };

string Sell(int day, string item, int qty)                         // command: check the rule, then save an event
{
    if (stock.GetValueOrDefault(item) < qty) return $"day {day}: refused, only {stock.GetValueOrDefault(item)}";
    Save(new Sold(day, item, qty));
    return $"day {day}: sold {qty}";
}
Save(new Received(1, "rice", 10));
Console.WriteLine(Sell(2, "rice", 4));
Console.WriteLine(Sell(3, "rice", 9));
Save(new Received(4, "rice", 5));
Console.WriteLine(Sell(5, "rice", 8));

Console.WriteLine($"Query, now: {stock["rice"]}");
var past = new Dictionary<string, int>();
foreach (var e in store.Where(e => e.Day <= 2)) Project(past, e);
Console.WriteLine($"Query, end of day 2: {past["rice"]}");
var best = store.OfType<Sold>().MaxBy(s => s.Qty)!;                // a new report from old events
Console.WriteLine($"New report, best day: day {best.Day}");

abstract record Event(int Day, string Item);
record Received(int Day, string Item, int Qty) : Event(Day, Item);
record Sold(int Day, string Item, int Qty) : Event(Day, Item);`,"Using this for everything. A simple address book needs neither.","সবখানে এটি ব্যবহার। সাধারণ ঠিকানার খাতায় কোনোটিই লাগে না।","An old event has a wrong shape today. What do you do?","পুরোনো event-এর গঠন আজ ভুল। কী করবেন?","Never edit it. Read the old version and turn it into the new shape while loading.","বদলাবেন না। পড়ার সময় পুরোনো version-কে নতুন গঠনে নিন।",cs()],
["Saga with an orchestrator · Orchestrator-সহ saga","One business task over many services: hotel, ticket, payment. There is no single transaction. A leader runs the steps and saves the state after each one. If a step fails, it undoes the finished ones, last first.","এক কাজ, অনেক service: hotel, টিকিট, payment। একটি transaction-এ হয় না। একজন leader ধাপগুলো চালায়, প্রতি ধাপের পর অবস্থা save করে। ব্যর্থ হলে শেষ হওয়া ধাপগুলো উল্টো ক্রমে ফেরায়।","A travel agent cancels the hotel when the flight is full.","Flight ভরা থাকলে travel agent hotel বাতিল করেন।",r`Step[] trip =
[
    new("hotel",   () => true, () => Console.WriteLine("    undo hotel")),
    new("ticket",  () => true, () => Console.WriteLine("    undo ticket")),
    new("payment", () => Card.Works, () => Console.WriteLine("    undo payment")),
];
foreach (bool works in new[] { true, false })
{
    Card.Works = works;
    Console.WriteLine($"Card works: {works}");
    Console.WriteLine($"  result: {new Saga(trip).Run()}");
}
// The leader itself can crash. The saved state tells it where to go on.
Card.Works = true;
var log = new List<string> { "hotel" };
Console.WriteLine($"After a crash: {new Saga(trip, log).Run()}");

record Step(string Name, Func<bool> Do, Action Undo);
static class Card { public static bool Works = true; }
class Saga(Step[] steps, List<string>? done = null)
{
    readonly List<string> done = done ?? new();            // real life: a table
    public string Run()
    {
        foreach (var s in steps.Where(s => !done.Contains(s.Name)))
        {
            bool ok = s.Do();
            Console.WriteLine($"  {s.Name}: {(ok ? "ok" : "failed")}");
            if (!ok)
            {
                foreach (var d in steps.Where(x => done.Contains(x.Name)).Reverse()) d.Undo();
                return "cancelled, everything is given back";
            }
            done.Add(s.Name);
        }
        return "booked";
    }
}`,"Doing the step that cannot be undone first, such as sending the parcel.","যে ধাপ ফেরানো যায় না, যেমন parcel পাঠানো, তা আগে করা।","The leader dies after the ticket was booked but before saving it. What happens?","টিকিট বুক হলো, save-এর আগেই leader মরল। কী হবে?","It books again after the restart, so every step must be safe to repeat.","Restart-এর পর আবার বুক করবে, তাই প্রতিটি ধাপ বারবার চালানো নিরাপদ হতে হবে।",cs()],
["API gateway and BFF · API gateway ও BFF","The gateway is one door: it checks the login, limits calls and sends each request to the right service. A BFF (Backend For Frontend) makes a special answer for each kind of client. The phone gets little data, the web gets more.","Gateway হলো একটি দরজা: login দেখে, call-এর সীমা রাখে, ঠিক service-এ পাঠায়। BFF (Backend For Frontend) প্রতিটি client-এর জন্য আলাদা উত্তর বানায়। Phone পায় কম data, web পায় বেশি।","The reception desk of a big hospital.","বড় হাসপাতালের reception।",r`using System.Diagnostics;
var services = new Dictionary<string, Func<string, Task<object>>>
{
    ["product"] = async id => { await Task.Delay(100); return new { name = "Rice", price = 70, about = "A very long text..." }; },
    ["stock"]   = async id => { await Task.Delay(100); return new { left = 12 }; },
    ["reviews"] = async id => { await Task.Delay(100); throw new Exception("down"); },
};
Console.WriteLine(await Gateway("/phone/product/7", token: null));
var clock = Stopwatch.StartNew();
Console.WriteLine(await Gateway("/phone/product/7", token: "asha"));
Console.WriteLine(await Gateway("/web/product/7", token: "asha"));
Console.WriteLine($"5 calls inside, asked together: {(clock.ElapsedMilliseconds < 400 ? "quick" : "slow")}");

async Task<string> Gateway(string path, string? token)
{
    if (token is null) return "401 log in first";                         // one place for the login check
    string[] p = path.Split('/', StringSplitOptions.RemoveEmptyEntries);
    return p[0] switch { "phone" => await PhoneBff(p[2]), "web" => await WebBff(p[2]), _ => "404" };
}
async Task<string> PhoneBff(string id)                                    // small answer for a small screen
{
    dynamic product = services["product"](id), stock = services["stock"](id);
    dynamic p = await product, s = await stock;
    return $"200 phone: {p.name} {p.price}, {(s.left > 0 ? "in stock" : "sold out")}";
}
async Task<string> WebBff(string id)
{
    var product = services["product"](id); var stock = services["stock"](id); var reviews = services["reviews"](id);
    dynamic p = await product, s = await stock;
    string r; try { await reviews; r = "with reviews"; } catch { r = "reviews are away"; }   // the page still works
    return $"200 web: {p.name} {p.price}, {s.left} left, {p.about} ({r})";
}`,"Putting business rules in the gateway. Soon it is a big app that everyone must change.","Gateway-তে ব্যবসার নিয়ম দেওয়া। কদিনেই এটি বড় app হয়, যা সবাইকে বদলাতে হয়।","Name a ready gateway for .NET.",".NET-এর একটি তৈরি gateway-র নাম বলুন।","YARP, a reverse proxy library from Microsoft.","YARP, Microsoft-এর reverse proxy library।",cs()],
["Strangler fig: replace an old system slowly · Strangler fig: পুরোনো system ধীরে বদলানো","Never rewrite a big old system in one jump. Put a router in front. Move one feature to the new app, compare the answers, then send users there. Go on until the old app is empty.","বড় পুরোনো system এক লাফে নতুন করে লিখবেন না। সামনে একটি router বসান। একটি feature নতুন app-এ নিন, উত্তর মিলান, তারপর user পাঠান। পুরোনো app খালি হওয়া পর্যন্ত চালান।","Repairing a bridge lane by lane while cars still cross.","গাড়ি চলতে চলতেই সেতুর এক এক লেন মেরামত।",r`Func<string, decimal, decimal> oldFee = (type, taka) => type == "card" ? Math.Round(taka * 0.02m) : 10;
Func<string, decimal, decimal> newFee = (type, taka) => type == "card" ? Math.Round(taka * 0.02m, 2) : 10;
int different = 0, toNew = 0;
var moved = new Dictionary<string, int> { ["card"] = 0, ["cash"] = 0 };      // percent of users on the new app

decimal Fee(int user, string type, decimal taka)
{
    decimal old = oldFee(type, taka);
    decimal fresh = newFee(type, taka);                                      // shadow call: compare in silence
    if (old != fresh) { different++; if (different == 1) Console.WriteLine($"  {type} {taka}: old {old}, new {fresh}"); }
    bool useNew = user % 100 < moved[type];
    if (useNew) toNew++;
    return useNew ? fresh : old;
}
void Day(string name) { (different, toNew) = (0, 0); for (int u = 0; u < 1000; u++) Fee(u, u % 2 == 0 ? "card" : "cash", 100 + u); Console.WriteLine($"{name}: {toNew} users on new, {different} different answers"); }

Day("Day 1, only compare");
newFee = (type, taka) => type == "card" ? Math.Round(taka * 0.02m) : 10;     // keep the old rounding rule
Day("Day 2, after the fix");
moved["cash"] = 10; Day("Day 3, cash 10%");
moved["cash"] = 100; Day("Day 4, cash 100%");
moved["card"] = 100; Day("Day 5, everything");
Console.WriteLine("Now delete the old code");`,"Stopping at 80%. Then you pay for two systems for ever.","৮০%-এ থেমে যাওয়া। তখন চিরকাল দুই system-এর খরচ।","How do you go back when day 4 goes wrong?","চতুর্থ দিনে সমস্যা হলে ফিরবেন কীভাবে?","Set the percent back to 0. No new deploy is needed.","Percent আবার 0 করুন। নতুন deploy লাগে না।",cs()],
["Anti-corruption layer · Anti-corruption layer","An old system has strange names, codes and dates. Put a translator between it and your clean code. The mess stays in one class.","পুরোনো system-এর নাম, code ও তারিখ অদ্ভুত। তার আর আপনার পরিষ্কার code-এর মাঝে একজন অনুবাদক বসান। ঝামেলা এক class-এই থাকে।","A good interpreter between two people who speak different languages.","দুই ভাষার দুজনের মাঝে ভালো দোভাষী।",r`var customers = new CustomerTranslator(new OldBank());
Console.WriteLine(customers.Find(7));
Console.WriteLine(customers.Find(8));
Console.WriteLine(customers.Find(9)?.ToString() ?? "no such customer");

// what we want to work with
enum State { Active, Closed }
record Customer(int Id, string Name, DateOnly Birthday, State State);

// what we get
class OldBank { public string GET_CUST(string k) => k switch
    { "0000007" => "RAHMAN      ;ASHA    ;95-03-21;A", "0000008" => "KARIM       ;MINA    ;07-11-02;X", _ => "ERR04" }; }

class CustomerTranslator(OldBank old)
{
    public Customer? Find(int id)
    {
        string line = old.GET_CUST(id.ToString("D7"));
        if (line.StartsWith("ERR04")) return null;
        string[] p = line.Split(';', StringSplitOptions.TrimEntries);
        int[] d = p[2].Split('-').Select(int.Parse).ToArray();
        int year = d[0] + (d[0] > 26 ? 1900 : 2000);                      // the old system has two-digit years
        return new(id, $"{Nice(p[1])} {Nice(p[0])}", new(year, d[1], d[2]),
            p[3] switch { "A" => State.Active, "X" => State.Closed, var x => throw new NotSupportedException($"New code {x}") });
    }
    static string Nice(string s) => s[..1] + s[1..].ToLower();
}`,"Using 'A' and 'X' all over the new app. The old system then never dies.","নতুন app-এর সবখানে 'A' আর 'X' ব্যবহার। তখন পুরোনো system আর মরে না।","Why throw on an unknown code?","অজানা code-এ error দিই কেন?","A guess would hide a new meaning. A loud error shows it on the first day.","অনুমান করলে নতুন অর্থ লুকিয়ে যায়। জোরে error দিলে প্রথম দিনেই ধরা পড়ে।",cs()],
["Bulkhead, circuit breaker, fallback · Bulkhead, circuit breaker, fallback","A ship has walls inside, so one hole does not sink it. Give each outside service its own small number of places. When one is sick, stop calling it for a while and show a simple answer.","জাহাজের ভেতরে দেয়াল থাকে, তাই এক ছিদ্রে ডোবে না। প্রতিটি বাইরের service-কে আলাদা অল্প জায়গা দিন। অসুস্থ হলে কিছুক্ষণ ডাকা বন্ধ রেখে সহজ উত্তর দিন।","The fuse in your house: one bad iron does not burn the building.","বাসার fuse: এক নষ্ট ইস্ত্রিতে পুরো ভবন পোড়ে না।",r`var slow = new Guard("reviews", places: 2, limit: 3);
var good = new Guard("price", places: 10, limit: 3);
async Task<string> SickReviews() { await Task.Delay(100); throw new Exception("timeout"); }
async Task<string> Price() { await Task.Delay(5); return "70 taka"; }

var pages = await Task.WhenAll(Enumerable.Range(0, 10).Select(async _ =>
    $"{await good.Call(Price, "no price")} | {await slow.Call(SickReviews, "reviews later")}"));
Console.WriteLine($"10 pages, all have a price: {pages.All(p => p.StartsWith("70"))}");
await slow.Call(SickReviews, ""); await slow.Call(SickReviews, "");
Console.WriteLine(slow); Console.WriteLine(good);
slow.Pass(TimeSpan.FromSeconds(31));
Console.WriteLine($"After the rest: {await slow.Call(() => Task.FromResult("5 stars"), "reviews later")}");

class Guard(string name, int places, int limit)
{
    readonly SemaphoreSlim room = new(places);                         // bulkhead
    int bad, full, asked, notAsked; DateTime now = new(2026, 1, 1), openUntil;
    public void Pass(TimeSpan t) => now += t;
    public async Task<string> Call(Func<Task<string>> work, string fallback)
    {
        if (now < openUntil) { notAsked++; return fallback; }          // circuit is open: do not even try
        if (!room.Wait(0)) { full++; return fallback; }                // no place: do not wait
        try { asked++; string a = await work(); bad = 0; return a; }
        catch { if (++bad >= limit) { openUntil = now.AddSeconds(30); bad = 0; } return fallback; }
        finally { room.Release(); }
    }
    public override string ToString() => $"{name}: asked {asked}, no place {full}, circuit open {notAsked}, open now: {now < openUntil}";
}`,"One shared pool for all services. The slow one takes every place and the whole site stops.","সব service-এর জন্য এক pool। ধীরটি সব জায়গা নেয়, পুরো site থামে।","Which library does this in .NET?",".NET-এ কোন library এটি করে?","Polly, also through Microsoft.Extensions.Http.Resilience.","Polly, Microsoft.Extensions.Http.Resilience দিয়েও।",cs()],
["Cache-aside and queue levelling · Cache-aside ও queue levelling","Two ways to live through a crowd. Cache-aside: look in the cache, ask the database only when it is not there, and let one caller fill it. Queue levelling: put work in a line and do it at a steady speed.","ভিড় সামলানোর দুই উপায়। Cache-aside: আগে cache দেখুন, না থাকলে তবেই database, আর একজনই তা ভরুক। Queue levelling: কাজ লাইনে রাখুন, সমান গতিতে করুন।","A tea seller keeps a full flask, and customers stand in a line.","চা-ওয়ালা flask ভরে রাখেন, আর ক্রেতারা লাইনে দাঁড়ান।",r`using System.Collections.Concurrent;
using System.Threading.Channels;
int dbReads = 0;
async Task<string> Database(string key) { Interlocked.Increment(ref dbReads); await Task.Delay(50); return "70 taka"; }

var cache = new ConcurrentDictionary<string, Lazy<Task<string>>>();
Task<string> Get(string key) => cache.GetOrAdd(key, k => new(() => Database(k))).Value;      // one caller fills it
await Task.WhenAll(Enumerable.Range(0, 500).Select(_ => Get("rice")));
Console.WriteLine($"500 people ask for rice: {dbReads} database read");
cache.TryRemove("rice", out _);                                                              // price changed: forget it
await Get("rice");
Console.WriteLine($"After a price change: {dbReads} reads");

var line = Channel.CreateBounded<int>(new BoundedChannelOptions(50) { FullMode = BoundedChannelFullMode.Wait });
int accepted = 0, refused = 0, working = 0, most = 0, finished = 0;
var workers = Enumerable.Range(0, 3).Select(async _ =>
{
    await foreach (int job in line.Reader.ReadAllAsync())
    {
        int n = Interlocked.Increment(ref working); lock (line) most = Math.Max(most, n);
        await Task.Delay(5);
        Interlocked.Decrement(ref working); Interlocked.Increment(ref finished);
    }
}).ToArray();
for (int i = 0; i < 80; i++) if (line.Writer.TryWrite(i)) accepted++; else refused++;        // a sudden crowd
line.Writer.Complete();
await Task.WhenAll(workers);
Console.WriteLine($"80 jobs at once: {refused} told to come later: {refused > 0}, never more than {most} at work, all accepted done: {finished == accepted}");`,"A line with no end. Memory grows until the app dies. Give it a limit and say 429.","অসীম লাইন। Memory বাড়তে বাড়তে app মরে। সীমা দিন, 429 বলুন।","Cache or database: which do you change first on an update?","Update-এ আগে কোনটি: cache না database?","The database first, then remove the cache entry.","আগে database, তারপর cache-এর entry মুছুন।",cs()],
["Multi-tenant · Multi-tenant","One app serves many companies. Nobody may see the data of another. Put the tenant filter in one place, so no developer can forget it. You can share tables, give each a schema, or give each a database.","এক app অনেক company-কে সেবা দেয়। কেউ অন্যের data দেখবে না। Tenant-এর filter এক জায়গায় রাখুন, যাতে কেউ ভুলতে না পারে। Table ভাগ করা, আলাদা schema বা আলাদা database, তিনভাবেই হয়।","One apartment building: shared stairs, separate doors.","এক ভবন: সিঁড়ি সবার, দরজা আলাদা।",r`using Microsoft.EntityFrameworkCore;
var con = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:"); con.Open();
using (var a = new Db(con, "abc-bank")) { a.Database.EnsureCreated(); a.Add(new Invoice { Text = "ABC rent" }); a.Add(new Invoice { Text = "ABC paper" }); a.SaveChanges(); }
using (var x = new Db(con, "xyz-shop")) { x.Add(new Invoice { Text = "XYZ tea" }); x.SaveChanges(); }

foreach (var tenant in new[] { "abc-bank", "xyz-shop" })
{
    using var db = new Db(con, tenant);
    Console.WriteLine($"{tenant}: {string.Join(", ", db.Invoices.Select(i => i.Text))}");       // no filter written here
    Console.WriteLine($"  opens invoice 1: {db.Invoices.FirstOrDefault(i => i.Id == 1)?.Text ?? "404"}");
}

class Invoice { public int Id { get; set; } public string Tenant { get; set; } = ""; public string Text { get; set; } = ""; }
class Db(Microsoft.Data.Sqlite.SqliteConnection con, string tenant) : DbContext          // tenant comes from the login token
{
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public string Tenant => tenant;
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite(con);
    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Invoice>().HasQueryFilter(i => i.Tenant == Tenant);
    public override int SaveChanges()
    {
        foreach (var e in ChangeTracker.Entries<Invoice>().Where(e => e.State == EntityState.Added)) e.Entity.Tenant = tenant;
        return base.SaveChanges();
    }
}`,"Reading the tenant from the URL or the body. Anyone can change it. Take it from the token.","URL বা body থেকে tenant নেওয়া। যে কেউ বদলাতে পারে। Token থেকে নিন।","A bank wants its data fully apart. Which way?","একটি bank চায় data পুরো আলাদা। কোন উপায়?","A separate database for that tenant. It costs more but is easy to prove.","ওই tenant-এর আলাদা database। খরচ বেশি, কিন্তু প্রমাণ সহজ।",cs({check:'from dotnet_lab import console\nconsole(packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.1", "Microsoft.AspNetCore.Authentication.JwtBearer@10.0.1"))'})],
["Sidecar, serverless, peer and master-worker · Sidecar, serverless, peer ও master-worker","Four more ways to place the parts. The code shows master-worker: one part cuts a big job into pieces, many do them, and the pieces are joined again. MapReduce and Spark use the same idea.","অংশ সাজানোর আরও চার উপায়। Code-এ master-worker: একজন বড় কাজ টুকরো করে, অনেকে করে, শেষে জোড়া হয়। MapReduce ও Spark-এ একই ধারণা।","Counting votes: each table counts its own box, then the sums are added.","ভোট গোনা: প্রতি টেবিল নিজের বাক্স গোনে, তারপর যোগ হয়।",r`// Sidecar:     a helper container beside your app (logs, TLS). The app does not change.
// Serverless:  you give a function, the cloud runs it for each event. Pay per call, slow first start.
// Peer:        no server, all equal (file sharing, blockchain).
// Master-worker, shown here:
string[] pages = Enumerable.Range(1, 200).Select(i => i % 3 == 0 ? "tea rice tea" : "rice oil").ToArray();
var attempts = new System.Collections.Concurrent.ConcurrentDictionary<int, int>();

var parts = pages.Chunk(25).ToArray();                                   // master: split
var results = await Task.WhenAll(parts.Select((p, id) => WithRetry(id, () => Task.Run(() => Count(id, p)))));   // workers
var total = results.SelectMany(r => r).GroupBy(x => x.Key).ToDictionary(g => g.Key, g => g.Sum(x => x.Value));   // master: join
Console.WriteLine($"{parts.Length} parts, {attempts.Values.Sum()} tries");
Console.WriteLine(string.Join(", ", total.OrderByDescending(t => t.Value).Select(t => $"{t.Key} {t.Value}")));

Dictionary<string, int> Count(int id, string[] mine)
{
    if (attempts.AddOrUpdate(id, 1, (_, n) => n + 1) == 1 && id == 3) throw new Exception("this worker died");
    return mine.SelectMany(p => p.Split(' ')).GroupBy(w => w).ToDictionary(g => g.Key, g => g.Count());
}
static async Task<T> WithRetry<T>(int id, Func<Task<T>> work)
{
    try { return await work(); } catch { Console.WriteLine($"part {id} failed, give it to another worker"); return await work(); }
}`,"Cutting the job into very tiny pieces. Then handing out costs more than the work.","কাজ খুব ছোট টুকরো করা। তখন বিলি করার খরচ কাজের চেয়ে বেশি।","When is serverless a bad choice?","Serverless কখন খারাপ?","For steady heavy traffic, very long jobs, or when the first slow call hurts.","সারাক্ষণ ভারী চাপ, খুব লম্বা কাজ, বা প্রথম ধীর call ক্ষতি করলে।",cs()],
  ],
  job: [
["How to choose · কীভাবে বাছবেন","Start with the simplest thing that can work. Add a pattern only when you feel its pain. Write down the pain and the price.","যা চলে তার সবচেয়ে সহজটি দিয়ে শুরু করুন। কষ্ট টের পেলে তবেই pattern যোগ করুন। কষ্ট ও দাম দুটিই লিখে রাখুন।","Buy a bigger house when the family grows, not before.","পরিবার বড় হলে বড় বাড়ি, আগে নয়।",r`The pain you feel                               Try this                 The price
One person changes, everything breaks           layers, then clean       more files
Every feature touches six folders               vertical slices          some repeated code
Teams wait for each other to release            modular monolith first   discipline
...and still wait, 5+ teams                     microservices            network, tracing, DevOps team
Checkout is slow because of email               events and a queue       answers come later
Reports make the shop slow                      CQRS or a read copy      data a little old
"Who changed this number?"                      event sourcing or audit  harder queries
Neighbour's API is slow and we fall             breaker, bulkhead        fallback answers to design
Old system, nobody dares to touch it            strangler fig + ACL      two systems for a while

A normal, healthy path
  layers -> clean core + modules -> events between modules -> take out one service, only if needed`,"Choosing microservices for a team of four.","চারজনের team-এ microservice বাছা।","What do you say when the boss asks for microservices?","Boss microservice চাইলে কী বলবেন?","Ask which pain it should remove. Offer a modular monolith that can be split later.","কোন কষ্ট দূর করতে চান জিজ্ঞাসা করুন। পরে ভাগ করা যায় এমন modular monolith প্রস্তাব দিন।",text],
["Write the decision down: ADR and C4 · সিদ্ধান্ত লিখে রাখা: ADR ও C4","An ADR is one page: the problem, the choice, and what we lose. C4 draws the system in four zooms: the whole, the apps, the parts, the code. New people learn the system in an hour.","ADR হলো এক পাতা: সমস্যা, সিদ্ধান্ত, আর কী হারাচ্ছি। C4 চার zoom-এ আঁকে: পুরোটা, app-গুলো, অংশ, code। নতুন মানুষ এক ঘণ্টায় system বোঝেন।","A note on the fridge: why we moved the sofa.","Fridge-এ চিরকুট: sofa কেন সরালাম।",r`docs/adr/0007-use-outbox.md
  Status    Accepted, 23 Dec 2026. Replaces 0003
  Problem   3 orders last month had no email. The app saved the order and died before sending.
  Choice    Save the message in an Outbox table in the same transaction. A worker sends it.
  Others    Two-phase commit: our broker cannot. Only retry: the same gap stays.
  We lose   A message can come twice, so receivers must skip repeats. One more worker to watch.

C4, level 1: the system and people
  [Customer] --> ( Shop ) --> [Bank]   ( Shop ) --> [SMS company]

C4, level 2: the apps inside
  [Web app] --> [API] --> [SQL Server]
                 |
                 +--> [Queue] --> [Worker] --> [SMS company]

Level 3 shows the parts of one app. Level 4 is the code itself, and we do not draw it.
Keep the files in Git, beside the code.`,"A big Word document that nobody opens after the first month.","বড় Word document, যা প্রথম মাসের পর কেউ খোলে না।","May you edit an old ADR?","পুরোনো ADR বদলানো যায়?","No. Write a new one that replaces it. The story of the choices stays.","না। নতুনটি লিখুন, যা পুরোনোটির বদলে আসে। সিদ্ধান্তের ইতিহাস থাকে।",text],
["Tests that guard the architecture · Architecture পাহারা দেওয়ার test","A drawing cannot stop a tired developer. A test can. It reads the code and fails when an inner layer uses an outer one.","ছবি ক্লান্ত developer-কে থামাতে পারে না, test পারে। এটি code পড়ে, আর ভেতরের layer বাইরেরটি ব্যবহার করলে ব্যর্থ হয়।","A gate with a sensor, not only a sign 'no entry'.","শুধু 'প্রবেশ নিষেধ' লেখা নয়, sensor-ওয়ালা গেট।",r`using System.Reflection;

namespace Shop.Domain { public class Order { public decimal Total; } }
namespace Shop.Application
{
    public interface IOrders { void Save(Shop.Domain.Order o); }
    public class PlaceOrder(IOrders orders) { public void Run() => orders.Save(new()); }
    public class QuickReport { readonly Shop.Infrastructure.SqlOrders sql = new(); public object Data => sql; }   // someone was in a hurry
}
namespace Shop.Infrastructure { public class SqlOrders : Shop.Application.IOrders { public void Save(Shop.Domain.Order o) { } } }

public class ArchitectureTests
{
    static readonly Type[] all = typeof(Shop.Domain.Order).Assembly.GetTypes();

    static IEnumerable<Type> Uses(Type t) => t.GetFields((BindingFlags)60).Select(f => f.FieldType)       // 60: public, private, static, instance
        .Concat(t.GetConstructors((BindingFlags)60).SelectMany(c => c.GetParameters()).Select(p => p.ParameterType))
        .Concat(t.GetMethods((BindingFlags)60).SelectMany(m => m.GetParameters().Select(p => p.ParameterType).Append(m.ReturnType)));

    static void MustNotUse(string inner, string outer)
    {
        var bad = all.Where(t => t.Namespace == inner)
            .SelectMany(t => Uses(t).Where(u => u.Namespace == outer).Select(u => $"{t.Name} uses {u.Name}")).Distinct();
        Assert.Empty(bad);
    }
    [Fact] public void Domain_does_not_know_Infrastructure() => MustNotUse("Shop.Domain", "Shop.Infrastructure");
    [Fact] public void Domain_does_not_know_Application() => MustNotUse("Shop.Domain", "Shop.Application");
    [Fact] public void Application_does_not_know_Infrastructure() => MustNotUse("Shop.Application", "Shop.Infrastructure");
}
// Ready libraries: NetArchTest, ArchUnitNET`,"Making the rules only in a meeting. After a year nobody follows them.","নিয়ম শুধু meeting-এ ঠিক করা। এক বছর পর কেউ মানে না।","How do you make this wall even stronger?","এই দেয়াল আরও শক্ত করবেন কীভাবে?","Put each layer in its own project. A forbidden reference then does not even compile.","প্রতিটি layer আলাদা project-এ দিন। নিষেধ reference তখন compile-ই হয় না।",{lang:"csharp",check:r`from dotnet_lab import tests
tests()`}],
["Project: order system with a clean core · Project: পরিষ্কার core-সহ order system","All the big ideas in one small real program: clean core, aggregate, repository, unit of work with an outbox, events and a read model. The database is real SQLite.","ছোট এক আসল program-এ সব বড় ধারণা: clean core, aggregate, repository, outbox-সহ unit of work, event ও read model। Database আসল SQLite।","A small shop with a front desk, a kitchen, a cash box and a notice board.","ছোট দোকান: সামনে টেবিল, রান্নাঘর, cash বাক্স ও নোটিশ বোর্ড।",r`using System.Text.Json;
using Microsoft.EntityFrameworkCore;

var con = new Microsoft.Data.Sqlite.SqliteConnection("Data Source=:memory:"); con.Open();
using (var db = new ShopDb(con)) db.Database.EnsureCreated();

using (var db = new ShopDb(con)) Console.WriteLine(new PlaceOrder(new Orders(db), db).Run("asha", [new("Rice", 2, 70), new("Tea", 1, 80)]));
using (var db = new ShopDb(con)) Console.WriteLine(new PlaceOrder(new Orders(db), db).Run("rohan", []));
using (var db = new ShopDb(con)) Console.WriteLine(new PlaceOrder(new Orders(db), db).Run("asha", [new("Oil", 1, 190)]));

var worker = new OutboxWorker(() => new ShopDb(con));
Console.WriteLine($"Worker sent {worker.Run()}, then {worker.Run()}");
using (var db = new ShopDb(con))
    foreach (var c in db.Totals) Console.WriteLine($"Read model: {c.Id} has {c.Orders} orders, {c.Taka} taka");

// ---------- Domain: rules only ----------
record Line(string Item, int Qty, int Price);
record OrderPlaced(string Customer, int Taka);
class Order
{
    public int Id { get; private set; }
    public string Customer { get; private set; } = "";
    public int Taka { get; private set; }
    public List<object> Events { get; } = new();
    Order() { }
    public static Order Place(string customer, Line[] lines)
    {
        if (lines.Length == 0) throw new InvalidOperationException("An order needs one line or more");
        if (lines.Any(l => l.Qty < 1)) throw new InvalidOperationException("Qty must be 1 or more");
        var o = new Order { Customer = customer, Taka = lines.Sum(l => l.Qty * l.Price) };
        o.Events.Add(new OrderPlaced(customer, o.Taka));
        return o;
    }
}
// ---------- Application: use case and promises ----------
interface IOrders { void Add(Order o); }
interface IUnitOfWork { void Commit(); }
class PlaceOrder(IOrders orders, IUnitOfWork work)
{
    public string Run(string customer, Line[] lines)
    {
        try { var o = Order.Place(customer, lines); orders.Add(o); work.Commit(); return $"Order {o.Id}: {o.Taka} taka"; }
        catch (InvalidOperationException e) { return $"Refused: {e.Message}"; }
    }
}
// ---------- Infrastructure: database and worker ----------
class Orders(ShopDb db) : IOrders { public void Add(Order o) => db.Add(o); }
class Message { public int Id { get; set; } public string Json { get; set; } = ""; public bool Sent { get; set; } }
class CustomerTotal { public string Id { get; set; } = ""; public int Orders { get; set; } public int Taka { get; set; } }
class ShopDb(Microsoft.Data.Sqlite.SqliteConnection con) : DbContext, IUnitOfWork
{
    public DbSet<Message> Outbox => Set<Message>();
    public DbSet<CustomerTotal> Totals => Set<CustomerTotal>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite(con);
    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Order>().Ignore(o => o.Events);
    public void Commit()                                   // the order and its message are saved together
    {
        foreach (var o in ChangeTracker.Entries<Order>().Select(e => e.Entity).ToList())
            foreach (var e in o.Events) Outbox.Add(new() { Json = JsonSerializer.Serialize(e, e.GetType()) });
        SaveChanges();
    }
}
class OutboxWorker(Func<ShopDb> open)
{
    public int Run()
    {
        using var db = open();
        var waiting = db.Outbox.Where(m => !m.Sent).OrderBy(m => m.Id).Take(100).ToList();
        foreach (var m in waiting)
        {
            var e = JsonSerializer.Deserialize<OrderPlaced>(m.Json)!;
            var t = db.Totals.Find(e.Customer) ?? db.Add(new CustomerTotal { Id = e.Customer }).Entity;
            t.Orders++; t.Taka += e.Taka;                  // update the read model
            m.Sent = true;                                 // in the same transaction, so it counts once
        }
        db.SaveChanges();
        return waiting.Count;
    }
}`,"Talking about patterns in an interview without one small project that shows them.","একটি ছোট project ছাড়াই interview-এ pattern নিয়ে কথা বলা।","Which file changes when we move to SQL Server?","SQL Server-এ গেলে কোন অংশ বদলাবে?","Only the infrastructure: UseSqlite becomes UseSqlServer.","শুধু infrastructure: UseSqlite হবে UseSqlServer।",cs({note:["For your CV: built an order system with Clean Architecture, DDD aggregate, outbox and a read model on EF Core.","CV-তে লিখুন: Clean Architecture, DDD aggregate, outbox ও read model-সহ EF Core-এ order system।"],check:'from dotnet_lab import console\nconsole(packages=("Microsoft.EntityFrameworkCore.Sqlite@10.0.1", "Microsoft.AspNetCore.Authentication.JwtBearer@10.0.1"))'})],
["Interview questions · ইন্টারভিউ প্রশ্ন","For each pattern say three things: the pain, the idea and the price. Then tell where you used it.","প্রতিটি pattern-এ তিনটি কথা বলুন: কষ্ট, ধারণা ও দাম। তারপর কোথায় ব্যবহার করেছেন।","A doctor names the illness, the medicine and the side effect.","ডাক্তার রোগ, ওষুধ ও পার্শ্বপ্রতিক্রিয়া বলেন।",r`Layered vs clean?            Arrow to the database / arrow to the rules
Monolith always bad?         No. A modular one is the best start for most teams
Microservices, main cost?    Network failures, data in many places, more operations
CQRS without event sourcing? Yes, very common: one database, two models
Saga vs transaction?         Undo steps, and others can see the middle state
Why an outbox?               Database and broker cannot commit together
Strong vs eventual?          Balance: strong. Number of likes: eventual
How do you split a monolith? Find borders by business words, start with a small, separate part
What is a distributed monolith?
    Services that must be released together. All the cost, no gain
Design: food delivery app. Start like this:
    1 Ask: users, orders a day, peak hour, what may never fail
    2 Draw: apps, database, one arrow for each main action
    3 Find the hot spot: live driver location, so cache or stream, not SQL
    4 Break it: what if payment is down?
    5 Say the price of each choice`,"Drawing 20 boxes in the first minute, before asking one question.","একটি প্রশ্নও না করে প্রথম মিনিটেই ২০টি বাক্স আঁকা।","Your design has one database. Is that wrong?","আপনার design-এ একটি database। এটি কি ভুল?","No. Say its limit, how you would see it coming, and the next step.","না। এর সীমা, কীভাবে আগে টের পাবেন, আর পরের ধাপ বলুন।",text],
  ],
};
