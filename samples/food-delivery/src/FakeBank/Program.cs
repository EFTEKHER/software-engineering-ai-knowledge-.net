// A play bank for your computer. It is sometimes down, and it says no above 5,000 taka.
using System.Collections.Concurrent;

var app = WebApplication.CreateBuilder(args).Build();
var done = new ConcurrentDictionary<string, bool>();
int calls = 0;

app.MapPost("/{what:regex(^(charge|refund)$)}", (string what, Charge c, HttpRequest http) =>
{
    if (Interlocked.Increment(ref calls) % 3 == 1) return Results.StatusCode(503);           // every third call fails
    string key = http.Headers["Idempotency-Key"].ToString();
    if (what == "charge" && c.Taka > 5000) return Results.StatusCode(402);
    if (done.TryAdd(key, true)) Console.WriteLine($"bank: {what} {c.Taka} taka");             // the same key again changes nothing
    return Results.Ok();
});
app.Run();
record Charge(decimal Taka);
