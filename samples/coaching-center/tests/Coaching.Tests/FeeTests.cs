using Coaching.Core;

namespace Coaching.Tests;

public class FeeTests                                                    // the rules, without a database
{
    readonly Fake fake = new();
    readonly CoachingService service;
    public FeeTests() => service = new(fake, fake, new Clock());

    [Fact] public void The_first_month_counts() => Assert.Equal(1000, Fee(paid: 0, joined: new(2026, 12, 20)).Due(new(2026, 12, 25)));
    [Fact] public void Three_months_minus_what_is_paid() => Assert.Equal(2500, Fee(paid: 500, joined: new(2026, 10, 31)).Due(new(2026, 12, 1)));
    [Fact] public void A_new_year_is_no_problem() => Assert.Equal(2000, Fee(paid: 0, joined: new(2026, 12, 1)).Due(new(2027, 1, 1)));

    [Fact] public async Task Paying_a_part_gives_the_rest_and_sends_an_sms()
    {
        fake.One = Fee(0, new(2026, 12, 1));
        Assert.Equal(600, await service.TakeFeeAsync(1, 400, Guid.NewGuid(), "teacher", default));
        Assert.Equal("Rahim: 400 taka received. Due: 600", Assert.Single(fake.Sms));
    }
    [Theory, InlineData(0), InlineData(-5), InlineData(1001)] public async Task A_wrong_amount_is_refused(decimal amount)
    {
        fake.One = Fee(0, new(2026, 12, 1));
        await Assert.ThrowsAsync<RuleBroken>(() => service.TakeFeeAsync(1, amount, Guid.NewGuid(), "teacher", default));
        Assert.Empty(fake.Payments);
    }
    [Fact] public async Task A_double_click_pays_once()
    {
        fake.One = Fee(0, new(2026, 12, 1)); var form = Guid.NewGuid();
        await service.TakeFeeAsync(1, 400, form, "teacher", default);
        await service.TakeFeeAsync(1, 400, form, "teacher", default);
        Assert.Single(fake.Payments);
    }
    [Fact] public async Task A_full_batch_takes_nobody()
    {
        fake.InBatch = 2;
        var e = await Assert.ThrowsAsync<RuleBroken>(() => service.AdmitAsync(new("Mina", "01711000000", 1), default));
        Assert.Contains("full", e.Message);
    }

    static StudentFee Fee(decimal paid, DateOnly joined) => new(1, "Rahim", "01711000000", "SSC Math", 1000, joined, paid);
    class Clock : TimeProvider { public override DateTimeOffset GetUtcNow() => new(2026, 12, 25, 6, 0, 0, TimeSpan.Zero); }
    class Fake : IStudents, ISms
    {
        public StudentFee? One; public int InBatch; public List<Payment> Payments { get; } = []; public List<string> Sms { get; } = [];
        public Task<List<Batch>> BatchesAsync(CancellationToken s) => Task.FromResult<List<Batch>>([new() { Id = 1, Name = "SSC Math", MonthlyFee = 1000, Seats = 2 }]);
        public Task<int> CountInBatchAsync(int id, CancellationToken s) => Task.FromResult(InBatch);
        public Task<StudentFee?> FeeAsync(int id, CancellationToken s) => Task.FromResult(One);
        public Task<bool> FormUsedAsync(Guid f, CancellationToken s) => Task.FromResult(Payments.Exists(p => p.FormId == f));
        public Task<(List<StudentFee> Items, int Total)> SearchAsync(string? w, int p, int z, CancellationToken s) => throw new NotImplementedException();
        public Task<List<StudentFee>> AllFeesAsync(CancellationToken s) => throw new NotImplementedException();
        public void Add(Student s) { }
        public void Add(Payment p) => Payments.Add(p);
        public Task SaveAsync(CancellationToken s) => Task.CompletedTask;
        public Task SendAsync(string phone, string text, CancellationToken s) { Sms.Add(text); return Task.CompletedTask; }
    }
}
