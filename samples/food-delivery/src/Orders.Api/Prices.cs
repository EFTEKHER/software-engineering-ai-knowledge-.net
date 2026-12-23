using Food.Orders.Domain;
using Food.Prices;
using Food.Shared;
using Grpc.Core;

namespace Food.Orders;

/// Our own small door to the Menu service. The tests put a fake one here.
public interface IPrices { Task<Dictionary<int, (string Name, Money Price)>> Get(IEnumerable<int> dishIds, CancellationToken stop); }

public class GrpcPrices(Prices.Prices.PricesClient client) : IPrices
{
    public async Task<Dictionary<int, (string Name, Money Price)>> Get(IEnumerable<int> dishIds, CancellationToken stop)
    {
        try
        {
            var reply = await client.GetAsync(new PriceRequest { DishIds = { dishIds.Distinct() } }, deadline: DateTime.UtcNow.AddSeconds(3), cancellationToken: stop);
            return reply.Dishes.ToDictionary(d => d.Id, d => (d.Name, new Money(d.Poisha / 100m)));
        }
        catch (RpcException e) when (e.StatusCode is StatusCode.Unavailable or StatusCode.DeadlineExceeded)
        {
            throw new NotNowException("The menu does not answer now. Please try again in a minute");
        }
    }
}
