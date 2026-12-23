using Food.Orders.Cqrs;
using Food.Orders.Data;
using Food.Orders.Domain;
using Food.Orders.Features;
using Food.Shared;
using Microsoft.EntityFrameworkCore;

namespace Food.Orders;

/// The saga: other services tell what happened, the order takes its next step.
public class OrderSaga(OrdersDb db, TimeProvider clock, ILogger<OrderSaga> log) :
    IEventHandler<PaymentDone>, IEventHandler<PaymentFailed>, IEventHandler<KitchenAccepted>, IEventHandler<KitchenRejected>, IEventHandler<KitchenReady>
{
    public async Task Handle(PaymentDone e, CancellationToken stop)
    {
        await Step(e.OrderId, (o, now) => o.Pay(now), stop);
        if ((await db.Orders.FindAsync([e.OrderId], stop))!.Status == OrderStatus.Cancelled)
            db.Publish(new OrderCancelled(e.OrderId, "Cancelled while the bank was working", Refund: true));      // the money came too late: give it back
    }
    public Task Handle(PaymentFailed e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.Cancel(e.Reason, now), stop);
    public Task Handle(KitchenAccepted e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.StartCooking(now), stop);
    public Task Handle(KitchenRejected e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.Cancel(e.Reason, now), stop);
    public Task Handle(KitchenReady e, CancellationToken stop) => Step(e.OrderId, (o, now) => o.FinishCooking(now), stop);

    async Task Step(Guid id, Action<Order, DateTime> next, CancellationToken stop)
    {
        var order = await db.Orders.SingleAsync(o => o.Id == id, stop);
        if (order.Status == OrderStatus.Cancelled) { log.LogInformation("Order {Id} is cancelled, the late message is ignored", id); return; }
        next(order, clock.GetUtcNow().UtcDateTime);
        // no SaveChanges here: the inbox saves everything together
    }
}

/// Nobody in the kitchen answers? After some minutes the order is cancelled and the money goes back.
public class KitchenTimeout(IServiceScopeFactory scopes, IConfiguration config, TimeProvider clock, ILogger<KitchenTimeout> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        var limit = TimeSpan.FromSeconds(config.GetValue("KitchenTimeoutSeconds", 600));
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(2));
        while (await timer.WaitForNextTickAsync(stop))
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                var old = clock.GetUtcNow().UtcDateTime - limit;
                var ids = await scope.ServiceProvider.GetRequiredService<OrdersDb>().Orders.Where(o => o.Status == OrderStatus.Paid && o.ChangedAt < old).Select(o => o.Id).Take(50).ToListAsync(stop);
                foreach (var id in ids) await scope.ServiceProvider.GetRequiredService<Sender>().Send(new CancelOrder(id, null, "The kitchen did not answer"), stop);
            }
            catch (Exception e) when (e is not OperationCanceledException) { log.LogError(e, "The timeout check failed, it tries again"); }
    }
}
