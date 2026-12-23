using System.ComponentModel.DataAnnotations;
using Food.Kitchen;
using Food.Shared;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args).AddDefaults("kitchen").AddDatabase<KitchenDb>();
builder.Services.AddValidation();
builder.Services.AddMessaging<KitchenDb>("kitchen", on => on.On<OrderPaid, NewTicket>().On<OrderCancelled, DropTicket>());
var app = builder.Build().UseDefaults();
await app.Migrate<KitchenDb>();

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
}

public record Reject([Required, MaxLength(200)] string Reason);

namespace Food.Kitchen
{
    /// The kitchen has its own small idea of an order: what to cook. No price, no address.
    public class Ticket { public Guid Id { get; init; } public string[] Items { get; init; } = []; [ConcurrencyCheck] public string Status { get; set; } = "New"; public DateTime CreatedAt { get; init; } = DateTime.UtcNow; }

    public class KitchenDb(DbContextOptions<KitchenDb> o) : ServiceDb(o)
    {
        public DbSet<Ticket> Tickets => Set<Ticket>();
        protected override void OnModelCreating(ModelBuilder b) { base.OnModelCreating(b); b.Entity<Ticket>().Property(x => x.Id).ValueGeneratedNever(); }
    }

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
    }
}
