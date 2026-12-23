using System.Net;
using System.Net.Http.Json;
using Food.Payments;
using Food.Shared;
using Microsoft.EntityFrameworkCore;

var builder = Host.CreateApplicationBuilder(args).AddTelemetry("payments");          // a worker: no web server at all
builder.Services.AddDatabase<PaymentsDb>(builder.Configuration);
builder.Services.AddHttpClient<Bank>(c => c.BaseAddress = new(builder.Configuration["Bank"]!))
    .AddStandardResilienceHandler();                                                  // retry, timeout and circuit breaker in one line
builder.Services.AddMessaging<PaymentsDb>("payments", on => on.On<OrderPlaced, TakeMoney>().On<OrderCancelled, GiveBack>());
var host = builder.Build();
await host.Migrate<PaymentsDb>();
host.Run();

namespace Food.Payments
{
    public class Payment { public Guid OrderId { get; init; } public decimal Amount { get; init; } public string Status { get; set; } = "Paid"; }

    public class PaymentsDb(DbContextOptions<PaymentsDb> o) : ServiceDb(o)
    {
        public DbSet<Payment> Payments => Set<Payment>();
        protected override void OnModelCreating(ModelBuilder b)
        {
            base.OnModelCreating(b);
            b.Entity<Payment>().HasKey(x => x.OrderId);
            b.Entity<Payment>().Property(x => x.OrderId).ValueGeneratedNever();
            b.Entity<Payment>().Property(x => x.Amount).HasPrecision(12, 2);
        }
    }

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
        }
    }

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
    }
}
