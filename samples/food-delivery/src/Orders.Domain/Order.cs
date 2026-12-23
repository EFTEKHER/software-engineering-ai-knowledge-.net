namespace Food.Orders.Domain;

public enum OrderStatus { Placed, Paid, Cooking, Ready, Delivered, Cancelled }

/// Something that happened inside an order. The rest of the service listens.
public record OrderChanged(Order Order, OrderStatus From, string? Reason);

public class OrderItem
{
    public int DishId { get; private set; }
    public string Name { get; private set; } = "";
    public Money Price { get; private set; }               // the price on the day of the order, it never changes later
    public int Quantity { get; private set; }
    private OrderItem() { }                                // for EF Core
    internal OrderItem(int dishId, string name, Money price, int quantity) => (DishId, Name, Price, Quantity) = (dishId, name, price, quantity);
}

/// The aggregate root. You can change an order only through these methods, so the rules always hold.
public class Order
{
    public static readonly Money Smallest = new(100);
    readonly List<OrderItem> items = [];
    readonly List<OrderChanged> events = [];

    public Guid Id { get; private set; }
    public string CustomerId { get; private set; } = "";
    public Address Address { get; private set; } = null!;
    public OrderStatus Status { get; private set; }
    public DateTime ChangedAt { get; private set; }
    public IReadOnlyList<OrderItem> Items => items;
    public Money Total => items.Aggregate(new Money(0), (sum, i) => sum + i.Price * i.Quantity);

    private Order() { }

    public static Order Place(string customerId, Address address, IEnumerable<(int DishId, string Name, Money Price, int Quantity)> lines, DateTime now)
    {
        var order = new Order { Id = Guid.CreateVersion7(), CustomerId = customerId, Address = address };
        foreach (var (dish, name, price, quantity) in lines)
        {
            if (quantity is < 1 or > 20) throw new DomainException("Take 1 to 20 of one dish");
            if (order.items.Any(i => i.DishId == dish)) throw new DomainException("The same dish is there twice");
            order.items.Add(new OrderItem(dish, name, price, quantity));
        }
        if (order.Total.Taka < Smallest.Taka) throw new DomainException($"The smallest order is {Smallest}");
        order.Change(OrderStatus.Placed, now);
        return order;
    }

    public void Pay(DateTime now) => Move(OrderStatus.Placed, OrderStatus.Paid, now);
    public void StartCooking(DateTime now) => Move(OrderStatus.Paid, OrderStatus.Cooking, now);
    public void FinishCooking(DateTime now) => Move(OrderStatus.Cooking, OrderStatus.Ready, now);
    public void Deliver(DateTime now) => Move(OrderStatus.Ready, OrderStatus.Delivered, now);

    public void Cancel(string reason, DateTime now)
    {
        if (Status == OrderStatus.Cancelled) return;                          // asking twice does no harm
        if (Status is not (OrderStatus.Placed or OrderStatus.Paid)) throw new DomainException($"Too late to cancel, the order is {Status}");
        Change(OrderStatus.Cancelled, now, reason);
    }

    void Move(OrderStatus from, OrderStatus to, DateTime now)
    {
        if (Status == to) return;
        if (Status != from) throw new DomainException($"An order that is {Status} cannot become {to}");
        Change(to, now);
    }

    void Change(OrderStatus to, DateTime now, string? reason = null)
    {
        events.Add(new OrderChanged(this, Status, reason));
        (Status, ChangedAt) = (to, now);
    }

    public IReadOnlyList<OrderChanged> TakeEvents() { var all = events.ToArray(); events.Clear(); return all; }
}
