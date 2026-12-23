using Food.Menu;
using Food.Shared;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args).AddDefaults("menu").AddDatabase<MenuDb>();
builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddGrpc();
builder.Services.AddHybridCache();                                      // level 1 = memory, level 2 = Redis (if there is one)
if (builder.Configuration.GetConnectionString("Redis") is { Length: > 0 } redis)
    builder.Services.AddStackExchangeRedisCache(o => { o.Configuration = redis; o.InstanceName = "menu:"; });

var app = builder.Build().UseDefaults();
await app.Migrate<MenuDb>();
app.MapOpenApi();                                                       // /openapi/v1.json
app.MapControllers();
app.MapGrpcService<PriceService>();
app.Run();
