using System.Security.Claims;
using Food.Orders;
using Food.Orders.Cqrs;
using Food.Orders.Data;
using Food.Orders.Features;
using Food.Prices;
using Food.Shared;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args).AddDefaults("orders");
builder.Services.AddSingleton<DomainEventsToOutbox>();
builder.Services.AddDbContext<OrdersDb>((sp, o) => o.UseNpgsql(builder.Configuration.GetConnectionString("Db")).AddInterceptors(sp.GetRequiredService<DomainEventsToOutbox>()));
builder.Services.AddHealthChecks().AddDbContextCheck<OrdersDb>(tags: ["ready"]);
builder.Services.AddCqrs().AddValidation().AddOpenApi();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddGrpcClient<Prices.PricesClient>(o => o.Address = new(builder.Configuration["MenuGrpc"] ?? "http://localhost:8081"));
builder.Services.AddScoped<IPrices, GrpcPrices>();
builder.Services.AddHostedService<KitchenTimeout>();
builder.Services.AddMessaging<OrdersDb>("orders", on => on
    .On<PaymentDone, OrderSaga>().On<PaymentFailed, OrderSaga>()
    .On<KitchenAccepted, OrderSaga>().On<KitchenRejected, OrderSaga>().On<KitchenReady, OrderSaga>());

var app = builder.Build().UseDefaults();
await app.Migrate<OrdersDb>();
app.MapOpenApi();

var orders = app.MapGroup("/v1").RequireAuthorization("customer");
orders.MapPost("/", async (NewOrder body, HttpRequest http, ClaimsPrincipal me, Sender send, CancellationToken stop) =>
{
    if (!Guid.TryParse(http.Headers["Idempotency-Key"], out var key)) return Results.Problem("Send an Idempotency-Key header (a new GUID for each new order)", statusCode: 400);
    var id = await send.Send(new PlaceOrder(me.FindFirstValue("sub")!, key, body.Address, body.Lines), stop);
    return Results.Accepted($"/api/orders/v1/{id}", new { id });
});
orders.MapGet("/", (DateTime? before, ClaimsPrincipal me, Sender send, CancellationToken stop) => send.Send(new MyOrders(me.FindFirstValue("sub")!, before), stop));
orders.MapGet("/{id:guid}", async (Guid id, ClaimsPrincipal me, Sender send, CancellationToken stop) =>
    await send.Send(new OneOrder(id, me.FindFirstValue("sub")!), stop) is { } view ? Results.Ok(view) : Results.NotFound());
orders.MapPost("/{id:guid}/cancel", async (Guid id, ClaimsPrincipal me, Sender send, CancellationToken stop) =>
    await send.Send(new CancelOrder(id, me.FindFirstValue("sub")!, "The customer cancelled"), stop) ? Results.NoContent() : Results.NotFound());

var staff = app.MapGroup("/v1/staff").RequireAuthorization("kitchen");
staff.MapPost("/{id:guid}/delivered", async (Guid id, Sender send, CancellationToken stop) => await send.Send(new DeliverOrder(id), stop) ? Results.NoContent() : Results.NotFound());
staff.MapGet("/sales", (Sender send, CancellationToken stop) => send.Send(new SalesToday(), stop));
app.Run();

public record NewOrder(AddressInput Address, [property: System.ComponentModel.DataAnnotations.Length(1, 20)] LineInput[] Lines);
public partial class Program;                     // so the tests can start this app
