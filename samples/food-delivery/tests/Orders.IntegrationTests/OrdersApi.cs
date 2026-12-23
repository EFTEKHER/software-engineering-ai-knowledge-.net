using System.Collections.Concurrent;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Food.Orders;
using Food.Orders.Domain;
using Food.Shared;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;
using Testcontainers.PostgreSql;
using Testcontainers.RabbitMq;

/// The real Orders service with a real database and a real broker. Only the Menu service is a fake.
public class OrdersApi : WebApplicationFactory<Program>, IAsyncLifetime
{
    const string JwtKey = "a-key-only-for-the-tests-0123456789-0123";
    readonly PostgreSqlContainer db = new PostgreSqlBuilder("postgres:17-alpine").Build();
    readonly RabbitMqContainer rabbit = new RabbitMqBuilder("rabbitmq:4-management-alpine").Build();
    IChannel channel = null!;
    public ConcurrentQueue<(string Key, string Body)> Events { get; } = [];

    public async Task InitializeAsync()
    {
        await Task.WhenAll(db.StartAsync(), rabbit.StartAsync());
        var connection = await new ConnectionFactory { Uri = new(rabbit.GetConnectionString()) }.CreateConnectionAsync();
        channel = await connection.CreateChannelAsync();
        await channel.ExchangeDeclareAsync(Rabbit.Exchange, ExchangeType.Topic, durable: true);
        var spy = (await channel.QueueDeclareAsync("", false, true, true)).QueueName;               // hears everything
        await channel.QueueBindAsync(spy, Rabbit.Exchange, "#");
        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += (_, m) => { Events.Enqueue((m.RoutingKey, Encoding.UTF8.GetString(m.Body.Span))); return Task.CompletedTask; };
        await channel.BasicConsumeAsync(spy, true, consumer);
    }

    protected override void ConfigureWebHost(IWebHostBuilder web)
    {
        web.UseSetting("Jwt:Key", JwtKey).UseSetting("ConnectionStrings:Db", db.GetConnectionString())
           .UseSetting("ConnectionStrings:Rabbit", rabbit.GetConnectionString()).UseSetting("KitchenTimeoutSeconds", "3");
        web.ConfigureTestServices(s => s.Replace(ServiceDescriptor.Scoped<IPrices, FakePrices>()));
    }

    public HttpClient As(string user, string role = "customer")
    {
        var http = CreateClient();
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = "food", Audience = "food", Expires = DateTime.UtcNow.AddMinutes(5), Subject = new ClaimsIdentity([new("sub", user), new("role", role)]),
            SigningCredentials = new(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(JwtKey)), SecurityAlgorithms.HmacSha256)
        });
        http.DefaultRequestHeaders.Authorization = new("Bearer", token);
        return http;
    }

    /// Plays another service.
    public async Task Tell<T>(T e, Guid? messageId = null) where T : IEvent =>
        await channel.BasicPublishAsync(Rabbit.Exchange, T.Key, false, new BasicProperties { MessageId = (messageId ?? Guid.NewGuid()).ToString() }, JsonSerializer.SerializeToUtf8Bytes(e, JsonSerializerOptions.Web));

    async Task IAsyncLifetime.DisposeAsync() { await base.DisposeAsync(); await db.DisposeAsync(); await rabbit.DisposeAsync(); }

    class FakePrices : IPrices
    {
        public Task<Dictionary<int, (string Name, Money Price)>> Get(IEnumerable<int> ids, CancellationToken stop) =>
            Task.FromResult(ids.Where(i => i == 1).ToDictionary(i => i, _ => ("Kacchi", new Money(350))));
    }
}
