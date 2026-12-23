using Food.Orders.Domain;
using Food.Shared;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Food.Orders.Data;

/// The read side: one flat row per order, ready for the screen. No joins.
public class OrderView
{
    public Guid Id { get; set; }
    public string CustomerId { get; set; } = "";
    public string Status { get; set; } = "";
    public string? Reason { get; set; }
    public decimal Total { get; set; }
    public string Items { get; set; } = "";
    public DateTime PlacedAt { get; set; }
    public DateTime ChangedAt { get; set; }
}

/// "I have seen this request before": a double click makes only one order.
public class UsedKey { public required string CustomerId { get; init; } public required Guid Key { get; init; } public required Guid OrderId { get; init; } }

public class OrdersDb(DbContextOptions<OrdersDb> o) : ServiceDb(o)
{
    public DbSet<Order> Orders => Set<Order>();                  // write side
    public DbSet<OrderView> Views => Set<OrderView>();           // read side
    public DbSet<UsedKey> UsedKeys => Set<UsedKey>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);
        b.Entity<Order>(e =>
        {
            e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            e.ComplexProperty(x => x.Address);                                     // a value object becomes columns, not a table
            e.Ignore(x => x.Total);
            e.Property<uint>("Version").IsRowVersion();                            // two people at the same moment: the second gets an error
            e.HasIndex(x => new { x.Status, x.ChangedAt });
            e.OwnsMany(x => x.Items, i =>
            {
                i.ToTable("OrderItems");
                i.Property(x => x.Price).HasConversion(m => m.Taka, d => new Money(d)).HasPrecision(10, 2);
            });
            e.Navigation(x => x.Items).UsePropertyAccessMode(PropertyAccessMode.Field);
        });
        b.Entity<OrderView>().HasIndex(x => new { x.CustomerId, x.PlacedAt });
        b.Entity<UsedKey>().HasKey(x => new { x.CustomerId, x.Key });
    }
}

/// Runs inside every SaveChanges: the events of the domain become a read row and outbox messages, in the same transaction.
public class DomainEventsToOutbox : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(DbContextEventData data, InterceptionResult<int> result, CancellationToken stop = default)
    {
        var db = (OrdersDb)data.Context!;
        foreach (var e in db.ChangeTracker.Entries<Order>().SelectMany(x => x.Entity.TakeEvents()).ToList())
        {
            var o = e.Order;
            var view = await db.Views.FindAsync([o.Id], stop) ?? db.Views.Add(new OrderView
            {
                Id = o.Id, CustomerId = o.CustomerId, Total = o.Total.Taka, PlacedAt = o.ChangedAt,
                Items = string.Join(", ", o.Items.Select(i => $"{i.Quantity} x {i.Name}"))
            }).Entity;
            (view.Status, view.Reason, view.ChangedAt) = (o.Status.ToString(), e.Reason, o.ChangedAt);

            db.Publish(new OrderStatusChanged(o.Id, o.CustomerId, o.Status.ToString(), e.Reason));       // for the live screen
            switch (o.Status)
            {
                case OrderStatus.Placed: db.Publish(new OrderPlaced(o.Id, o.CustomerId, o.Total.Taka)); break;
                case OrderStatus.Paid: db.Publish(new OrderPaid(o.Id, [.. o.Items.Select(i => $"{i.Quantity} x {i.Name}")])); break;
                case OrderStatus.Cancelled: db.Publish(new OrderCancelled(o.Id, e.Reason ?? "", Refund: e.From == OrderStatus.Paid)); break;
            }
        }
        return result;
    }
}
