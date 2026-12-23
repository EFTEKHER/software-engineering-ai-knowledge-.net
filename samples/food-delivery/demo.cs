#!/usr/bin/env dotnet
// One day in the life of the shop, from the outside:  dotnet run demo.cs
// (.NET 10 can run a single .cs file, no project needed)
#:package Microsoft.AspNetCore.SignalR.Client
#:property PublishAot=false
#:property JsonSerializerIsReflectionEnabledByDefault=true

using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.SignalR.Client;

string url = Environment.GetEnvironmentVariable("GATEWAY") ?? "http://localhost:8080";
string kitchenPassword = Environment.GetEnvironmentVariable("KITCHEN_PASSWORD") ?? "change-me-too";
var seen = new ConcurrentDictionary<Guid, List<string>>();

Console.WriteLine("1. A new customer and the kitchen come in");
var rahim = await Enter("register", $"rahim{Guid.NewGuid():N}@mail.com", "biryani-123");
var salma = await Enter("register", $"salma{Guid.NewGuid():N}@mail.com", "biryani-123");
var kitchen = await Enter("login", "kitchen@food.local", kitchenPassword);
await using var live = new HubConnectionBuilder().WithUrl(url + "/live", o => o.AccessTokenProvider = () => Task.FromResult(rahim.DefaultRequestHeaders.Authorization!.Parameter)).Build();
live.On<Guid, string, string?>("OrderChanged", (id, status, reason) => { lock (seen) seen.GetOrAdd(id, []).Add(reason is null ? status : $"{status} ({reason})"); });
await live.StartAsync();

Console.WriteLine("\n2. Menu");
foreach (var d in (await rahim.GetFromJsonAsync<JsonArray>("/api/menu"))!) Console.WriteLine($"   {d!["id"]}  {d["name"]}  {d["price"]:0} taka");

Console.WriteLine("\n3. A good order. The customer clicks twice, only one order is made");
var key = Guid.NewGuid();
var first = await Order(rahim, key, (1, 2), (3, 2));
var second = await Order(rahim, key, (1, 2), (3, 2));
Console.WriteLine($"   same order both times: {first == second}");
await Until(kitchen, first, "New");
await Kitchen(first, "accept"); await See(first, "Cooking");
await Kitchen(first, "ready"); await See(first, "Ready");
await Post(kitchen, $"/api/orders/v1/staff/{first}/delivered"); await See(first, "Delivered");
Show(first);

Console.WriteLine("\n4. Too expensive: the bank says no");
var big = await Order(rahim, Guid.NewGuid(), (4, 1)); await See(big, "Cancelled"); Show(big);

Console.WriteLine("\n5. The kitchen has no beef: the money goes back");
var beef = await Order(rahim, Guid.NewGuid(), (2, 1)); await Until(kitchen, beef, "New");
await Kitchen(beef, "reject", new { reason = "No beef today" }); await See(beef, "Cancelled"); Show(beef);

Console.WriteLine("\n6. Things that must not work");
await Refused("order without login", new HttpClient { BaseAddress = new(url) }.GetAsync("/api/orders/v1"));
await Refused("Salma reads Rahim's order", salma.GetAsync($"/api/orders/v1/{first}"));
await Refused("a customer opens the kitchen", rahim.GetAsync("/api/kitchen/tickets"));
await Refused("cancel after delivery", rahim.PostAsync($"/api/orders/v1/{first}/cancel", null));
await Refused("wrong phone number", rahim.SendAsync(NewOrder(Guid.NewGuid(), "12", (1, 1))));
await Refused("order below 100 taka", rahim.SendAsync(NewOrder(Guid.NewGuid(), "01711000000", (3, 1))));

Console.WriteLine("\n7. The report for the owner");
await Task.Delay(500);
foreach (var row in (await kitchen.GetFromJsonAsync<JsonArray>("/api/orders/v1/staff/sales"))!) Console.WriteLine($"   {row!["status"],-10} {row["orders"]} order(s)  {row["taka"]:0} taka");

async Task<HttpClient> Enter(string how, string email, string password)
{
    var http = new HttpClient { BaseAddress = new(url) };
    var answer = await http.PostAsJsonAsync("/api/users/" + how, new { email, password });
    answer.EnsureSuccessStatusCode();
    http.DefaultRequestHeaders.Authorization = new("Bearer", (string)(await answer.Content.ReadFromJsonAsync<JsonNode>())!["accessToken"]!);
    return http;
}
HttpRequestMessage NewOrder(Guid key, string phone, params (int Dish, int Quantity)[] lines)
{
    var r = new HttpRequestMessage(HttpMethod.Post, "/api/orders/v1") { Content = JsonContent.Create(new { address = new { street = "Road 5", area = "Dhanmondi", phone }, lines = lines.Select(l => new { dishId = l.Dish, quantity = l.Quantity }) }) };
    r.Headers.Add("Idempotency-Key", key.ToString()); return r;
}
async Task<Guid> Order(HttpClient who, Guid key, params (int, int)[] lines)
{
    var answer = await who.SendAsync(NewOrder(key, "01711000000", lines));
    if (!answer.IsSuccessStatusCode) throw new Exception(await answer.Content.ReadAsStringAsync());
    return (Guid)(await answer.Content.ReadFromJsonAsync<JsonNode>())!["id"]!;
}
async Task Post(HttpClient who, string path, object? body = null) => (await who.PostAsJsonAsync(path, body ?? new { })).EnsureSuccessStatusCode();
Task Kitchen(Guid id, string what, object? body = null) => Post(kitchen, $"/api/kitchen/tickets/{id}/{what}", body);
async Task Until(HttpClient who, Guid id, string status) => await Wait(async () => (await who.GetFromJsonAsync<JsonArray>("/api/kitchen/tickets"))!.Any(t => (Guid)t!["id"]! == id && (string)t["status"]! == status), $"ticket {status}");
Task See(Guid id, string status) => Wait(() => { lock (seen) return Task.FromResult(seen.GetOrAdd(id, []).Any(s => s.StartsWith(status))); }, status);
void Show(Guid id) { lock (seen) Console.WriteLine("   live on the phone: " + string.Join(" -> ", seen[id])); }
static async Task Wait(Func<Task<bool>> ok, string what)
{
    for (int i = 0; i < 150; i++) { if (await ok()) return; await Task.Delay(200); }
    throw new TimeoutException("waited 30 seconds for: " + what);
}
static async Task Refused(string what, Task<HttpResponseMessage> call)
{
    var answer = await call; string text = "";
    if (answer.Content.Headers.ContentLength != 0) text = (string?)JsonNode.Parse(await answer.Content.ReadAsStringAsync())?["title"] ?? "";
    Console.WriteLine($"   {what,-30} {(int)answer.StatusCode} {text}{(answer.IsSuccessStatusCode ? "  <- BAD!" : "")}");
}
