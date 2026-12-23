using System.ComponentModel.DataAnnotations;
using Food.Orders.Cqrs;
using Food.Orders.Data;
using Food.Orders.Domain;
using Food.Shared;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Food.Orders.Features;

public record PlaceOrder(string CustomerId, Guid Key, AddressInput Address, LineInput[] Lines) : ICommand<Guid>;
public record AddressInput([Required, MaxLength(200)] string Street, [Required, MaxLength(100)] string Area, [Required, RegularExpression("^01[0-9]{9}$")] string Phone);
public record LineInput([Range(1, int.MaxValue)] int DishId, [Range(1, 20)] int Quantity);

public class PlaceOrderHandler(OrdersDb db, IPrices prices, TimeProvider clock) : IHandler<PlaceOrder, Guid>
{
    public async Task<Guid> Handle(PlaceOrder c, CancellationToken stop)
    {
        if (await db.UsedKeys.FindAsync([c.CustomerId, c.Key], stop) is { } used) return used.OrderId;       // the same click again

        var dishes = await prices.Get(c.Lines.Select(l => l.DishId), stop);
        var lines = c.Lines.Select(l => dishes.TryGetValue(l.DishId, out var d) ? (l.DishId, d.Name, d.Price, l.Quantity) : throw new RuleException($"Dish {l.DishId} is not on the menu"));
        var order = Order.Place(c.CustomerId, new Address(c.Address.Street, c.Address.Area, c.Address.Phone), lines, clock.GetUtcNow().UtcDateTime);

        db.Add(order);
        db.Add(new UsedKey { CustomerId = c.CustomerId, Key = c.Key, OrderId = order.Id });
        try { await db.SaveChangesAsync(stop); }                 // order + key + read row + outbox: one transaction
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            db.ChangeTracker.Clear();                            // two clicks at the very same moment: the other one was faster
            return (await db.UsedKeys.SingleAsync(k => k.CustomerId == c.CustomerId && k.Key == c.Key, stop)).OrderId;
        }
        return order.Id;
    }
}
