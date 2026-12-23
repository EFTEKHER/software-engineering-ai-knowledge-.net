using System.Threading.RateLimiting;
using Food.Shared;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args).AddDefaults("gateway");
builder.Services.AddReverseProxy().LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(builder.Configuration.GetSection("Sites").Get<string[]>() ?? []).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    static string Who(HttpContext c) => c.User.Identity?.Name ?? c.Connection.RemoteIpAddress?.ToString() ?? "?";
    o.AddPolicy("normal", c => RateLimitPartition.GetTokenBucketLimiter(Who(c), _ => new() { TokenLimit = 60, TokensPerPeriod = 20, ReplenishmentPeriod = TimeSpan.FromSeconds(1) }));
    o.AddPolicy("login", c => RateLimitPartition.GetFixedWindowLimiter(Who(c), _ => new() { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));      // slows down password guessing
});

var app = builder.Build();
app.UseCors();
app.UseDefaults();
app.UseRateLimiter();
app.Use((http, next) => { http.Response.Headers.XContentTypeOptions = "nosniff"; http.Response.Headers.XFrameOptions = "DENY"; return next(); });
app.MapReverseProxy();
app.Run();
