using Food.Prices;
using Grpc.Core;
using Microsoft.EntityFrameworkCore;

namespace Food.Menu;

/// gRPC: the Orders service asks for the real price. It never trusts a price from the browser.
public class PriceService(MenuDb db) : Prices.Prices.PricesBase
{
    public override async Task<PriceReply> Get(PriceRequest request, ServerCallContext context)
    {
        var ids = request.DishIds.ToList();
        var dishes = await db.Dishes.Where(d => ids.Contains(d.Id) && d.Available).ToListAsync(context.CancellationToken);
        return new PriceReply { Dishes = { dishes.Select(d => new Prices.Dish { Id = d.Id, Name = d.Name, Poisha = (long)(d.Price * 100) }) } };
    }
}
