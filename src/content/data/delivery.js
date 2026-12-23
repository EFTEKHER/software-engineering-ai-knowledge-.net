const r = String.raw;
// The code of every lesson is a copy of samples/food-delivery. scripts/food.py checks that and runs it on the real system.
export default {
  basic: [
["What we build · আমরা কী বানাব","A real food delivery system: order, pay, cook, deliver, with live status on the phone. It is not a toy in one file. It is a full .NET 10 solution in your GitHub repo, with 9 programs, 19 tests and Docker.","আসল একটি food delivery system: order, payment, রান্না, delivery, আর phone-এ live status। এক file-এর খেলনা নয়। আপনার GitHub repo-তে পুরো .NET 10 solution: ৯টি program, ১৯টি test ও Docker।","A restaurant: the waiter, the cashier, the cook and the rider each do one job and talk with small notes.","একটি restaurant: waiter, cashier, বাবুর্চি ও rider প্রত্যেকে এক কাজ করে, ছোট চিরকুটে কথা বলে।",r`THE MAP                                          (code: samples/food-delivery in the repo)

 Browser -> Web -> Gateway -> Users     register, login, JWT
                           -> Menu      dishes and prices (cache, gRPC)
                           -> Orders    the heart: DDD, CQRS, saga
                           -> Kitchen   what to cook now
                           -> Live      SignalR, news to the phone

 Orders  <--> RabbitMQ <--> Payments -> Bank
                       <--> Kitchen
                        --> Live

ONE GOOD ORDER
 1  order.placed      Orders   -> Payments takes the money
 2  payment.done      Payments -> Orders:  status Paid
 3  order.paid        Orders   -> Kitchen: a new ticket
 4  kitchen.accepted  Kitchen  -> Orders:  status Cooking
 5  kitchen.ready     Kitchen  -> Orders:  status Ready
 6  delivered         the rider closes it
 After every step:  order.status -> Live -> the customer's phone

WHEN IT GOES WRONG
 the bank says no / no beef today / the kitchen is silent -> cancel -> money back`,"Starting to code before you can draw this map. Draw the events first, then the services.","এই map আঁকার আগেই code শুরু করা। আগে event আঁকুন, তারপর service।","Which arrows are HTTP or gRPC, and which are RabbitMQ?","কোন তীর HTTP বা gRPC, আর কোনটি RabbitMQ?","A question that needs an answer now goes by HTTP or gRPC. News about something that happened goes by RabbitMQ.","এখনই উত্তর লাগে এমন প্রশ্ন HTTP বা gRPC-তে। 'কিছু ঘটেছে' এমন খবর RabbitMQ-তে।",{"lang": "text"}],
["Do you even need microservices? · Microservice কি আদৌ লাগবে?","Microservices solve problems of big teams: many people, different speeds, parts that grow differently. They also bring new problems: network, late news, many programs to run. For most new products, start with one well-ordered app (a modular monolith).","Microservice বড় team-এর সমস্যা মেটায়: অনেক মানুষ, আলাদা গতি, আলাদা হারে বাড়া। নতুন সমস্যাও আনে: network, দেরিতে আসা খবর, অনেক program চালানো। বেশিরভাগ নতুন product-এ গোছানো একটি app (modular monolith) দিয়ে শুরু করুন।","One tea stall does not need five managers.","একটি চায়ের দোকানে পাঁচ manager লাগে না।",r`                      ONE APP (modular)         MICROSERVICES
Team                  1 to 10 people             many teams
Put live              all together               each one alone
A bug in one part     can stop everything        the others go on
Data                  one database, easy JOIN    one DB each, no JOIN between them
A change over 3 parts one pull request           3 services, 3 versions
Finding an error      one log                    tracing needed
Start-up cost         low                        high

GOOD reasons to split          BAD reasons
 teams wait for each other      "Netflix does it"
 one part needs 20 servers      "it is modern"
 one part changes every day     "the code is messy" (then you get messy services)
 different safety rules

HOW TO CUT (from DDD)
 Cut by business words, not by tables. Orders, Kitchen and Payments each have their own
 meaning of "order". That is a bounded context. One context = at most one service.

 The Ticket in our Kitchen has: id, items, status. No price, no address. It does not need them.`,"One shared database for all services. Then you have all the pain and none of the freedom: a 'distributed monolith'.","সব service-এ এক database। তখন সব কষ্ট আছে, কোনো স্বাধীনতা নেই: 'distributed monolith'।","So why do we build this one with microservices?","তাহলে এই project microservice-এ কেন?","To learn all the parts in one place. In an interview, say this honestly too. It shows good judgement.","সব অংশ এক জায়গায় শেখার জন্য। Interview-তেও সৎভাবে এটি বলুন। এতে ভালো বিচারবোধ বোঝা যায়।",{"lang": "text"}],
["Run it on your computer first · আগে নিজের computer-এ চালান","Get the code, copy the settings file, start everything with one command. Then 'demo.cs' plays one full day in the shop. .NET 10 can run a single .cs file without a project.","Code নামান, settings file copy করুন, এক command-এ সব চালু করুন। তারপর 'demo.cs' দোকানের পুরো একটি দিন চালায়। .NET 10 project ছাড়াই একটি .cs file চালাতে পারে।","Before you learn how a car works, sit in it and drive once around the house.","গাড়ি কীভাবে চলে শেখার আগে একবার চালিয়ে দেখুন।",r`git clone https://github.com/EFTEKHER/software-engineering-ai-knowledge-.net
cd software-engineering-ai-knowledge-.net/samples/food-delivery
cp env.example .env              # then change the passwords
docker compose up --build -d     # the first time takes some minutes

docker compose ps
KITCHEN_PASSWORD=change-me-too dotnet run demo.cs

# look around
#   http://localhost:8090     the shop. Open two windows: a customer and the kitchen
#   http://localhost:16686    traces: the way of one order through all services
# stop:  docker compose down        (add -v to delete the data too)`,"Giving Docker too little memory. This whole system used under 1 GB here, but the first build needs about 4 GB.","Docker-কে খুব কম memory দেওয়া। এখানে পুরো system ১ GB-র কম নিয়েছে, তবে প্রথম build-এ প্রায় ৪ GB লাগে।","Port 8080 is already used. What do I do?","Port 8080 আগে থেকেই ব্যস্ত। কী করব?","In compose.yaml change the left number, for example \"8088:8080\". For demo.cs set GATEWAY=http://localhost:8088.","compose.yaml-এ বাঁ দিকের সংখ্যা বদলান, যেমন \"8088:8080\"। demo.cs-এর জন্য GATEWAY=http://localhost:8088 দিন।",{"lang": "bash", "check": "from food import *\nsh(\"docker compose ps --format 'table {{.Service}}\\t{{.State}}'\", \"docker compose ps\")\nsh(\"KITCHEN_PASSWORD=\" + settings[\"KITCHEN_PASSWORD\"] + \" dotnet run demo.cs\", \"KITCHEN_PASSWORD=change-me-too dotnet run demo.cs\")"}],
["One set of rules for all projects · সব project-এ এক নিয়ম","The solution has many projects. Directory.Build.props gives them the same settings. Directory.Packages.props holds all package versions in one place. A warning stops the build, and so does a package with a known security hole.","Solution-এ অনেক project। Directory.Build.props সবাইকে এক setting দেয়। Directory.Packages.props সব package version এক জায়গায় রাখে। Warning এলে build থামে, নিরাপত্তার ফুটো জানা আছে এমন package-এও থামে।","One rule book on the wall, not a different one in each room.","দেয়ালে একটি নিয়মের বই, প্রতি ঘরে আলাদা নয়।",r`<!-- === Directory.Build.props -->
<Project>
  <!-- the same rules for every project in this folder -->
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
    <InvariantGlobalization>true</InvariantGlobalization>
  </PropertyGroup>
</Project>
<!-- === Directory.Packages.props -->
<Project>
  <!-- one place for all package versions -->
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
    <CentralPackageTransitivePinningEnabled>true</CentralPackageTransitivePinningEnabled>
  </PropertyGroup>
  <ItemGroup>
    <!-- hidden packages (a package of a package) that we lift because the old version has a known security hole -->
    <PackageVersion Include="Microsoft.Bcl.Cryptography" Version="10.0.16" />
  </ItemGroup>
  <ItemGroup>
    <PackageVersion Include="RabbitMQ.Client" Version="7.3.1" />
    <PackageVersion Include="Npgsql.EntityFrameworkCore.PostgreSQL" Version="10.0.4" />
<!-- === src/Orders.Domain/Orders.Domain.csproj -->
<Project Sdk="Microsoft.NET.Sdk">
  <!-- no packages and no other projects: the rules of the business stand alone -->
  <PropertyGroup><RootNamespace>Food.Orders.Domain</RootNamespace></PropertyGroup>
</Project>`,"Different versions of the same package in different services. It works on Monday and fails on Friday.","একই package-এর আলাদা version আলাদা service-এ। সোমবার চলে, শুক্রবার ভাঙে।","What is 'transitive pinning'?","'Transitive pinning' কী?","A package of a package. While building this project, .NET stopped us: a hidden package had a security hole. We lifted only that one here, in one line.","Package-এর ভিতরের package। এই project বানানোর সময় .NET আমাদের থামিয়েছিল: লুকানো একটি package-এ নিরাপত্তার ফুটো ছিল। এখানে এক লাইনে শুধু সেটি বাড়িয়েছি।",{"lang": "xml", "check": "from food import *\nsame()\nprint(\"$ dotnet build\"); print(\"\\n\".join(l.strip() for l in sh(\"dotnet build\", quiet=True).splitlines() if \"Warning(s)\" in l or \"Error(s)\" in l or \"Build succeeded\" in l))\nsh(\"dotnet list package --vulnerable --include-transitive | grep -c 'has no vulnerable packages' | sed 's/$/ projects have no vulnerable packages/'\", \"dotnet list package --vulnerable --include-transitive\")"}],
["Users service: register and login · Users service: register ও login","The smallest service: minimal API, EF Core, password hash and JWT. The other services never see a password. They only check the signature on the token.","সবচেয়ে ছোট service: minimal API, EF Core, password hash ও JWT। অন্য service কখনো password দেখে না। তারা শুধু token-এর স্বাক্ষর check করে।","At the fair you show your ID once and get a wrist band. Every stall only looks at the band.","মেলায় একবার ID দেখিয়ে হাতে band পান। প্রতিটি stall শুধু band দেখে।",r`// === src/Users.Api/Program.cs
var builder = WebApplication.CreateBuilder(args).AddDefaults("users").AddDatabase<UsersDb>();
builder.Services.AddValidation();                                       // .NET 10: checks [Required], [EmailAddress] ... by itself
builder.Services.AddSingleton<PasswordHasher<User>>();
builder.Services.AddSingleton<Tokens>();
var app = builder.Build().UseDefaults();
await app.Migrate<UsersDb>();
await Seed.Kitchen(app);

app.MapPost("/register", async (Register r, UsersDb db, PasswordHasher<User> hasher, Tokens tokens) =>
{
    string email = r.Email.Trim().ToLowerInvariant();
    if (await db.Users.AnyAsync(u => u.Email == email)) throw new RuleException("This email has an account");
    var user = new User { Email = email, Role = "customer" };
    user.PasswordHash = hasher.HashPassword(user, r.Password);          // never save the password itself
    db.Add(user);
    await db.SaveChangesAsync();
    return TypedResults.Ok(tokens.For(user));
});

app.MapPost("/login", async Task<IResult> (Login l, UsersDb db, PasswordHasher<User> hasher, Tokens tokens) =>
{
    var user = await db.Users.SingleOrDefaultAsync(u => u.Email == l.Email.Trim().ToLowerInvariant());
    bool ok = user is not null && hasher.VerifyHashedPassword(user, user.PasswordHash, l.Password) != PasswordVerificationResult.Failed;
    return ok ? TypedResults.Ok(tokens.For(user!)) : TypedResults.Problem("Wrong email or password", statusCode: 401);     // do not say which one
});
app.Run();
// ...
public record Register([Required, EmailAddress] string Email, [Required, MinLength(8)] string Password);
public record Login([Required] string Email, [Required] string Password);
// ...
    public class Tokens(IConfiguration config)
    {
        public Token For(User u) => new(new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = "food", Audience = "food", Expires = DateTime.UtcNow.AddHours(1),
            SigningCredentials = new(Defaults.Key(config), SecurityAlgorithms.HmacSha256),
            Subject = new ClaimsIdentity([new("sub", u.Id.ToString()), new("role", u.Role)])
        }), u.Role);`,"Saying 'this email does not exist' at login. A thief can then collect real emails. Give one answer for both mistakes.","Login-এ 'এই email নেই' বলা। চোর তখন আসল email জোগাড় করতে পারে। দুই ভুলে একই উত্তর দিন।","Can somebody register as kitchen?","কেউ কি kitchen হিসেবে register করতে পারে?","No. The form always makes a customer. The first kitchen user comes from the settings.","না। Form সবসময় customer বানায়। প্রথম kitchen user আসে settings থেকে।",{"lang": "csharp", "check": "from food import *\nsame()\nmail = f\"rahim{uuid.uuid4().hex[:4]}@mail.com\"\ncall(\"POST\", \"/api/users/register\", body={\"email\": \"not-an-email\", \"password\": \"123\"}, show=\"validation comes from the attributes\")\ncall(\"POST\", \"/api/users/register\", body={\"email\": mail, \"password\": \"biryani-123\"})\ncall(\"POST\", \"/api/users/register\", body={\"email\": mail, \"password\": \"biryani-123\"}, show=\"again\")\ncall(\"POST\", \"/api/users/login\", body={\"email\": mail, \"password\": \"wrong-one\"})\nsql(\"users\", \"select left(\\\"PasswordHash\\\", 24) as saved_password, \\\"Role\\\" from \\\"Users\\\" order by \\\"Id\\\" desc limit 1\", show=\"what the database keeps\")"}],
["Menu service: controller, database, cache · Menu service: controller, database, cache","This service uses controllers, so you see both styles. HybridCache keeps the menu in memory and in Redis. When a price changes, the tag 'menu' is removed, so the next reader gets the new price.","এই service-এ controller আছে, যাতে দুই style-ই দেখেন। HybridCache menu রাখে memory ও Redis-এ। দাম বদলালে 'menu' tag মুছে যায়, তাই পরের পাঠক নতুন দাম পায়।","The menu hangs on the wall. You go to the kitchen only when it changes.","Menu দেয়ালে ঝোলে। বদলালে তবেই রান্নাঘরে যেতে হয়।",r`// === src/Menu.Api/MenuController.cs
public record DishView(int Id, string Name, decimal Price);
public record NewPrice([Range(1, 100_000)] decimal Price);

[ApiController, Route("")]
public class MenuController(MenuDb db, HybridCache cache) : ControllerBase       // this service uses controllers, the others use minimal APIs
{
    [HttpGet]
    public async Task<List<DishView>> All(CancellationToken stop) =>
        await cache.GetOrCreateAsync("all", async ct =>                          // 1,000 people at once = only one database question
            await db.Dishes.Where(d => d.Available).OrderBy(d => d.Id).Select(d => new DishView(d.Id, d.Name, d.Price)).ToListAsync(ct),
            new() { Expiration = TimeSpan.FromMinutes(5), LocalCacheExpiration = TimeSpan.FromSeconds(10) }, ["menu"], stop);

    [HttpPut("{id:int}/price"), Authorize("kitchen")]
    public async Task<IActionResult> ChangePrice(int id, NewPrice body, CancellationToken stop)
    {
        int changed = await db.Dishes.Where(d => d.Id == id).ExecuteUpdateAsync(s => s.SetProperty(d => d.Price, body.Price), stop);
        if (changed == 0) return NotFound();
        await cache.RemoveByTagAsync("menu", stop);                              // the next reader gets the new price
        return NoContent();
    }
}
// === src/Menu.Api/MenuDb.cs
public class Dish { public int Id { get; set; } public required string Name { get; set; } public decimal Price { get; set; } public bool Available { get; set; } = true; }
// ...
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Dish>().Property(x => x.Price).HasPrecision(10, 2);
        b.Entity<Dish>().HasData(
            new Dish { Id = 1, Name = "Kacchi Biryani", Price = 350 }, new Dish { Id = 2, Name = "Beef Tehari", Price = 220 },
            new Dish { Id = 3, Name = "Borhani", Price = 60 }, new Dish { Id = 4, Name = "Wedding box for 20", Price = 7000 });`,"Caching something personal under one key, like 'my-orders'. Then Salma sees Rahim's orders.","ব্যক্তিগত জিনিস এক key-তে cache করা, যেমন 'my-orders'। তখন সালমা রহিমের order দেখে।","With two copies of this service, does the second one still show the old price?","এই service-এর দুই কপি হলে দ্বিতীয়টি কি পুরনো দাম দেখায়?","For up to 10 seconds, from its own memory. That is LocalCacheExpiration. For a menu it is fine, and the order always asks for the real price.","সর্বোচ্চ ১০ সেকেন্ড, নিজের memory থেকে। এটিই LocalCacheExpiration। Menu-র জন্য ঠিক আছে, আর order সবসময় আসল দাম জেনে নেয়।",{"lang": "csharp", "check": "from food import *\nsame()\ncall(\"GET\", \"/api/menu\")\ncall(\"PUT\", \"/api/menu/3/price\", customer(), {\"price\": 1}, show=\"as a customer\")\ncall(\"PUT\", \"/api/menu/3/price\", cook(), {\"price\": 65}, show=\"as the kitchen\")\ncall(\"GET\", \"/api/menu\")\ncall(\"PUT\", \"/api/menu/3/price\", cook(), {\"price\": 60}, show=False)"}],
  ],
  mid: [
["DDD 1: values that cannot be wrong · DDD ১: যে মান ভুল হতে পারে না","DDD means: the code uses the words and rules of the business. Start small. Money is not just a decimal and an address is not just a string. A value object checks itself when it is born and can never change after.","DDD মানে code ব্যবসার শব্দ ও নিয়ম ব্যবহার করে। ছোট থেকে শুরু। টাকা শুধু decimal নয়, ঠিকানা শুধু string নয়। Value object জন্মের সময়ই নিজেকে যাচাই করে, পরে আর বদলায় না।","A 500 taka note is checked by the bank before it goes out. The shop does not test the paper again.","৫০০ টাকার নোট বের হওয়ার আগেই ব্যাংক যাচাই করে। দোকানি কাগজ আবার পরীক্ষা করে না।",r`// === src/Orders.Domain/Values.cs
namespace Food.Orders.Domain;

public class DomainException(string message) : Exception(message);

/// A value object: no id, cannot change, and can never be wrong.
public readonly record struct Money
{
    public decimal Taka { get; }
    public Money(decimal taka)
    {
        if (taka < 0) throw new DomainException("Money cannot be negative");
        Taka = decimal.Round(taka, 2);
    }
    public static Money operator +(Money a, Money b) => new(a.Taka + b.Taka);
    public static Money operator *(Money a, int times) => new(a.Taka * times);
    public override string ToString() => $"{Taka:0.##} taka";
}

public record Address
{
    public string Street { get; private init; } = "";
    public string Area { get; private init; } = "";
    public string Phone { get; private init; } = "";
    private Address() { }                                  // for EF Core
    public Address(string street, string area, string phone)
    {
        if (string.IsNullOrWhiteSpace(street) || string.IsNullOrWhiteSpace(area)) throw new DomainException("The address needs a street and an area");
        if (phone.Length != 11 || !phone.StartsWith("01") || !phone.All(char.IsAsciiDigit)) throw new DomainException("The phone must have 11 digits and start with 01");
        (Street, Area, Phone) = (street.Trim(), area.Trim(), phone);
    }
}`,"Checking the phone number in five places with five different rules. Put the rule in one type.","পাঁচ জায়গায় পাঁচ নিয়মে phone number check করা। নিয়মটি এক type-এ রাখুন।","Value object or entity: how do I choose?","Value object নাকি entity: কীভাবে বাছব?","Do you ask 'which one?' Then it is an entity with an id (order 7). Do you ask 'how much / what?' Then it is a value (350 taka).","'কোনটি?' জিজ্ঞেস করলে entity, id আছে (order 7)। 'কত / কী?' জিজ্ঞেস করলে value (350 taka)।",{"lang": "csharp", "check": "from food import *\nsame(); tests(\"Orders.UnitTests\", \"Wrong_phone\")"}],
["DDD 2: the Order protects its rules · DDD ২: Order নিজের নিয়ম রক্ষা করে","The Order is an aggregate: the order and its items change together, only through its own methods. No public set. So nobody can make an order 'Delivered' that was never paid. Every change also leaves an event.","Order একটি aggregate: order ও তার item একসঙ্গে বদলায়, শুধু নিজের method দিয়ে। Public set নেই। তাই টাকা না দেওয়া order কেউ 'Delivered' করতে পারে না। প্রতিটি বদলে একটি event-ও থেকে যায়।","You cannot put your hand in the cash box. You ask the cashier, and he knows the rules.","আপনি cash box-এ হাত দিতে পারেন না। Cashier-কে বলেন, নিয়ম সে জানে।",r`// === src/Orders.Domain/Order.cs
/// The aggregate root. You can change an order only through these methods, so the rules always hold.
public class Order
{
    public static readonly Money Smallest = new(100);
    readonly List<OrderItem> items = [];
    readonly List<OrderChanged> events = [];

    public Guid Id { get; private set; }
    public string CustomerId { get; private set; } = "";
    public Address Address { get; private set; } = null!;
    public OrderStatus Status { get; private set; }
    public DateTime ChangedAt { get; private set; }
    public IReadOnlyList<OrderItem> Items => items;
    public Money Total => items.Aggregate(new Money(0), (sum, i) => sum + i.Price * i.Quantity);

    private Order() { }

    public static Order Place(string customerId, Address address, IEnumerable<(int DishId, string Name, Money Price, int Quantity)> lines, DateTime now)
    {
        var order = new Order { Id = Guid.CreateVersion7(), CustomerId = customerId, Address = address };
        foreach (var (dish, name, price, quantity) in lines)
        {
            if (quantity is < 1 or > 20) throw new DomainException("Take 1 to 20 of one dish");
            if (order.items.Any(i => i.DishId == dish)) throw new DomainException("The same dish is there twice");
            order.items.Add(new OrderItem(dish, name, price, quantity));
        }
        if (order.Total.Taka < Smallest.Taka) throw new DomainException($"The smallest order is {Smallest}");
        order.Change(OrderStatus.Placed, now);
        return order;
    }

    public void Pay(DateTime now) => Move(OrderStatus.Placed, OrderStatus.Paid, now);
    public void StartCooking(DateTime now) => Move(OrderStatus.Paid, OrderStatus.Cooking, now);
    public void FinishCooking(DateTime now) => Move(OrderStatus.Cooking, OrderStatus.Ready, now);
    public void Deliver(DateTime now) => Move(OrderStatus.Ready, OrderStatus.Delivered, now);

    public void Cancel(string reason, DateTime now)
    {
        if (Status == OrderStatus.Cancelled) return;                          // asking twice does no harm
        if (Status is not (OrderStatus.Placed or OrderStatus.Paid)) throw new DomainException($"Too late to cancel, the order is {Status}");
        Change(OrderStatus.Cancelled, now, reason);
    }

    void Move(OrderStatus from, OrderStatus to, DateTime now)
    {
        if (Status == to) return;
        if (Status != from) throw new DomainException($"An order that is {Status} cannot become {to}");
        Change(to, now);
    }

    void Change(OrderStatus to, DateTime now, string? reason = null)
    {
        events.Add(new OrderChanged(this, Status, reason));
        (Status, ChangedAt) = (to, now);
    }

    public IReadOnlyList<OrderChanged> TakeEvents() { var all = events.ToArray(); events.Clear(); return all; }
}`,"An 'anemic' model: classes with only get and set, and all rules spread over services.","'Anemic' model: শুধু get-set-ওয়ালা class, আর নিয়মগুলো service-এ ছড়ানো।","Why is the dish price copied into the order?","Dish-এর দাম order-এ copy করা কেন?","The menu price changes tomorrow. The price of an old order must not.","Menu-র দাম কাল বদলাবে। পুরনো order-এর দাম বদলানো চলবে না।",{"lang": "csharp", "check": "from food import *\nsame(); tests(\"Orders.UnitTests\")"}],
["Save the Order with EF Core · EF Core দিয়ে Order save","The domain knows nothing about the database. The mapping sits outside: the address becomes columns, the status becomes text, the items get their own table. 'Version' stops two people from changing the same order at the same moment.","Domain database-এর কিছুই জানে না। Mapping বাইরে: address হয় column, status হয় লেখা, item-এর আলাদা table। 'Version' দুজনকে একই মুহূর্তে একই order বদলাতে দেয় না।","The cook does not need to know how the shelves in the store room are numbered.","ভাঁড়ারের তাক কীভাবে নম্বর দেওয়া, বাবুর্চির জানার দরকার নেই।",r`// === src/Orders.Api/Data/OrdersDb.cs
public class OrdersDb(DbContextOptions<OrdersDb> o) : ServiceDb(o)
{
    public DbSet<Order> Orders => Set<Order>();                  // write side
    public DbSet<OrderView> Views => Set<OrderView>();           // read side
    public DbSet<UsedKey> UsedKeys => Set<UsedKey>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);
        b.Entity<Order>(e =>
        {
            e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            e.ComplexProperty(x => x.Address);                                     // a value object becomes columns, not a table
            e.Ignore(x => x.Total);
            e.Property<uint>("Version").IsRowVersion();                            // two people at the same moment: the second gets an error
            e.HasIndex(x => new { x.Status, x.ChangedAt });
            e.OwnsMany(x => x.Items, i =>
            {
                i.ToTable("OrderItems");
                i.Property(x => x.Price).HasConversion(m => m.Taka, d => new Money(d)).HasPrecision(10, 2);
            });
            e.Navigation(x => x.Items).UsePropertyAccessMode(PropertyAccessMode.Field);
        });
        b.Entity<OrderView>().HasIndex(x => new { x.CustomerId, x.PlacedAt });
        b.Entity<UsedKey>().HasKey(x => new { x.CustomerId, x.Key });
    }
}`,"Changing the domain class only because EF Core wants it. Here only one private constructor was needed.","শুধু EF Core চায় বলে domain class বদলানো। এখানে লেগেছে শুধু একটি private constructor।","How do the tables change later?","পরে table বদলায় কীভাবে?","Change the class, run 'dotnet ef migrations add Name', read the made file, commit it. The service runs it at start.","Class বদলান, 'dotnet ef migrations add Name' চালান, তৈরি file পড়ুন, commit করুন। Service চালুর সময় এটি চলে।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer(); id = place(t, (1, 2), (3, 1))\nsql(\"orders\", \"select \\\"Status\\\", \\\"Address_Area\\\", \\\"Address_Phone\\\", xmin as version from \\\"Orders\\\" where \\\"Id\\\" = $$\" + id + \"$$\", show=\"one order: the address is just columns\")\nsql(\"orders\", \"select \\\"Name\\\", \\\"Price\\\", \\\"Quantity\\\" from \\\"OrderItems\\\" where \\\"OrderId\\\" = $$\" + id + \"$$\", show=\"its items\")"}],
["CQRS: one road to change, one to read · CQRS: বদলের এক রাস্তা, পড়ার আরেক","A command changes something. A query only reads. Each is a small record with one handler. The Sender finds the handler and runs steps around it, like log and error. Many teams use the library MediatR for this, but it now has a commercial licence, and the idea fits in a few lines.","Command কিছু বদলায়। Query শুধু পড়ে। প্রতিটি ছোট record, তার একটি handler। Sender handler খুঁজে বের করে, চারপাশে ধাপ চালায়, যেমন log ও error। অনেকে MediatR নেয়, তবে সেটির এখন commercial licence আছে, আর ধারণাটি কয়েক লাইনেই হয়।","In a bank: one counter to give money, another only to ask your balance.","ব্যাংকে: এক counter-এ টাকা জমা, আরেকটিতে শুধু balance জানা।",r`// === src/Orders.Api/Cqrs/Sender.cs
public interface IRequest<TResult>;
public interface ICommand<TResult> : IRequest<TResult>;         // changes something
public interface IQuery<TResult> : IRequest<TResult>;           // only reads

public interface IHandler<TRequest, TResult> where TRequest : IRequest<TResult> { Task<TResult> Handle(TRequest request, CancellationToken stop); }

/// A step around every handler, like middleware but for commands and queries.
public interface IStep<TRequest, TResult> where TRequest : IRequest<TResult> { Task<TResult> Handle(TRequest request, Func<Task<TResult>> next, CancellationToken stop); }

/// Finds the handler and runs the steps around it. This is all that a library like MediatR does for us, in a few lines.
public class Sender(IServiceProvider services)
{
    public Task<TResult> Send<TResult>(IRequest<TResult> request, CancellationToken stop = default) =>
        (Task<TResult>)typeof(Sender).GetMethod(nameof(Run), BindingFlags.NonPublic | BindingFlags.Instance)!
            .MakeGenericMethod(request.GetType(), typeof(TResult)).Invoke(this, [request, stop])!;

    Task<TResult> Run<TRequest, TResult>(TRequest request, CancellationToken stop) where TRequest : IRequest<TResult>
    {
        Func<Task<TResult>> run = () => services.GetRequiredService<IHandler<TRequest, TResult>>().Handle(request, stop);
        foreach (var step in services.GetServices<IStep<TRequest, TResult>>().Reverse())
        {
            var next = run;
            run = () => step.Handle(request, next, stop);
        }
        return run();
// ...
/// The domain does not know HTTP. Here a broken business rule becomes an answer for the user (409).
public class RuleStep<TRequest, TResult> : IStep<TRequest, TResult> where TRequest : IRequest<TResult>
{
    public async Task<TResult> Handle(TRequest request, Func<Task<TResult>> next, CancellationToken stop)
    {
        try { return await next(); }
        catch (DomainException e) { throw new RuleException(e.Message); }
    }
}`,"CQRS for a simple list with add and delete. It gives you five files and no gain.","সাধারণ add-delete list-এ CQRS। পাঁচটি file বাড়ে, লাভ নেই।","Must a query use another database?","Query-র জন্য কি আলাদা database লাগেই?","No. Start with another table in the same database, like our Views. Another database is a later step.","না। একই database-এ আরেকটি table দিয়ে শুরু করুন, যেমন আমাদের Views। আলাদা database পরের ধাপ।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer(); id = place(t, (1, 1), show=\"a command\"); call(\"GET\", f\"/api/orders/v1/{id}\", t, show=\"a query\")\ntime.sleep(1); print(\"the LogStep wrote:\")\nfor name in (\"PlaceOrder\", \"OneOrder\"): print(\"  \", re.sub(r\"\\d+ ms\", \"... ms\", logs(\"orders\", name + \" took\", n=1)[0][\"Message\"]))"}],
["The PlaceOrder command: safe against double clicks · PlaceOrder command: double click-এ নিরাপদ","Look at the order of work: seen this key before? Ask the real price, build the order (the domain checks), save all in one transaction. The phone sends an Idempotency-Key. The same key again gives the same order.","কাজের ক্রম দেখুন: এই key আগে দেখেছি? আসল দাম জানো, order বানাও (domain যাচাই করে), সব এক transaction-এ save। Phone একটি Idempotency-Key পাঠায়। একই key আবার এলে একই order ফেরত।","You press the lift button five times. One lift comes.","Lift-এর button পাঁচবার চাপেন। Lift একটিই আসে।",r`// === src/Orders.Api/Features/PlaceOrder.cs
public record PlaceOrder(string CustomerId, Guid Key, AddressInput Address, LineInput[] Lines) : ICommand<Guid>;
public record AddressInput([Required, MaxLength(200)] string Street, [Required, MaxLength(100)] string Area, [Required, RegularExpression("^01[0-9]{9}$")] string Phone);
public record LineInput([Range(1, int.MaxValue)] int DishId, [Range(1, 20)] int Quantity);

public class PlaceOrderHandler(OrdersDb db, IPrices prices, TimeProvider clock) : IHandler<PlaceOrder, Guid>
{
    public async Task<Guid> Handle(PlaceOrder c, CancellationToken stop)
    {
        if (await db.UsedKeys.FindAsync([c.CustomerId, c.Key], stop) is { } used) return used.OrderId;       // the same click again

        var dishes = await prices.Get(c.Lines.Select(l => l.DishId), stop);
        var lines = c.Lines.Select(l => dishes.TryGetValue(l.DishId, out var d) ? (l.DishId, d.Name, d.Price, l.Quantity) : throw new RuleException($"Dish {l.DishId} is not on the menu"));
        var order = Order.Place(c.CustomerId, new Address(c.Address.Street, c.Address.Area, c.Address.Phone), lines, clock.GetUtcNow().UtcDateTime);

        db.Add(order);
        db.Add(new UsedKey { CustomerId = c.CustomerId, Key = c.Key, OrderId = order.Id });
        try { await db.SaveChangesAsync(stop); }                 // order + key + read row + outbox: one transaction
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            db.ChangeTracker.Clear();                            // two clicks at the very same moment: the other one was faster
            return (await db.UsedKeys.SingleAsync(k => k.CustomerId == c.CustomerId && k.Key == c.Key, stop)).OrderId;
        }
        return order.Id;
    }
}`,"Only the first check, without the catch. With ten clicks at the same moment, some users got an error. We found this bug by trying it.","শুধু প্রথম check, catch ছাড়া। একই মুহূর্তে দশ click-এ কেউ কেউ error পেয়েছিল। চালিয়ে দেখেই এই bug ধরা পড়ে।","The browser also sends a price. Do we use it?","Browser দামও পাঠালে কি নেব?","Never. We do not even have a field for it. The price comes from the Menu service.","কখনোই না। তার জন্য field-ই নেই। দাম আসে Menu service থেকে।",{"lang": "csharp", "check": "from food import *\nsame()\nprint(\"ten clicks at the same moment, one key:\"); from concurrent.futures import ThreadPoolExecutor\nt, key = customer(), str(uuid.uuid4())\nwith ThreadPoolExecutor(10) as pool: ids = list(pool.map(lambda _: place(t, (1, 1), key=key), range(10)))\nprint(f\"  {len(ids)} answers, {len(set(ids))} order\")\ncall(\"POST\", \"/api/orders/v1\", t, new_order((3, 1)), str(uuid.uuid4()), show=\"a rule of the domain\")\ncall(\"POST\", \"/api/orders/v1\", t, new_order((99, 1)), str(uuid.uuid4()), show=\"not on the menu\")\ncall(\"POST\", \"/api/orders/v1\", t, new_order((1, 1)), show=\"no key\")"}],
["The read side: rows ready for the screen · পড়ার দিক: screen-এর জন্য তৈরি row","The screen wants one flat row: status, total, '2 x Kacchi'. So we keep a table that looks exactly like this. No JOIN, no domain objects. For reports, plain SQL is fine here.","Screen চায় একটি সোজা row: status, total, '2 x Kacchi'। তাই ঠিক এমন একটি table রাখি। JOIN নেই, domain object নেই। Report-এ এখানে সরাসরি SQL-ও ঠিক আছে।","The cook writes 'today's dishes' on one board, so guests do not walk through the kitchen.","বাবুর্চি এক board-এ 'আজকের খাবার' লেখেন, মেহমানকে রান্নাঘর ঘুরতে হয় না।",r`// === src/Orders.Api/Features/Queries.cs
public record MyOrders(string CustomerId, DateTime? Before) : IQuery<List<OrderView>>;
public record OneOrder(Guid Id, string CustomerId) : IQuery<OrderView?>;
public record SalesToday : IQuery<List<SalesRow>>;
public record SalesRow(string Status, int Orders, decimal Taka);

public class QueryHandlers(OrdersDb db) : IHandler<MyOrders, List<OrderView>>, IHandler<OneOrder, OrderView?>, IHandler<SalesToday, List<SalesRow>>
{
    // paging by "before this time" stays fast on page 1000, Skip() does not
    public Task<List<OrderView>> Handle(MyOrders q, CancellationToken stop) => db.Views.AsNoTracking()
        .Where(v => v.CustomerId == q.CustomerId && (q.Before == null || v.PlacedAt < q.Before)).OrderByDescending(v => v.PlacedAt).Take(20).ToListAsync(stop);
// ...
    public Task<OrderView?> Handle(OneOrder q, CancellationToken stop) => db.Views.AsNoTracking().SingleOrDefaultAsync(v => v.Id == q.Id && v.CustomerId == q.CustomerId, stop);

    // a report: plain SQL is fine on the read side. {today} becomes a safe SQL parameter
    public Task<List<SalesRow>> Handle(SalesToday q, CancellationToken stop)
    {
        var today = DateTime.UtcNow.Date;
        return db.Database.SqlQuery<SalesRow>($"""
            SELECT "Status", count(*)::int AS "Orders", sum("Total") AS "Taka" FROM "Views" WHERE "PlacedAt" >= {today} GROUP BY "Status" ORDER BY "Status"
            """).ToListAsync(stop);
    }
}`,"Building SQL text with + and user input. The $\"\"\" form here turns {today} into a safe parameter.","User-এর লেখা + দিয়ে SQL বানানো। এখানকার $\"\"\" রূপ {today}-কে নিরাপদ parameter বানায়।","Why 'before this time' and not page 1, 2, 3?","'এই সময়ের আগে' কেন, page 1, 2, 3 নয় কেন?","Skip(20000) reads and throws away 20,000 rows. 'Before' uses the index and is always fast.","Skip(20000) ২০,০০০ row পড়ে ফেলে দেয়। 'Before' index ব্যবহার করে, সবসময় দ্রুত।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer(); place(t, (1, 2), (3, 2)); place(t, (2, 1)); time.sleep(1)\nfor o in call(\"GET\", \"/api/orders/v1\", t, show=False): print(f\"  {o['items']:36} {o['total']:>5} taka\")\nsql(\"orders\", \"explain select * from \\\"Views\\\" where \\\"CustomerId\\\" = $$x$$ and \\\"PlacedAt\\\" < now() order by \\\"PlacedAt\\\" desc limit 20\", show=\"explain (does it use the index?)\")"}],
["gRPC: ask the Menu for the real price · gRPC: Menu-কে আসল দাম জিজ্ঞেস","Between services we use gRPC: a small contract file, fast bytes, and C# code made for both sides. The deadline is important. If the Menu is dead, we want an answer in 3 seconds, not in 100.","Service-দের মধ্যে gRPC: ছোট একটি contract file, দ্রুত byte, দুই পাশের C# code নিজে তৈরি। Deadline জরুরি। Menu মরে গেলে উত্তর চাই ৩ সেকেন্ডে, ১০০ সেকেন্ডে নয়।","A short phone call between two offices, with fixed questions on a form.","দুই অফিসের ছোট phone call, form-এ প্রশ্ন ঠিক করা।",r`// === src/Menu.Api/Protos/prices.proto
syntax = "proto3";
option csharp_namespace = "Food.Prices";
package prices;

service Prices { rpc Get (PriceRequest) returns (PriceReply); }

message PriceRequest { repeated int32 dish_ids = 1; }
message PriceReply { repeated Dish dishes = 1; }
message Dish { int32 id = 1; string name = 2; int64 poisha = 3; }     // money as a whole number: 100 poisha = 1 taka
// === src/Menu.Api/PriceService.cs
/// gRPC: the Orders service asks for the real price. It never trusts a price from the browser.
public class PriceService(MenuDb db) : Prices.Prices.PricesBase
{
    public override async Task<PriceReply> Get(PriceRequest request, ServerCallContext context)
    {
        var ids = request.DishIds.ToList();
        var dishes = await db.Dishes.Where(d => ids.Contains(d.Id) && d.Available).ToListAsync(context.CancellationToken);
        return new PriceReply { Dishes = { dishes.Select(d => new Prices.Dish { Id = d.Id, Name = d.Name, Poisha = (long)(d.Price * 100) }) } };
    }
}
// === src/Orders.Api/Prices.cs
/// Our own small door to the Menu service. The tests put a fake one here.
public interface IPrices { Task<Dictionary<int, (string Name, Money Price)>> Get(IEnumerable<int> dishIds, CancellationToken stop); }

public class GrpcPrices(Prices.Prices.PricesClient client) : IPrices
{
    public async Task<Dictionary<int, (string Name, Money Price)>> Get(IEnumerable<int> dishIds, CancellationToken stop)
    {
        try
        {
            var reply = await client.GetAsync(new PriceRequest { DishIds = { dishIds.Distinct() } }, deadline: DateTime.UtcNow.AddSeconds(3), cancellationToken: stop);
            return reply.Dishes.ToDictionary(d => d.Id, d => (d.Name, new Money(d.Poisha / 100m)));
        }
        catch (RpcException e) when (e.StatusCode is StatusCode.Unavailable or StatusCode.DeadlineExceeded)
        {
            throw new NotNowException("The menu does not answer now. Please try again in a minute");
        }
    }
}`,"Using double for money in the contract. 0.1 + 0.2 is not 0.3 there. We send whole poisha.","Contract-এ টাকার জন্য double। সেখানে 0.1 + 0.2 = 0.3 হয় না। আমরা পুরো পয়সা পাঠাই।","Why the interface IPrices around it?","এর চারপাশে IPrices interface কেন?","The handler does not know gRPC, and a test can put a fake there. This is a port and an adapter.","Handler gRPC চেনে না, আর test-এ নকল বসানো যায়। এটিই port ও adapter।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer()\nplace(t, (1, 1)); time.sleep(6); print(\"one order, seen in the trace:\")\nfor a, e, s, n, _ in trace():\n    if s == \"menu\" or (s == \"orders\" and n in (\"PlaceOrder\", \"POST /v1/\")): print(f\"  {s:7} {n}\")\nsh(\"docker compose stop menu\", quiet=True); start = time.time()\ncall(\"POST\", \"/api/orders/v1\", t, new_order((1, 1)), str(uuid.uuid4()), show=\"the Menu service is dead\")\nprint(f\"  answered in under 10 s: {time.time() - start < 10}\"); sh(\"docker compose start menu\", quiet=True); time.sleep(5)", "note": ["If the menu is down, nobody can order. Is that right for you? Another way: keep a copy of the prices in Orders, updated by events. Then you live with prices that are a little old.", "Menu বন্ধ থাকলে কেউ order দিতে পারে না। আপনার জন্য কি তা ঠিক? অন্য উপায়: Orders-এ দামের কপি রাখুন, event দিয়ে update করুন। তখন একটু পুরনো দাম মেনে নিতে হয়।"]}],
  ],
  adv: [
["Domain events go to the outbox · Domain event যায় outbox-এ","The Order says 'I changed'. This interceptor runs inside every SaveChanges. It updates the read row and writes the messages for the other services in the outbox table. All in one transaction: everything is saved, or nothing.","Order বলে 'আমি বদলেছি'। এই interceptor প্রতিটি SaveChanges-এর ভিতরে চলে। Read row update করে, আর অন্য service-এর message outbox table-এ লেখে। সব এক transaction-এ: সব save, নয়তো কিছুই না।","The shop writes the sale and the delivery note on the same page of the book.","দোকানি বিক্রি ও delivery-র কথা খাতার একই পাতায় লেখে।",r`// === src/Orders.Api/Data/OrdersDb.cs
/// Runs inside every SaveChanges: the events of the domain become a read row and outbox messages, in the same transaction.
public class DomainEventsToOutbox : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(DbContextEventData data, InterceptionResult<int> result, CancellationToken stop = default)
    {
        var db = (OrdersDb)data.Context!;
        foreach (var e in db.ChangeTracker.Entries<Order>().SelectMany(x => x.Entity.TakeEvents()).ToList())
        {
            var o = e.Order;
            var view = await db.Views.FindAsync([o.Id], stop) ?? db.Views.Add(new OrderView
            {
                Id = o.Id, CustomerId = o.CustomerId, Total = o.Total.Taka, PlacedAt = o.ChangedAt,
                Items = string.Join(", ", o.Items.Select(i => $"{i.Quantity} x {i.Name}"))
            }).Entity;
            (view.Status, view.Reason, view.ChangedAt) = (o.Status.ToString(), e.Reason, o.ChangedAt);

            db.Publish(new OrderStatusChanged(o.Id, o.CustomerId, o.Status.ToString(), e.Reason));       // for the live screen
            switch (o.Status)
            {
                case OrderStatus.Placed: db.Publish(new OrderPlaced(o.Id, o.CustomerId, o.Total.Taka)); break;
                case OrderStatus.Paid: db.Publish(new OrderPaid(o.Id, [.. o.Items.Select(i => $"{i.Quantity} x {i.Name}")])); break;
                case OrderStatus.Cancelled: db.Publish(new OrderCancelled(o.Id, e.Reason ?? "", Refund: e.From == OrderStatus.Paid)); break;
            }
        }
        return result;
    }
}
// === src/Shared/Events.cs
// The only things the services share: small facts about what happened. Never entities, never logic.
public interface IEvent { static abstract string Key { get; } }

public record OrderPlaced(Guid OrderId, string CustomerId, decimal Total) : IEvent { public static string Key => "order.placed"; }
public record OrderPaid(Guid OrderId, string[] Items) : IEvent { public static string Key => "order.paid"; }
public record OrderCancelled(Guid OrderId, string Reason, bool Refund) : IEvent { public static string Key => "order.cancelled"; }
public record OrderStatusChanged(Guid OrderId, string CustomerId, string Status, string? Reason) : IEvent { public static string Key => "order.status"; }`,"Publishing to RabbitMQ from the handler, after SaveChanges. If the app dies between the two lines, the kitchen never hears about a paid order.","Handler থেকে SaveChanges-এর পর সরাসরি RabbitMQ-তে publish। দুই লাইনের মাঝে app মরলে টাকা দেওয়া order-এর কথা kitchen জানে না।","Domain event and integration event: the same?","Domain event আর integration event কি এক?","No. The first is inside the service and can hold the whole Order. The second goes out to the world: small, simple and hard to change later.","না। প্রথমটি service-এর ভিতরে, পুরো Order রাখতে পারে। দ্বিতীয়টি বাইরে যায়: ছোট, সরল, পরে বদলানো কঠিন।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer(); id = place(t, (1, 1)); until(t, id, \"Paid\"); time.sleep(1)\nsql(\"orders\", \"select \\\"Key\\\", \\\"SentAt\\\" is not null as sent, substring(\\\"Body\\\" from 51 for 75) as body from \\\"Outbox\\\" where \\\"Body\\\" like $$%\" + id + \"%$$ order by \\\"CreatedAt\\\"\", show=\"the outbox rows of one order\")"}],
["The outbox sender: many copies, no double work · Outbox sender: অনেক কপি, দুইবার কাজ নয়","A background service reads unsent rows and sends them with confirms. FOR UPDATE SKIP LOCKED is the trick: when two copies run, each one takes different rows. If RabbitMQ is away, the rows just wait.","একটি background service না-পাঠানো row পড়ে confirm সহ পাঠায়। কৌশল হলো FOR UPDATE SKIP LOCKED: দুই কপি চললে প্রত্যেকে আলাদা row নেয়। RabbitMQ না থাকলে row শুধু অপেক্ষা করে।","Two postmen at one box. Each takes a different bundle, nobody pulls at the same letter.","এক box-এ দুই postman। প্রত্যেকে আলাদা bundle নেয়, একই চিঠি নিয়ে টানাটানি নেই।",r`// === src/Shared/ServiceDb.cs
public class OutboxMessage
{
    public Guid Id { get; init; } = Guid.CreateVersion7();       // version 7 = sorted by time
    public required string Key { get; init; }
    public required string Body { get; init; }
    public string? TraceParent { get; init; }                    // so one trace goes through the whole system
    public DateTime CreatedAt { get; init; } = DateTime.UtcNow;
    public DateTime? SentAt { get; set; }
// ...
    /// Saved together with your data in one SaveChanges. The OutboxSender sends it a moment later.
    public void Publish<T>(T e) where T : IEvent =>
        Outbox.Add(new OutboxMessage { Key = T.Key, Body = JsonSerializer.Serialize(e, JsonSerializerOptions.Web), TraceParent = Activity.Current?.Id });
// === src/Shared/OutboxSender.cs
public class OutboxSender<TDb>(Rabbit rabbit, IServiceScopeFactory scopes, ILogger<OutboxSender<TDb>> log) : BackgroundService where TDb : ServiceDb
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        var connection = await rabbit.Connect(stop);
        await using var channel = await connection.CreateChannelAsync(new CreateChannelOptions(true, true), stop);     // publisher confirms
        using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(300));
        while (await timer.WaitForNextTickAsync(stop))
        {
            if (!channel.IsOpen)                                                    // the library reconnects by itself, we only wait
            {
                log.LogWarning("RabbitMQ is away. The messages stay safe in the outbox");
                await Task.Delay(TimeSpan.FromSeconds(3), stop);
                continue;
            }
            try { while (await SendSome(channel, stop) == 50) { } }                 // a full page? then there may be more
            catch (Exception e) when (e is not OperationCanceledException) { log.LogError(e, "Outbox failed, it tries again"); }
        }
    }

    async Task<int> SendSome(IChannel channel, CancellationToken stop)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<TDb>();
        await using var transaction = await db.Database.BeginTransactionAsync(stop);
        // SKIP LOCKED: two copies of this service never take the same row
        var rows = await db.Outbox.FromSql($"""SELECT * FROM "Outbox" WHERE "SentAt" IS NULL ORDER BY "CreatedAt" LIMIT 50 FOR UPDATE SKIP LOCKED""").ToListAsync(stop);
        foreach (var row in rows)
        {
            using var activity = Telemetry.Source.StartActivity("outbox " + row.Key, ActivityKind.Internal, row.TraceParent);
            var properties = new BasicProperties { MessageId = row.Id.ToString(), Type = row.Key, Persistent = true, ContentType = "application/json" };
            await channel.BasicPublishAsync(Rabbit.Exchange, row.Key, mandatory: false, properties, Encoding.UTF8.GetBytes(row.Body), stop);
            row.SentAt = DateTime.UtcNow;
        }
        await db.SaveChangesAsync(stop);
        await transaction.CommitAsync(stop);
        return rows.Count;
    }
}`,"Never deleting old rows. After a year the table is huge. Delete sent rows older than some days, at night.","পুরনো row কখনো না মোছা। এক বছর পর table বিশাল। কয়েক দিনের পুরনো পাঠানো row রাতে মুছুন।","300 ms waiting is too slow for me. What can I do?","৩০০ ms অপেক্ষা আমার জন্য বেশি। কী করব?","PostgreSQL can wake the sender with LISTEN/NOTIFY. Keep the timer too, as a safety net.","PostgreSQL LISTEN/NOTIFY দিয়ে sender-কে জাগাতে পারে। নিরাপত্তার জন্য timer-ও রাখুন।",{"lang": "csharp", "check": "from food import *\nsame()\nsh(\"docker compose up -d --no-recreate --scale orders=2 orders\", quiet=True); time.sleep(8)\nt = customer()\nfrom concurrent.futures import ThreadPoolExecutor\nwith ThreadPoolExecutor(5) as pool: ids = list(pool.map(lambda _: place(t, (1, 1)), range(12)))\nfor i in ids: until(t, i, \"Paid\")\ntime.sleep(1); print(\"12 orders, 2 copies of the Orders service\")\nsql(\"orders\", \"select \\\"Key\\\", count(*) as rows, count(\\\"SentAt\\\") as sent from \\\"Outbox\\\" where split_part(\\\"Body\\\", $$\\\"$$, 4) in (\" + \",\".join(f\"$${i}$$\" for i in ids) + \") group by 1 order by 1\", show=\"rows in the outbox\")\nsql(\"payments\", \"select count(*) as payments, count(distinct \\\"OrderId\\\") as orders from \\\"Payments\\\" where \\\"OrderId\\\" in (\" + \",\".join(f\"$${i}$$\" for i in ids) + \")\", show=\"money taken\")\nsh(\"docker compose up -d --no-recreate --scale orders=1 orders\", quiet=True)"}],
["The event consumer: inbox, retry, dead queue · Event consumer: inbox, retry, dead queue","This one class reads messages for every service. The inbox row, your data and your new events are saved together, so a second copy does nothing. A failed message waits and comes again, four times. After that it goes to the dead queue.","এই এক class সব service-এর হয়ে message পড়ে। Inbox row, আপনার data ও নতুন event একসঙ্গে save হয়, তাই দ্বিতীয় কপি কিছু করে না। ব্যর্থ message অপেক্ষা করে আবার আসে, চারবার। তারপর dead queue-তে যায়।","The clerk stamps each form. A form with a stamp is not worked on again. A form nobody can read goes to the boss.","কেরানি প্রতিটি form-এ সিল দেন। সিল থাকলে আবার কাজ হয় না। পড়া না গেলে boss-এর কাছে যায়।",r`// === src/Shared/EventConsumer.cs
public interface IEventHandler<T> where T : IEvent { Task Handle(T e, CancellationToken stop); }

/// Does the work of one message only once.
public interface IInbox { Task<bool> Once(Guid messageId, Func<Task> work, CancellationToken stop); }

public class DbInbox<TDb>(TDb db) : IInbox where TDb : ServiceDb
{
    public async Task<bool> Once(Guid messageId, Func<Task> work, CancellationToken stop)
    {
        if (await db.Inbox.AnyAsync(x => x.Id == messageId, stop)) return false;
        db.Inbox.Add(new InboxMessage { Id = messageId });       // the primary key stops a second worker
        await work();
        await db.SaveChangesAsync(stop);                         // inbox + your data + your new events: all or nothing
        return true;
// ...
        await channel.QueueDeclareAsync(queue, true, false, false, new Dictionary<string, object?>
        {
            ["x-queue-type"] = "quorum", ["x-delivery-limit"] = 4,                                       // then to the dead queue
            ["x-delayed-retry-type"] = "failed", ["x-delayed-retry-min"] = 1000, ["x-delayed-retry-max"] = 60_000,      // RabbitMQ 4.3+
            ["x-dead-letter-exchange"] = "", ["x-dead-letter-routing-key"] = queue + ".dead"
        }, cancellationToken: stop);
        foreach (var key in subscriptions.Handlers.Keys) await channel.QueueBindAsync(queue, Rabbit.Exchange, key, cancellationToken: stop);
        await channel.BasicQosAsync(0, 10, false, stop);

        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += async (_, m) =>
        {
            using var _s = log.BeginScope("{Event} {MessageId}", m.RoutingKey, m.BasicProperties.MessageId);
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                bool first = await scope.ServiceProvider.GetRequiredService<IInbox>()
                    .Once(Guid.Parse(m.BasicProperties.MessageId!), () => subscriptions.Handlers[m.RoutingKey](scope.ServiceProvider, m.Body, stop), stop);
                log.LogInformation("{Queue}: {Event} {Result}", queue, m.RoutingKey, first ? "done" : "seen before, skipped");
                await channel.BasicAckAsync(m.DeliveryTag, false, stop);
            }
            catch (Exception e) when (!stop.IsCancellationRequested)
            {
                bool hopeless = e is JsonException or FormatException;                                      // it will never work
                log.LogError(e, "{Queue}: {Event} failed", queue, m.RoutingKey);
                await channel.BasicRejectAsync(m.DeliveryTag, requeue: !hopeless, stop);                     // reject is counted, nack is not
            }
        };`,"BasicNack with requeue on RabbitMQ 4.3 or newer: it is not counted, so a bad message can turn forever. Use BasicReject.","RabbitMQ 4.3 বা নতুনে requeue সহ BasicNack: এটি গোনা হয় না, খারাপ message চিরকাল ঘুরতে পারে। BasicReject নিন।","Is the message in the dead queue lost?","Dead queue-র message কি হারিয়ে গেল?","No. Fix the bug, then move the messages back with the 'shovel' plugin or a small tool. The inbox makes this safe.","না। Bug ঠিক করুন, তারপর 'shovel' plugin বা ছোট tool দিয়ে message ফেরত পাঠান। Inbox থাকায় এটি নিরাপদ।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer(); id = place(t, (1, 1)); until(t, id, \"Paid\")\nmq = f\"docker compose exec -T rabbit rabbitmqadmin -u food -p {settings['RABBIT_PASSWORD']} publish message --exchange food --routing-key payment.done \"\nm = str(uuid.uuid4())\nsh(mq + f\"\"\"--payload '{{\"orderId\":\"{id}\"}}' --properties '{{\"message_id\":\"{m}\"}}'\"\"\", quiet=True)\nsh(mq + f\"\"\"--payload '{{\"orderId\":\"{id}\"}}' --properties '{{\"message_id\":\"{m}\"}}'\"\"\", quiet=True)\nsh(mq + f\"\"\"--payload 'not json' --properties '{{\"message_id\":\"{uuid.uuid4()}\"}}'\"\"\", quiet=True); time.sleep(2)\nprint(\"we send the same message twice, then a broken one:\")\nfor r in logs(\"orders\", \"payment.done\", n=3): print(\"  \", r[\"LogLevel\"], \"|\", r[\"Message\"])\nsh(\"docker compose exec -T rabbit rabbitmqctl list_queues name messages --silent | grep orders | sort\", \"rabbitmqctl list_queues name messages | grep orders\")\nsh(\"docker compose exec -T rabbit rabbitmqctl purge_queue orders.dead\", quiet=True)"}],
