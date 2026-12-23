using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using LoanRisk;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.ML;
using Microsoft.AspNetCore.Hosting;
using Xunit;

public class DataTests
{
    static List<Loan> Good() => [.. Enumerable.Range(0, 2000).Select(i => new Loan { Work = "job", Income = 40, Wants = 200, Months = 12, Failed = i % 5 == 0 })];

    [Fact] public void Good_data_passes() => Assert.Empty(DataCheck.Problems(Good()));

    [Fact] public void Income_in_taka_and_not_in_thousands_is_noticed()
    {
        var rows = Good();
        foreach (var l in rows.Take(100)) l.Income = 40_000;
        Assert.Contains("Income: 100 bad rows", DataCheck.Problems(rows));
    }

    [Fact] public void A_file_without_failures_is_noticed()
    {
        var rows = Good();
        rows.ForEach(l => l.Failed = false);
        Assert.Contains(DataCheck.Problems(rows), p => p.Contains("cannot be right"));
    }
}

/// <summary>What everybody at the bank knows must also hold for the model. MODELS is the folder with the live model.</summary>
public class ModelTests
{
    static readonly string folder = Environment.GetEnvironmentVariable("MODELS")!;
    static float Risk(Action<Loan> change)
    {
        var ml = new MLContext();
        var engine = ml.Model.CreatePredictionEngine<Loan, Risk>(ml.Model.Load(Path.Combine(folder, "loan.zip"), out _));
        var l = new Loan { Work = "job", Income = 50, Wants = 300, Months = 24, OldDebt = 50, LatePayments = 1 };
        change(l);
        return engine.Predict(l).Probability;
    }

    [Fact] public void Late_payments_raise_the_risk() => Assert.True(Risk(l => l.LatePayments = 6) > Risk(l => l.LatePayments = 0) + 0.1);
    [Fact] public void More_income_lowers_the_risk() => Assert.True(Risk(l => l.Income = 150) < Risk(l => l.Income = 25));
    [Fact] public void An_unknown_income_does_not_crash() => Assert.InRange(Risk(l => l.Income = float.NaN), 0, 1);
}

public class ApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    readonly HttpClient web = factory.WithWebHostBuilder(b => b.UseSetting("Models", Environment.GetEnvironmentVariable("MODELS"))).CreateClient();
    static object Ask(string work = "job", float income = 60, float late = 0) => new { work, income, wants = 100, months = 24, oldDebt = 0, latePayments = late };

    [Fact] public async Task A_careful_customer_gets_a_yes()
    {
        var r = await web.PostAsJsonAsync("/score", Ask());
        Assert.Equal("yes", (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("answer").GetString());
    }

    [Fact] public async Task Wrong_input_is_refused() =>
        Assert.Equal(HttpStatusCode.BadRequest, (await web.PostAsJsonAsync("/score", Ask(work: "pirate", income: -5))).StatusCode);

    [Fact] public async Task Two_hundred_at_once()
    {
        var all = await Task.WhenAll(Enumerable.Range(0, 200).Select(_ => web.PostAsJsonAsync("/score", Ask(late: 9))));
        Assert.All(all, r => Assert.Equal(HttpStatusCode.OK, r.StatusCode));
        var answers = await Task.WhenAll(all.Select(r => r.Content.ReadAsStringAsync()));
        Assert.Single(answers.Distinct());                      // the pool never mixes two people
    }
}
