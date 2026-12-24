namespace Coaching.Core;

public class RuleBroken(string message) : Exception(message);            // a rule of the coaching center said no

public class Batch
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public decimal MonthlyFee { get; set; }
    public int Seats { get; set; }
}

public class Student
{
    Student() { }                                                        // only EF Core uses this one
    public Student(string name, string phone, Batch batch, int seatsTaken, DateOnly joined)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new RuleBroken("Write the name of the student");
        if (phone.Length != 11 || !phone.StartsWith("01") || !phone.All(char.IsAsciiDigit)) throw new RuleBroken("The phone must be like 01711000000");
        if (seatsTaken >= batch.Seats) throw new RuleBroken($"{batch.Name} is full ({batch.Seats} seats)");
        (Name, GuardianPhone, BatchId, Joined) = (name.Trim(), phone, batch.Id, joined);
    }
    public int Id { get; private set; }
    public string Name { get; private set; } = "";
    public string GuardianPhone { get; private set; } = "";
    public int BatchId { get; private set; }
    public Batch? Batch { get; private set; }
    public DateOnly Joined { get; private set; }
    public List<Payment> Payments { get; private set; } = [];
}

public class Payment
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public decimal Amount { get; set; }
    public required string TakenBy { get; set; }
    public DateTime At { get; set; }
    public Guid FormId { get; set; }                                     // one number for each open form: a double click pays once
}

// Everything about the money of one student. The due is never saved, it is always calculated
public record StudentFee(int Id, string Name, string Phone, string Batch, decimal MonthlyFee, DateOnly Joined, decimal Paid)
{
    public decimal Due(DateOnly today)
    {
        int months = Math.Max(0, (today.Year - Joined.Year) * 12 + today.Month - Joined.Month + 1);      // the first month counts too
        return months * MonthlyFee - Paid;
    }
}