["Payments: a worker that meets a bad bank · Payments: খারাপ bank-এর সঙ্গে কাজ করা worker","This service has no website at all. It is a worker. The bank is another company: slow, sometimes down. AddStandardResilienceHandler tries again, has time limits, and stops calling a dead bank. The Idempotency-Key makes sure that a retry never takes the money twice.","এই service-এর কোনো website নেই। এটি worker। Bank অন্য company: ধীর, কখনো বন্ধ। AddStandardResilienceHandler আবার চেষ্টা করে, সময়সীমা রাখে, মরা bank-কে call করা থামায়। Idempotency-Key থাকায় retry-তে টাকা দুইবার কাটে না।","The line is busy: you call again. But you say 'it is still about payment 7', so nobody pays twice.","লাইন busy: আবার call করেন। তবে বলেন 'এটি payment 7-এর ব্যাপারেই', তাই দুইবার টাকা যায় না।",r`// === src/Payments.Worker/Program.cs
var builder = Host.CreateApplicationBuilder(args).AddTelemetry("payments");          // a worker: no web server at all
builder.Services.AddDatabase<PaymentsDb>(builder.Configuration);
builder.Services.AddHttpClient<Bank>(c => c.BaseAddress = new(builder.Configuration["Bank"]!))
    .AddStandardResilienceHandler();                                                  // retry, timeout and circuit breaker in one line
builder.Services.AddMessaging<PaymentsDb>("payments", on => on.On<OrderPlaced, TakeMoney>().On<OrderCancelled, GiveBack>());
var host = builder.Build();
await host.Migrate<PaymentsDb>();
host.Run();
// ...
    /// A typed HttpClient for the bank.
    public class Bank(HttpClient http)
    {
        public Task<string?> Charge(Guid order, decimal taka, CancellationToken stop) => Call("charge", order, taka, stop);
        public Task<string?> Refund(Guid order, decimal taka, CancellationToken stop) => Call("refund", order, taka, stop);

        async Task<string?> Call(string what, Guid order, decimal taka, CancellationToken stop)        // null = fine, else the reason
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, what) { Content = JsonContent.Create(new { taka }) };
            request.Headers.Add("Idempotency-Key", $"{what}-{order}");                                  // a retry never takes the money twice
            using var answer = await http.SendAsync(request, stop);
            if (answer.StatusCode == HttpStatusCode.PaymentRequired) return "The bank said no: not enough money";
            answer.EnsureSuccessStatusCode();                                                           // still down? the message comes back later
            return null;
// ...
    public class TakeMoney(PaymentsDb db, Bank bank) : IEventHandler<OrderPlaced>
    {
        public async Task Handle(OrderPlaced e, CancellationToken stop)
        {
            string? problem = await bank.Charge(e.OrderId, e.Total, stop);
            if (problem is not null) { db.Publish(new PaymentFailed(e.OrderId, problem)); return; }
            db.Payments.Add(new Payment { OrderId = e.OrderId, Amount = e.Total });
            db.Publish(new PaymentDone(e.OrderId));
        }
    }

    public class GiveBack(PaymentsDb db, Bank bank) : IEventHandler<OrderCancelled>
    {
        public async Task Handle(OrderCancelled e, CancellationToken stop)
        {
            // Look at our own table, not at e.Refund: the order can be cancelled while the bank was still working.
            var payment = await db.Payments.FindAsync([e.OrderId], stop);
            if (payment is not { Status: "Paid" }) return;
            await bank.Refund(e.OrderId, payment.Amount, stop);
            payment.Status = "Refunded";
            db.Publish(new PaymentRefunded(e.OrderId, payment.Amount));
        }
    }`,"Retrying a POST without an idempotency key. The first call may have worked and only the answer was lost.","Idempotency key ছাড়া POST retry করা। প্রথম call হয়তো কাজ করেছে, শুধু উত্তর হারিয়েছে।","402 (not enough money): should we try again?","402 (টাকা নেই): আবার চেষ্টা করব?","No. That is an answer, not a failure. We tell the order, and it is cancelled. 503 is a failure, so we try again.","না। এটি উত্তর, ব্যর্থতা নয়। Order-কে জানাই, সেটি cancel হয়। 503 ব্যর্থতা, তাই আবার চেষ্টা।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer()\nok = [place(t, (1, 1)) for _ in range(3)]; big = place(t, (4, 1))\nfor i in ok: until(t, i, \"Paid\")\nprint(\"3 normal orders (every third call to the bank fails):\", *[status(t, i)[\"status\"] for i in ok])\ns = until(t, big, \"Cancelled\"); print(f\"a 7,000 taka order: {s['status']} - {s['reason']}\")\ncall(\"POST\", f\"/api/orders/v1/{ok[0]}/cancel\", t, {}, show=\"the customer changes his mind\"); time.sleep(4)\nsql(\"payments\", \"select \\\"Amount\\\", \\\"Status\\\" from \\\"Payments\\\" where \\\"OrderId\\\" in (\" + \",\".join(f\"$${i}$$\" for i in ok) + \") order by \\\"Status\\\"\", show=\"the payments\")"}],
