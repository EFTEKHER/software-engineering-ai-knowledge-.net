using Food.Live;
using Food.Shared;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

var builder = WebApplication.CreateBuilder(args).AddDefaults("live");
var signalr = builder.Services.AddSignalR();
if (builder.Configuration.GetConnectionString("Redis") is { Length: > 0 } redis) signalr.AddStackExchangeRedis(redis);        // many copies of this service
builder.Services.AddSingleton<IUserIdProvider, SubAsUser>();
builder.Services.PostConfigure<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme, o => o.Events = new JwtBearerEvents
{
    OnMessageReceived = c => { if (c.Request.Path.StartsWithSegments("/live")) c.Token = c.Request.Query["access_token"].FirstOrDefault() ?? c.Token; return Task.CompletedTask; }
});
builder.Services.AddListener("live", on => on.On<OrderStatusChanged, TellTheCustomer>().On<KitchenTicketChanged, TellTheKitchen>());
var app = builder.Build().UseDefaults();
app.MapHub<LiveHub>("/live");
app.Run();

namespace Food.Live
{
    public interface ILiveClient { Task OrderChanged(Guid orderId, string status, string? reason); }

    [Authorize]
    public class LiveHub : Hub<ILiveClient>
    {
        public override async Task OnConnectedAsync() { if (Context.User!.IsInRole("kitchen")) await Groups.AddToGroupAsync(Context.ConnectionId, "kitchen"); }
    }

    public class SubAsUser : IUserIdProvider { public string? GetUserId(HubConnectionContext c) => c.User.FindFirst("sub")?.Value; }

    /// RabbitMQ in, SignalR out: the bridge between the servers and the screen.
    public class TellTheCustomer(IHubContext<LiveHub, ILiveClient> hub) : IEventHandler<OrderStatusChanged>
    {
        public Task Handle(OrderStatusChanged e, CancellationToken stop) => hub.Clients.User(e.CustomerId).OrderChanged(e.OrderId, e.Status, e.Reason);
    }

    public class TellTheKitchen(IHubContext<LiveHub, ILiveClient> hub) : IEventHandler<KitchenTicketChanged>
    {
        public Task Handle(KitchenTicketChanged e, CancellationToken stop) => hub.Clients.Group("kitchen").OrderChanged(e.OrderId, e.Status, null);
    }
}
