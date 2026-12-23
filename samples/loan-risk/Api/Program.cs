using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using LoanRisk;
using Microsoft.Extensions.ML;

var builder = WebApplication.CreateBuilder(args);
string folder = builder.Configuration["Models"] ?? "models";
builder.Services.AddPredictionEnginePool<Loan, Risk>()
    .FromFile(Path.Combine(folder, "loan.zip"), watchForChanges: true);        // a new file is taken over by itself
builder.Services.AddSingleton(new Memory(Path.Combine(folder, "card.json")));
builder.Services.AddValidation();
builder.Services.AddProblemDetails();
var app = builder.Build();

app.MapPost("/score", (Request q, PredictionEnginePool<Loan, Risk> pool, Memory memory, ILogger<Program> log) =>
{
    var loan = new Loan { Work = q.Work, Income = q.Income, Wants = q.Wants, Months = q.Months, OldDebt = q.OldDebt, LatePayments = q.LatePayments };
    var card = memory.Card();
    float risk = pool.Predict(loan).Probability;
    string answer = risk < card.Cut * 0.8 ? "yes" : risk < card.Cut * 1.5 ? "a person decides" : "no";

    // the reason: which one change would lower the risk most?
    var better = new (string Text, Action<Loan> Change)[]
    {
        ("smaller sum", l => l.Wants *= 0.6f), ("no late payments", l => l.LatePayments = 0), ("less old debt", l => l.OldDebt *= 0.3f),
    }.Select(c =>
    {
        var copy = new Loan { Work = loan.Work, Income = loan.Income, Wants = loan.Wants, Months = loan.Months, OldDebt = loan.OldDebt, LatePayments = loan.LatePayments };
        c.Change(copy);
        return (c.Text, Risk: pool.Predict(copy).Probability);
    }).MinBy(x => x.Risk);

    memory.Add(loan);
    log.LogInformation("score {Risk:N3} {Answer} model {Version}", risk, answer, card.Version);      // no names in the log
    return new Reply(answer, Math.Round(risk, 3), answer == "yes" ? null : $"{better.Text}: risk {better.Risk:P0}", card.Version);
});

app.MapGet("/drift", (Memory memory) => memory.Drift());
app.MapGet("/health", (Memory memory) => new { ok = true, model = memory.Card().Version });
app.Run();

public record Request([AllowedValues("job", "shop", "farm")] string Work, [Range(1, 5000)] float Income, [Range(1, 100_000)] float Wants,
    [Range(3, 120)] float Months, [Range(0, 100_000)] float OldDebt, [Range(0, 100)] float LatePayments);
public record Reply(string Answer, double Risk, string? WhatWouldHelp, string Model);

/// <summary>Keeps the last 1000 questions and compares them with the training data.</summary>
class Memory(string cardFile)
{
    readonly Queue<Loan> last = new();
    public ModelCard Card() => JsonSerializer.Deserialize<ModelCard>(File.ReadAllText(cardFile))!;
    public void Add(Loan l) { lock (last) { last.Enqueue(l); if (last.Count > 1000) last.Dequeue(); } }

    public object Drift()
    {
        Loan[] now; lock (last) now = [.. last];
        if (now.Length < 100) return new { questions = now.Length, state = "too few to say" };
        var psi = Card().Normal.ToDictionary(n => n.Key, n => n.Value.Psi([.. now.Select(l => Value(l, n.Key))]));
        return new { questions = now.Length, state = psi.Values.Max() > 0.2 ? "ALARM: train again" : "ok", psi };
    }
    static float Value(Loan l, string column) => column switch
    {
        nameof(Loan.Income) => l.Income, nameof(Loan.Wants) => l.Wants, nameof(Loan.Months) => l.Months, nameof(Loan.OldDebt) => l.OldDebt, _ => l.LatePayments,
    };
}

public partial class Program;
