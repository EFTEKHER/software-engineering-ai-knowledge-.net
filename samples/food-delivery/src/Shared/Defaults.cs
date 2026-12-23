using System.Diagnostics;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using Npgsql;
using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;

namespace Food.Shared;

public static class Telemetry { public static readonly ActivitySource Source = new("Food"); }

/// The user did something the rules do not allow. The API answers 409 with this text.
public class RuleException(string message) : Exception(message);
/// A service that we need does not answer. The API answers 503.
public class NotNowException(string message) : Exception(message);

/// Everything that every service needs, written once.
public static class Defaults
{
    /// Logs, traces, metrics: for web services and workers.
    public static T AddTelemetry<T>(this T builder, string service) where T : IHostApplicationBuilder
    {
        builder.Logging.ClearProviders().AddJsonConsole(o => o.IncludeScopes = true);
        var telemetry = builder.Services.AddOpenTelemetry().ConfigureResource(r => r.AddService(service))
            .WithTracing(t => t.AddSource("Food", "RabbitMQ.Client.*").AddNpgsql().AddHttpClientInstrumentation()
                .AddAspNetCoreInstrumentation(o => o.Filter = c => !c.Request.Path.StartsWithSegments("/health")))
            .WithMetrics(m => m.AddMeter("Food").AddAspNetCoreInstrumentation().AddHttpClientInstrumentation().AddMeter("System.Runtime"));
        if (builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"] is { Length: > 0 })
            telemetry.WithTracing(t => t.AddOtlpExporter()).WithMetrics(m => m.AddOtlpExporter());
        return builder;
    }

    public static WebApplicationBuilder AddDefaults(this WebApplicationBuilder builder, string service)
    {
        builder.AddTelemetry(service);
        builder.Services.AddProblemDetails();                               // every error has the same JSON shape
        builder.Services.AddExceptionHandler<ErrorHandler>();
        builder.Services.AddHealthChecks();
        builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
        {
            o.MapInboundClaims = false;                                     // keep "sub" and "role" as they are
            o.TokenValidationParameters = new()
            {
                ValidIssuer = "food", ValidAudience = "food", NameClaimType = "sub", RoleClaimType = "role",
                IssuerSigningKey = Key(builder.Configuration)
            };
        });
        builder.Services.AddAuthorizationBuilder()
            .AddPolicy("customer", p => p.RequireRole("customer"))
            .AddPolicy("kitchen", p => p.RequireRole("kitchen"));
        return builder;
    }

    public static SymmetricSecurityKey Key(IConfiguration config) => new(Encoding.UTF8.GetBytes(config["Jwt:Key"] is { Length: >= 32 } k ? k : throw new InvalidOperationException("Jwt:Key needs 32 letters or more")));

    public static WebApplicationBuilder AddDatabase<TDb>(this WebApplicationBuilder builder) where TDb : DbContext
    {
        builder.Services.AddDatabase<TDb>(builder.Configuration);
        builder.Services.AddHealthChecks().AddDbContextCheck<TDb>(tags: ["ready"]);
        return builder;
    }
    public static IServiceCollection AddDatabase<TDb>(this IServiceCollection services, IConfiguration config) where TDb : DbContext =>
        services.AddDbContext<TDb>(o => o.UseNpgsql(config.GetConnectionString("Db"), n => n.MigrationsAssembly(typeof(TDb).Assembly.GetName().Name)));

    /// Makes the tables when the service starts. Good for one copy. With many copies run "dotnet ef migrations bundle" in the pipeline.
    public static async Task Migrate<TDb>(this IHost host) where TDb : DbContext
    {
        await using var scope = host.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<TDb>().Database.MigrateAsync();
    }

    public static WebApplication UseDefaults(this WebApplication app)
    {
        app.UseExceptionHandler();
        app.UseStatusCodePages();
        app.Use(async (http, next) =>                                       // a small middleware: the user can tell us this number
        {
            http.Response.Headers["X-Trace-Id"] = Activity.Current?.TraceId.ToString();
            await next();
        });
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });                          // is the program alive?
        app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });      // can it take work?
        return app;
    }

    class ErrorHandler(IProblemDetailsService problems, ILogger<ErrorHandler> log) : IExceptionHandler
    {
        public async ValueTask<bool> TryHandleAsync(HttpContext http, Exception error, CancellationToken stop)
        {
            (int status, string title) = error switch
            {
                RuleException => (409, error.Message),
                NotNowException => (503, error.Message),
                BadHttpRequestException => (400, "The request is not valid"),
                DbUpdateConcurrencyException => (409, "Somebody changed it at the same moment. Load it again"),
                _ => (500, "Something went wrong on our side")               // never show the real error to the world
            };
            if (status == 500) log.LogError(error, "Unexpected error");
            http.Response.StatusCode = status;
            return await problems.TryWriteAsync(new() { HttpContext = http, ProblemDetails = new ProblemDetails { Status = status, Title = title } });
        }
    }
}
