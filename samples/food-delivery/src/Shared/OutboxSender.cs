using System.Diagnostics;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using RabbitMQ.Client;

namespace Food.Shared;

/// Reads the outbox table and sends each row to RabbitMQ. Many copies of a service can run it at the same time.
public class OutboxSender<TDb>(Rabbit rabbit, IServiceScopeFactory scopes, ILogger<OutboxSender<TDb>> log) : BackgroundService where TDb : ServiceDb
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        var connection = await rabbit.Connect(stop);
        await using var channel = await connection.CreateChannelAsync(new CreateChannelOptions(true, true), stop);     // publisher confirms
        using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(300));
        while (await timer.WaitForNextTickAsync(stop))
        {
            if (!channel.IsOpen)                                                    // the library reconnects by itself, we only wait
            {
                log.LogWarning("RabbitMQ is away. The messages stay safe in the outbox");
                await Task.Delay(TimeSpan.FromSeconds(3), stop);
                continue;
            }
            try { while (await SendSome(channel, stop) == 50) { } }                 // a full page? then there may be more
            catch (Exception e) when (e is not OperationCanceledException) { log.LogError(e, "Outbox failed, it tries again"); }
        }
    }

    async Task<int> SendSome(IChannel channel, CancellationToken stop)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<TDb>();
        await using var transaction = await db.Database.BeginTransactionAsync(stop);
        // SKIP LOCKED: two copies of this service never take the same row
        var rows = await db.Outbox.FromSql($"""SELECT * FROM "Outbox" WHERE "SentAt" IS NULL ORDER BY "CreatedAt" LIMIT 50 FOR UPDATE SKIP LOCKED""").ToListAsync(stop);
        foreach (var row in rows)
        {
            using var activity = Telemetry.Source.StartActivity("outbox " + row.Key, ActivityKind.Internal, row.TraceParent);
            var properties = new BasicProperties { MessageId = row.Id.ToString(), Type = row.Key, Persistent = true, ContentType = "application/json" };
            await channel.BasicPublishAsync(Rabbit.Exchange, row.Key, mandatory: false, properties, Encoding.UTF8.GetBytes(row.Body), stop);
            row.SentAt = DateTime.UtcNow;
        }
        await db.SaveChangesAsync(stop);
        await transaction.CommitAsync(stop);
        return rows.Count;
    }
}
