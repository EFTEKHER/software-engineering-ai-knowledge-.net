using System.Threading.RateLimiting;
using Coaching.Core;
using Coaching.Infrastructure;
using Coaching.Web;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((context, log) => log.ReadFrom.Configuration(context.Configuration).Enrich.FromLogContext());

builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddScoped<CoachingService>();
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddIdentity<IdentityUser, IdentityRole>(o => { o.Password.RequiredLength = 10; o.Password.RequireNonAlphanumeric = false; o.Password.RequireUppercase = false; o.Lockout.MaxFailedAccessAttempts = 5; })
    .AddEntityFrameworkStores<CoachingDb>().AddDefaultTokenProviders();
builder.Services.AddAuthentication().AddBearerToken(IdentityConstants.BearerScheme);             // tokens for the phone app
builder.Services.ConfigureApplicationCookie(o => { o.LoginPath = "/Account/Login"; o.AccessDeniedPath = "/Account/Denied"; });
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())     // every page needs a login
    .AddPolicy("Office", p => p.RequireRole("Admin"));

builder.Services.AddControllersWithViews(o => { o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()); o.Filters.Add<RuleFilter>(); });
builder.Services.AddProblemDetails();
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = 429;
    o.AddPolicy("login", http => RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress, _ => new() { PermitLimit = 20, Window = TimeSpan.FromMinutes(1) }));
});
builder.Services.AddHealthChecks();

var app = builder.Build();
if (!app.Environment.IsDevelopment()) { app.UseExceptionHandler("/Account/Error"); app.UseHsts(); }
app.UseSerilogRequestLogging();
app.MapStaticAssets().AllowAnonymous();
app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapHealthChecks("/health").AllowAnonymous();
app.MapControllerRoute("default", "{controller=Students}/{action=Index}/{id?}");
app.MapPhoneApi();
await FirstData.AddAsync(app);
app.Run();

public partial class Program;                                             // so the tests can find this app
