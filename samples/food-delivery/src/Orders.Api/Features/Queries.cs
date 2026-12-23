using Food.Orders.Cqrs;
using Food.Orders.Data;
using Microsoft.EntityFrameworkCore;

namespace Food.Orders.Features;

public record MyOrders(string CustomerId, DateTime? Before) : IQuery<List<OrderView>>;
public record OneOrder(Guid Id, string CustomerId) : IQuery<OrderView?>;
public record SalesToday : IQuery<List<SalesRow>>;
public record SalesRow(string Status, int Orders, decimal Taka);

public class QueryHandlers(OrdersDb db) : IHandler<MyOrders, List<OrderView>>, IHandler<OneOrder, OrderView?>, IHandler<SalesToday, List<SalesRow>>
{
    // paging by "before this time" stays fast on page 1000, Skip() does not
    public Task<List<OrderView>> Handle(MyOrders q, CancellationToken stop) => db.Views.AsNoTracking()
        .Where(v => v.CustomerId == q.CustomerId && (q.Before == null || v.PlacedAt < q.Before)).OrderByDescending(v => v.PlacedAt).Take(20).ToListAsync(stop);

    public Task<OrderView?> Handle(OneOrder q, CancellationToken stop) => db.Views.AsNoTracking().SingleOrDefaultAsync(v => v.Id == q.Id && v.CustomerId == q.CustomerId, stop);

    // a report: plain SQL is fine on the read side. {today} becomes a safe SQL parameter
    public Task<List<SalesRow>> Handle(SalesToday q, CancellationToken stop)
    {
        var today = DateTime.UtcNow.Date;
        return db.Database.SqlQuery<SalesRow>($"""
            SELECT "Status", count(*)::int AS "Orders", sum("Total") AS "Taka" FROM "Views" WHERE "PlacedAt" >= {today} GROUP BY "Status" ORDER BY "Status"
            """).ToListAsync(stop);
    }
}