["The saga: a long story with a safe end · Saga: লম্বা গল্প, নিরাপদ শেষ","No transaction can cover five services. So the order takes one step for each event, and every step has a way back. Cancelled after payment? Then a refund. The kitchen is silent? A timer cancels the order. The money came after the cancel? Give it back too.","পাঁচ service জুড়ে transaction হয় না। তাই প্রতিটি event-এ order এক ধাপ এগোয়, আর প্রতি ধাপে ফেরার পথ আছে। Payment-এর পর cancel? তাহলে refund। Kitchen চুপ? Timer order cancel করে। Cancel-এর পরে টাকা এলো? সেটিও ফেরত।","You plan a wedding. If the hall cancels, you call the cook, the band and the car. Nobody can press one 'undo' button.","বিয়ের আয়োজন। Hall বাতিল হলে বাবুর্চি, band, গাড়ি সবাইকে ফোন করেন। এক 'undo' button নেই।",r`// === src/Orders.Api/Saga.cs
/// The saga: other services tell what happened, the order takes its next step.
public class OrderSaga(OrdersDb db, TimeProvider clock, ILogger<OrderSaga> log) :
    IEventHandler<PaymentDone>, IEventHandler<PaymentFailed>, IEventHandler<KitchenAccepted>, IEventHandler<KitchenRejected>, IEventHandler<KitchenReady>
{
    public async Task Handle(PaymentDone e, CancellationToken stop)
    {
        await Step(e.OrderId, (o, now) => o.Pay(now), stop);
        if ((await db.Orders.FindAsync([e.OrderId], stop))!.Status == OrderStatus.Cancelled)
            db.Publish(new OrderCancelled(e.OrderId, "Cancelled while the bank was working", Refund: true));      // the money came too late: give it back
    }
    public Task Handle(PaymentFailed e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.Cancel(e.Reason, now), stop);
    public Task Handle(KitchenAccepted e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.StartCooking(now), stop);
    public Task Handle(KitchenRejected e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.Cancel(e.Reason, now), stop);
    public Task Handle(KitchenReady e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.FinishCooking(now), stop);

    async Task Step(Guid id, Action<Order, DateTime> next, CancellationToken stop)
    {
        var order = await db.Orders.SingleAsync(o => o.Id == id, stop);
        if (order.Status == OrderStatus.Cancelled) { log.LogInformation("Order {Id} is cancelled, the late message is ignored", id); return; }
        next(order, clock.GetUtcNow().UtcDateTime);
        // no SaveChanges here: the inbox saves everything together
    }
}

/// Nobody in the kitchen answers? After some minutes the order is cancelled and the money goes back.
public class KitchenTimeout(IServiceScopeFactory scopes, IConfiguration config, TimeProvider clock, ILogger<KitchenTimeout> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        var limit = TimeSpan.FromSeconds(config.GetValue("KitchenTimeoutSeconds", 600));
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(2));
        while (await timer.WaitForNextTickAsync(stop))
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                var old = clock.GetUtcNow().UtcDateTime - limit;
                var ids = await scope.ServiceProvider.GetRequiredService<OrdersDb>().Orders.Where(o => o.Status == OrderStatus.Paid && o.ChangedAt < old).Select(o => o.Id).Take(50).ToListAsync(stop);
                foreach (var id in ids) await scope.ServiceProvider.GetRequiredService<Sender>().Send(new CancelOrder(id, null, "The kitchen did not answer"), stop);
            }`,"Thinking only of the good way. Half of a saga is the way back.","শুধু ভালো পথ ভাবা। Saga-র অর্ধেকই ফেরার পথ।","Orchestration or choreography?","Orchestration নাকি choreography?","Choreography: everybody reacts to events. Orchestration: one place decides. We are in the middle: the order keeps the state and the timer, the others only react.","Choreography: সবাই event-এ সাড়া দেয়। Orchestration: এক জায়গা সিদ্ধান্ত নেয়। আমরা মাঝামাঝি: order অবস্থা ও timer রাখে, অন্যরা শুধু সাড়া দেয়।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer(); id = place(t, (1, 1)); print(\"paid:   \", until(t, id, \"Paid\")[\"status\"])\nprint(\"... nobody in the kitchen answers for 25 seconds ...\"); s = until(t, id, \"Cancelled\", 60); print(\"after:  \", s[\"status\"], \"-\", s[\"reason\"]); time.sleep(3)\nsql(\"payments\", \"select \\\"Amount\\\", \\\"Status\\\" from \\\"Payments\\\" where \\\"OrderId\\\" = $$\" + id + \"$$\", show=\"the money\")\nfast = place(t, (1, 1)); call(\"POST\", f\"/api/orders/v1/{fast}/cancel\", t, {}, show=\"cancelled at once, the bank may still be working\"); time.sleep(5)\nprint(\"money kept for it:\", sh(f\"docker compose exec -T db psql -U food payments -tAc \\\"select count(*) from \\\\\\\"Payments\\\\\\\" where \\\\\\\"OrderId\\\\\\\"='{fast}' and \\\\\\\"Status\\\\\\\"='Paid'\\\"\", quiet=True))"}],
