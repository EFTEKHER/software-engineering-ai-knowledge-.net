using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

namespace Food.Shared;

public interface IEventHandler<T> where T : IEvent { Task Handle(T e, CancellationToken stop); }

/// Does the work of one message only once.
public interface IInbox { Task<bool> Once(Guid messageId, Func<Task> work, CancellationToken stop); }

public class DbInbox<TDb>(TDb db) : IInbox where TDb : ServiceDb
{
    public async Task<bool> Once(Guid messageId, Func<Task> work, CancellationToken stop)
    {
        if (await db.Inbox.AnyAsync(x => x.Id == messageId, stop)) return false;
        db.Inbox.Add(new InboxMessage { Id = messageId });       // the primary key stops a second worker
        await work();
        await db.SaveChangesAsync(stop);                         // inbox + your data + your new events: all or nothing
        return true;
    }
}

/// For services without a database. A second copy does no harm there.
public class NoInbox : IInbox { public async Task<bool> Once(Guid id, Func<Task> work, CancellationToken stop) { await work(); return true; } }

/// "Which class handles which event" for one queue.
public class Subscriptions(IServiceCollection services)
{
    public Dictionary<string, Func<IServiceProvider, ReadOnlyMemory<byte>, CancellationToken, Task>> Handlers { get; } = [];
    public Subscriptions On<T, THandler>() where T : IEvent where THandler : class, IEventHandler<T>
    {
        services.AddScoped<THandler>();
        Handlers[T.Key] = (sp, body, stop) => sp.GetRequiredService<THandler>().Handle(JsonSerializer.Deserialize<T>(body.Span, JsonSerializerOptions.Web)!, stop);
        return this;
    }
}

public class EventConsumer(string queue, Subscriptions subscriptions, Rabbit rabbit, IServiceScopeFactory scopes, ILogger<EventConsumer> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        var connection = await rabbit.Connect(stop);
        await using var channel = await connection.CreateChannelAsync(cancellationToken: stop);
        await channel.QueueDeclareAsync(queue + ".dead", true, false, false, new Dictionary<string, object?> { ["x-queue-type"] = "quorum" }, cancellationToken: stop);
        await channel.QueueDeclareAsync(queue, true, false, false, new Dictionary<string, object?>
        {
            ["x-queue-type"] = "quorum", ["x-delivery-limit"] = 4,                                       // then to the dead queue
            ["x-delayed-retry-type"] = "failed", ["x-delayed-retry-min"] = 1000, ["x-delayed-retry-max"] = 60_000,      // RabbitMQ 4.3+
            ["x-dead-letter-exchange"] = "", ["x-dead-letter-routing-key"] = queue + ".dead"
        }, cancellationToken: stop);
        foreach (var key in subscriptions.Handlers.Keys) await channel.QueueBindAsync(queue, Rabbit.Exchange, key, cancellationToken: stop);
        await channel.BasicQosAsync(0, 10, false, stop);

        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += async (_, m) =>
        {
            using var _s = log.BeginScope("{Event} {MessageId}", m.RoutingKey, m.BasicProperties.MessageId);
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                bool first = await scope.ServiceProvider.GetRequiredService<IInbox>()
                    .Once(Guid.Parse(m.BasicProperties.MessageId!), () => subscriptions.Handlers[m.RoutingKey](scope.ServiceProvider, m.Body, stop), stop);
                log.LogInformation("{Queue}: {Event} {Result}", queue, m.RoutingKey, first ? "done" : "seen before, skipped");
                await channel.BasicAckAsync(m.DeliveryTag, false, stop);
            }
            catch (Exception e) when (!stop.IsCancellationRequested)
            {
                bool hopeless = e is JsonException or FormatException;                                      // it will never work
                log.LogError(e, "{Queue}: {Event} failed", queue, m.RoutingKey);
                await channel.BasicRejectAsync(m.DeliveryTag, requeue: !hopeless, stop);                     // reject is counted, nack is not
            }
        };
        await channel.BasicConsumeAsync(queue, false, consumer, stop);
        await Task.Delay(Timeout.Infinite, stop);
    }
}

public static class MessagingSetup
{
    /// The service sends and reads events, with its own database.
    public static IServiceCollection AddMessaging<TDb>(this IServiceCollection services, string queue, Action<Subscriptions>? on = null) where TDb : ServiceDb
    {
        services.AddSingleton<Rabbit>().AddHostedService<OutboxSender<TDb>>().AddScoped<IInbox, DbInbox<TDb>>();
        return on is null ? services : services.AddConsumer(queue, on);
    }
    /// The service only listens and has no database.
    public static IServiceCollection AddListener(this IServiceCollection services, string queue, Action<Subscriptions> on) =>
        services.AddSingleton<Rabbit>().AddScoped<IInbox, NoInbox>().AddConsumer(queue, on);

    static IServiceCollection AddConsumer(this IServiceCollection services, string queue, Action<Subscriptions> on)
    {
        var subscriptions = new Subscriptions(services); on(subscriptions);
        return services.AddHostedService(sp => ActivatorUtilities.CreateInstance<EventConsumer>(sp, queue, subscriptions));
    }
}
