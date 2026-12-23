namespace LoanRisk;

public static class DataCheck
{
    public static List<string> Problems(IReadOnlyList<Loan> rows)
    {
        var found = new List<string>();
        if (rows.Count < 1000) found.Add($"only {rows.Count} rows");
        void Rule(string name, Func<Loan, bool> bad)
        {
            int n = rows.Count(bad);
            if (n > rows.Count * 0.01) found.Add($"{name}: {n} bad rows");       // a few are normal, 1% is an alarm
        }
        Rule("Income", l => l.Income is not (> 0 and < 5000));
        Rule("Wants", l => l.Wants is not (> 0 and < 100_000));
        Rule("Work", l => l.Work is not ("job" or "shop" or "farm"));
        double failed = rows.Count(l => l.Failed) / (double)Math.Max(1, rows.Count);
        if (failed is < 0.02 or > 0.5) found.Add($"{failed:P0} failed, that cannot be right");
        return found;
    }
}