["Kitchen: its own words, its own data · Kitchen: নিজের শব্দ, নিজের data","The kitchen has a Ticket, not an Order. It never asks the Orders service for data. If Orders is down, the cook can still work. Also note: messages can overtake each other, so the kitchen remembers a cancel that came too early.","Kitchen-এর আছে Ticket, Order নয়। সে Orders service-এর কাছে data চায় না। Orders বন্ধ থাকলেও বাবুর্চি কাজ করতে পারে। খেয়াল করুন: message একে অন্যকে পেরিয়ে যেতে পারে, তাই আগেভাগে আসা cancel-ও kitchen মনে রাখে।","The cook's paper says '2 Kacchi, table 4'. It does not say who pays.","বাবুর্চির কাগজে লেখা '2 Kacchi, table 4'। কে টাকা দেবে তা লেখা নেই।",r`// === src/Kitchen.Api/Program.cs
var tickets = app.MapGroup("/tickets").RequireAuthorization("kitchen");
tickets.MapGet("/", (KitchenDb db) => db.Tickets.AsNoTracking().Where(t => t.Status == "New" || t.Status == "Cooking").OrderBy(t => t.CreatedAt).ToListAsync());
tickets.MapPost("/{id:guid}/accept", (Guid id, KitchenDb db) => Move(db, id, "New", "Cooking", new KitchenAccepted(id)));
tickets.MapPost("/{id:guid}/ready", (Guid id, KitchenDb db) => Move(db, id, "Cooking", "Ready", new KitchenReady(id)));
tickets.MapPost("/{id:guid}/reject", (Guid id, Reject body, KitchenDb db) => Move(db, id, "New", "Rejected", new KitchenRejected(id, body.Reason)));
app.Run();

static async Task<IResult> Move<T>(KitchenDb db, Guid id, string from, string to, T e) where T : IEvent
{
    if (await db.Tickets.FindAsync(id) is not { } ticket) return Results.NotFound();
    if (ticket.Status != from) throw new RuleException($"This ticket is {ticket.Status}");
    ticket.Status = to;
    db.Publish(e);
    await db.SaveChangesAsync();
    return Results.NoContent();
// ...
    /// The kitchen has its own small idea of an order: what to cook. No price, no address.
    public class Ticket { public Guid Id { get; init; } public string[] Items { get; init; } = []; [ConcurrencyCheck] public string Status { get; set; } = "New"; public DateTime CreatedAt { get; init; } = DateTime.UtcNow; }
// ...
    public class NewTicket(KitchenDb db) : IEventHandler<OrderPaid>
    {
        public async Task Handle(OrderPaid e, CancellationToken stop)
        {
            if (await db.Tickets.FindAsync([e.OrderId], stop) is not null) return;
            db.Tickets.Add(new Ticket { Id = e.OrderId, Items = e.Items });
            db.Publish(new KitchenTicketChanged(e.OrderId, "New"));                       // only now the kitchen screen should look
        }
    }

    public class DropTicket(KitchenDb db) : IEventHandler<OrderCancelled>
    {
        public async Task Handle(OrderCancelled e, CancellationToken stop)
        {
            // Messages can overtake each other. If "cancelled" comes before "paid", we remember it here.
            if (await db.Tickets.FindAsync([e.OrderId], stop) is { } t) t.Status = "Cancelled";
            else db.Tickets.Add(new Ticket { Id = e.OrderId, Status = "Cancelled" });
            db.Publish(new KitchenTicketChanged(e.OrderId, "Cancelled"));
        }
    }`,"A shared 'Models' package with one big Order class for all services. Every change then touches everybody.","সব service-এর জন্য বড় এক Order class-এর shared 'Models' package। তখন প্রতিটি বদল সবাইকে ছোঁয়।","Two cooks press 'Cook' at the same moment. What happens?","দুই বাবুর্চি একসঙ্গে 'Cook' চাপলে?","[ConcurrencyCheck] on Status: the first one wins, the second gets a 409.","Status-এ [ConcurrencyCheck]: প্রথমজন জেতে, দ্বিতীয়জন 409 পায়।",{"lang": "csharp", "check": "from food import *\nsame(); t, k = customer(), cook(); id = place(t, (1, 2), (3, 1)); until(t, id, \"Paid\"); time.sleep(2)\nmine = [x for x in call(\"GET\", \"/api/kitchen/tickets\", k, show=False) if x[\"id\"] == id][0]; print(\"the ticket:\", json.dumps({a: mine[a] for a in (\"items\", \"status\")}))\nshort = lambda p: p.replace(id, \"{id}\")\ndef step(what, body={}):\n    out = subprocess.run([\"curl\", \"-s\", \"-w\", \"%{http_code}\", \"-X\", \"POST\", f\"{api}/api/kitchen/tickets/{id}/{what}\", \"-H\", f\"Authorization: Bearer {k}\", \"-H\", \"Content-Type: application/json\", \"-d\", json.dumps(body)], env=env, capture_output=True, text=True).stdout\n    return out[-3:]\nprint(\"ready before cooking:\", step(\"ready\")); print(\"two cooks press Cook together:\", end=\" \")\nfrom concurrent.futures import ThreadPoolExecutor\nwith ThreadPoolExecutor(2) as pool: print(*sorted(pool.map(lambda _: step(\"accept\"), range(2))))\nprint(\"ready:\", step(\"ready\")); print(\"the customer sees:\", until(t, id, \"Ready\")[\"status\"])"}],
