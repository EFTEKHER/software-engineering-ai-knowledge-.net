using Food.Orders.Domain;

public class OrderTests
{
    static readonly DateTime Now = new(2026, 12, 23, 12, 0, 0, DateTimeKind.Utc);
    static readonly Address Home = new("Road 5", "Dhanmondi", "01711000000");
    static Order New(int quantity = 1, decimal price = 350) => Order.Place("rahim", Home, [(1, "Kacchi", new Money(price), quantity)], Now);

    [Fact]
    public void Total_is_price_times_quantity() => Assert.Equal(new Money(700), New(quantity: 2).Total);

    [Theory]
    [InlineData(0, 350)]            // nothing
    [InlineData(21, 350)]           // too many
    [InlineData(1, 60)]             // below 100 taka
    public void Bad_orders_are_refused(int quantity, decimal price) => Assert.Throws<DomainException>(() => New(quantity, price));

    [Fact]
    public void The_good_way()
    {
        var o = New(); o.Pay(Now); o.StartCooking(Now); o.FinishCooking(Now); o.Deliver(Now);
        Assert.Equal(OrderStatus.Delivered, o.Status);
        Assert.Equal(5, o.TakeEvents().Count);
        Assert.Empty(o.TakeEvents());                // an event is told only once
    }

    [Fact]
    public void You_cannot_cook_before_payment() => Assert.Throws<DomainException>(() => New().StartCooking(Now));

    [Fact]
    public void You_cannot_cancel_when_it_is_cooking()
    {
        var o = New(); o.Pay(Now); o.StartCooking(Now);
        var e = Assert.Throws<DomainException>(() => o.Cancel("changed my mind", Now));
        Assert.Contains("Too late", e.Message);
    }

    [Theory]
    [InlineData("123")]
    [InlineData("0171100000x")]
    [InlineData("11711000000")]
    public void Wrong_phone(string phone) => Assert.Throws<DomainException>(() => new Address("Road 5", "Dhanmondi", phone));
}
