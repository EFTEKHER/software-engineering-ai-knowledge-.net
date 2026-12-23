using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Food.Shared;

public class OrderFlowTests(OrdersApi api) : IClassFixture<OrdersApi>
{
    static HttpRequestMessage NewOrder(Guid key, int dish = 1)
    {
        var r = new HttpRequestMessage(HttpMethod.Post, "/v1") { Content = JsonContent.Create(new { address = new { street = "Road 5", area = "Dhanmondi", phone = "01711000000" }, lines = new[] { new { dishId = dish, quantity = 2 } } }) };
        r.Headers.Add("Idempotency-Key", key.ToString()); return r;
    }
    static async Task<Guid> Place(HttpClient http, Guid? key = null)
    {
        var answer = await http.SendAsync(NewOrder(key ?? Guid.NewGuid()));
        Assert.Equal(HttpStatusCode.Accepted, answer.StatusCode);
        return (Guid)(await answer.Content.ReadFromJsonAsync<JsonNode>())!["id"]!;
    }
    static async Task Until(HttpClient http, Guid id, string status)
    {
        string now = "";
        for (int i = 0; i < 100; i++) { now = (string)(await http.GetFromJsonAsync<JsonNode>($"/v1/{id}"))!["status"]!; if (now == status) return; await Task.Delay(100); }
        Assert.Fail($"waited 10 seconds for {status}, but it is {now}");
    }

    [Fact]
    public async Task A_paid_order_tells_the_kitchen()
    {
        var rahim = api.As("rahim"); var id = await Place(rahim);
        await api.Tell(new PaymentDone(id)); await Until(rahim, id, "Paid");
        for (int i = 0; i < 50 && !api.Events.Any(e => e.Key == "order.paid" && e.Body.Contains(id.ToString())); i++) await Task.Delay(100);
        Assert.Single(api.Events, e => e.Key == "order.paid" && e.Body.Contains(id.ToString()));
    }

    [Fact]
    public async Task Twenty_clicks_at_once_make_one_order()
    {
        var karim = api.As("karim"); var key = Guid.NewGuid();
        var ids = await Task.WhenAll(Enumerable.Range(0, 20).Select(_ => Place(karim, key)));
        Assert.Single(ids.Distinct());
        Assert.Single((await karim.GetFromJsonAsync<JsonArray>("/v1"))!);
    }

    [Fact]
    public async Task The_same_message_twice_is_done_once()
    {
        var salma = api.As("salma"); var id = await Place(salma); var message = Guid.NewGuid();
        await api.Tell(new PaymentDone(id), message); await api.Tell(new PaymentDone(id), message);
        await Until(salma, id, "Paid"); await Task.Delay(1000);
        Assert.Single(api.Events, e => e.Key == "order.paid" && e.Body.Contains(id.ToString()));
    }

    [Fact]
    public async Task Silent_kitchen_means_cancel_and_refund()
    {
        var mina = api.As("mina"); var id = await Place(mina);
        await api.Tell(new PaymentDone(id)); await Until(mina, id, "Cancelled");                  // the limit is 3 seconds in the tests
        for (int i = 0; i < 50 && !api.Events.Any(e => e.Key == "order.cancelled" && e.Body.Contains(id.ToString())); i++) await Task.Delay(100);
        Assert.Contains(api.Events, e => e.Key == "order.cancelled" && e.Body.Contains(id.ToString()) && e.Body.Contains("\"refund\":true"));
    }

    [Fact]
    public async Task Paid_after_the_customer_cancelled_means_refund()
    {
        var tania = api.As("tania"); var id = await Place(tania);
        Assert.Equal(HttpStatusCode.NoContent, (await tania.PostAsync($"/v1/{id}/cancel", null)).StatusCode);
        await api.Tell(new PaymentDone(id));                                                       // the bank was slow
        for (int i = 0; i < 50 && !api.Events.Any(e => e.Key == "order.cancelled" && e.Body.Contains(id.ToString()) && e.Body.Contains("\"refund\":true")); i++) await Task.Delay(100);
        Assert.Contains(api.Events, e => e.Key == "order.cancelled" && e.Body.Contains(id.ToString()) && e.Body.Contains("\"refund\":true"));
    }

    [Fact]
    public async Task You_see_only_your_own_orders()
    {
        var id = await Place(api.As("owner"));
        Assert.Equal(HttpStatusCode.NotFound, (await api.As("thief").GetAsync($"/v1/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await api.As("thief").PostAsync($"/v1/{id}/cancel", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await api.CreateClient().GetAsync("/v1")).StatusCode);
    }

    [Fact]
    public async Task A_dish_that_is_not_on_the_menu()
    {
        var answer = await api.As("rahim").SendAsync(NewOrder(Guid.NewGuid(), dish: 99));
        Assert.Equal(HttpStatusCode.Conflict, answer.StatusCode);
        Assert.Contains("not on the menu", await answer.Content.ReadAsStringAsync());
    }
}
