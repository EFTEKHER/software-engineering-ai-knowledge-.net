using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json.Nodes;

namespace Food.Web;

public record Dish(int Id, string Name, decimal Price);
public record OrderView(Guid Id, string Status, string? Reason, decimal Total, string Items, DateTime PlacedAt);
public record Ticket(Guid Id, string[] Items, string Status);
public record Token(string AccessToken, string Role);

public class Session { public Token? Token { get; set; } }

/// The pages talk only to the gateway. They do not know that there are many services behind it.
public class Api(HttpClient http, Session session)
{
    public string LiveUrl => new Uri(http.BaseAddress!, "/live").ToString();
    public Task<List<Dish>> Menu() => Get<List<Dish>>("/api/menu");
    public Task<List<OrderView>> Orders() => Get<List<OrderView>>("/api/orders/v1");
    public Task<List<Ticket>> Tickets() => Get<List<Ticket>>("/api/kitchen/tickets");
    public async Task Enter(bool isNew, string email, string password) =>
        session.Token = await (await Send(HttpMethod.Post, "/api/users/" + (isNew ? "register" : "login"), new { email, password })).Content.ReadFromJsonAsync<Token>();
    public Task Order(Guid key, string street, string area, string phone, IEnumerable<(int Id, int Quantity)> lines) =>
        Send(HttpMethod.Post, "/api/orders/v1", new { address = new { street, area, phone }, lines = lines.Select(l => new { dishId = l.Id, quantity = l.Quantity }) }, key);
    public Task Post(string path, object? body = null) => Send(HttpMethod.Post, path, body ?? new { });

    async Task<T> Get<T>(string path) => (await (await Send(HttpMethod.Get, path)).Content.ReadFromJsonAsync<T>())!;
    async Task<HttpResponseMessage> Send(HttpMethod method, string path, object? body = null, Guid? key = null)
    {
        using var request = new HttpRequestMessage(method, path);
        if (session.Token is { } t) request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", t.AccessToken);
        if (key is not null) request.Headers.Add("Idempotency-Key", key.ToString());
        if (body is not null) request.Content = JsonContent.Create(body);
        var answer = await http.SendAsync(request);
        if (answer.IsSuccessStatusCode) return answer;
        var problem = await answer.Content.ReadFromJsonAsync<JsonNode>();                  // our services always send ProblemDetails
        string text = (string?)problem?["detail"] ?? (string?)problem?["title"] ?? "Error";
        if (problem?["errors"] is JsonObject errors) text += " " + string.Join(" ", errors.SelectMany(e => e.Value!.AsArray().Select(x => (string?)x)));
        throw new InvalidOperationException(text);
    }
}
