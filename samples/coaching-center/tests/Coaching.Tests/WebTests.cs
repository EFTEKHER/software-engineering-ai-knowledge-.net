using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Coaching.Core;
using Coaching.Infrastructure;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace Coaching.Tests;

public class App : WebApplicationFactory<Program>                        // the real app with its own database file
{
    readonly string file = Path.Combine(Path.GetTempPath(), Guid.NewGuid() + ".db");
    protected override void ConfigureWebHost(IWebHostBuilder b) => b.UseSetting("ConnectionStrings:Db", "Data Source=" + file).UseSetting("FirstPassword", "test-pass-123");
}
public class WebTests(App app) : IClassFixture<App>
{
    [Fact] public async Task A_stranger_is_sent_to_the_login()
    {
        var answer = await app.CreateClient(new() { AllowAutoRedirect = false }).GetAsync("/");
        Assert.Equal(HttpStatusCode.Redirect, answer.StatusCode);
        Assert.Contains("/Account/Login", answer.Headers.Location!.ToString());
    }
    [Fact] public async Task The_phone_api_needs_a_token() => Assert.Equal(HttpStatusCode.Unauthorized, (await app.CreateClient().GetAsync("/api/dues")).StatusCode);

    [Fact] public async Task A_payment_changes_the_due_in_the_real_database()
    {
        using var scope = app.Services.CreateScope();
        var service = scope.ServiceProvider.GetRequiredService<CoachingService>();
        int id = await service.AdmitAsync(new("Salma", "01999000000", 1), default);
        await service.TakeFeeAsync(id, 300, Guid.NewGuid(), "test", default);

        var client = app.CreateClient();
        var login = await (await client.PostAsJsonAsync("/api/login", new { email = "teacher@coaching.com", password = "test-pass-123" })).Content.ReadFromJsonAsync<JsonElement>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login.GetProperty("accessToken").GetString());
        var student = await client.GetFromJsonAsync<JsonElement>("/api/students/" + id);
        Assert.Equal(700, student.GetProperty("due").GetDecimal());
    }
}
