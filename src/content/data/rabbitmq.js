const r = String.raw;
// Every program runs against a real RabbitMQ 4 in Docker, with the official RabbitMQ.Client 7.3 (scripts/dotnet_lab.py).
const PK = '("RabbitMQ.Client@7.3.1", "Microsoft.EntityFrameworkCore.Sqlite@10.0.16")';
const cs = (more) => ({ lang: "csharp", check: `from dotnet_lab import rabbit, console\nrabbit(); console(packages=${PK})`, ...more });
const text = { lang: "text" };
export default {
  basic: [
["What is a message broker? · Message broker কী?","Your API must save an order, send an SMS and make a PDF. If it does all three itself, the customer waits. With a broker, the API saves the order, leaves a message and answers at once. Other programs read the message and do the rest.","আপনার API-কে order save, SMS পাঠানো ও PDF বানাতে হবে। সব নিজে করলে customer বসে থাকে। Broker থাকলে API order save করে, একটি message রেখে সঙ্গে সঙ্গে উত্তর দেয়। বাকি কাজ অন্য program message পড়ে করে।","A post office. You drop the letter and go home. The postman delivers it later, even if the reader is asleep now.","Post office। চিঠি ফেলে আপনি বাড়ি যান। প্রাপক এখন ঘুমালেও postman পরে পৌঁছে দেয়।",r`WITHOUT a broker (everybody waits)
Customer -> API -> save order -> SMS company (slow or down!) -> PDF -> answer

WITH RabbitMQ
Customer -> API -> save order -> answer at once
                      |
                      +--> [ message: "order 7 placed" ]
                                 |--> SMS program
                                 +--> PDF program

Five words you need
  PRODUCER   the program that sends
  EXCHANGE   the sorting desk. It decides which box gets the message
  QUEUE      the box where messages wait
  CONSUMER   the program that reads
  ACK        "I finished this one, you may delete it"

Good for:  SMS, email, reports, talking between services, busy hours
Bad for:   a question that needs the answer now ("what is my balance?")`,"Using a broker for everything. A login check needs an answer now, so use HTTP or gRPC.","সব কাজে broker ব্যবহার করা। Login check-এর উত্তর এখনই লাগে, তাই সেখানে HTTP বা gRPC নিন।","The SMS program is down for one hour. What happens to the messages?","SMS program এক ঘণ্টা বন্ধ। Message-গুলোর কী হবে?","They wait in the queue. When the program comes back, it reads them all.","Queue-তে অপেক্ষা করে। Program ফিরে এলে সব পড়ে নেয়।",text],
["Start RabbitMQ with Docker · Docker দিয়ে RabbitMQ চালু","One command starts it. Port 5672 is for your programs. Port 15672 is a web page where you can see queues. The user and password are both 'guest', only for your own computer.","এক command-এই চালু। Port 5672 আপনার program-এর জন্য। Port 15672 একটি web page, যেখানে queue দেখা যায়। User ও password দুটোই 'guest', শুধু নিজের computer-এর জন্য।","You open a small post office in your room.","নিজের ঘরে ছোট একটি post office খুললেন।",r`docker run -d --name rabbit -p 5672:5672 -p 15672:15672 rabbitmq:4-management-alpine
# now open http://localhost:15672   (guest / guest)

docker exec rabbit rabbitmqctl version
docker exec rabbit rabbitmqadmin declare queue --name hello --durable true
docker exec rabbit rabbitmqadmin publish message --routing-key hello --payload "my first message"
docker exec rabbit rabbitmqctl list_queues name messages --silent

# add the C# library to your project
dotnet add package RabbitMQ.Client`,"Using guest/guest on a real server. Make a new user for each program.","আসল server-এ guest/guest রাখা। প্রতিটি program-এর জন্য আলাদা user বানান।","Why two ports?","দুটি port কেন?","5672 carries messages. 15672 is only the page for people.","5672 দিয়ে message যায়। 15672 শুধু মানুষের দেখার page।",{lang:"bash",check:r`from dotnet_lab import rabbit, run
import os, re
rabbit()
for line in open(os.environ["LESSON"]):
    if line.startswith("docker exec"): run(re.sub(r"exec rabbit ", "exec rq ", line.strip()), "/tmp", show=line.strip())`}],
["Send and receive your first message · প্রথম message পাঠানো ও পড়া","Open a connection, then a channel. Declare the queue. Publish bytes. The consumer runs your code for each message. RabbitMQ.Client 7 is fully async, so old examples without 'await' will not compile.","Connection খুলুন, তারপর channel। Queue declare করুন। Byte পাঠান। Consumer প্রতিটি message-এ আপনার code চালায়। RabbitMQ.Client 7 পুরো async, তাই 'await' ছাড়া পুরনো উদাহরণ compile হবে না।","Connection is the road to the post office. A channel is one lane on it.","Connection হলো post office-এর রাস্তা। Channel তার একটি lane।",r`using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

var factory = new ConnectionFactory { HostName = "localhost" };
await using var connection = await factory.CreateConnectionAsync();   // one for the whole app
await using var channel = await connection.CreateChannelAsync();      // cheap, make more if you need

await channel.QueueDeclareAsync("hello", durable: true, exclusive: false, autoDelete: false);

// ---- producer ----
foreach (var name in new[] { "Rahim", "Karim", "Salma" })
    await channel.BasicPublishAsync(exchange: "", routingKey: "hello", body: Encoding.UTF8.GetBytes("Hello " + name));
await Task.Delay(200);                                                 // the count needs a moment
Console.WriteLine("waiting in the queue: " + await channel.MessageCountAsync("hello"));

// ---- consumer (normally another program) ----
var done = new TaskCompletionSource();
int count = 0;
var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, message) =>
{
    Console.WriteLine("got: " + Encoding.UTF8.GetString(message.Body.Span));
    await channel.BasicAckAsync(message.DeliveryTag, multiple: false);    // finished, delete it
    if (++count == 3) done.SetResult();
};
await channel.BasicConsumeAsync("hello", autoAck: false, consumer);
await done.Task;
Console.WriteLine("waiting in the queue: " + await channel.MessageCountAsync("hello"));`,"Opening a new connection for each message. It is slow. Keep one connection for the whole app.","প্রতি message-এ নতুন connection খোলা। এটি ধীর। পুরো app-এ একটি connection রাখুন।","Why did we not write an exchange name?","Exchange-এর নাম লিখলাম না কেন?","The empty name is the default exchange. It puts the message in the queue whose name is the routing key.","খালি নাম মানে default exchange। Routing key-তে যে queue-র নাম, message সেখানেই যায়।",cs()],
["Exchange, binding and routing key · Exchange, binding ও routing key","A producer never needs to know the queues. It sends to an exchange with a key, like 'order.placed'. A binding is a rule: 'this key goes to that queue'. New reader? Add a queue and a binding. The producer does not change.","Producer-কে queue চিনতে হয় না। সে একটি key সহ exchange-এ পাঠায়, যেমন 'order.placed'। Binding হলো নিয়ম: 'এই key ওই queue-তে'। নতুন পাঠক? Queue ও binding যোগ করুন। Producer বদলায় না।","The sorting desk reads the area on the letter and picks the bag. The writer does not know the bags.","Sorting desk চিঠির এলাকা দেখে ব্যাগ বাছে। যে লেখে সে ব্যাগ চেনে না।",r`using System.Text;
using RabbitMQ.Client;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();

await channel.ExchangeDeclareAsync("shop", ExchangeType.Direct, durable: true);
foreach (var queue in new[] { "sms", "invoice" })
    await channel.QueueDeclareAsync(queue, durable: true, exclusive: false, autoDelete: false);

await channel.QueueBindAsync("sms", "shop", routingKey: "order.placed");
await channel.QueueBindAsync("invoice", "shop", routingKey: "order.placed");
await channel.QueueBindAsync("sms", "shop", routingKey: "order.cancelled");

await channel.BasicPublishAsync("shop", "order.placed", Encoding.UTF8.GetBytes("order 1"));
await channel.BasicPublishAsync("shop", "order.cancelled", Encoding.UTF8.GetBytes("order 1"));
await channel.BasicPublishAsync("shop", "order.lost", Encoding.UTF8.GetBytes("nobody asked for this key"));

await Task.Delay(300);
foreach (var queue in new[] { "sms", "invoice" })
{
    Console.WriteLine($"{queue}:");
    while (await channel.BasicGetAsync(queue, autoAck: true) is { } message)
        Console.WriteLine($"   {message.RoutingKey} = {Encoding.UTF8.GetString(message.Body.Span)}");
}`,"A message whose key has no binding is thrown away, with no error. A later lesson shows how to notice it.","যে key-র binding নেই তার message কোনো error ছাড়াই হারিয়ে যায়। কীভাবে ধরবেন তা পরে আছে।","How many copies of 'order.placed' were made?","'order.placed'-এর কয়টি কপি হলো?","Two. Each bound queue gets its own copy.","দুটি। প্রতিটি bound queue নিজের কপি পায়।",cs()],
["Share the work between workers · Worker-দের মধ্যে কাজ ভাগ","Put many consumers on one queue. Each message goes to only one of them. Prefetch 1 means: 'give me the next one only after I finish'. Then a fast worker does more, and a slow one does not get stuck with a pile.","এক queue-তে অনেক consumer বসান। প্রতিটি message শুধু একজন পায়। Prefetch 1 মানে: 'শেষ করলে তবেই পরেরটি দিন'। তাই দ্রুত worker বেশি কাজ করে, ধীর worker-এর কাছে স্তূপ জমে না।","One line at the bank, three counters. The free counter calls the next person.","ব্যাংকে এক লাইন, তিন counter। যে counter খালি সে পরের জনকে ডাকে।",r`using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var sender = await connection.CreateChannelAsync();
await sender.QueueDeclareAsync("pdf", durable: true, exclusive: false, autoDelete: false);
for (int i = 1; i <= 12; i++) await sender.BasicPublishAsync("", "pdf", Encoding.UTF8.GetBytes("pdf " + i));

foreach (ushort prefetch in new ushort[] { 6, 1 })
{
    if (prefetch == 1) for (int i = 1; i <= 12; i++) await sender.BasicPublishAsync("", "pdf", Encoding.UTF8.GetBytes("pdf " + i));
    var watch = System.Diagnostics.Stopwatch.StartNew();
    var counts = await Task.WhenAll(Work("fast", 50, prefetch), Work("slow", 400, prefetch));
    Console.WriteLine($"prefetch {prefetch}: fast did {counts[0]}, slow did {counts[1]}, about {Math.Round(watch.Elapsed.TotalSeconds, 1)} s");
}

async Task<int> Work(string name, int milliseconds, ushort prefetch)
{
    await using var channel = await connection.CreateChannelAsync();
    await channel.BasicQosAsync(0, prefetch, global: false);          // how many messages I may hold
    int did = 0; var last = DateTime.UtcNow;
    var consumer = new AsyncEventingBasicConsumer(channel);
    consumer.ReceivedAsync += async (_, m) =>
    {
        await Task.Delay(milliseconds); did++; last = DateTime.UtcNow;
        await channel.BasicAckAsync(m.DeliveryTag, false);
    };
    await channel.BasicConsumeAsync("pdf", autoAck: false, consumer);
    while (DateTime.UtcNow - last < TimeSpan.FromMilliseconds(700)) await Task.Delay(20);
    return did;
}`,"No prefetch limit. One worker takes thousands of messages into memory and the others sit idle.","Prefetch limit না দেওয়া। এক worker হাজার হাজার message memory-তে নেয়, অন্যরা বসে থাকে।","Should prefetch always be 1?","Prefetch কি সবসময় 1?","No. 1 is fair for slow jobs. For very short jobs use 10 to 50, so workers do not wait for the network.","না। ধীর কাজে 1 ভালো। খুব ছোট কাজে ১০–৫০ দিন, যাতে network-এর জন্য বসে থাকতে না হয়।",cs()],
["Do not lose messages · Message যেন না হারায়","Three locks. Durable: the queue itself survives a restart. Persistent: the message is written to disk. Manual ack: the message stays until your work is done. This program restarts the broker to show it.","তিনটি তালা। Durable: restart হলেও queue থাকে। Persistent: message disk-এ লেখা হয়। Manual ack: কাজ শেষ না হওয়া পর্যন্ত message থাকে। এই program broker restart করে দেখায়।","A shop writes orders in a book, not on its hand. After a power cut the book is still there.","দোকানি order হাতে নয়, খাতায় লেখে। কারেন্ট গেলেও খাতা থাকে।",r`using System.Diagnostics;
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

var factory = new ConnectionFactory { HostName = "localhost" };
await using (var connection = await factory.CreateConnectionAsync())
await using (var channel = await connection.CreateChannelAsync())
{
    await channel.QueueDeclareAsync("orders", durable: true, exclusive: false, autoDelete: false);
    await Send(channel, "written to disk", persistent: true);
    await Send(channel, "only in memory", persistent: false);
    await Task.Delay(500);
    Console.WriteLine("before restart: " + await channel.MessageCountAsync("orders"));
}

Process.Start("docker", "restart rabbit")!.WaitForExit();          // a power cut
await using var after = await Connect();
await using var c = await after.CreateChannelAsync();
Console.WriteLine("after restart:  " + await c.MessageCountAsync("orders"));

// a worker takes the message and dies before the ack
await using (var dying = await after.CreateChannelAsync())
{
    var got = await dying.BasicGetAsync("orders", autoAck: false);
    Console.WriteLine("worker 1 took:  " + Encoding.UTF8.GetString(got!.Body.Span) + " ... and crashed");
}
await Task.Delay(300);
var again = await c.BasicGetAsync("orders", autoAck: false);
Console.WriteLine($"worker 2 got:   {Encoding.UTF8.GetString(again!.Body.Span)} (redelivered: {again.Redelivered})");
await c.BasicAckAsync(again.DeliveryTag, false);

static async Task Send(IChannel channel, string text, bool persistent) => await channel.BasicPublishAsync("", "orders", mandatory: false,
    new BasicProperties { DeliveryMode = persistent ? DeliveryModes.Persistent : DeliveryModes.Transient }, Encoding.UTF8.GetBytes(text));

async Task<IConnection> Connect()
{
    while (true)
        try { return await factory.CreateConnectionAsync(); }
        catch (Exception) { await Task.Delay(1000); }
}`,"autoAck: true. The broker forgets the message the moment it is sent. If the worker crashes, the work is lost.","autoAck: true। পাঠানো মাত্র broker message ভুলে যায়। Worker crash করলে কাজ হারায়।","'Redelivered: true' – what does it tell you?","'Redelivered: true' কী বোঝায়?","Somebody may have done this work already. So your code must be safe to run twice.","কেউ হয়তো কাজটি আগেই করেছে। তাই আপনার code দুইবার চললেও যেন ক্ষতি না হয়।",cs({check:r`from dotnet_lab import rabbit, console
import os
rabbit(); f = os.environ["LESSON"]; t = open(f).read(); open(f, "w").write(t.replace("restart rabbit", "restart -t 5 rq").replace('Process.Start("docker", "restart -t 5 rq")!', 'Process.Start(new ProcessStartInfo("docker", "restart -t 5 rq") { RedirectStandardOutput = true })!'))
console(packages=${PK})`})],
  ],
  mid: [
["Fanout: one event, many readers · Fanout: এক event, অনেক পাঠক","A fanout exchange gives a copy to every bound queue. It does not look at the key. Each service has its own queue, so each one gets every event.","Fanout exchange সব bound queue-তে কপি দেয়। Key দেখে না। প্রতিটি service-এর নিজের queue, তাই সবাই প্রতিটি event পায়।","A school notice. Every class gets its own copy.","School-এর notice। প্রতিটি class নিজের কপি পায়।",r`using System.Text;
using RabbitMQ.Client;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();
await channel.ExchangeDeclareAsync("order-events", ExchangeType.Fanout, durable: true);

foreach (var service in new[] { "sms", "invoice", "stock" })
{
    await channel.QueueDeclareAsync(service, durable: true, exclusive: false, autoDelete: false);
    await channel.QueueBindAsync(service, "order-events", routingKey: "");
}
await channel.BasicPublishAsync("order-events", "", Encoding.UTF8.GetBytes("order 7 placed"));
await Task.Delay(200);
foreach (var service in new[] { "sms", "invoice", "stock" })
    Console.WriteLine($"{service,-8} {Encoding.UTF8.GetString((await channel.BasicGetAsync(service, true))!.Body.Span)}");

// a new team comes later: no change in the producer
await channel.QueueDeclareAsync("report", durable: true, exclusive: false, autoDelete: false);
await channel.QueueBindAsync("report", "order-events", "");
await channel.BasicPublishAsync("order-events", "", Encoding.UTF8.GetBytes("order 8 placed"));
await Task.Delay(200);
Console.WriteLine($"report   {Encoding.UTF8.GetString((await channel.BasicGetAsync("report", true))!.Body.Span)}   (it never sees order 7)");`,"Two services sharing one queue. Then each gets only half of the events.","দুই service এক queue ভাগ করা। তখন প্রত্যেকে অর্ধেক event পায়।","I run 3 copies of the SMS service. How many queues?","SMS service-এর ৩ কপি চালাই। Queue কয়টি?","One. The three copies share it, so each customer gets one SMS.","একটি। তিন কপি সেটি ভাগ করে, তাই customer একটিই SMS পায়।",cs()],
["Topic and headers: choose what you want · Topic ও headers: যা দরকার শুধু তাই","A topic exchange matches parts of the key. A star (*) is exactly one word. A hash (#) is zero or more words. A headers exchange looks at message headers instead of the key.","Topic exchange key-এর অংশ মেলায়। Star (*) মানে ঠিক একটি শব্দ। Hash (#) মানে শূন্য বা বেশি শব্দ। Headers exchange key-র বদলে message-এর header দেখে।","You ask the newspaper man: 'all sports news' or 'everything about Dhaka'.","Hawker-কে বললেন: 'সব খেলার খবর' বা 'ঢাকার সব খবর'।",r`using System.Text;
using RabbitMQ.Client;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();

// key = city.thing.what happened
await channel.ExchangeDeclareAsync("events", ExchangeType.Topic, durable: true);
var rules = new Dictionary<string, string> { ["dhaka-office"] = "dhaka.#", ["money-team"] = "*.payment.*", ["alarm"] = "#.failed", ["audit"] = "#" };
foreach (var (queue, pattern) in rules)
{
    await channel.QueueDeclareAsync(queue, true, false, false);
    await channel.QueueBindAsync(queue, "events", pattern);
}
foreach (var key in new[] { "dhaka.order.placed", "dhaka.payment.failed", "sylhet.payment.done" })
    await channel.BasicPublishAsync("events", key, ReadOnlyMemory<byte>.Empty);
await Show([.. rules.Keys]);

// headers: "all" = every header must match, "any" = one is enough
await channel.ExchangeDeclareAsync("files", ExchangeType.Headers, durable: true);
await channel.QueueDeclareAsync("big-pdf", true, false, false);
await channel.QueueBindAsync("big-pdf", "files", "", new Dictionary<string, object?> { ["x-match"] = "all", ["type"] = "pdf", ["size"] = "big" });
foreach (var (type, size) in new[] { ("pdf", "big"), ("pdf", "small") })
    await channel.BasicPublishAsync("files", type + "-" + size, false,
        new BasicProperties { Headers = new Dictionary<string, object?> { ["type"] = type, ["size"] = size } }, ReadOnlyMemory<byte>.Empty);
await Show("big-pdf");

async Task Show(params string[] queues)
{
    await Task.Delay(200);
    foreach (var q in queues)
    {
        var keys = new List<string>();
        while (await channel.BasicGetAsync(q, true) is { } m) keys.Add(m.RoutingKey);
        Console.WriteLine($"{q,-13} {string.Join(", ", keys)}");
    }
}`,"Keys without a plan, like 'order1' and 'new_order'. Agree on one form: place.thing.event.","পরিকল্পনা ছাড়া key, যেমন 'order1', 'new_order'। একটি নিয়ম ঠিক করুন: place.thing.event।","Which exchange should I start with?","কোন exchange দিয়ে শুরু করব?","Topic. It can work like direct (exact key) and like fanout ('#'), so you will not need to change later.","Topic। এটি direct (হুবহু key) ও fanout ('#') দুটির মতোই চলে, তাই পরে বদলাতে হয় না।",cs()],
["Use it inside ASP.NET Core · ASP.NET Core-এ ব্যবহার","The API publishes an event as JSON. A BackgroundService reads it for the whole life of the app. The one connection is a singleton. Each message gets its own DI scope, so you can use a DbContext safely.","API event-কে JSON করে পাঠায়। BackgroundService পুরো app চলার সময় পড়ে। একটি connection singleton। প্রতিটি message নিজের DI scope পায়, তাই DbContext নিরাপদে ব্যবহার করা যায়।","The waiter puts the order slip on the kitchen rail and goes back to the guest.","Waiter রান্নাঘরে slip ঝুলিয়ে মেহমানের কাছে ফিরে যায়।",r`using System.Text.Json;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IConnection>(_ =>
    new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync().GetAwaiter().GetResult());
builder.Services.AddSingleton<Bus>();
builder.Services.AddScoped<SmsSender>();
builder.Services.AddHostedService<SmsWorker>();
var app = builder.Build();

app.MapPost("/orders", async (Order order, Bus bus) =>
{
    await bus.Publish("order.placed", order);
    return Results.Accepted($"/orders/{order.Id}");       // 202: we have it, the rest comes later
});
app.Run();

record Order(int Id, string Phone, decimal Total);

class Bus(IConnection connection)
{
    public async Task Publish<T>(string key, T message)
    {
        await using var channel = await connection.CreateChannelAsync();   // easy and safe; busy apps keep one open
        await channel.ExchangeDeclareAsync("shop", ExchangeType.Topic, durable: true);
        var properties = new BasicProperties { Persistent = true, ContentType = "application/json", MessageId = Guid.NewGuid().ToString(), Type = typeof(T).Name };
        await channel.BasicPublishAsync("shop", key, false, properties, JsonSerializer.SerializeToUtf8Bytes(message));
    }
}

class SmsSender { public Task Send(string phone, string text) { Console.WriteLine($"SMS to {phone}: {text}"); return Task.CompletedTask; } }

class SmsWorker(IConnection connection, IServiceScopeFactory scopes) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        await using var channel = await connection.CreateChannelAsync(cancellationToken: stop);
        await channel.ExchangeDeclareAsync("shop", ExchangeType.Topic, durable: true, cancellationToken: stop);
        await channel.QueueDeclareAsync("sms", true, false, false, cancellationToken: stop);
        await channel.QueueBindAsync("sms", "shop", "order.placed", cancellationToken: stop);
        await channel.BasicQosAsync(0, 10, false, stop);
        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += async (_, m) =>
        {
            var order = JsonSerializer.Deserialize<Order>(m.Body.Span)!;
            await using var scope = scopes.CreateAsyncScope();
            await scope.ServiceProvider.GetRequiredService<SmsSender>().Send(order.Phone, $"Order {order.Id} received, {order.Total} taka");
            await channel.BasicAckAsync(m.DeliveryTag, false);
        };
        await channel.BasicConsumeAsync("sms", false, consumer, stop);
        await Task.Delay(Timeout.Infinite, stop);               // stay alive until the app stops
    }
}`,"Leaving ExecuteAsync at once. Then the channel closes and nothing is read.","ExecuteAsync থেকে সঙ্গে সঙ্গে বের হয়ে যাওয়া। তখন channel বন্ধ হয়, কিছুই পড়া হয় না।","Why send the new state as 202 and not 201?","201 নয়, 202 কেন?","202 means 'accepted, still working'. That is the truth here.","202 মানে 'নিয়েছি, কাজ চলছে'। এখানে সেটিই সত্য।",{lang:"csharp",check:`from dotnet_lab import rabbit, web
rabbit()
web("""curl -i -s localhost:5000/orders -H 'Content-Type: application/json' -d '{"id":7,"phone":"01711","total":450}' #! curl -i -s 127.0.0.1:5000/orders -H 'Content-Type: application/json' -d '{"id":7,"phone":"01711","total":450}' | grep -E 'HTTP|Location'; sleep 0.5""", packages=${PK})`}],
["Was my message really saved? · Message কি আসলেই পৌঁছেছে?","Publishing is like throwing a ball in the dark. With publisher confirms, 'await' finishes only after the broker says 'I have it'. With mandatory: true, you get an error if no queue wants the message.","Publish করা অন্ধকারে বল ছোঁড়ার মতো। Publisher confirm থাকলে broker 'পেয়েছি' বললে তবেই 'await' শেষ হয়। mandatory: true দিলে কোনো queue না নিলে error পান।","A registered letter comes with a receipt. A normal letter does not.","Registered চিঠির রসিদ থাকে, সাধারণ চিঠির থাকে না।",r`using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Exceptions;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync(new CreateChannelOptions(
    publisherConfirmationsEnabled: true, publisherConfirmationTrackingEnabled: true));

await channel.ExchangeDeclareAsync("bank", ExchangeType.Topic, durable: true);
await channel.QueueDeclareAsync("transfers", true, false, false);
await channel.QueueBindAsync("transfers", "bank", "transfer.*");

foreach (var key in new[] { "transfer.done", "tranfser.done" })        // the second has a typing mistake
{
    try
    {
        using var limit = new CancellationTokenSource(TimeSpan.FromSeconds(5));
        await channel.BasicPublishAsync("bank", key, mandatory: true, new BasicProperties { Persistent = true }, Encoding.UTF8.GetBytes("500"), limit.Token);
        Console.WriteLine($"{key}: the broker has it");
    }
    catch (PublishException e)
    {
        Console.WriteLine($"{key}: NOT delivered (returned: {e.IsReturn})");
    }
}

// Speed: one by one, or many together
var watch = System.Diagnostics.Stopwatch.StartNew();
for (int i = 0; i < 2000; i++) await Publish();
double slow = watch.Elapsed.TotalSeconds; watch.Restart();
var many = new List<Task>();
for (int i = 0; i < 2000; i++) many.Add(Publish().AsTask());
await Task.WhenAll(many);
Console.WriteLine($"waiting together was faster than one by one: {watch.Elapsed.TotalSeconds < slow}");

ValueTask Publish() => channel.BasicPublishAsync("bank", "transfer.done", true, new BasicProperties { Persistent = true }, new byte[100]);`,"No confirms for money messages. If the network breaks at that moment, you will never know.","টাকার message-এ confirm না রাখা। ঠিক তখন network কেটে গেলে আপনি জানবেনই না।","The confirm did not come in 5 seconds. Was the message lost?","৫ সেকেন্ডে confirm এল না। Message কি হারিয়েছে?","You cannot know. Send it again and let the reader ignore the second copy by MessageId.","জানা যায় না। আবার পাঠান, পাঠক MessageId দেখে দ্বিতীয় কপি বাদ দেবে।",cs()],
["When work fails: the dead-letter queue · কাজ ব্যর্থ হলে: dead-letter queue","Some messages can never work, like broken JSON. If you requeue them, they come back forever. Instead, reject with requeue: false. RabbitMQ then moves the message to a dead-letter queue (DLQ), where a person can look.","কিছু message কখনোই কাজ করবে না, যেমন ভাঙা JSON। Requeue করলে চিরকাল ফিরে আসে। তার বদলে requeue: false দিয়ে reject করুন। RabbitMQ message-টি dead-letter queue (DLQ)-তে সরায়, সেখানে মানুষ দেখে।","A letter with no readable address goes to the 'problem' shelf, not back in the bag.","ঠিকানা পড়া না গেলে চিঠি ব্যাগে ফেরে না, 'সমস্যা'-র তাকে যায়।",r`using System.Text;
using System.Text.Json;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();

await channel.QueueDeclareAsync("payments.dead", true, false, false);
await channel.QueueDeclareAsync("payments", true, false, false, new Dictionary<string, object?>
{
    ["x-dead-letter-exchange"] = "",                       // the default exchange
    ["x-dead-letter-routing-key"] = "payments.dead"
});
foreach (var body in new[] { """{"id":1,"amount":500}""", "{broken json", """{"id":3,"amount":-5}""" })
    await channel.BasicPublishAsync("", "payments", Encoding.UTF8.GetBytes(body));

var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, m) =>
{
    try
    {
        var p = JsonSerializer.Deserialize<Payment>(m.Body.Span, JsonSerializerOptions.Web)!;
        if (p.Amount <= 0) throw new InvalidOperationException("amount must be more than 0");
        Console.WriteLine($"paid {p.Id}");
        await channel.BasicAckAsync(m.DeliveryTag, false);
    }
    catch (Exception e)
    {
        Console.WriteLine("to the DLQ: " + e.GetType().Name);
        await channel.BasicNackAsync(m.DeliveryTag, multiple: false, requeue: false);
    }
};
await channel.BasicConsumeAsync("payments", false, consumer);
await Task.Delay(600);

while (await channel.BasicGetAsync("payments.dead", true) is { } dead)
{
    var death = (Dictionary<string, object?>)((List<object?>)dead.BasicProperties.Headers!["x-death"]!)[0]!;
    Console.WriteLine($"DLQ: {Encoding.UTF8.GetString(dead.Body.Span)}  from={Text(death["queue"])} reason={Text(death["reason"])}");
}
static string Text(object? o) => Encoding.UTF8.GetString((byte[])o!);
record Payment(int Id, decimal Amount);`,"requeue: true for every error. One bad message then runs in a circle and eats the whole CPU.","সব error-এ requeue: true। একটি খারাপ message ঘুরতেই থাকে আর পুরো CPU খায়।","Who looks at the DLQ?","DLQ কে দেখে?","Set an alarm: 'more than 0 messages'. A DLQ that nobody reads is only a slower way to lose data.","Alarm দিন: '০-এর বেশি message'। যে DLQ কেউ দেখে না, তা data হারানোরই ধীর উপায়।",cs()],
["Try again later, not at once · সঙ্গে সঙ্গে নয়, একটু পরে আবার","The SMS company is down for a minute. Trying again in the same second does not help. Put the message in a waiting queue with a time limit (TTL) and no reader. When the time ends, RabbitMQ sends it back by itself. Each try waits longer.","SMS company এক মিনিট বন্ধ। একই সেকেন্ডে আবার চেষ্টায় লাভ নেই। Message-কে এমন waiting queue-তে রাখুন যার সময়সীমা (TTL) আছে, পাঠক নেই। সময় শেষ হলে RabbitMQ নিজেই ফেরত দেয়। প্রতিবার অপেক্ষা বাড়ে।","The phone is busy. You call again after 1 minute, then 5, then you write a letter.","Phone busy। ১ মিনিট পরে করেন, তারপর ৫ মিনিট, শেষে চিঠি লেখেন।",r`using System.Diagnostics;
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();

int[] waits = [500, 1000, 2000];                                // real life: 10 s, 1 min, 10 min
await channel.QueueDeclareAsync("sms", true, false, false);
await channel.QueueDeclareAsync("sms.dead", true, false, false);
foreach (var ms in waits)
    await channel.QueueDeclareAsync($"sms.wait.{ms}", true, false, false, new Dictionary<string, object?>
    {
        ["x-message-ttl"] = ms, ["x-dead-letter-exchange"] = "", ["x-dead-letter-routing-key"] = "sms"
    });

var watch = Stopwatch.StartNew();
var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, m) =>
{
    int tries = m.BasicProperties.Headers?.TryGetValue("tries", out var t) == true ? (int)t! : 0;
    string text = Encoding.UTF8.GetString(m.Body.Span);
    bool ok = text == "good" || (text == "slow company" && tries == 2);
    Console.WriteLine($"{watch.Elapsed.TotalSeconds,4:0.0} s  {text,-13} try {tries + 1}: {(ok ? "sent" : "failed")}");
    if (!ok)
    {
        string next = tries < waits.Length ? $"sms.wait.{waits[tries]}" : "sms.dead";
        var again = new BasicProperties(m.BasicProperties) { Headers = new Dictionary<string, object?> { ["tries"] = tries + 1 } };
        await channel.BasicPublishAsync("", next, false, again, m.Body);
    }
    await channel.BasicAckAsync(m.DeliveryTag, false);          // the old copy is finished
};
await channel.BasicConsumeAsync("sms", false, consumer);
foreach (var text in new[] { "good", "slow company", "wrong number" })
    await channel.BasicPublishAsync("", "sms", Encoding.UTF8.GetBytes(text));
await Task.Delay(4500);
Console.WriteLine("in the DLQ: " + await channel.MessageCountAsync("sms.dead"));`,"Thread.Sleep inside the consumer. The worker then stands still and good messages wait too.","Consumer-এর ভিতরে Thread.Sleep। তখন worker দাঁড়িয়ে থাকে, ভালো message-ও আটকে যায়।","Publish the copy, then ack. What if we crash between the two?","আগে কপি publish, পরে ack। মাঝখানে crash করলে?","The message is done twice, but never lost. That is the safer mistake. The next lesson makes 'twice' harmless.","Message দুইবার হয়, কিন্তু হারায় না। এই ভুলই নিরাপদ। পরের lesson 'দুইবার'-কে নির্দোষ করে।",cs()],
["The same message twice: idempotent consumer · একই message দুইবার: idempotent consumer","RabbitMQ promises 'at least once', so sometimes you get a message twice. Save each MessageId in the same database transaction as the work. If the id is already there, skip. This table is called an inbox.","RabbitMQ 'কমপক্ষে একবার' দেয়, তাই কখনো একই message দুইবার আসে। কাজের সঙ্গে একই database transaction-এ MessageId save করুন। Id আগে থেকে থাকলে বাদ দিন। এই table-কে inbox বলে।","The cashier stamps the cheque. If the same cheque comes again, he sees the stamp.","Cashier cheque-এ সিল দেন। একই cheque আবার এলে সিল দেখে চিনে ফেলেন।",r`using System.Text;
using Microsoft.EntityFrameworkCore;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

File.Delete("/tmp/inbox.db");
await using (var db = new BankDb()) { await db.Database.EnsureCreatedAsync(); db.Add(new Account { Id = 101, Balance = 1000 }); await db.SaveChangesAsync(); }

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();
await channel.QueueDeclareAsync("deposits", true, false, false);

var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, m) =>
{
    await using var db = new BankDb();
    string id = m.BasicProperties.MessageId!;
    db.Inbox.Add(new InboxRow { MessageId = id });              // the primary key stops a second copy
    (await db.Accounts.FindAsync(101))!.Balance += decimal.Parse(Encoding.UTF8.GetString(m.Body.Span));
    try { await db.SaveChangesAsync(); Console.WriteLine($"{id}: added"); }          // both rows, or none
    catch (DbUpdateException) { Console.WriteLine($"{id}: seen before, skipped"); }
    await channel.BasicAckAsync(m.DeliveryTag, false);
};
await channel.BasicConsumeAsync("deposits", false, consumer);

foreach (var id in new[] { "msg-1", "msg-2", "msg-1" })          // msg-1 comes two times
    await channel.BasicPublishAsync("", "deposits", false, new BasicProperties { MessageId = id, Persistent = true }, Encoding.UTF8.GetBytes("500"));
await Task.Delay(1500);
await using (var db = new BankDb()) Console.WriteLine($"balance: {(await db.Accounts.FindAsync(101))!.Balance} (1000 + 500 + 500)");

class Account { public int Id { get; set; } public decimal Balance { get; set; } }
class InboxRow { [System.ComponentModel.DataAnnotations.Key] public string MessageId { get; set; } = ""; }
class BankDb : DbContext
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<InboxRow> Inbox => Set<InboxRow>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=/tmp/inbox.db");
}`,"Checking 'have I seen this id?' first and saving later. Two workers can both see 'no'. Let the primary key decide.","আগে 'এই id দেখেছি?' check, পরে save। দুই worker-ই 'না' দেখতে পারে। সিদ্ধান্ত primary key-কে নিতে দিন।","Is 'exactly once' possible?","'ঠিক একবার' কি সম্ভব?","Delivery exactly once, no. But 'at least once' plus an inbox gives the same result.","Delivery ঠিক একবার হয় না। তবে 'কমপক্ষে একবার' + inbox একই ফল দেয়।",cs()],
  ],
  adv: [
["The outbox: database and message together · Outbox: database ও message একসঙ্গে","You save the order, then the app crashes before publishing. Now the order exists but nobody knows. Fix: save the message in an Outbox table in the same transaction. A background job reads the table and publishes.","Order save হলো, publish-এর আগে app crash করল। Order আছে, কেউ জানে না। সমাধান: একই transaction-এ message-ও Outbox table-এ save করুন। একটি background job table পড়ে publish করে।","You write 'post this letter' in your diary. Even if you fall asleep, tomorrow you see the note.","Diary-তে লিখলেন 'চিঠি পোস্ট করতে হবে'। ঘুমিয়ে গেলেও কাল দেখবেন।",r`using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RabbitMQ.Client;

File.Delete("/tmp/outbox.db");
await using (var db = new ShopDb()) await db.Database.EnsureCreatedAsync();

// 1. The API: one SaveChanges, two rows. Both are saved, or none.
await using (var db = new ShopDb())
{
    db.Orders.Add(new Order { Id = 7, Total = 450 });
    db.Outbox.Add(new OutboxRow { Key = "order.placed", Body = JsonSerializer.Serialize(new { orderId = 7, total = 450 }) });
    await db.SaveChangesAsync();
}
Console.WriteLine("order saved ... the app crashes here");

// 2. After the restart: the outbox job. In a real app it is a BackgroundService that runs every second.
await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync(new CreateChannelOptions(true, true));   // confirms on
await channel.ExchangeDeclareAsync("shop", ExchangeType.Topic, durable: true);
await channel.QueueDeclareAsync("sms", true, false, false);
await channel.QueueBindAsync("sms", "shop", "order.*");

Console.WriteLine($"round 1: {await SendOutbox()} sent");
Console.WriteLine($"round 2: {await SendOutbox()} sent");
var got = await channel.BasicGetAsync("sms", true);
Console.WriteLine($"sms service got {got!.BasicProperties.Type}: {Encoding.UTF8.GetString(got.Body.Span)}");

async Task<int> SendOutbox()
{
    await using var db = new ShopDb();
    var rows = await db.Outbox.Where(x => x.SentAt == null).OrderBy(x => x.Id).Take(100).ToListAsync();
    foreach (var row in rows)
    {
        await channel.BasicPublishAsync("shop", row.Key, true, new BasicProperties { MessageId = row.MessageId, Type = row.Key, Persistent = true }, Encoding.UTF8.GetBytes(row.Body));
        row.SentAt = DateTime.UtcNow;            // only after the broker confirmed
        await db.SaveChangesAsync();
    }
    return rows.Count;
}

class Order { public int Id { get; set; } public decimal Total { get; set; } }
class OutboxRow
{
    public long Id { get; set; }
    public string MessageId { get; set; } = Guid.NewGuid().ToString();
    public string Key { get; set; } = "";
    public string Body { get; set; } = "";
    public DateTime? SentAt { get; set; }
}
class ShopDb : DbContext
{
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OutboxRow> Outbox => Set<OutboxRow>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=/tmp/outbox.db");
}`,"Publishing inside the transaction, before commit. If the commit fails, you told the world about an order that does not exist.","Commit-এর আগে transaction-এর ভিতরে publish। Commit ব্যর্থ হলে নেই এমন order-এর খবর সবাইকে দিয়ে দিলেন।","The job crashes after publish and before SentAt. What then?","Publish-এর পরে, SentAt-এর আগে job crash করলে?","The message goes out again. The reader's inbox skips it. Outbox and inbox are a pair.","Message আবার যায়। পাঠকের inbox বাদ দেয়। Outbox আর inbox জোড়া।",cs()],
["Ask and wait for the answer (RPC) · প্রশ্ন করে উত্তরের অপেক্ষা (RPC)","You can also ask a question through RabbitMQ. Send two things with it: ReplyTo (where to answer) and CorrelationId (which question this is). Use it rarely. HTTP or gRPC is simpler for questions.","RabbitMQ দিয়ে প্রশ্নও করা যায়। সঙ্গে দুটি জিনিস দিন: ReplyTo (কোথায় উত্তর) ও CorrelationId (কোন প্রশ্নের উত্তর)। কম ব্যবহার করুন। প্রশ্নের জন্য HTTP বা gRPC সহজ।","You send a letter with a return envelope and a number on it.","ফেরত খাম ও একটি নম্বর দিয়ে চিঠি পাঠালেন।",r`using System.Collections.Concurrent;
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();

// ---- the service that answers ----
await using var server = await connection.CreateChannelAsync();
await server.QueueDeclareAsync("delivery-fee", true, false, false);
var worker = new AsyncEventingBasicConsumer(server);
worker.ReceivedAsync += async (_, m) =>
{
    int km = int.Parse(Encoding.UTF8.GetString(m.Body.Span));
    if (km > 100) await Task.Delay(2000);                            // very slow for far places
    await server.BasicPublishAsync("", m.BasicProperties.ReplyTo!, false,
        new BasicProperties { CorrelationId = m.BasicProperties.CorrelationId }, Encoding.UTF8.GetBytes($"{30 + km * 10} taka"));
    await server.BasicAckAsync(m.DeliveryTag, false);
};
await server.BasicConsumeAsync("delivery-fee", false, worker);

// ---- the one that asks ----
await using var client = await connection.CreateChannelAsync();
var open = new ConcurrentDictionary<string, TaskCompletionSource<string>>();
var replies = (await client.QueueDeclareAsync("", durable: false, exclusive: true, autoDelete: true)).QueueName;   // my private box
var listener = new AsyncEventingBasicConsumer(client);
listener.ReceivedAsync += (_, m) =>
{
    if (open.TryRemove(m.BasicProperties.CorrelationId ?? "", out var question)) question.TrySetResult(Encoding.UTF8.GetString(m.Body.Span));
    return Task.CompletedTask;
};
await client.BasicConsumeAsync(replies, autoAck: true, listener);

foreach (int km in new[] { 3, 12, 500 })
    Console.WriteLine($"{km} km: {await Ask(km)}");

async Task<string> Ask(int km)
{
    string id = Guid.NewGuid().ToString();
    var question = open[id] = new(TaskCreationOptions.RunContinuationsAsynchronously);
    await client.BasicPublishAsync("", "delivery-fee", false, new BasicProperties { ReplyTo = replies, CorrelationId = id, Expiration = "1000" }, Encoding.UTF8.GetBytes(km.ToString()));
    try { return await question.Task.WaitAsync(TimeSpan.FromSeconds(1)); }
    catch (TimeoutException) { open.TryRemove(id, out _); return "no answer in 1 second"; }
}`,"Waiting with no time limit. If the other side is down, your request hangs forever.","সময়সীমা ছাড়া অপেক্ষা। অন্য পাশ বন্ধ থাকলে request চিরকাল ঝুলে থাকে।","Why is Expiration set too?","Expiration-ও কেন?","After one second we no longer want the answer, so the worker should not do that old work.","এক সেকেন্ড পর উত্তর আর লাগে না, তাই worker যেন পুরনো কাজ না করে।",cs()],
["Quorum queues: safe when a server dies · Quorum queue: server মরলেও নিরাপদ","A quorum queue keeps a copy on several servers. Most of them must say 'saved' before it counts. It also counts failed tries for you. New since RabbitMQ 4.3: it can wait between tries by itself, so you do not need waiting queues.","Quorum queue কয়েকটি server-এ কপি রাখে। বেশিরভাগ server 'saved' বললে তবেই ধরা হয়। কতবার ব্যর্থ হলো তাও গোনে। RabbitMQ 4.3 থেকে নতুন: চেষ্টার মাঝে নিজেই অপেক্ষা করে, তাই আলাদা waiting queue লাগে না।","Three friends each keep the same note. If one loses it, two still have it.","তিন বন্ধু একই note রাখে। একজন হারালেও দুজনের কাছে আছে।",r`using System.Diagnostics;
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();

await channel.QueueDeclareAsync("transfers.dead", true, false, false, new Dictionary<string, object?> { ["x-queue-type"] = "quorum" });
await channel.QueueDeclareAsync("transfers", durable: true, exclusive: false, autoDelete: false, new Dictionary<string, object?>
{
    ["x-queue-type"] = "quorum",
    ["x-delivery-limit"] = 3,                          // give up after 3 failed tries come back
    ["x-delayed-retry-type"] = "failed",               // 4.3 and newer: wait before the next try
    ["x-delayed-retry-min"] = 500,                     // 0.5 s, then 1 s, then 1.5 s
    ["x-delayed-retry-max"] = 60_000,
    ["x-dead-letter-exchange"] = "",
    ["x-dead-letter-routing-key"] = "transfers.dead"
});
await channel.BasicPublishAsync("", "transfers", Encoding.UTF8.GetBytes("a message that always fails"));

var watch = Stopwatch.StartNew(); int tries = 0;
var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, m) =>
{
    object? failed = null; m.BasicProperties.Headers?.TryGetValue("x-delivery-count", out failed);
    Console.WriteLine($"{watch.Elapsed.TotalSeconds:0.0} s  try {++tries}, failed before: {failed ?? 0}");
    await channel.BasicRejectAsync(m.DeliveryTag, requeue: true);        // reject counts. nack does NOT count since 4.3
};
await channel.BasicConsumeAsync("transfers", false, consumer);
await Task.Delay(5000);
Console.WriteLine("in the DLQ: " + await channel.MessageCountAsync("transfers.dead"));

// How many servers can die?
foreach (int n in new[] { 1, 3, 5 }) Console.WriteLine($"{n} server(s): needs {n / 2 + 1} alive, {n - (n / 2 + 1)} may die");`,"BasicNackAsync with requeue: true on a quorum queue. Since 4.3 it is not counted, so a bad message can turn in a circle forever. Many old tutorials still show it.","Quorum queue-তে requeue: true দিয়ে BasicNackAsync। 4.3 থেকে এটি গোনা হয় না, তাই খারাপ message চিরকাল ঘুরতে পারে। অনেক পুরনো tutorial-এ এখনো এটিই দেখায়।","Two servers in a cluster: is that safe?","Cluster-এ দুটি server কি নিরাপদ?","No. When one dies, one is not 'most', so everything stops. Use 3 or 5.","না। একটি মরলে একটি 'বেশিরভাগ' নয়, সব থেমে যায়। ৩ বা ৫টি নিন।",cs({note:["Run on one server here. The counting and waiting are real, but copies need a cluster of 3.","এখানে এক server-এ চালানো। গোনা ও অপেক্ষা আসল, তবে কপি রাখতে ৩ server-এর cluster লাগে।"]})],
["Order, priority and expiry · ক্রম, priority ও মেয়াদ","Many workers can finish messages in a different order. If order matters, use 'single active consumer': one works, the others wait as a backup. You can also give urgent messages a priority, and let old ones expire.","অনেক worker থাকলে message ভিন্ন ক্রমে শেষ হতে পারে। ক্রম জরুরি হলে 'single active consumer' নিন: একজন কাজ করে, অন্যরা backup। জরুরি message-কে priority, পুরনোকে মেয়াদও দেওয়া যায়।","At the hospital an emergency goes first. Yesterday's ticket is not valid.","হাসপাতালে emergency আগে যায়। গতকালের ticket চলে না।",r`using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();

Console.WriteLine("ORDER: worker A stops after 3 messages, B takes over");
await channel.QueueDeclareAsync("account-101", true, false, false, new Dictionary<string, object?> { ["x-single-active-consumer"] = true });
var a = await Worker("A", stopAfter: 3);
var b = await Worker("B", stopAfter: 99);
for (int i = 1; i <= 6; i++) await channel.BasicPublishAsync("", "account-101", Encoding.UTF8.GetBytes($"step {i}"));
await Task.Delay(800); Console.WriteLine();

Console.WriteLine("PRIORITY: a high number goes first");
await channel.QueueDeclareAsync("patients", true, false, false, new Dictionary<string, object?> { ["x-max-priority"] = 5 });
foreach (var (who, p) in new[] { ("fever", 1), ("accident", 5), ("check-up", 0) })
    await channel.BasicPublishAsync("", "patients", false, new BasicProperties { Priority = (byte)p }, Encoding.UTF8.GetBytes(who));
await Task.Delay(200);
while (await channel.BasicGetAsync("patients", true) is { } m) Console.Write(Encoding.UTF8.GetString(m.Body.Span) + "  ");

Console.WriteLine("\nEXPIRY: an OTP is useless after a moment");
await channel.QueueDeclareAsync("otp", true, false, false);
await channel.BasicPublishAsync("", "otp", false, new BasicProperties { Expiration = "300" }, Encoding.UTF8.GetBytes("4821"));
await Task.Delay(100); Console.Write($"after 0.1 s: {await channel.MessageCountAsync("otp")} waiting, ");
await Task.Delay(500); Console.WriteLine($"after 0.6 s: {await channel.MessageCountAsync("otp")} waiting");

async Task<IChannel> Worker(string name, int stopAfter)
{
    var ch = await connection.CreateChannelAsync(); await ch.BasicQosAsync(0, 1, false);
    int n = 0; var consumer = new AsyncEventingBasicConsumer(ch);
    consumer.ReceivedAsync += async (_, m) =>
    {
        Console.Write($"{name}:{Encoding.UTF8.GetString(m.Body.Span)}  ");
        if (++n == stopAfter) await ch.BasicCancelAsync(m.ConsumerTag);     // first "no more", then the ack
        await ch.BasicAckAsync(m.DeliveryTag, false);
    };
    await ch.BasicConsumeAsync("account-101", false, consumer);
    return ch;
}`,"Thinking a queue keeps the order with five workers. The queue does. Your workers do not finish in order.","ভাবা যে পাঁচ worker থাকলেও ক্রম থাকে। Queue ক্রম রাখে, worker-রা সেই ক্রমে শেষ করে না।","One worker for all accounts is too slow. What now?","সব account-এ এক worker খুব ধীর। কী করব?","Split by account into several queues. Order is needed inside one account, not between accounts.","Account ধরে কয়েক queue-তে ভাগ করুন। ক্রম এক account-এর ভিতরে লাগে, account-দের মধ্যে নয়।",cs()],
["Streams: read old messages again · Stream: পুরনো message আবার পড়া","A queue deletes a message after the ack. A stream keeps it, like a notebook. Every reader has its own place in it. A new service can start from the first page.","Queue ack পেলে message মুছে দেয়। Stream খাতার মতো রেখে দেয়। প্রতিটি পাঠকের নিজের পাতা মনে থাকে। নতুন service প্রথম পাতা থেকে শুরু করতে পারে।","Radio (queue): you miss it, it is gone. YouTube (stream): play from any minute.","Radio (queue): মিস করলে শেষ। YouTube (stream): যেকোনো মিনিট থেকে চালান।",r`using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();
await channel.QueueDeclareAsync("order-history", durable: true, exclusive: false, autoDelete: false, new Dictionary<string, object?>
{
    ["x-queue-type"] = "stream",
    ["x-max-age"] = "7D",                          // keep 7 days
    ["x-max-length-bytes"] = 1_000_000_000L        // or 1 GB, whichever comes first
});
for (int i = 1; i <= 5; i++) await channel.BasicPublishAsync("", "order-history", Encoding.UTF8.GetBytes($"order {i}"));

await Read("report service, from the start ", "first");
await Read("report service, again          ", "first");
await Read("sms service, from offset 3     ", 3L);

async Task Read(string who, object offset)
{
    await using var ch = await connection.CreateChannelAsync();
    await ch.BasicQosAsync(0, 50, false);                       // a stream needs a prefetch
    var seen = new List<string>();
    var consumer = new AsyncEventingBasicConsumer(ch);
    consumer.ReceivedAsync += async (_, m) =>
    {
        seen.Add($"{m.BasicProperties.Headers!["x-stream-offset"]}={Encoding.UTF8.GetString(m.Body.Span)}");
        await ch.BasicAckAsync(m.DeliveryTag, false);           // means "send more", it does not delete
    };
    await ch.BasicConsumeAsync("order-history", false, "", new Dictionary<string, object?> { ["x-stream-offset"] = offset }, consumer);
    await Task.Delay(700);
    Console.WriteLine($"{who}: {string.Join(", ", seen)}");
}`,"No size or age limit. The stream grows until the disk is full.","আকার বা বয়সের সীমা না দেওয়া। Disk ভরা পর্যন্ত stream বাড়ে।","Stream or Kafka?","Stream নাকি Kafka?","You already run RabbitMQ and need replay sometimes: stream. The whole company lives on huge event logs: Kafka.","RabbitMQ আছেই, মাঝে মাঝে replay লাগে: stream। পুরো company বিশাল event log-এ চলে: Kafka।",cs()],
["The network breaks: reconnect and stop cleanly · Network কাটলে: আবার যুক্ত হওয়া ও ঠিকভাবে থামা","The library reconnects by itself and brings your consumers back. But the first connection is your job: try again until the broker is up. When the app stops, first stop taking work, then finish what you hold, then close.","Library নিজেই আবার connect করে ও consumer ফিরিয়ে আনে। তবে প্রথম connection আপনার কাজ: broker না ওঠা পর্যন্ত চেষ্টা করুন। App থামার সময় আগে নতুন কাজ নেওয়া বন্ধ, তারপর হাতের কাজ শেষ, তারপর close।","The shop closes: lock the door, serve the people inside, then go home.","দোকান বন্ধ: দরজা আটকান, ভিতরের লোকদের দিন, তারপর বাড়ি।",r`using System.Diagnostics;
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

var factory = new ConnectionFactory
{
    HostName = "localhost",
    AutomaticRecoveryEnabled = true, NetworkRecoveryInterval = TimeSpan.FromSeconds(1),      // both are on by default (5 s)
    ClientProvidedName = "sms-service"                          // you see this name on the web page
};
await using var connection = await FirstConnect();
connection.RecoverySucceededAsync += (_, _) => { Console.WriteLine("back online"); return Task.CompletedTask; };
connection.ConnectionShutdownAsync += (_, e) => { Console.WriteLine($"lost the connection ({e.Initiator})"); return Task.CompletedTask; };

await using var channel = await connection.CreateChannelAsync();
await channel.QueueDeclareAsync("sms", true, false, false);
int working = 0;
var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, m) =>
{
    Interlocked.Increment(ref working);
    try { await Task.Delay(300); await channel.BasicAckAsync(m.DeliveryTag, false); Console.WriteLine("done: " + Encoding.UTF8.GetString(m.Body.Span)); }
    finally { Interlocked.Decrement(ref working); }
};
string tag = await channel.BasicConsumeAsync("sms", false, consumer);
await channel.BasicPublishAsync("", "sms", Encoding.UTF8.GetBytes("before")); await Task.Delay(600);

Process.Start("docker", "exec rabbit rabbitmqctl close_all_connections test")!.WaitForExit();       // cut every connection
await Task.Delay(4000);
await channel.BasicPublishAsync("", "sms", Encoding.UTF8.GetBytes("after"));  await Task.Delay(150);

// ---- a clean stop ----
await channel.BasicCancelAsync(tag);                            // 1. no new work
while (Volatile.Read(ref working) > 0) await Task.Delay(50);    // 2. finish what is in my hand
await connection.CloseAsync();                                  // 3. say goodbye
Console.WriteLine("stopped, nothing half done");

async Task<IConnection> FirstConnect()
{
    for (int wait = 1; ; wait = Math.Min(wait * 2, 30))
        try { return await factory.CreateConnectionAsync(); }
        catch (Exception e) when (wait < 60) { Console.WriteLine($"{e.GetType().Name}, again in {wait} s"); await Task.Delay(wait * 1000); }
}`,"Assuming the broker is always up when your app starts. In Docker both start together, and your app is faster.","ধরে নেওয়া যে app চালুর সময় broker সবসময় চালু। Docker-এ দুটি একসঙ্গে ওঠে, আর আপনার app দ্রুত।","A message was in work when the network broke. What happens?","কাজ চলার সময় network কাটলে message-এর কী হয়?","The ack cannot arrive, so it is delivered again. The inbox makes this harmless.","Ack পৌঁছায় না, তাই আবার আসে। Inbox থাকলে ক্ষতি নেই।",cs({check:r`from dotnet_lab import rabbit, console
import os
rabbit(); f = os.environ["LESSON"]; t = open(f).read(); open(f, "w").write(t.replace('Process.Start("docker", "exec rabbit rabbitmqctl close_all_connections test")!', 'Process.Start(new ProcessStartInfo("docker", "exec rq rabbitmqctl close_all_connections test") { RedirectStandardOutput = true })!'))
console(packages=${PK})`})],
["MassTransit: less code, but read the licence · MassTransit: কম code, তবে licence পড়ুন","MassTransit makes the exchanges, queues, retries and error queues for you. You write a message and a consumer class. Important: version 9 needs a paid licence. Version 8 is free (Apache 2.0), but its official support ends after 2026.","MassTransit exchange, queue, retry ও error queue নিজে বানায়। আপনি শুধু message ও consumer class লেখেন। জরুরি: version 9-এ paid licence লাগে। Version 8 free (Apache 2.0), তবে ২০২৬-এর পর এর official support শেষ।","A ready kitchen instead of building your own stove. Check the rent first.","নিজে চুলা না বানিয়ে তৈরি রান্নাঘর। আগে ভাড়া জেনে নিন।",r`// dotnet add package MassTransit.RabbitMQ --version 8.5.13
using MassTransit;
using Shop;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddMassTransit(x =>
{
    x.AddConsumer<SendSms>();
    x.UsingRabbitMq((context, cfg) =>
    {
        cfg.Host("localhost");
        cfg.UseMessageRetry(retry => retry.Interval(2, TimeSpan.FromMilliseconds(300)));   // 1 try + 2 more
        cfg.ConfigureEndpoints(context);                                                   // makes the queues
    });
});
var app = builder.Build();
await app.StartAsync();

var bus = app.Services.GetRequiredService<IBus>();
await bus.Publish(new OrderPlaced(7, "01711"));
await bus.Publish(new OrderPlaced(8, "wrong"));
await Task.Delay(2500);
await app.StopAsync();

namespace Shop { public record OrderPlaced(int OrderId, string Phone); }      // the namespace becomes the exchange name
class SendSms : IConsumer<OrderPlaced>
{
    public Task Consume(ConsumeContext<OrderPlaced> context)
    {
        Console.WriteLine($"order {context.Message.OrderId}, try {context.GetRetryAttempt() + 1}");
        if (context.Message.Phone == "wrong") throw new InvalidOperationException("bad number");
        Console.WriteLine("   SMS sent");
        return Task.CompletedTask;
    }
}
// Failed messages wait in the queue "SendSms_error"`,"Running 'dotnet add package MassTransit' without a version at work. You get version 9, which needs a licence.","অফিসে version ছাড়া 'dotnet add package MassTransit' চালানো। Version 9 আসে, যার licence লাগে।","So what should I learn first?","তাহলে আগে কী শিখব?","The plain client, as in this section. Then any library is easy, because you know what it hides.","এই section-এর মতো সাধারণ client। তারপর যেকোনো library সহজ, কারণ ভিতরে কী হয় আপনি জানেন।",{lang:"csharp",check:`from dotnet_lab import rabbit, console, run
rabbit(); console(packages=("MassTransit.RabbitMQ@8.5.13",))
run("docker exec rq rabbitmqctl list_queues name messages --silent | sort", "/tmp", show="rabbitmqctl list_queues name messages")`,note:["Licence facts checked in December 2026 on masstransit.io. Other free choices to look at: Wolverine and Rebus.","Licence তথ্য ডিসেম্বর ২০২৬-এ masstransit.io-তে দেখা। আরও free বিকল্প: Wolverine ও Rebus।"]}],
  ],
  job: [
["Users, vhosts and permissions · User, vhost ও permission","Give each program its own user, and only the rights it needs: configure (make queues), write (send) and read (receive). A vhost is a separate room, for example test and live. Use TLS on port 5671 between servers.","প্রতিটি program-কে আলাদা user ও শুধু দরকারি অধিকার দিন: configure (queue বানানো), write (পাঠানো), read (পড়া)। Vhost আলাদা ঘর, যেমন test ও live। Server-দের মধ্যে port 5671-এ TLS দিন।","Bank staff have keys only for their own rooms.","ব্যাংকের কর্মীর কাছে শুধু নিজের ঘরের চাবি থাকে।",r`docker exec rabbit rabbitmqctl add_vhost live
docker exec rabbit rabbitmqctl add_user orders-api "$ORDERS_PASSWORD"
docker exec rabbit rabbitmqctl add_user sms-service "$SMS_PASSWORD"

# set_permissions -p VHOST USER  configure  write  read      ('^$' means nothing)
docker exec rabbit rabbitmqctl set_permissions -p live orders-api  '^shop$' '^shop$' '^$'
docker exec rabbit rabbitmqctl set_permissions -p live sms-service '^sms'   '^sms'   '^(sms|shop)'
docker exec rabbit rabbitmqctl list_permissions -p live --silent

# never leave the default user on a real server
docker exec rabbit rabbitmqctl delete_user guest

# C#:  the address comes from settings or a secret store, never from code
#      amqps://orders-api:PASSWORD@mq.bank.local:5671/live`,"One shared admin user in every program. If one leaks, the thief can read and delete everything.","সব program-এ এক admin user। একটি ফাঁস হলে চোর সব পড়তে ও মুছতে পারে।","May the orders API read the SMS queue?","Orders API কি SMS queue পড়তে পারে?","No. Its read right is '^$', which matches nothing.","না। তার read অধিকার '^$', যা কিছুর সঙ্গেই মেলে না।",{lang:"bash",check:r`from dotnet_lab import rabbit, run
import os
rabbit(); os.environ.update(ORDERS_PASSWORD="a1", SMS_PASSWORD="b2"); import dotnet_lab; dotnet_lab.env.update(ORDERS_PASSWORD="a1", SMS_PASSWORD="b2")
try:
    for line in open(os.environ["LESSON"]):
        if line.startswith("docker exec") and "delete_user" not in line: run(line.strip().replace("exec rabbit", "exec rq"), "/tmp", show=line.strip())
finally:
    run("docker exec rq rabbitmqctl delete_user orders-api; docker exec rq rabbitmqctl delete_user sms-service; docker exec rq rabbitmqctl delete_vhost live", "/tmp", quiet=True, ok=False)`}],
["Watch it: which numbers matter · নজর রাখা: কোন সংখ্যা জরুরি","Four numbers tell you almost everything: messages waiting, messages taken but not acked, number of consumers, and messages in the DLQ. You can read them with HTTP and alarm on them.","চারটি সংখ্যাই প্রায় সব বলে: কত অপেক্ষায়, কত নেওয়া কিন্তু ack হয়নি, কয়জন consumer, DLQ-তে কত। HTTP দিয়ে পড়ে alarm দেওয়া যায়।","A shop owner looks at the line, not at each customer.","দোকানি প্রতিটি customer নয়, লাইনটি দেখেন।",r`using System.Net.Http.Headers;
using System.Text;
using System.Text.Json.Nodes;
using RabbitMQ.Client;

await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var channel = await connection.CreateChannelAsync();
foreach (var q in new[] { "sms", "invoice", "invoice.dead" }) await channel.QueueDeclareAsync(q, true, false, false);
for (int i = 0; i < 1500; i++) await channel.BasicPublishAsync("", "sms", new byte[10]);
for (int i = 0; i < 2; i++) await channel.BasicPublishAsync("", "invoice.dead", new byte[10]);
await using var worker = await connection.CreateChannelAsync();
await worker.BasicConsumeAsync("invoice", false, new RabbitMQ.Client.Events.AsyncEventingBasicConsumer(worker));

using var http = new HttpClient { BaseAddress = new("http://localhost:15672") };
http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", Convert.ToBase64String(Encoding.UTF8.GetBytes("guest:guest")));
JsonArray queues;
do { await Task.Delay(1000); queues = (await http.GetFromJsonAsync<JsonArray>("/api/queues"))!; }       // the numbers come every 5 s
while (queues.Sum(q => (int?)q!["messages"] ?? 0) < 1502 || queues.All(q => ((int?)q!["consumers"] ?? 0) == 0));

foreach (var q in queues.OrderBy(q => (string)q!["name"]!))
{
    string name = (string)q!["name"]!; int waiting = (int)q["messages_ready"]!, consumers = (int)q["consumers"]!;
    string alarm = name.EndsWith(".dead") ? (waiting > 0 ? "ALARM: look at the failed messages" : "ok")
        : consumers == 0 ? "ALARM: nobody is reading" : waiting > 1000 ? "ALARM: the workers are too slow" : "ok";
    Console.WriteLine($"{name,-13} waiting={waiting,-5} consumers={consumers}  {alarm}");
}
// With Grafana: turn on the plugin rabbitmq_prometheus and read port 15692/metrics`,"Watching only CPU. A stopped worker uses 0% CPU, looks healthy and does nothing.","শুধু CPU দেখা। থেমে যাওয়া worker 0% CPU নেয়, সুস্থ দেখায়, কিন্তু কিছুই করে না।","The queue grows every day. First thing to check?","Queue প্রতিদিন বাড়ে। প্রথমে কী দেখবেন?","Compare 'messages in per second' with 'acks per second'. If in is bigger, add workers or make the work faster.","'প্রতি সেকেন্ডে আসা' আর 'প্রতি সেকেন্ডে ack' মেলান। আসা বেশি হলে worker বাড়ান বা কাজ দ্রুত করুন।",cs()],
["Test with a real broker · আসল broker দিয়ে test","A fake broker does not have DLQs or bindings, so it hides mistakes. Testcontainers starts a real RabbitMQ in Docker for your tests and removes it after.","নকল broker-এ DLQ বা binding নেই, তাই ভুল লুকায়। Testcontainers test-এর জন্য Docker-এ আসল RabbitMQ চালায়, পরে মুছে দেয়।","You test a boat in water, not on a table.","নৌকা টেবিলে নয়, পানিতে পরীক্ষা করেন।",r`// dotnet add package Testcontainers.RabbitMq
using System.Text;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using Testcontainers.RabbitMq;

public class RabbitFixture : IAsyncLifetime
{
    readonly RabbitMqContainer rabbit = new RabbitMqBuilder("rabbitmq:4-management-alpine").Build();
    public IConnection Connection { get; private set; } = null!;
    public async Task InitializeAsync()
    {
        await rabbit.StartAsync();
        Connection = await new ConnectionFactory { Uri = new(rabbit.GetConnectionString()) }.CreateConnectionAsync();
    }
    public async Task DisposeAsync() { await Connection.DisposeAsync(); await rabbit.DisposeAsync(); }
}

public class SmsQueueTests(RabbitFixture fixture) : IClassFixture<RabbitFixture>
{
    [Fact]
    public async Task Good_message_is_handled()
    {
        await using var channel = await fixture.Connection.CreateChannelAsync();
        var seen = await SmsWorker.Start(channel, "good");
        await channel.BasicPublishAsync("", "good", Encoding.UTF8.GetBytes("01711"));
        Assert.Equal("01711", await seen.Task.WaitAsync(TimeSpan.FromSeconds(5)));
    }

    [Fact]
    public async Task Bad_message_goes_to_the_dead_queue()
    {
        await using var channel = await fixture.Connection.CreateChannelAsync();
        await SmsWorker.Start(channel, "bad");
        await channel.BasicPublishAsync("", "bad", Encoding.UTF8.GetBytes("not a number"));
        for (int i = 0; i < 50 && await channel.MessageCountAsync("bad.dead") == 0; i++) await Task.Delay(100);   // wait, but not forever
        Assert.Equal(1u, await channel.MessageCountAsync("bad.dead"));
    }
}

public static class SmsWorker
{
    public static async Task<TaskCompletionSource<string>> Start(IChannel channel, string queue)
    {
        await channel.QueueDeclareAsync(queue + ".dead", true, false, false);
        await channel.QueueDeclareAsync(queue, true, false, false, new Dictionary<string, object?> { ["x-dead-letter-exchange"] = "", ["x-dead-letter-routing-key"] = queue + ".dead" });
        var seen = new TaskCompletionSource<string>();
        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += async (_, m) =>
        {
            string phone = Encoding.UTF8.GetString(m.Body.Span);
            if (!phone.All(char.IsDigit)) { await channel.BasicNackAsync(m.DeliveryTag, false, false); return; }
            seen.TrySetResult(phone);
            await channel.BasicAckAsync(m.DeliveryTag, false);
        };
        await channel.BasicConsumeAsync(queue, false, consumer);
        return seen;
    }
}`,"Task.Delay(5000) in each test. Slow, and still fails sometimes. Wait for the result, with a limit.","প্রতি test-এ Task.Delay(5000)। ধীর, তবু মাঝে মাঝে fail করে। ফলের জন্য অপেক্ষা করুন, সীমা দিয়ে।","Why a different queue name in each test?","প্রতি test-এ আলাদা queue নাম কেন?","So tests cannot steal each other's messages.","যাতে এক test অন্যটির message না নিয়ে নেয়।",{lang:"csharp",check:`from dotnet_lab import tests\ntests("Testcontainers.RabbitMq@4.17.0", "RabbitMQ.Client@7.3.1")`}],
["RabbitMQ, Kafka or something else? · RabbitMQ, Kafka নাকি অন্য কিছু?","All of them move messages, but each has its own strong side. Choose by the work, not by fashion.","সবাই message আনা-নেওয়া করে, তবে প্রত্যেকের আলাদা শক্তি। Fashion দেখে নয়, কাজ দেখে বাছুন।","A van, a train and a bike all carry things. A bike is best for one letter.","Van, train, bike সবই মাল নেয়। একটি চিঠির জন্য bike-ই সেরা।",r`                 STRONG SIDE                        CHOOSE IT WHEN
RabbitMQ         smart routing, retries, DLQ,       tasks and events between services
                 priorities, easy to run
Kafka            a huge log that is kept,           millions of events, analytics, replay,
                 many readers, replay               many teams read the same data
Azure Service    no server to care for, sessions    you live in Azure
Bus / AWS SQS    (order), scheduled messages        (or in AWS)
Redis Streams    very fast, small                   you already have Redis, losing a little is OK
Channel<T>       inside one process, no server      background work in one app, may be lost on restart
Hangfire/Quartz  jobs at a time, saved in the DB    "every night at 2", "in 3 days"

Three quick questions
1. Must a new reader see OLD messages?           yes -> Kafka or a stream
2. Is each message one task for one worker?      yes -> RabbitMQ or Service Bus
3. Is everything in one app?                     yes -> Channel<T>, no broker needed`,"Choosing Kafka for 100 messages a day. You pay with a lot of care and get nothing back.","দিনে ১০০ message-এ Kafka নেওয়া। অনেক দেখাশোনা লাগে, লাভ নেই।","Can a company use both?","Company কি দুটোই চালাতে পারে?","Yes, many do: RabbitMQ for tasks, Kafka for the big data flow.","হ্যাঁ, অনেকেই: কাজের জন্য RabbitMQ, বড় data প্রবাহে Kafka।",text],
["Project: bank SMS alert service · Project: ব্যাংকের SMS alert service","All parts in one small service: a transfer is saved with an outbox row, the job publishes with confirms, the worker has an inbox, retries with a wait, and a DLQ. Send the same transfer event twice and break the SMS company: the customer still gets exactly one SMS.","ছোট এক service-এ সব: transfer ও outbox row একসঙ্গে save, job confirm সহ publish, worker-এ inbox, অপেক্ষা সহ retry ও DLQ। একই event দুইবার পাঠান, SMS company বন্ধ রাখুন: customer তবু একটিই SMS পায়।","The bank's real promise: every debit tells you once. Not zero times, not two times.","ব্যাংকের আসল কথা: প্রতি debit-এ একবার জানাবে। শূন্যবার নয়, দুইবারও নয়।",r`using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

File.Delete("/tmp/alerts.db");
await using (var db = new BankDb()) { await db.Database.EnsureCreatedAsync(); db.AddRange(new Account { Id = 101, Phone = "01711", Balance = 5000 }, new Account { Id = 202, Phone = "", Balance = 100 }); await db.SaveChangesAsync(); }
await using var connection = await new ConnectionFactory { HostName = "localhost" }.CreateConnectionAsync();
await using var setup = await connection.CreateChannelAsync();
await setup.ExchangeDeclareAsync("bank", ExchangeType.Topic, durable: true);
await setup.QueueDeclareAsync("sms", true, false, false);
await setup.QueueBindAsync("sms", "bank", "transfer.done");
await setup.QueueDeclareAsync("sms.dead", true, false, false);
await setup.QueueDeclareAsync("sms.wait", true, false, false, new Dictionary<string, object?> { ["x-message-ttl"] = 400, ["x-dead-letter-exchange"] = "", ["x-dead-letter-routing-key"] = "sms" });
await SmsWorker.Start(connection);

await Transfer(101, 202, 500);
await Transfer(202, 101, 50);
await Transfer(101, 202, 99999);
await SendOutbox();
await SendOutbox(again: true);                                  // pretend the job crashed and sent everything twice
await Task.Delay(3000);
Console.WriteLine($"DLQ: {await setup.MessageCountAsync("sms.dead")} message(s)");

async Task Transfer(int from, int to, decimal amount)
{
    await using var db = new BankDb();
    var a = await db.Accounts.SingleAsync(x => x.Id == from); var b = await db.Accounts.SingleAsync(x => x.Id == to);
    if (a.Balance < amount) { Console.WriteLine($"transfer {from}->{to} {amount}: refused, no event"); return; }
    a.Balance -= amount; b.Balance += amount;
    db.Outbox.Add(new OutboxRow { Key = "transfer.done", Body = JsonSerializer.Serialize(new Debited(from, a.Phone, amount, a.Balance)) });
    await db.SaveChangesAsync();
    Console.WriteLine($"transfer {from}->{to} {amount}: saved");
}

async Task SendOutbox(bool again = false)
{
    await using var channel = await connection.CreateChannelAsync(new CreateChannelOptions(true, true));
    await using var db = new BankDb();
    foreach (var row in await db.Outbox.Where(x => again || !x.Sent).OrderBy(x => x.Id).ToListAsync())
    {
        await channel.BasicPublishAsync("bank", row.Key, true, new BasicProperties { MessageId = row.MessageId, Persistent = true }, Encoding.UTF8.GetBytes(row.Body));
        row.Sent = true; await db.SaveChangesAsync();
    }
}

static class SmsWorker
{
    static int calls;
    public static async Task Start(IConnection connection)
    {
        var channel = await connection.CreateChannelAsync(); await channel.BasicQosAsync(0, 1, false);
        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += async (_, m) =>
        {
            var e = JsonSerializer.Deserialize<Debited>(m.Body.Span)!; string id = m.BasicProperties.MessageId!;
            int tries = m.BasicProperties.Headers?.TryGetValue("tries", out var t) == true ? (int)t! : 0;
            await using var db = new BankDb();
            if (await db.Inbox.AnyAsync(x => x.MessageId == id)) Console.WriteLine("   second copy skipped");
            else
                try
                {
                    SendSms(e.Phone, $"{e.Amount} taka debited. Balance {e.Balance}");
                    db.Inbox.Add(new InboxRow { MessageId = id }); await db.SaveChangesAsync();
                }
                catch (Exception error)
                {
                    bool final = error is ArgumentException || tries >= 3;           // a bad number never gets better
                    Console.WriteLine($"   {error.Message} -> {(final ? "DLQ" : "wait and try again")}");
                    if (final) { db.ChangeTracker.Clear(); db.Inbox.Add(new InboxRow { MessageId = id }); await db.SaveChangesAsync(); }
                    await channel.BasicPublishAsync("", final ? "sms.dead" : "sms.wait", false,
                        new BasicProperties(m.BasicProperties) { Headers = new Dictionary<string, object?> { ["tries"] = tries + 1 } }, m.Body);
                }
            await channel.BasicAckAsync(m.DeliveryTag, false);
        };
        await channel.BasicConsumeAsync("sms", false, consumer);
    }
    static void SendSms(string phone, string text)
    {
        if (phone == "") throw new ArgumentException("no phone number");
        if (++calls <= 2) throw new HttpRequestException("SMS company is down");     // the first two calls fail
        Console.WriteLine($"   SMS to {phone}: {text}");
    }
}
record Debited(int Account, string Phone, decimal Amount, decimal Balance);
class Account { public int Id { get; set; } public string Phone { get; set; } = ""; public decimal Balance { get; set; } }
class OutboxRow { public long Id { get; set; } public string MessageId { get; set; } = Guid.NewGuid().ToString(); public string Key { get; set; } = ""; public string Body { get; set; } = ""; public bool Sent { get; set; } }
class InboxRow { [System.ComponentModel.DataAnnotations.Key] public string MessageId { get; set; } = ""; }
class BankDb : DbContext
{
    public DbSet<Account> Accounts => Set<Account>(); public DbSet<OutboxRow> Outbox => Set<OutboxRow>(); public DbSet<InboxRow> Inbox => Set<InboxRow>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=/tmp/alerts.db");
}`,"Thinking the inbox covers the SMS company too. If the app dies after the SMS and before saving, one more SMS goes out. If the company accepts a unique id, send it.","ভাবা যে inbox SMS company-কেও ঢাকে। SMS-এর পরে, save-এর আগে app মরলে আরেকটি SMS যাবে। Company unique id নিলে সেটি পাঠান।","What would you add before going live?","Live-এর আগে কী যোগ করবেন?","A user per service, quorum queues, an alarm on the DLQ and a page to send DLQ messages again.","প্রতি service-এ আলাদা user, quorum queue, DLQ-তে alarm, আর DLQ-র message আবার পাঠানোর page।",cs({note:["CV line: 'Built an SMS alert service with RabbitMQ (outbox, idempotent consumer, delayed retry, DLQ) in .NET 10.'","CV-তে লিখুন: 'Built an SMS alert service with RabbitMQ (outbox, idempotent consumer, delayed retry, DLQ) in .NET 10.'"]})],
["RabbitMQ interview questions · RabbitMQ interview প্রশ্ন","Interviewers rarely ask for commands. They ask what happens when something breaks. Answer in this order: what can go wrong, what protects us, what it costs.","Interview-তে command কম জিজ্ঞেস করে। জিজ্ঞেস করে কিছু ভাঙলে কী হয়। এই ক্রমে বলুন: কী ভুল হতে পারে, কী বাঁচায়, তার দাম কী।","They do not ask 'how do you drive?' They ask 'what do you do when the brake fails?'","'গাড়ি চালান কীভাবে?' নয়। 'Brake fail করলে কী করেন?'",r`Q  How do you make sure no message is lost?
A  Outbox + publisher confirms + durable quorum queue + persistent message + manual ack.

Q  How do you stop double work?
A  At-least-once means copies will come. Save the MessageId with the work in one transaction.

Q  Exchange or queue: where do you send?
A  To an exchange. Queues belong to the readers. The producer should not know them.

Q  Connection or channel?
A  Connection = one TCP line, expensive, one per app. Channel = light, one per consumer.
   Do not share one channel between threads that publish at the same time.

Q  ack, nack, reject?
A  ack = done. nack/reject with requeue false = to the DLQ. requeue true = back in the queue.

Q  The queue has 2 million messages. What do you do?
A  Are there consumers? Are they failing? Then add workers, raise prefetch, make the work faster.
   Set a max length, so the broker does not run out of disk.

Q  How do you keep the order?
A  One active consumer per queue. Need speed? Split by key (account id) into many queues.

Q  How do you change the shape of a message?
A  Only add optional fields. For a big change send a new type (OrderPlacedV2) next to the old one.

Q  When would you NOT use RabbitMQ?
A  The caller needs the answer now, everything is in one app, or you need a long replay log.`,"Saying 'RabbitMQ guarantees exactly once'. It does not. Say how you get the same effect.","'RabbitMQ ঠিক একবার দেয়' বলা। দেয় না। একই ফল কীভাবে পান সেটি বলুন।","What one picture should I be able to draw?","কোন একটি ছবি আঁকতে পারা উচিত?","Producer, outbox, exchange, queue, worker, inbox, wait queue, DLQ. That is the project in the lesson before this one.","Producer, outbox, exchange, queue, worker, inbox, wait queue, DLQ। এটিই আগের lesson-এর project।",text],
  ],
};
