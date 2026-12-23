using Microsoft.ML.Data;

namespace LoanRisk;

/// <summary>One old loan. The API and the trainer use the same class, so the columns can never differ.</summary>
public class Loan
{
    [LoadColumn(0)] public string Work { get; set; } = "";          // job, shop or farm
    [LoadColumn(1)] public float Income { get; set; }               // thousand taka a month
    [LoadColumn(2)] public float Wants { get; set; }                // thousand taka
    [LoadColumn(3)] public float Months { get; set; }
    [LoadColumn(4)] public float OldDebt { get; set; }
    [LoadColumn(5)] public float LatePayments { get; set; }
    [LoadColumn(6)] public bool Failed { get; set; }                // the answer: was it not paid back?
}

public class Risk
{
    public float Probability { get; set; }
}

/// <summary>What the trainer writes beside the model. The API reads the limit and the normal values from it.</summary>
public record ModelCard(string Version, double Auc, double Cut, Dictionary<string, Spread> Normal);

/// <summary>How the values of one column are spread: borders of up to ten boxes, and the share of loans in each box.</summary>
public record Spread(float[] Borders, double[] Shares)
{
    public static double[] Count(IReadOnlyCollection<float> values, float[] borders)
    {
        var share = new double[borders.Length + 1];
        foreach (float v in values) share[borders.Count(b => v >= b)] += 1.0 / values.Count;
        return share;
    }
    public static Spread Of(float[] values)
    {
        float[] sorted = [.. values.Where(v => !float.IsNaN(v)).Order()];
        float[] borders = [.. Enumerable.Range(1, 9).Select(i => sorted[sorted.Length * i / 10]).Distinct()];     // Months has only 4 values
        return new(borders, Count(sorted, borders));
    }
    /// <summary>PSI: 0 is the same, above 0.2 the people asking are different from those in the training.</summary>
    public double Psi(IReadOnlyCollection<float> now) =>
        Math.Round(Count(now, Borders).Zip(Shares, (n, old) => (Math.Max(n, 0.001) - Math.Max(old, 0.001)) * Math.Log(Math.Max(n, 0.001) / Math.Max(old, 0.001))).Sum(), 2);
}

public static class Columns
{
    public static readonly string[] Numbers = [nameof(Loan.Income), nameof(Loan.Wants), nameof(Loan.Months), nameof(Loan.OldDebt), nameof(Loan.LatePayments)];
}
