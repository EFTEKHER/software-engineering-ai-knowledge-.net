using Food.Orders.Cqrs;
using Food.Orders.Data;
using Food.Orders.Domain;
using Microsoft.EntityFrameworkCore;

namespace Food.Orders.Features;

public record CancelOrder(Guid Id, string? CustomerId, string Reason) : ICommand<bool>;       // CustomerId null = the system does it
public record DeliverOrder(Guid Id) : ICommand<bool>;

public class CancelOrderHandler(OrdersDb db, TimeProvider clock) : IHandler<CancelOrder, bool>
{
    public async Task<bool> Handle(CancelOrder c, CancellationToken stop)
    {
        var order = await db.Orders.SingleOrDefaultAsync(o => o.Id == c.Id && (c.CustomerId == null || o.CustomerId == c.CustomerId), stop);
        if (order is null) return false;                                                     // not yours = not found
        order.Cancel(c.Reason, clock.GetUtcNow().UtcDateTime);
        await db.SaveChangesAsync(stop);
        return true;
    }
}

public class DeliverOrderHandler(OrdersDb db, TimeProvider clock) : IHandler<DeliverOrder, bool>
{
    public async Task<bool> Handle(DeliverOrder c, CancellationToken stop)
    {
        if (await db.Orders.FindAsync([c.Id], stop) is not { } order) return false;
        order.Deliver(clock.GetUtcNow().UtcDateTime);
        await db.SaveChangesAsync(stop);
        return true;
    }
}