["Live service: from RabbitMQ to the phone · Live service: RabbitMQ থেকে phone-এ","This service is a bridge. It hears events from RabbitMQ and speaks to screens with SignalR. The customer id comes from the token, so each person hears only his own orders. Redis lets you run many copies.","এই service একটি সেতু। RabbitMQ থেকে event শোনে, SignalR দিয়ে screen-এ বলে। Customer id আসে token থেকে, তাই প্রত্যেকে শুধু নিজের order শোনে। Redis থাকায় অনেক কপি চালানো যায়।","The school office gets a letter, then speaks into the microphone of only your classroom.","School office চিঠি পায়, তারপর শুধু আপনার class-এর মাইকে বলে।",r`// === src/Live.Api/Program.cs
using Food.Live;
using Food.Shared;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

var builder = WebApplication.CreateBuilder(args).AddDefaults("live");
var signalr = builder.Services.AddSignalR();
if (builder.Configuration.GetConnectionString("Redis") is { Length: > 0 } redis) signalr.AddStackExchangeRedis(redis);        // many copies of this service
builder.Services.AddSingleton<IUserIdProvider, SubAsUser>();
builder.Services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, o => o.Events = new JwtBearerEvents
{
    OnMessageReceived = c => { if (c.Request.Path.StartsWithSegments("/live")) c.Token = c.Request.Query["access_token"].FirstOrDefault() ?? c.Token; return Task.CompletedTask; }
});
builder.Services.AddListener("live", on => on.On<OrderStatusChanged, TellTheCustomer>().On<KitchenTicketChanged, TellTheKitchen>());
var app = builder.Build().UseDefaults();
app.MapHub<LiveHub>("/live");
app.Run();

namespace Food.Live
{
    public interface ILiveClient { Task OrderChanged(Guid orderId, string status, string? reason); }

    [Authorize]
    public class LiveHub : Hub<ILiveClient>
    {
        public override async Task OnConnectedAsync() { if (Context.User!.IsInRole("kitchen")) await Groups.AddToGroupAsync(Context.ConnectionId, "kitchen"); }
    }

    public class SubAsUser : IUserIdProvider { public string? GetUserId(HubConnectionContext c) => c.User.FindFirst("sub")?.Value; }

    /// RabbitMQ in, SignalR out: the bridge between the servers and the screen.
    public class TellTheCustomer(IHubContext<LiveHub, ILiveClient> hub) : IEventHandler<OrderStatusChanged>
    {
        public Task Handle(OrderStatusChanged e, CancellationToken stop) => hub.Clients.User(e.CustomerId).OrderChanged(e.OrderId, e.Status, e.Reason);
    }

    public class TellTheKitchen(IHubContext<LiveHub, ILiveClient> hub) : IEventHandler<KitchenTicketChanged>
    {
        public Task Handle(KitchenTicketChanged e, CancellationToken stop) => hub.Clients.Group("kitchen").OrderChanged(e.OrderId, e.Status, null);
    }
}`,"Sending the news before the other service has saved its data. Our kitchen screen came too early and showed nothing. Now the kitchen itself says when its ticket is ready to be read.","অন্য service data save করার আগেই খবর পাঠানো। আমাদের kitchen screen আগে এসে কিছু দেখায়নি। এখন kitchen নিজেই বলে কখন ticket পড়া যাবে।","Why is SignalR not inside the Orders service?","SignalR Orders service-এর ভিতরে নেই কেন?","Thousands of open lines have other needs than saving orders. And you can restart Orders without closing the lines.","হাজার খোলা line-এর চাহিদা order save করার মতো নয়। আর line না কেটেই Orders restart করা যায়।",{"lang": "csharp", "check": "from food import *\nsame()\nout = sh(\"KITCHEN_PASSWORD=\" + settings[\"KITCHEN_PASSWORD\"] + \" dotnet run demo.cs\", quiet=True)\nprint(\"the SignalR client in demo.cs heard:\"); print(\"\\n\".join(l for l in out.splitlines() if \"live on the phone\" in l))"}],
["The website with Blazor · Blazor দিয়ে website","Blazor lets you write the page in C#. This one page is the shop and the kitchen screen. It talks only to the gateway. The key for the order is made once and changes only after success, so a second click is harmless.","Blazor-এ page C#-এ লেখা যায়। এই এক page-ই দোকান ও kitchen screen। সে শুধু gateway-র সঙ্গে কথা বলে। Order-এর key একবার তৈরি হয়, সফল হলে তবেই বদলায়, তাই দ্বিতীয় click-এ ক্ষতি নেই।","The shop window. Behind it are many rooms, but the guest sees one window.","দোকানের জানালা। পিছনে অনেক ঘর, মেহমান দেখে একটি জানালা।",r`<!-- === src/Web/Components/Home.razor -->
    else if (Session.Token.Role == "customer")
    {
        <section>
            <h2>Menu</h2>
            @foreach (var dish in menu)
            {
                <div class="row" @key="dish.Id">
                    <span>@dish.Name</span><b>@dish.Price.ToString("0") tk</b>
                    <input type="number" min="0" max="20" value="@Count(dish.Id)" aria-label="@($"How many {dish.Name}")" @onchange="e => cart[dish.Id] = int.TryParse(e.Value?.ToString(), out var n) ? n : 0" />
                </div>
            }
<!-- ... -->
@code {
    string email = "", password = "", street = "", area = "", phone = "";
    string? message; bool busy;
    List<Dish> menu = []; List<OrderView> orders = []; List<Ticket> tickets = [];
    readonly Dictionary<int, int> cart = [];
    Guid key = Guid.NewGuid();                                     // the same key until the order is really placed
    HubConnection? live;

    int Count(int dish) => cart.GetValueOrDefault(dish);

    Task Enter(bool isNew) => Try(async () =>
    {
        await Api.Enter(isNew, email, password);
        menu = await Api.Menu();
        await Load();
        live = new HubConnectionBuilder().WithUrl(Api.LiveUrl, o => o.AccessTokenProvider = () => Task.FromResult<string?>(Session.Token!.AccessToken)).WithAutomaticReconnect().Build();
        live.On<Guid, string, string?>("OrderChanged", (_, _, _) => InvokeAsync(async () => { await Load(); StateHasChanged(); }));
        live.Reconnected += _ => InvokeAsync(async () => { await Load(); StateHasChanged(); });      // what did I miss?
        await live.StartAsync();
    });

    Task PlaceOrder() => Try(async () =>
    {
        await Api.Order(key, street, area, phone, cart.Where(c => c.Value > 0).Select(c => (c.Key, c.Value)));
        key = Guid.NewGuid(); cart.Clear();
        await Load();
    });

    Task Do(string path, object? body = null) => Try(async () => { await Api.Post(path, body); await Load(); });

    async Task Load()
    {
        if (Session.Token!.Role == "customer") orders = await Api.Orders(); else tickets = await Api.Tickets();
    }

    async Task Try(Func<Task> work)
    {
        (busy, message) = (true, null);
        try { await work(); } catch (Exception e) when (e is InvalidOperationException or HttpRequestException) { message = e.Message; }
        busy = false;
    }

    public async ValueTask DisposeAsync() { if (live is not null) await live.DisposeAsync(); }
}`,"Loading the list only once. After a break in the line the page would show old data, so we load again on 'Reconnected'.","List একবারই load করা। লাইন কেটে গেলে page পুরনো data দেখাত, তাই 'Reconnected'-এ আবার load করি।","I know React or Angular. Can I use that here?","আমি React বা Angular জানি। এখানে চলবে?","Yes. The gateway speaks plain HTTP and SignalR. Only add your site's address under Sites in the gateway settings.","হ্যাঁ। Gateway সাধারণ HTTP ও SignalR বোঝে। শুধু gateway settings-এর Sites-এ আপনার site-এর address দিন।",{"lang": "razor", "check": "from food import *\nsame()\njs = \"\"\"import { chromium } from \"@playwright/test\";\nconst b = await chromium.launch({ executablePath: process.env.CH });\nconst open = async (w) => { const p = await (await b.newContext({ viewport: { width: w, height: 640 } })).newPage(); await p.goto(\"http://localhost:8090\"); return p; };\nconst c = await open(430), k = await open(430), say = (t) => console.log(t);\nconst login = async (p, mail, pass, button) => { await p.getByLabel(\"Email\").fill(mail); await p.getByLabel(\"Password\").fill(pass); await p.getByText(button).click(); };\nawait login(c, \"rahim\" + Date.now() + \"@mail.com\", \"biryani-123\", \"New account\"); await login(k, \"kitchen@food.local\", process.env.KP, \"Log in\");\nawait k.getByRole(\"heading\", { name: /Kitchen/ }).waitFor();\nfor (const [l, v] of [[\"How many Kacchi Biryani\", \"3\"], [\"Street\", \"Road 5\"], [\"Area\", \"Dhanmondi\"], [\"Phone\", \"01711000000\"]]) await c.getByLabel(l).fill(v);\nawait c.getByRole(\"button\", { name: /^Order/ }).click(); say(\"customer: pressed Order\");\nconst row = k.locator(\".row\", { hasText: \"3 x Kacchi\" }).last(); await row.waitFor(); say(\"kitchen:  the ticket came by itself\");\nawait row.getByRole(\"button\", { name: \"Cook\" }).click(); await c.locator(\".status.Cooking\").waitFor(); say(\"customer: sees Cooking, without a refresh\");\nawait c.locator(\"section\").last().scrollIntoViewIfNeeded(); await c.screenshot({ path: process.env.PNG });\nawait row.getByRole(\"button\", { name: \"Ready\" }).click(); await c.locator(\".status.Ready\").waitFor(); say(\"customer: sees Ready\");\nawait b.close();\"\"\"\nsite = pathlib.Path(__file__).resolve() if False else root.parent.parent\nf = site / \"_ui.mjs\"; f.write_text(js)\ntry: r = subprocess.run([\"node\", str(f)], cwd=site, env={**env, \"CH\": os.environ.get(\"CH\", \"/opt/pw-browsers/chromium\"), \"KP\": settings[\"KITCHEN_PASSWORD\"], \"PNG\": \"/tmp/shop.png\"}, capture_output=True, text=True)\nfinally: f.unlink()\nif r.returncode: raise SystemExit(r.stdout + r.stderr)\nprint(r.stdout.strip())\nfrom PIL import Image\nImage.open(\"/tmp/shop.png\").save(os.environ[\"CHART\"], \"WEBP\", quality=85)"}],
["The gateway: one door for everybody · Gateway: সবার জন্য এক দরজা","YARP is a gateway from Microsoft. The routes are only settings. At the door we check the login, count requests, and add safety headers. The services behind have no open port at all.","YARP হলো Microsoft-এর gateway। Route শুধু settings। দরজায় login check হয়, request গোনা হয়, safety header যোগ হয়। পিছনের service-এর কোনো খোলা port নেই।","One guard at the building gate instead of a guard at each flat.","প্রতি flat-এ দারোয়ান নয়, building-এর গেটে একজন।",r`// === src/Gateway/Program.cs
var builder = WebApplication.CreateBuilder(args).AddDefaults("gateway");
builder.Services.AddReverseProxy().LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(builder.Configuration.GetSection("Sites").Get<string[]>() ?? []).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    static string Who(HttpContext c) => c.User.Identity?.Name ?? c.Connection.RemoteIpAddress?.ToString() ?? "?";
    o.AddPolicy("normal", c => RateLimitPartition.GetTokenBucketLimiter(Who(c), _ => new() { TokenLimit = 60, TokensPerPeriod = 20, ReplenishmentPeriod = TimeSpan.FromSeconds(1) }));
    o.AddPolicy("login", c => RateLimitPartition.GetFixedWindowLimiter(Who(c), _ => new() { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));      // slows down password guessing
});

var app = builder.Build();
app.UseCors();
app.UseDefaults();
app.UseRateLimiter();
app.Use((http, next) => { http.Response.Headers.XContentTypeOptions = "nosniff"; http.Response.Headers.XFrameOptions = "DENY"; return next(); });
app.MapReverseProxy();
app.Run();
// === src/Gateway/appsettings.json
    "Routes": {
      "users":   { "ClusterId": "users",   "RateLimiterPolicy": "login",  "Match": { "Path": "/api/users/{**rest}" },   "Transforms": [ { "PathRemovePrefix": "/api/users" } ] },
      "menu":    { "ClusterId": "menu",    "RateLimiterPolicy": "normal", "Match": { "Path": "/api/menu/{**rest}" },    "Transforms": [ { "PathRemovePrefix": "/api/menu" } ] },
      "orders":  { "ClusterId": "orders",  "RateLimiterPolicy": "normal", "Match": { "Path": "/api/orders/{**rest}" },  "Transforms": [ { "PathRemovePrefix": "/api/orders" } ], "AuthorizationPolicy": "default" },`,"Checking the login only at the gateway. If somebody gets inside the network, all doors are open. Each service checks the token again.","শুধু gateway-তে login check। কেউ network-এর ভিতরে ঢুকলে সব দরজা খোলা। প্রতিটি service token আবার check করে।","Should the gateway join data from many services?","Gateway কি অনেক service-এর data জোড়া দেবে?","Keep it thin. If a page needs that, make a small 'backend for frontend' service.","Gateway পাতলা রাখুন। কোনো page-এ লাগলে ছোট 'backend for frontend' service বানান।",{"lang": "csharp", "check": "from food import *\nsame()\nprint(\"150 menu requests as fast as possible (limit: 60 at once, then 20 each second):\")\nprint(sh(\"seq 150 | xargs -P 30 -I@ curl -s -o /dev/null -w '%{http_code}\\\\n' \" + api + \"/api/menu | sort | uniq -c | awk '{print \\\"  \\\" $2 (($2 == 429) ? \\\" too many\\\" : \\\" ok\\\")}'\", quiet=True))\nprint(\"password guessing:\"); print(sh(\"for i in $(seq 14); do curl -s -o /dev/null -w '%{http_code} ' \" + api + \"/api/users/login -H 'Content-Type: application/json' -d '{\\\"email\\\":\\\"a@b.c\\\",\\\"password\\\":\\\"guess'$i'\\\"}'; done\", quiet=True))\nprint(\"headers:\"); print(sh(\"curl -si \" + api + \"/api/menu | grep -iE '^x-(content|frame)' | tr -d '\\\\r' | sort\", quiet=True)); time.sleep(61)"}],
  ],
  job: [
["One line gives a service everything · এক লাইনে service সব পায়","Logs, traces, health checks, login, and errors in one shape: every service needs them. We write them once in Shared and call AddDefaults. A new service is ready for real work on its first day.","Log, trace, health check, login, এক রকম error: সব service-এ লাগে। Shared-এ একবার লিখে AddDefaults ডাকি। নতুন service প্রথম দিনই আসল কাজের জন্য তৈরি।","Every new flat in the building already has water, light and a fire alarm.","Building-এর প্রতিটি নতুন flat-এ পানি, আলো ও fire alarm আগে থেকেই আছে।",r`// === src/Shared/Defaults.cs
/// Everything that every service needs, written once.
public static class Defaults
{
    /// Logs, traces, metrics: for web services and workers.
    public static T AddTelemetry<T>(this T builder, string service) where T : IHostApplicationBuilder
    {
        builder.Logging.ClearProviders().AddJsonConsole(o => o.IncludeScopes = true);
        var telemetry = builder.Services.AddOpenTelemetry().ConfigureResource(r => r.AddService(service))
            .WithTracing(t => t.AddSource("Food", "RabbitMQ.Client.*").AddNpgsql().AddHttpClientInstrumentation()
                .AddAspNetCoreInstrumentation(o => o.Filter = c => !c.Request.Path.StartsWithSegments("/health")))
            .WithMetrics(m => m.AddMeter("Food").AddAspNetCoreInstrumentation().AddHttpClientInstrumentation().AddMeter("System.Runtime"));
        if (builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"] is { Length: > 0 })
            telemetry.WithTracing(t => t.AddOtlpExporter()).WithMetrics(m => m.AddOtlpExporter());
        return builder;
// ...
    public static WebApplication UseDefaults(this WebApplication app)
    {
        app.UseExceptionHandler();
        app.UseStatusCodePages();
        app.Use(async (http, next) =>                                       // a small middleware: the user can tell us this number
        {
            http.Response.Headers["X-Trace-Id"] = Activity.Current?.TraceId.ToString();
            await next();
        });
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });                          // is the program alive?
        app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });      // can it take work?
        return app;
    }

    class ErrorHandler(IProblemDetailsService problems, ILogger<ErrorHandler> log) : IExceptionHandler
    {
        public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception error, CancellationToken stop)
        {
            (int status, string title) = error switch
            {
                RuleException => (409, error.Message),
                NotNowException => (503, error.Message),
                BadHttpRequestException => (400, "The request is not valid"),
                DbUpdateConcurrencyException => (409, "Somebody changed it at the same moment. Load it again"),
                _ => (500, "Something went wrong on our side")               // never show the real error to the world
            };
            if (status == 500) log.LogError(error, "Unexpected error");
            http.Response.StatusCode = status;
            return await problems.TryWriteAsync(new() { HttpContext = http, ProblemDetails = new ProblemDetails { Status = status, Title = title } });
        }
    }
}`,"Putting business code in Shared. Then all services are tied together again. Only technical things belong there.","Shared-এ business code রাখা। তখন সব service আবার বাঁধা পড়ে। সেখানে শুধু technical জিনিস।","Live and ready: why two health checks?","Live আর ready: দুটি health check কেন?","Live no = restart the program. Ready no = the database is away, so send no users now. A restart would not help.","Live না হলে program restart। Ready না হলে database নেই, এখন user পাঠাবেন না। Restart-এ লাভ নেই।",{"lang": "csharp", "check": "from food import *\nsame()\ndef health(what): return sh(f\"docker compose exec -T gateway wget -qO- http://users:8080/health/{what} 2>&1 | head -1\", quiet=True) or \"no answer\"\nprint(\"live:\", health(\"live\"), \"| ready:\", health(\"ready\"))\nsh(\"docker compose pause db\", quiet=True)\ntry: print(\"the database is frozen -> live:\", health(\"live\"), \"| ready:\", (sh(\"timeout 25 docker compose exec -T gateway wget -T 20 -qO- http://users:8080/health/ready 2>&1 | head -1 || true\", quiet=True) or \"no answer\"))\nfinally: sh(\"docker compose unpause db\", quiet=True); time.sleep(3)\nprint(\"\\nan error in the standard shape:\"); print(sh(\"curl -s \" + api + \"/api/users/login -H 'Content-Type: application/json' -d '{\\\"email\\\":\\\"a@b.c\\\",\\\"password\\\":\\\"wrong\\\"}' | sed -E 's/[0-9a-f]{32}/.../; s/-[0-9a-f]{16}-/-...-/'\", quiet=True))\nt = customer(); id = place(t, (1, 1)); time.sleep(2); row = logs(\"orders\", \"PlaceOrder took\", n=1)[0]\nprint(\"\\none log line (JSON, so a tool can search it):\"); print(json.dumps({\"LogLevel\": row[\"LogLevel\"], \"Category\": row[\"Category\"], \"Message\": re.sub(r\"\\d+ ms\", \"... ms\", row[\"Message\"])}))"}],
["Follow one order through six services · এক order-এর পথ ছয় service-এ","Something was slow. Where? A trace shows the whole way of one order, with times. The number travels in the HTTP header, sits in the outbox row, and goes on in the RabbitMQ message. So the trace does not break.","কিছু একটা ধীর। কোথায়? Trace এক order-এর পুরো পথ সময়সহ দেখায়। নম্বরটি HTTP header-এ চলে, outbox row-তে থাকে, RabbitMQ message-এ এগোয়। তাই trace ছেঁড়ে না।","A parcel with one tracking number. You see every office it passed.","এক tracking number-এর parcel। কোন কোন অফিস পেরোল সব দেখা যায়।",r`// === src/Shared/Defaults.cs
    /// Logs, traces, metrics: for web services and workers.
    public static T AddTelemetry<T>(this T builder, string service) where T : IHostApplicationBuilder
    {
        builder.Logging.ClearProviders().AddJsonConsole(o => o.IncludeScopes = true);
        var telemetry = builder.Services.AddOpenTelemetry().ConfigureResource(r => r.AddService(service))
            .WithTracing(t => t.AddSource("Food", "RabbitMQ.Client.*").AddNpgsql().AddHttpClientInstrumentation()
                .AddAspNetCoreInstrumentation(o => o.Filter = c => !c.Request.Path.StartsWithSegments("/health")))
            .WithMetrics(m => m.AddMeter("Food").AddAspNetCoreInstrumentation().AddHttpClientInstrumentation().AddMeter("System.Runtime"));
        if (builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"] is { Length: > 0 })
            telemetry.WithTracing(t => t.AddOtlpExporter()).WithMetrics(m => m.AddOtlpExporter());
        return builder;
// === src/Shared/ServiceDb.cs
    public string? TraceParent { get; init; }                    // so one trace goes through the whole system
// ...
    public void Publish<T>(T e) where T : IEvent =>
        Outbox.Add(new OutboxMessage { Key = T.Key, Body = JsonSerializer.Serialize(e, JsonSerializerOptions.Web), TraceParent = Activity.Current?.Id });
// === src/Shared/OutboxSender.cs
            using var activity = Telemetry.Source.StartActivity("outbox " + row.Key, ActivityKind.Internal, row.TraceParent);`,"Forgetting the outbox. The message is sent by another thread a moment later, and without TraceParent you get two halves.","Outbox-এর কথা ভুলে যাওয়া। একটু পরে অন্য thread message পাঠায়, TraceParent ছাড়া trace দুই টুকরো হয়।","Do I save every trace on a busy site?","ব্যস্ত site-এ কি সব trace রাখব?","No. Keep perhaps 5% of the good ones, and all with errors or slow ones. A collector does this 'tail sampling'.","না। ভালোগুলোর হয়তো ৫% রাখুন, আর error বা ধীর সবগুলো। Collector এই 'tail sampling' করে।",{"lang": "csharp", "check": "from food import *\nsame(); t = customer(); id = place(t, (1, 1)); until(t, id, \"Paid\"); time.sleep(8)\nrows = [x for x in trace() if x[4] != \"Npgsql\" and \"outbox\" not in x[3] and x[3] not in (\"POST\",)]; t0 = rows[0][0]\nprint(\"one order (database steps left out)\")\nfor a, e, s, n, _ in rows: print(f\"  {(a - t0) / 1e6:6.0f} ms  {s:9} {n[:46]}\")", "note": ["Look at the big jumps: the outbox waits up to 300 ms between two looks. The trace shows this at once.", "বড় লাফগুলো দেখুন: outbox দুইবার দেখার মাঝে ৩০০ ms পর্যন্ত অপেক্ষা করে। Trace তা সঙ্গে সঙ্গে দেখায়।"]}],
["Tests with a real database and broker · আসল database ও broker দিয়ে test","Unit tests check the rules in milliseconds. These tests start the real Orders service, a real PostgreSQL and a real RabbitMQ. Only the Menu service is a fake. The test plays the other services by sending their events.","Unit test millisecond-এ নিয়ম দেখে। এই test আসল Orders service, আসল PostgreSQL ও আসল RabbitMQ চালায়। শুধু Menu service নকল। Test অন্য service-এর event পাঠিয়ে তাদের ভূমিকায় অভিনয় করে।","A fire drill in the real building, with one person playing the fire.","আসল building-এ আগুনের মহড়া, একজন আগুনের ভূমিকায়।",r`// === tests/Orders.IntegrationTests/OrderFlowTests.cs
    [Fact]
    public async Task A_paid_order_tells_the_kitchen()
    {
        var rahim = api.As("rahim"); var id = await Place(rahim);
        await api.Tell(new PaymentDone(id)); await Until(rahim, id, "Paid");
        for (int i = 0; i < 50 && !api.Events.Any(e => e.Key == "order.paid" && e.Body.Contains(id.ToString())); i++) await Task.Delay(100);
        Assert.Single(api.Events, e => e.Key == "order.paid" && e.Body.Contains(id.ToString()));
// ...
    public async Task Twenty_clicks_at_once_make_one_order()
    {
        var karim = api.As("karim"); var key = Guid.NewGuid();
        var ids = await Task.WhenAll(Enumerable.Range(0, 20).Select(_ => Place(karim, key)));
        Assert.Single(ids.Distinct());
        Assert.Single((await karim.GetFromJsonAsync<JsonArray>("/v1"))!);
// ...
    public async Task Paid_after_the_customer_cancelled_means_refund()
    {
        var tania = api.As("tania"); var id = await Place(tania);
        Assert.Equal(HttpStatusCode.NoContent, (await tania.PostAsync($"/v1/{id}/cancel", null)).StatusCode);
        await api.Tell(new PaymentDone(id));                                                       // the bank was slow
        for (int i = 0; i < 50 && !api.Events.Any(e => e.Key == "order.cancelled" && e.Body.Contains(id.ToString()) && e.Body.Contains("\"refund\":true")); i++) await Task.Delay(100);
        Assert.Contains(api.Events, e => e.Key == "order.cancelled" && e.Body.Contains(id.ToString()) && e.Body.Contains("\"refund\":true"));
    }
// === tests/Orders.UnitTests/ArchitectureTests.cs
    [Fact]
    public void The_domain_uses_only_dotnet_itself()
    {
        var others = typeof(Order).Assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => !n.StartsWith("System") && n != "netstandard" && n != "mscorlib");
        Assert.Empty(others);                        // somebody adds EF Core to the domain? this test turns red
    }`,"Testing all services together for every small thing. That is slow and breaks often. Keep one such run (demo.cs) and test the rest per service.","প্রতিটি ছোট জিনিসে সব service একসঙ্গে test। ধীর, বারবার ভাঙে। এমন একটি run (demo.cs) রাখুন, বাকিটা service ধরে test।","How do I know that the Menu's contract did not change?","Menu-র contract বদলায়নি কীভাবে জানব?","The .proto file is shared and the build fails if it breaks. For HTTP you would add contract tests (Pact).",".proto file ভাগাভাগি করা, ভাঙলে build-ই fail করে। HTTP-র জন্য contract test (Pact) যোগ করবেন।",{"lang": "csharp", "check": "from food import *\nsame(); tests(\"Orders.IntegrationTests\"); tests(\"Orders.UnitTests\", \"ArchitectureTests\")"}],
["Docker: the whole system in one file · Docker: এক file-এ পুরো system","One Dockerfile builds every service; only the name changes. Compose starts 13 containers in the right order, waits for the database and the broker, and keeps passwords in .env. Only three ports are open.","এক Dockerfile-ই সব service বানায়, শুধু নাম বদলায়। Compose ১৩টি container ঠিক ক্রমে চালায়, database ও broker-এর অপেক্ষা করে, password .env-তে রাখে। খোলা port মাত্র তিনটি।","One recipe card for all cakes. Only the flavour is different.","সব cake-এর এক recipe, শুধু flavour আলাদা।",r`# === Dockerfile
# One file for all services:  docker build --build-arg PROJECT=Orders.Api .
# not alpine here: the gRPC tool needs a normal Linux
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG PROJECT
WORKDIR /code
COPY Directory.*.props ./
COPY src ./src
RUN dotnet publish src/$PROJECT -c Release -o /app -p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine
ARG PROJECT
WORKDIR /app
COPY --from=build /app .
ENV DLL=$PROJECT.dll
USER app
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec dotnet $DLL"]
# === compose.yaml
x-service: &service
  restart: unless-stopped
  depends_on: { db: { condition: service_healthy }, rabbit: { condition: service_healthy } }

x-settings: &settings
  Jwt__Key: ${"$"}{JWT_KEY}
  ConnectionStrings__Rabbit: amqp://food:${"$"}{RABBIT_PASSWORD}@rabbit:5672
  ConnectionStrings__Redis: redis:6379
  OTEL_EXPORTER_OTLP_ENDPOINT: http://traces:4317

services:
  gateway:
    <<: *service
    build: { context: ., args: { PROJECT: Gateway } }
    environment: *settings
    ports: ["8080:8080"]
# ...
  orders:
    <<: *service
    build: { context: ., args: { PROJECT: Orders.Api } }
    environment: { <<: *settings, ConnectionStrings__Db: "Host=db;Database=orders;Username=food;Password=${"$"}{DB_PASSWORD}", MenuGrpc: "http://menu:8081", KitchenTimeoutSeconds: "${"$"}{KITCHEN_TIMEOUT:-600}" }
# ...
  rabbit:
    image: rabbitmq:4-management-alpine
    hostname: rabbit                                   # the data folder uses this name
    environment: { RABBITMQ_DEFAULT_USER: food, RABBITMQ_DEFAULT_PASS: "${"$"}{RABBIT_PASSWORD}" }
    volumes: ["rabbit:/var/lib/rabbitmq"]
    healthcheck: { test: ["CMD", "rabbitmq-diagnostics", "-q", "check_port_connectivity"], interval: 5s, retries: 20 }`,"Building in the small alpine image. The gRPC tool cannot run there. Build in the normal SDK image and run in alpine.","ছোট alpine image-এ build করা। gRPC tool সেখানে চলে না। সাধারণ SDK image-এ build, alpine-এ run।","Can I use compose on a real server?","আসল server-এ compose চলবে?","For one server and a small product, yes. For many servers use Kubernetes; the same images work there.","এক server ও ছোট product-এ হ্যাঁ। অনেক server-এ Kubernetes নিন, একই image সেখানেও চলে।",{"lang": "dockerfile", "check": "from food import *\nsame()\nsh(\"docker compose ps --format 'table {{.Service}}\\t{{.Status}}' | sed -E 's/Up [^(]*/Up /' | sort -u\", \"docker compose ps\")\nsh(\"docker compose exec -T orders id -un\", \"docker compose exec orders id -un     # not root\")"}],
["Break it on purpose · ইচ্ছা করে ভাঙুন","Anybody can show a system that works. Show one that is broken and loses nothing. This script stops the payment service, then RabbitMQ, then lets the kitchen sleep, and looks at every order and every taka.","চলছে এমন system সবাই দেখাতে পারে। ভাঙা অবস্থায়ও কিছু হারায় না, এমনটি দেখান। এই script payment service বন্ধ করে, তারপর RabbitMQ, তারপর kitchen-কে ঘুমাতে দেয়, আর প্রতিটি order ও টাকার হিসাব দেখে।","A good bridge is tested with heavy trucks before people walk on it.","ভালো সেতু মানুষ ওঠার আগে ভারী truck দিয়ে পরীক্ষা হয়।",r`# === chaos.sh
#!/usr/bin/env bash
# Break things on purpose and see that no order gets lost.   bash chaos.sh   (the system must be running)
set -euo pipefail
api=${"$"}{GATEWAY:-http://localhost:8080}
json() { python3 -c "import json,sys; d=json.load(sys.stdin); print($1)"; }
token=$(curl -s $api/api/users/register -H 'Content-Type: application/json' -d "{\"email\":\"chaos$RANDOM$RANDOM@mail.com\",\"password\":\"biryani-123\"}" | json "d['accessToken']")
order() { curl -s $api/api/orders/v1 -H "Authorization: Bearer $token" -H "Idempotency-Key: $1" -H 'Content-Type: application/json' \
  -d '{"address":{"street":"Road 5","area":"Dhanmondi","phone":"01711000000"},"lines":[{"dishId":1,"quantity":1}]}' | json "d['id']"; }
status() { curl -s $api/api/orders/v1/$1 -H "Authorization: Bearer $token" | json "d['status'] + (' (' + d['reason'] + ')' if d['reason'] else '')"; }
key() { cat /proc/sys/kernel/random/uuid; }

echo "1. Ten clicks at the same moment"
k=$(key); for i in $(seq 10); do order "$k" >/dev/null & done; wait
echo "   orders in the shop: $(curl -s $api/api/orders/v1 -H "Authorization: Bearer $token" | json "len(d)")"

echo "2. The payment service is dead"
docker compose stop payments >/dev/null 2>&1
a=$(order "$(key)"); sleep 3; echo "   while it is dead:  $(status "$a")"
docker compose start payments >/dev/null 2>&1; sleep 12; echo "   after it is back:  $(status "$a")"

echo "3. RabbitMQ is dead"
docker compose stop rabbit >/dev/null 2>&1
b=$(order "$(key)"); sleep 2; echo "   the shop still takes orders:  $(status "$b")"
docker compose start rabbit >/dev/null 2>&1; sleep 30; echo "   after it is back:  $(status "$b")"

echo "4. The kitchen never answers (KITCHEN_TIMEOUT=${"$"}{KITCHEN_TIMEOUT:-600} seconds)"
if [ "${"$"}{KITCHEN_TIMEOUT:-600}" -lt 60 ]; then sleep "$KITCHEN_TIMEOUT"; sleep 6; echo "   $(status "$b")"
  docker compose exec -T db psql -U food payments -tAc "select '   money: ' || \"Amount\" || ' ' || \"Status\" from \"Payments\" where \"OrderId\"='$b'"; fi

echo "5. Messages that nobody could handle"
docker compose exec -T rabbit rabbitmqctl list_queues name messages --silent | grep dead`,"Doing this first on the live server. Start on your computer, then on the test system.","প্রথমেই live server-এ এটি করা। আগে নিজের computer-এ, তারপর test system-এ।","What if the database is dead?","Database মরে গেলে?","Then this service cannot work, and it should say so (503). The others go on. That is why each one has its own database.","তখন এই service কাজ করতে পারে না, আর সেটি বলা উচিত (503)। অন্যরা চলে। তাই প্রত্যেকের নিজের database।",{"lang": "bash", "check": "from food import *\nsame(); sh(\"KITCHEN_TIMEOUT=25 bash chaos.sh\")"}],
["The pipeline: test, build, try the whole shop · Pipeline: test, build, পুরো দোকান চালিয়ে দেখা","On every push GitHub builds with warnings as errors, runs all tests, then starts the full system and plays the demo day. Only a green result may go live. 'permissions: read' gives the job as little power as possible.","প্রতি push-এ GitHub warning-কে error ধরে build করে, সব test চালায়, তারপর পুরো system চালু করে demo-র দিনটি খেলে। সবুজ হলে তবেই live। 'permissions: read' job-কে সবচেয়ে কম ক্ষমতা দেয়।","Before each show the theatre plays the whole piece once without guests.","প্রতি show-র আগে থিয়েটারে দর্শক ছাড়া পুরো নাটক একবার হয়।",r`# === .github/workflows/ci.yml
# Lives here as part of the sample. In your own repo this folder must be at the top.
name: ci
on:
  push: { branches: [main] }
  pull_request:
permissions: { contents: read }
jobs:
  test:
    runs-on: ubuntu-latest              # Docker is there, so Testcontainers works
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: 10.0.x }
      - run: dotnet build -c Release     # a warning or an unsafe package stops it here
      - run: dotnet test -c Release --no-build
  system:
    needs: test
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: 10.0.x }
      - run: cp env.example .env
      - run: docker compose up --build -d --wait --wait-timeout 300
      - run: dotnet run demo.cs          # the whole shop, from the outside
      - if: failure()
        run: docker compose logs --tail 100`,"Deploying all services together every time. Then you have microservices but the speed of one big app. Build only the ones that changed.","প্রতিবার সব service একসঙ্গে deploy। তখন microservice আছে, কিন্তু গতি বড় এক app-এর। যেটি বদলেছে শুধু সেটি build করুন।","How do I change an event without breaking others?","অন্যদের না ভেঙে event বদলাব কীভাবে?","Add only optional fields. For a big change publish a second event next to the old one, move the readers, then stop the old one.","শুধু optional field যোগ করুন। বড় বদলে পুরনোর পাশে দ্বিতীয় event পাঠান, পাঠকদের সরান, তারপর পুরনোটি বন্ধ।",{"lang": "yaml", "check": "from food import *\nsame(); sh(\"actionlint -version | head -1\", \"actionlint -version\"); sh(\"actionlint .github/workflows/ci.yml && echo 'no mistakes in the file'\", \"actionlint .github/workflows/ci.yml\")", "note": ["Checked with actionlint, not run on GitHub. The test commands in it were run here by hand. In your own repo, .github must be in the top folder.", "actionlint দিয়ে check করা, GitHub-এ চালানো নয়। এর test command-গুলো এখানে হাতে চালানো হয়েছে। নিজের repo-তে .github সবচেয়ে উপরের folder-এ থাকতে হবে।"]}],
["The A to Z map: every .NET topic in this project · A to Z map: এই project-এ .NET-এর সব বিষয়","Use this as your check list. Left: the topic. Right: the file where you can see it working. Can you explain each line in one minute? Then you are ready.","এটি check list হিসেবে নিন। বাঁয়ে বিষয়, ডানে যে file-এ কাজ করতে দেখবেন। প্রতিটি লাইন এক মিনিটে বোঝাতে পারেন? তাহলে আপনি তৈরি।","A map of the city with every street name.","শহরের map, প্রতিটি রাস্তার নামসহ।",r`C# LANGUAGE      records, record struct      Orders.Domain/Values.cs
                 pattern matching, switch    Shared/Defaults.cs (ErrorHandler)
                 generics, static abstract   Shared/Events.cs, Cqrs/Sender.cs
                 async, CancellationToken    everywhere
                 LINQ                        Features/Queries.cs
                 reflection                  Cqrs/Sender.cs, ArchitectureTests.cs
                 single file app (.NET 10)   demo.cs
WEB              minimal API, route groups   Orders.Api/Program.cs
                 controllers                 Menu.Api/MenuController.cs
                 validation (.NET 10)        Users.Api/Program.cs
                 middleware, ProblemDetails  Shared/Defaults.cs
                 OpenAPI                     Orders.Api, Menu.Api
                 gRPC                        Menu.Api/PriceService.cs
                 SignalR                     Live.Api
                 Blazor                      Web
                 gateway (YARP), CORS        Gateway
DATA             EF Core mapping, migrations Orders.Api/Data
                 concurrency, transactions   OrdersDb.cs, OutboxSender.cs
                 raw SQL, ExecuteUpdate      Queries.cs, MenuController.cs
                 HybridCache + Redis         Menu.Api
SAFETY           JWT, roles, policies        Users.Api, Shared/Defaults.cs
                 password hash, rate limit   Users.Api, Gateway
WORK BEHIND      BackgroundService, timer    OutboxSender.cs, Saga.cs
                 worker service              Payments.Worker
                 HttpClient + resilience     Payments.Worker
DESIGN           SOLID, DI, options          everywhere
                 DDD, CQRS, saga             Orders.Domain, Orders.Api
                 outbox, inbox, DLQ          Shared
RUN IT           logs, metrics, traces       Shared/Defaults.cs
                 health checks, Docker, CI   compose.yaml, ci.yml
TESTS            xUnit, WebApplicationFactory, Testcontainers    tests/

NOT IN THIS PROJECT (learn them on this site)
 Kubernetes, Angular/React, IIS hosting, SQL Server tuning, AI in .NET, load tests
OTHER .NET WORLDS (only if a job asks): MAUI mobile apps, WPF desktop, Unity games, Orleans, Aspire`,"Trying to learn all lines in one week. Take one line a day, change something in the file, and see what breaks.","এক সপ্তাহে সব লাইন শেখার চেষ্টা। দিনে এক লাইন নিন, file-এ কিছু বদলান, কী ভাঙে দেখুন।","Which five lines matter most for a first job?","প্রথম চাকরির জন্য কোন পাঁচ লাইন সবচেয়ে জরুরি?","C# with LINQ and async, minimal API or controllers, EF Core, JWT, and tests. Then the rest makes you stand out.","LINQ ও async সহ C#, minimal API বা controller, EF Core, JWT ও test। বাকিগুলো আপনাকে আলাদা করে।",{"lang": "text"}],
["Make it yours: 8 tasks · নিজের করে নিন: ৮টি কাজ","Reading is not enough. Do these tasks in order, each on its own branch, each with a test. After task 4 you can honestly call it your project.","শুধু পড়া যথেষ্ট নয়। কাজগুলো ক্রমে করুন, প্রতিটি আলাদা branch-এ, প্রতিটিতে test। ৪ নম্বরের পর সৎভাবে একে নিজের project বলতে পারবেন।","You learn to swim in the water, not from the book.","সাঁতার পানিতে শেখে, বইয়ে নয়।",r`EASY
 1  A dish can be sold out.          PUT /api/menu/{id}/available, and the shop hides it.
 2  A note for the cook ("no onion"). From the form to the ticket. Which event must change?

MEDIUM
 3  A discount code.                 A value object Discount. The rule: never below 0 taka.
 4  A Rider service.                 New service, own database. Hears kitchen.ready, sends
                                     order.delivered. Copy the Kitchen service as a start.

HARD
 5  SMS on delivery.                 A service without a database that must not send twice. How?
 6  Prices without the Menu.         Orders keeps its own price table, updated by dish.changed.
                                     Now stop the Menu service and place an order.
 7  Clean the outbox at night.       Delete sent rows older than 7 days, 1,000 at a time.

SENIOR
 8  A real broker test.              Three RabbitMQ servers. Kill one while orders come in.
                                     Write one page: what happened, what was lost, how long.

FOR EACH TASK
 draw the events -> write the test -> code -> run demo.cs and chaos.sh -> pull request`,"Copying the project to your GitHub without changes and calling it yours. One question about the outbox shows the truth.","কিছু না বদলে নিজের GitHub-এ তুলে নিজের বলা। Outbox নিয়ে এক প্রশ্নেই সত্য বের হয়।","How do I solve task 5?","৫ নম্বর কাজ কীভাবে করব?","It needs a small database or Redis after all, to remember which order already got its SMS. That is the lesson of the task.","শেষে ছোট একটি database বা Redis লাগবেই, কোন order-এ SMS গেছে মনে রাখতে। কাজটির শিক্ষা এটিই।",{"lang": "text"}],
["CV lines and interview questions · CV-র লাইন ও interview প্রশ্ন","Interviewers love this project because they can ask about failures. Learn the stories in it: the double click, the early kitchen screen, the late payment. A bug that you found and fixed is the best story.","Interviewer-রা এই project পছন্দ করেন, কারণ ব্যর্থতা নিয়ে প্রশ্ন করা যায়। এর গল্পগুলো শিখুন: double click, আগেভাগে আসা kitchen screen, দেরিতে আসা payment। নিজে খুঁজে ঠিক করা bug-ই সেরা গল্প।","A driver who tells you about one hard night sounds more real than one with 'no problems'.","এক কঠিন রাতের গল্প বলা driver-কে 'কোনো সমস্যা নেই' বলা driver-এর চেয়ে বেশি আসল লাগে।",r`CV (only after you changed something yourself)
 Food delivery system, .NET 10: 9 services with DDD, CQRS, RabbitMQ, SignalR, gRPC and YARP.
 Outbox/inbox and a saga with refund: no order lost when a service or the broker is stopped.
 19 tests with Testcontainers, tracing with OpenTelemetry, everything starts with one command.

QUESTIONS
Q  Why not one database for all?
A  Then no team can change a table alone. The price: no JOIN, and data that is a little late.

Q  A customer paid but the order shows "Placed". What do you do?
A  Take the X-Trace-Id, open the trace, look for the last step. Then the outbox of Payments,
   the queue "orders" and the queue "orders.dead".

Q  How do you keep data correct without one big transaction?
A  A local transaction in each service + outbox + idempotent consumers + a saga with ways back.

Q  What does eventual consistency mean for the user?
A  He sees "Placed", and "Paid" a second later. We show the state honestly and push the change.

Q  Tell me about a bug.
A  "If the customer cancelled while the bank was working, we kept his money. I found it by
    asking what happens when events come in another order. Now a late payment starts a refund,
    and there is a test for it."

Q  What would you do differently?
A  "For a small team I would start with one modular app and the same outbox, and split later."

Q  How does it grow?
A  More copies of Orders (SKIP LOCKED), Live with Redis, read copies of the database,
   and one queue per customer group if the order of messages matters.`,"Learning the answers by heart. Break the system yourself once, then you will remember.","উত্তর মুখস্থ করা। নিজে একবার system ভাঙুন, তাহলে মনে থাকবে।","What should I show in the first two minutes?","প্রথম দুই মিনিটে কী দেখাব?","The shop on the left, the kitchen on the right, one order live. Then stop RabbitMQ and place another one.","বাঁয়ে দোকান, ডানে kitchen, একটি live order। তারপর RabbitMQ বন্ধ করে আরেকটি order।",{"lang": "text"}],
  ],
};
