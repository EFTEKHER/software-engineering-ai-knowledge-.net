namespace Food.Orders.Domain;

public class DomainException(string message) : Exception(message);

/// A value object: no id, cannot change, and can never be wrong.
public readonly record struct Money
{
    public decimal Taka { get; }
    public Money(decimal taka)
    {
        if (taka < 0) throw new DomainException("Money cannot be negative");
        Taka = decimal.Round(taka, 2);
    }
    public static Money operator +(Money a, Money b) => new(a.Taka + b.Taka);
    public static Money operator *(Money a, int times) => new(a.Taka * times);
    public override string ToString() => $"{Taka:0.##} taka";
}

public record Address
{
    public string Street { get; private init; } = "";
    public string Area { get; private init; } = "";
    public string Phone { get; private init; } = "";
    private Address() { }                                  // for EF Core
    public Address(string street, string area, string phone)
    {
        if (string.IsNullOrWhiteSpace(street) || string.IsNullOrWhiteSpace(area)) throw new DomainException("The address needs a street and an area");
        if (phone.Length != 11 || !phone.StartsWith("01") || !phone.All(char.IsAsciiDigit)) throw new DomainException("The phone must have 11 digits and start with 01");
        (Street, Area, Phone) = (street.Trim(), area.Trim(), phone);
    }
}
