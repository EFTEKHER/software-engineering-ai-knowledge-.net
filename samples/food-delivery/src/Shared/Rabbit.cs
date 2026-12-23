using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using RabbitMQ.Client;

namespace Food.Shared;

/// One connection for the whole app. It waits until RabbitMQ is up.
public sealed class Rabbit(IConfiguration config, ILogger<Rabbit> log) : IAsyncDisposable
{
    public const string Exchange = "food";
    readonly SemaphoreSlim gate = new(1);
    IConnection? connection;

    public async Task<IConnection> Connect(CancellationToken stop)
    {
        await gate.WaitAsync(stop);
        try
        {
            for (int wait = 1; connection is null; wait = Math.Min(wait * 2, 15))
                try
                {
                    var factory = new ConnectionFactory { Uri = new(config.GetConnectionString("Rabbit")!), ClientProvidedName = AppDomain.CurrentDomain.FriendlyName };
                    var c = await factory.CreateConnectionAsync(stop);
                    await using var channel = await c.CreateChannelAsync(cancellationToken: stop);
                    await channel.ExchangeDeclareAsync(Exchange, ExchangeType.Topic, durable: true, cancellationToken: stop);
                    connection = c;
                }
                catch (Exception e) when (e is not OperationCanceledException)
                {
                    log.LogWarning("RabbitMQ is not ready ({Error}). Again in {Seconds} s", e.GetType().Name, wait);
                    await Task.Delay(TimeSpan.FromSeconds(wait), stop);
                }
            return connection;
        }
        finally { gate.Release(); }
    }

    public bool IsOpen => connection?.IsOpen == true;
    public async ValueTask DisposeAsync() { if (connection is not null) await connection.DisposeAsync(); }
}
