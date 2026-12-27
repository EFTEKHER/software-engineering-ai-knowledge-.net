const r = String.raw;
// Made by scripts/add-lessons.py. Every lesson with a check runs for real; the first line of the check names its lab in scripts/.
export default {
  basic: [
["All class types on one page · এক পাতায় সব class type",
"C# has one word, class, and many kinds of it. Each kind answers one question: may I make an object from it, may I inherit from it, who may see it, and how is it compared? Keep this map open. Each lesson after this shows one kind with running code.",
"C#-এ শব্দ একটাই, class, কিন্তু ধরন অনেক। প্রতি ধরন একটা প্রশ্নের উত্তর: object বানানো যাবে? Inherit করা যাবে? কে দেখবে? তুলনা হবে কীভাবে? Map-টা খোলা রাখুন। পরের প্রতি lesson-এ এক ধরন, চালানো code-সহ।",
"One company, many kinds of staff: the driver, the guard, the trainer. All are staff, each has his own rules.",
"এক company, অনেক ধরনের কর্মী: driver, guard, trainer। সবাই কর্মী, নিয়ম আলাদা।",
r`KIND                 NEW?   INHERIT?   USE IT FOR                                   LESSON
class (normal)       yes    yes        most things: Customer, OrderService          2
static class         no     no         helpers with no data: Tax, TextTools         3
abstract class       no     must       a half-ready parent: Employee                5
sealed class         yes    no         the end of the line: PasswordHasher          6
interface            no     many       a promise, not a class: IPayment             7
partial class        yes    yes        one class in many files                      8
nested class         yes    yes        a small helper inside its owner              9
generic class        yes    yes        one code for many types: Box<T>              10
record (class)       yes    records    data compared by value: AddressDto           11
struct               yes    no         very small values: Point, Money              12
record struct        yes    no         a small value, compared by value             12
enum                 -      no         a fixed list of names: OrderStatus           13
anonymous type       yes    no         a throw-away shape inside one method         13
delegate             yes    no         a variable that holds a method               13

WORDS YOU ALSO HEAR (a job, not a keyword)
  POCO, entity, DTO, view model, service, repository, exception class, attribute    lesson 15
  singleton class: a normal class with only one object                              lesson 14

WHO MAY SEE IT                                                                      lesson 4
  public   internal   private   protected   file

IN THE NEXT LESSONS a line that starts with //! is wrong on purpose.
We turned each one on, and the output shows what the real compiler answered.`,
"Learning the list by heart. Ask the four questions, and the right kind comes by itself.",
"List মুখস্থ করা। চারটা প্রশ্ন করুন, ঠিক ধরন নিজেই আসবে।",
"Which three do I use most at work?",
"চাকরিতে কোন তিনটা বেশি লাগে?",
"The normal class, the interface and the record. In an ASP.NET Core API you write all three every day.",
"সাধারণ class, interface আর record। ASP.NET Core API-তে রোজ তিনটাই লেখা হয়।",
{ lang: "text" }],
["Normal class: every part of it · সাধারণ class: তার প্রতিটা অংশ",
"A normal class is a drawing, an object is the house built from it. It has fields (hidden data), properties (doors to the data), a constructor (the birth), and methods (what it can do). This kind is also called a concrete class.",
"সাধারণ class হলো নকশা, object হলো সেই নকশার বাড়ি। এতে থাকে field (লুকানো data), property (data-র দরজা), constructor (জন্ম) আর method (যা পারে)। একে concrete class-ও বলে।",
"One mould, many cakes. Each cake has its own cream.",
"এক ছাঁচ, অনেক cake। প্রতিটার cream আলাদা।",
r`var rina = new Account("Rina", 500);
var karim = new Account("Karim") { Branch = "Bogura" };

rina.Deposit(200);
Console.WriteLine(rina.TryTake(5000) ? "taken" : "not enough money");
Console.WriteLine($"{rina.Owner}: {rina.Balance}, branch {rina.Branch}");
Console.WriteLine($"{karim.Owner}: {karim.Balance}, branch {karim.Branch}");

var same = rina;                       // no copy! two names for one object
same.Deposit(100);
Console.WriteLine($"rina now has {rina.Balance}");

//! rina.Balance = 1000000;            // nobody sets money from outside

public class Account
{
    private decimal _balance;                              // field: hidden

    public string Owner { get; }                           // set only at birth
    public string Branch { get; init; } = "Dhaka";         // set at birth, or keep this value
    public decimal Balance => _balance;                    // read only

    public Account(string owner) : this(owner, 0) { }      // calls the other constructor
    public Account(string owner, decimal start)
    {
        if (string.IsNullOrWhiteSpace(owner)) throw new ArgumentException("Owner is empty");
        Owner = owner;
        _balance = start;
    }

    public void Deposit(decimal amount) => _balance += amount;
    public bool TryTake(decimal amount)
    {
        if (amount > _balance) return false;
        _balance -= amount;
        return true;
    }
}`,
"Making every property { get; set; }. Then anyone can put the object in a wrong state.",
"সব property { get; set; } করা। তখন যে কেউ object-কে ভুল অবস্থায় ফেলতে পারে।",
"Field or property?",
"Field না property?",
"Data inside: private field. What others may see: property. Never a public field.",
"ভেতরের data: private field। অন্যরা যা দেখবে: property। Public field কখনো না।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Static class: a toolbox without objects · Static class: object ছাড়া toolbox",
"You cannot make an object from a static class. You call it by its name, like Math.Round. It fits work that needs only its input. A normal class can also have a static member: one value shared by all its objects.",
"Static class থেকে object বানানো যায় না। নাম ধরে ডাকেন, যেমন Math.Round। যে কাজে শুধু input লাগে সেখানে মানায়। সাধারণ class-এও static member থাকতে পারে: সব object-এর জন্য একটাই মান।",
"The wall clock of the office. One for all, nobody owns a copy.",
"অফিসের দেয়াল ঘড়ি। সবার জন্য একটা, কারও আলাদা copy নেই।",
r`Console.WriteLine(Tax.Of(50_000));             // by its name, no new
Console.WriteLine(Tax.Of(20_000));

var a = new Ticket(); var b = new Ticket(); var c = new Ticket();
Console.WriteLine($"numbers {a.Number}, {b.Number}, {c.Number}, sold {Ticket.Sold}");

//! var t = new Tax();
//! public class MyTax : Tax { }

public static class Tax
{
    private const decimal Rate = 0.10m;        // known when you compile, never changes
    private static readonly decimal Free;      // known when the program starts, then fixed

    static Tax()                               // runs one time, before the first use
    {
        Console.WriteLine("(static constructor runs)");
        Free = 25_000;
    }

    public static decimal Of(decimal salary) => salary <= Free ? 0 : (salary - Free) * Rate;
}

public class Ticket
{
    private static int _sold;                  // one for the whole class
    public static int Sold => _sold;
    public int Number { get; } = Interlocked.Increment(ref _sold);     // one for each object
}`,
"Keeping the logged in user in a static field. All users share it, so Rina sees the page of Karim.",
"Login করা user-কে static field-এ রাখা। সবাই একই মান পায়, তাই Rina দেখে Karim-এর page।",
"Static class or a service in DI?",
"Static class না DI-এর service?",
"Pure maths and text work: static. Anything with a database, a clock, mail or settings: a service behind an interface, because you want to replace it in tests.",
"শুধু হিসাব বা লেখার কাজ: static। Database, ঘড়ি, mail বা setting থাকলে interface-সহ service, কারণ test-এ বদলাতে হয়।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Who may see a class: public, internal, private, protected, file · Class কে দেখবে: public, internal, private, protected, file",
"Before the word class stands a word that says who may use it. If you write nothing, a class is internal and a member is private. Start closed and open only what others really need.",
"class শব্দের আগে একটা শব্দ বলে কে ব্যবহার করতে পারবে। কিছু না লিখলে class হয় internal, member হয় private। বন্ধ দিয়ে শুরু করুন, দরকার হলেই খুলুন।",
"A house: the shop window, the living room, your drawer.",
"একটা বাড়ি: দোকানের জানালা, বসার ঘর, নিজের drawer।",
r`using System.Reflection;

var d = new Doctor();
d.Greet();                                       // public: everyone
d.WriteNote("fever");                            // internal: everyone in this project
//! d.Think();
//! d._secret = "x";

foreach (var t in new[] { typeof(Person), typeof(Doctor), typeof(NoWord) })
    Console.WriteLine($"{t.Name,-7} is {(t.IsPublic ? "public" : "internal")}");

var f = typeof(NoWord).GetField("x", BindingFlags.NonPublic | BindingFlags.Instance)!;
Console.WriteLine($"x       is {(f.IsPrivate ? "private" : "open")}");
Console.WriteLine(Helper.Say());

public class Person
{
    private string _secret = "salary";           // only this class
    protected string Think() => _secret + "?";   // this class and its children
    public void Greet() => Console.WriteLine("Hello");
}

public class Doctor : Person
{
    internal void WriteNote(string text) => Console.WriteLine($"{text}, and I thought: {Think()}");
}

class NoWord { int x = 1; public int X => x; }   // nothing written: internal class, private field

file static class Helper { public static string Say() => "only this file knows me"; }

/*  public               everyone, other projects too
    internal             this project (assembly)
    protected            the class and its children
    private              only the class
    protected internal   this project OR a child anywhere
    private protected    a child AND in this project
    file                 only this .cs file. Two files may each have their own Helper   */`,
"Public for everything. Then every small change can break another project.",
"সবকিছু public। তখন ছোট বদলেও অন্য project ভাঙে।",
"My tests cannot see my internal class. What now?",
"আমার test internal class দেখতে পায় না। কী করব?",
"Put InternalsVisibleTo with the name of the test project in the csproj. Do not make the class public only for tests.",
"csproj-এ test project-এর নাম দিয়ে InternalsVisibleTo লিখুন। শুধু test-এর জন্য public করবেন না।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
  ],
  mid: [
["Abstract class: a parent that is half ready · Abstract class: অর্ধেক তৈরি parent",
"An abstract class holds what all children share, and leaves holes that each child must fill. You cannot make an object from it, because a plain \"employee\" with no kind does not exist.",
"Abstract class-এ থাকে সব child-এর মিল, আর কিছু ফাঁক যা প্রতি child-কে পূরণ করতে হয়। এর object হয় না, কারণ ধরন ছাড়া শুধু \"employee\" বলে কিছু নেই।",
"A form with printed lines and empty boxes. You cannot hand it in empty.",
"ছাপানো লাইন আর খালি ঘরের form। খালি জমা দেওয়া যায় না।",
r`Employee[] staff = [new Officer("Rina", 60_000), new HourlyWorker("Karim", 200, 150), new Trainee("Mina")];

foreach (Employee e in staff)
    Console.WriteLine(e.PaySlip());              // one call, three ways to count

//! var x = new Employee("Nobody");

public abstract class Employee(string name)
{
    public string Name { get; } = name;

    protected abstract decimal Gross();                    // a hole: no body, every child must fill it
    protected virtual decimal Bonus() => 0;                // ready, but a child may change it

    public string PaySlip()                                // the fixed order of steps
    {
        decimal total = Gross() + Bonus();
        return $"{Name,-6} {GetType().Name,-13} {total,9:N0}";
    }
}

public class Officer(string name, decimal salary) : Employee(name)
{
    protected override decimal Gross() => salary;
    protected override decimal Bonus() => salary * 0.10m;
}

public class HourlyWorker(string name, decimal perHour, int hours) : Employee(name)
{
    protected override decimal Gross() => perHour * hours;
}

public class Trainee(string name) : Employee(name)
{
    protected override decimal Gross() => 15_000;
}
//! public class Guest(string name) : Employee(name) { }`,
"A switch on the kind of employee in ten places. A new kind then means ten changes. With an abstract class it is one new class.",
"দশ জায়গায় employee-র ধরন ধরে switch। নতুন ধরন মানে দশ বদল। Abstract class-এ শুধু এক নতুন class।",
"Can it have a constructor if I cannot make an object?",
"Object বানানো না গেলে constructor থাকে কেন?",
"Yes, it can. The child calls it. Here it stores the name for all of them.",
"থাকতে পারে। Child সেটা ডাকে। এখানে সবার নাম রাখছে।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Sealed class, override and new · Sealed class, override ও new",
"Sealed closes the door: nobody can inherit. Use it when a child could break the rules, for example in security, and for classes not made to be parents. This lesson also shows the difference between override and new, a classic trap.",
"Sealed দরজা বন্ধ করে: কেউ inherit করতে পারে না। Child নিয়ম ভাঙতে পারে এমন জায়গায় দিন, যেমন security, আর যে class parent হওয়ার জন্য বানানো না। এখানে override আর new-এর পার্থক্যও আছে, চেনা ফাঁদ।",
"A sealed medicine bottle. Nobody can mix something in.",
"Seal করা ওষুধের বোতল। কেউ কিছু মেশাতে পারে না।",
r`Animal a = new Dog();
Animal b = new Robot();
Console.WriteLine($"override: {a.Sound()}");       // the real object answers
Console.WriteLine($"new:      {b.Sound()}");       // surprise: the parent answers
Console.WriteLine($"new, as Robot: {((Robot)b).Sound()}");
Console.WriteLine(new PasswordRule().IsGood("secret-123"));

//! class WeakRule : PasswordRule { }
//! class Puppy : Dog { public override string Sound() => "wif"; }

class Animal { public virtual string Sound() => "..."; }

class Dog : Animal
{
    public sealed override string Sound() => "woof";     // Dog may have children, but the sound is final
}

class Robot : Animal
{
    public new string Sound() => "beep";                 // hides the old one, does not replace it
}

public sealed class PasswordRule
{
    public bool IsGood(string p) => p.Length >= 8 && p.Any(char.IsDigit);
}`,
"Hiding the warning CS0108 by writing new. The warning asks: did you mean override? Mostly the answer is yes.",
"CS0108 warning থামাতে new লেখা। Warning আসলে জিজ্ঞেস করে: override চেয়েছিলেন? বেশির ভাগ সময় উত্তর হ্যাঁ।",
"Is sealed faster?",
"sealed কি দ্রুত?",
"A little, because .NET knows that no child exists. The bigger win is a clear message to the reader.",
"সামান্য, কারণ .NET জানে child নেই। বড় লাভ হলো পাঠকের জন্য স্পষ্ট বার্তা।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Interface or abstract class? · Interface না abstract class?",
"An interface says what a class can do. An abstract class says what a class is. A class has one parent only, but may sign many interfaces. We use both together in one small payment program.",
"Interface বলে class কী পারে। Abstract class বলে class আসলে কী। এক class-এর parent একটাই, কিন্তু interface অনেক। ছোট এক payment program-এ দুটোই একসাথে দেখাচ্ছি।",
"You are a son of one mother, but you can be a driver, a cook and a singer.",
"মা একজনই, কিন্তু আপনি driver, রাঁধুনি, গায়ক সবই হতে পারেন।",
r`Payment[] all = [new CardPayment(1000), new CashPayment(500), new MobilePayment(300)];

foreach (Payment p in all)
{
    Console.Write($"{p.GetType().Name,-14} fee {p.Fee(),4}");
    if (p is IRefundable r) Console.Write($" | {r.Refund()}");          // only those who can
    if (p is ITrackable t) Console.Write($" | {t.Track()} | {t.Link()}");
    Console.WriteLine();
}

public interface IRefundable { string Refund(); }

public interface ITrackable
{
    string Track();
    string Link() => $"https://pay.example/{Track()}";                  // a ready body, since C# 8
}

public abstract class Payment(decimal amount)                           // what it IS: shared data and code
{
    protected decimal Amount { get; } = amount;
    public abstract decimal Fee();
}

public class CashPayment(decimal amount) : Payment(amount)
{
    public override decimal Fee() => 0;
}

public class CardPayment(decimal amount) : Payment(amount), IRefundable, ITrackable
{
    public override decimal Fee() => Amount * 0.02m;
    public string Refund() => $"{Amount} back to the card";
    public string Track() => "card-77";
}

public class MobilePayment(decimal amount) : Payment(amount), ITrackable
{
    public override decimal Fee() => Amount * 0.01m;
    public string Track() => "mob-12";
}

/*                    INTERFACE                     ABSTRACT CLASS
    how many          a class may take many         only one parent
    data (fields)     no                            yes
    constructor       no                            yes
    says              CAN do                        IS a
    choose it for     DI, tests, plug-in parts      shared code of a close family      */`,
"One big interface with 15 methods. Classes then fill half of them with \"not supported\". Cut it into small ones.",
"15 method-এর এক বড় interface। Class-রা অর্ধেকে \"not supported\" লেখে। ছোট ছোট ভাগ করুন।",
"If I am not sure, which one first?",
"নিশ্চিত না হলে আগে কোনটা?",
"The interface. Add an abstract class later, when two classes really share the same code.",
"Interface। দুই class-এ সত্যিই একই code এলে পরে abstract class যোগ করুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
console()` }],
["Partial class: one class in many files · Partial class: এক class, অনেক file",
"Partial lets you cut one class into pieces. The compiler glues them together. The main use: a tool writes one file and you write the other, so the tool never deletes your code. EF Core, Razor pages and the fast regex work like this.",
"Partial দিয়ে এক class টুকরা করা যায়। Compiler জোড়া দেয়। আসল কাজ: এক file লেখে যন্ত্র, অন্যটা আপনি, তাই যন্ত্র আপনার code মোছে না। EF Core, Razor page আর দ্রুত regex এভাবেই চলে।",
"Two people write one letter: one the printed head, one the words.",
"এক চিঠি দুজনে লেখে: একজন ছাপানো মাথা, একজন কথা।",
r`// === Program.cs
using System.Text.RegularExpressions;

var c = new Customer { Name = "Rina", Phone = "01712345678" };
Console.WriteLine(c.Label());
c.Phone = "123";
Console.WriteLine(c.Label());

// === Customer.g.cs
// This file is made by a tool. Do not edit, it will be written again.
public partial class Customer
{
    private string _phone = "";
    public string Name { get; set; } = "";
    public string Phone
    {
        get => _phone;
        set { _phone = value; OnPhoneChanged(value); }
    }
    partial void OnPhoneChanged(string value);            // a hook: you may fill it or not
}

// === Customer.cs
using System.Text.RegularExpressions;

// Your own file. Safe for ever.
public partial class Customer
{
    [GeneratedRegex(@"^01\d{9}$")]
    private static partial Regex PhoneRule();             // the compiler writes the body

    private bool _good;
    partial void OnPhoneChanged(string value) => _good = PhoneRule().IsMatch(value);

    public string Label() => $"{Name}, phone {(_good ? "ok" : "wrong")}";
}`,
"Cutting your own 3,000 line class into five partial files. It is still one giant. Make five classes.",
"নিজের 3,000 লাইনের class-কে পাঁচ partial file-এ কাটা। দৈত্য একটাই থাকে। পাঁচটা class বানান।",
"Must the pieces be in one project?",
"টুকরাগুলো কি এক project-এ থাকতে হবে?",
"Yes. Same project, same namespace, same name, and partial on every piece.",
"হ্যাঁ। একই project, একই namespace, একই নাম, আর প্রতি টুকরায় partial।",
{ lang: "csharp", check: r`from dotnet_lab import *
project(())
for name, body in split(pathlib.Path(os.environ["LESSON"]).read_text(), "Program.cs").items(): (app / name).write_text(body)
try:
    p = subprocess.run(["dotnet", "run", "-c", "Release", "--no-launch-profile"], cwd=app, env=env, capture_output=True, text=True)
    if p.returncode: raise SystemExit(p.stdout + p.stderr)
    print("$ dotnet run"); print(p.stdout.rstrip())
finally:
    for name in ("Customer.g.cs", "Customer.cs"): (app / name).unlink(missing_ok=True)` }],
["Nested class: a helper inside its owner · Nested class: মালিকের ভেতরে সহকারী",
"A class can live inside another class. Use it when the inner one makes no sense alone, like a node of a list or a builder of one object. The inner class may see the private parts of its owner. That is its real power.",
"এক class আরেক class-এর ভেতরে থাকতে পারে। ভেতরেরটা একা অর্থহীন হলে এমন করুন, যেমন list-এর node বা এক object-এর builder। ভেতরের class মালিকের private অংশ দেখতে পায়। এটাই এর আসল শক্তি।",
"The kitchen of a restaurant. Guests do not order from the kitchen door.",
"Restaurant-এর রান্নাঘর। Guest রান্নাঘরের দরজায় order দেয় না।",
r`Mail m = new Mail.Builder("rina@mail.com")
    .Subject("Your loan")
    .Line("It is ready.").Line("Please come on Sunday.")
    .Build();
Console.WriteLine(m);

try { new Mail.Builder("karim@mail.com").Build(); }
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }

//! var bad = new Mail();

public sealed class Mail
{
    private string _to = "", _subject = "", _text = "";
    private Mail() { }                                       // nobody outside can call this

    public override string ToString() => $"To: {_to} | {_subject} | {_text}";

    public sealed class Builder(string to)
    {
        private readonly List<string> _lines = [];
        private string _subject = "";

        public Builder Subject(string s) { _subject = s; return this; }
        public Builder Line(string s) { _lines.Add(s); return this; }

        public Mail Build()
        {
            if (_lines.Count == 0) throw new InvalidOperationException("A mail needs at least one line");
            return new Mail { _to = to, _subject = _subject, _text = string.Join(" ", _lines) };
        }
    }
}`,
"Nesting a class that others use too. Then everyone must write Outer.Inner. Give it its own file.",
"অন্যরাও ব্যবহার করে এমন class ভেতরে রাখা। তখন সবাইকে Outer.Inner লিখতে হয়। আলাদা file দিন।",
"Can a nested class reach the fields of the outer object by itself?",
"Nested class কি বাইরের object-এর field নিজে থেকেই পায়?",
"No. In C# it needs a reference to that object. In Java an inner class has it automatically.",
"না। C#-এ ওই object-এর reference দিতে হয়। Java-র inner class নিজে থেকেই পায়।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
  ],
  adv: [
["Generic class: write once, use with every type · Generic class: একবার লেখা, সব type-এ ব্যবহার",
"The T in Box<T> is an empty place for a type. You write the class once and choose the type later. With where you say what T must be able to do. Then the compiler lets you use those abilities.",
"Box<T>-এর T হলো type বসানোর খালি জায়গা। Class একবার লেখেন, type বাছেন পরে। where দিয়ে বলেন T-র কী কী থাকতে হবে। তখন compiler সেগুলো ব্যবহার করতে দেয়।",
"A tiffin box does not care if you put in rice or bread. But it wants food.",
"Tiffin box ভাত না রুটি দেখে না। কিন্তু খাবার হতে হবে।",
r`var people = new Shelf<Person>();
people.Add(new Person(2, "Karim")); people.Add(new Person(1, "Rina"));
Console.WriteLine($"{people.Find(1)?.Name}, {people.Find(9)?.Name ?? "nobody"}, new id {people.AddNew().Id}");

Result<int> a = Parse("42"), b = Parse("4x");
Console.WriteLine($"{a.Ok} {a.Value} | {b.Ok} {b.Error}");

Console.WriteLine($"{Big(3, 9)} {Big("apple", "pear")}");     // a generic method finds T by itself

//! var wrong = new Shelf<string>();

static Result<int> Parse(string s) =>
    int.TryParse(s, out var n) ? Result<int>.Good(n) : Result<int>.Bad($"'{s}' is not a number");
static T Big<T>(T x, T y) where T : IComparable<T> => x.CompareTo(y) > 0 ? x : y;

public interface IHasId { int Id { get; set; } }

public class Person : IHasId
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public Person() { }
    public Person(int id, string name) { Id = id; Name = name; }
}

public class Shelf<T> where T : class, IHasId, new()
{
    private readonly Dictionary<int, T> _items = [];
    public void Add(T item) => _items[item.Id] = item;                       // IHasId gives us Id
    public T? Find(int id) => _items.GetValueOrDefault(id);
    public T AddNew()
    {
        var item = new T { Id = _items.Count == 0 ? 1 : _items.Keys.Max() + 1 };   // new() allows this
        Add(item);
        return item;
    }
}

public class Result<T>
{
    public bool Ok { get; private init; }
    public T? Value { get; private init; }
    public string Error { get; private init; } = "";
    public static Result<T> Good(T value) => new() { Ok = true, Value = value };
    public static Result<T> Bad(string error) => new() { Error = error };
}`,
"Using object instead of T. Then a wrong type is found only while running, and small values are boxed, which is slow.",
"T-র বদলে object ব্যবহার। তখন ভুল type ধরা পড়ে চলার সময়, আর ছোট মান box হয়, যা ধীর।",
"Where do I meet generic classes every day?",
"রোজ কোথায় generic class পাই?",
"List<T>, Dictionary<K,V>, Task<T>, DbSet<T>, ILogger<T>. You use them all the time.",
"List<T>, Dictionary<K,V>, Task<T>, DbSet<T>, ILogger<T>। সব সময়ই ব্যবহার করছেন।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Record in depth: inherit, check, compare · Record গভীরে: inherit, যাচাই, তুলনা",
"A record is a class made for data. You know from the Web API section that it compares by value. Here come the parts that are asked later: records that inherit, a check at birth, your own rule for equality, and why the list inside is a trap.",
"Record হলো data-র জন্য বানানো class। মান দিয়ে তুলনা হয়, এটা Web API section-এ দেখেছেন। এখানে পরের ধাপ: record-এর inherit, জন্মের সময় যাচাই, নিজের তুলনার নিয়ম, আর ভেতরের list কেন ফাঁদ।",
"Two bank notes of 100 taka are equal for you. Two brothers are not, even with the same shirt.",
"দুটো 100 টাকার নোট আপনার কাছে সমান। একই শার্ট পরা দুই ভাই সমান না।",
r`Event e1 = new Paid("A1", 500), e2 = new Paid("A1", 500);
Event e3 = new Event("A1");
Console.WriteLine($"{e1 == e2} {e3 == e1}");                       // same kind and same values?
Console.WriteLine(e1);

var set = new HashSet<Email> { new("Rina@Mail.com"), new("rina@mail.com") };
Console.WriteLine($"different mails: {set.Count}");

try { _ = new Email("no at sign"); }
catch (ArgumentException e) { Console.WriteLine(e.Message); }

var x = new Order("A1", ["rice"]); var y = new Order("A1", ["rice"]);
Console.WriteLine($"orders with equal lists: {x == y}");           // the trap

//! new Paid("A1", 500).Amount = 900;
//! public class Late : Event { public Late() : base("x") { } }

public record Event(string OrderId);
public sealed record Paid(string OrderId, decimal Amount) : Event(OrderId);

public sealed record Email
{
    public string Value { get; }
    public Email(string value) =>
        Value = value.Contains('@') ? value : throw new ArgumentException($"'{value}' is not a mail");

    public bool Equals(Email? other) => string.Equals(Value, other?.Value, StringComparison.OrdinalIgnoreCase);
    public override int GetHashCode() => StringComparer.OrdinalIgnoreCase.GetHashCode(Value);
}

public record Order(string Id, List<string> Items);`,
"Using records as EF Core entities. EF follows one object by its identity and changes it. Records are made for the opposite.",
"EF Core entity হিসেবে record। EF এক object-কে তার পরিচয় ধরে অনুসরণ করে ও বদলায়। Record তার উল্টো কাজের জন্য।",
"record and record class?",
"record আর record class?",
"The same thing. You write record class only to show clearly that it is not a record struct.",
"একই জিনিস। record struct না, সেটা স্পষ্ট করতে record class লেখা হয়।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Struct, record struct and readonly: small values · Struct, record struct ও readonly: ছোট মান",
"A struct is not a class. It is copied when you hand it over, like a number. That makes small things fast, because no work is left for the garbage collector. Use it for tiny values that never change: a point, a colour, an amount.",
"Struct class না। দিলে copy হয়, সংখ্যার মতো। তাই ছোট জিনিস দ্রুত, garbage collector-এর কাজ থাকে না। বদলায় না এমন ছোট মানে ব্যবহার করুন: point, রং, টাকার অঙ্ক।",
"You give a friend a photocopy of a page, not your book.",
"বন্ধুকে বই না দিয়ে পাতার photocopy দেন।",
r`var c1 = new BoxClass { Size = 1 }; var c2 = c1; c2.Size = 99;
var s1 = new BoxStruct { Size = 1 }; var s2 = s1; s2.Size = 99;
Console.WriteLine($"class: {c1.Size}   struct: {s1.Size}");        // the class was shared, the struct copied

var price = new Money(100, "BDT");
Console.WriteLine($"{price + new Money(50, "BDT")} | equal: {price == new Money(100, "BDT")}");
Console.WriteLine($"empty one: '{default(Money).Currency ?? "null"}'");

long before = GC.GetAllocatedBytesForCurrentThread();
var many = new Money[1000]; for (int i = 0; i < 1000; i++) many[i] = new Money(i, "BDT");
long structs = GC.GetAllocatedBytesForCurrentThread() - before;
before = GC.GetAllocatedBytesForCurrentThread();
var many2 = new MoneyClass[1000]; for (int i = 0; i < 1000; i++) many2[i] = new MoneyClass(i, "BDT");
long classes = GC.GetAllocatedBytesForCurrentThread() - before;
Console.WriteLine($"1000 structs {structs:N0} bytes, 1000 classes {classes:N0} bytes");

ReadOnlySpan<char> day = "2026-12-27".AsSpan(8, 2);                // a ref struct: a window, no copy of the text
Console.WriteLine(int.Parse(day));

//! price.Amount = 5;
//! struct Child : BoxStruct { }

class BoxClass { public int Size; }
struct BoxStruct { public int Size; }
record MoneyClass(decimal Amount, string Currency);

public readonly record struct Money(decimal Amount, string Currency)
{
    public static Money operator +(Money a, Money b) => a.Currency == b.Currency
        ? a with { Amount = a.Amount + b.Amount }
        : throw new InvalidOperationException("Two currencies");
}`,
"A big struct with 15 fields. Every call copies all of it. Over about 16 bytes think twice and measure.",
"15 field-এর বড় struct। প্রতি call-এ পুরোটা copy হয়। 16 byte-এর বেশি হলে দুবার ভাবুন, মেপে দেখুন।",
"Does a struct always live on the stack?",
"Struct কি সব সময় stack-এ থাকে?",
"No. A struct inside a class or an array lives with it on the heap. Only a ref struct, like Span, must stay on the stack.",
"না। Class বা array-র ভেতরে থাকলে heap-এই থাকে। শুধু ref struct, যেমন Span, stack-এ থাকতে বাধ্য।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Small types: enum, anonymous, tuple, delegate · ছোট type: enum, anonymous, tuple, delegate",
"Not everything needs a full class. Four small types save you a lot of writing: a fixed list of names, a throw-away shape, two values in one hand, and a variable that holds a method.",
"সবকিছুর জন্য পুরো class লাগে না। চার ছোট type অনেক লেখা বাঁচায়: নামের বাঁধা list, একবার ব্যবহারের আকার, এক হাতে দুই মান, আর method রাখা variable।",
"For one cup of tea you do not buy a kitchen.",
"এক কাপ চায়ের জন্য রান্নাঘর কেনেন না।",
r`// 1 ENUM: a fixed list of names
var status = OrderStatus.Paid;
Console.WriteLine($"{status} = {(int)status}, next {Next(status)}");
Console.WriteLine($"is 99 a status? {Enum.IsDefined((OrderStatus)99)}");
var rights = Rights.Read | Rights.Write;                                  // flags: more than one at a time
Console.WriteLine($"{rights}, may delete: {rights.HasFlag(Rights.Delete)}");

// 2 ANONYMOUS TYPE: a shape for one query
var sales = new[] { ("rice", 70), ("oil", 180), ("rice", 140) };
foreach (var g in sales.GroupBy(s => s.Item1).Select(g => new { Item = g.Key, Sum = g.Sum(s => s.Item2) }))
    Console.WriteLine($"{g.Item}: {g.Sum}   {g}");

// 3 TUPLE: give back two values
var (low, high) = Range([5, 2, 9]);
Console.WriteLine($"{low} to {high}");

// 4 DELEGATE AND EVENT: who wants to hear it?
var shop = new Shop();
shop.Sold += item => Console.WriteLine($"mail: {item} was sold");
shop.Sold += item => Console.WriteLine($"stock: one {item} less");
shop.Sell("rice");

//! shop.Sold("fake");

static (int Low, int High) Range(int[] n) => (n.Min(), n.Max());
static OrderStatus Next(OrderStatus s) => s switch
{
    OrderStatus.New => OrderStatus.Paid,
    OrderStatus.Paid => OrderStatus.Sent,
    _ => throw new InvalidOperationException($"{s} has no next step")
};

enum OrderStatus { New = 1, Paid = 2, Sent = 3 }
[Flags] enum Rights { None = 0, Read = 1, Write = 2, Delete = 4 }
class Shop
{
    public event Action<string>? Sold;
    public void Sell(string item) => Sold?.Invoke(item);
}`,
"Trusting a number from the web as an enum. 99 is accepted without an error. Check with Enum.IsDefined.",
"Web থেকে আসা সংখ্যাকে enum ধরে নেওয়া। 99-ও error ছাড়া ঢোকে। Enum.IsDefined দিয়ে দেখুন।",
"Can a method return an anonymous type?",
"Method কি anonymous type ফেরত দিতে পারে?",
"Not with its name, because it has none. Use a record. Inside one method or as JSON from a small endpoint it is fine.",
"নাম দিয়ে না, কারণ নামই নেই। Record নিন। এক method-এর ভেতরে বা ছোট endpoint-এর JSON-এ ঠিক আছে।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
["Singleton class: only one object · Singleton class: মাত্র একটা object",
"A singleton is a normal class that allows only one object of itself. Three things make it: a private constructor, one static object inside, and a public way to it. In ASP.NET Core you mostly let DI do this. You must know both.",
"Singleton হলো সাধারণ class, যা নিজের মাত্র একটা object হতে দেয়। তিন জিনিস লাগে: private constructor, ভেতরে এক static object, আর তার কাছে যাওয়ার public পথ। ASP.NET Core-এ সাধারণত DI এটা করে। দুটোই জানতে হবে।",
"A country has one parliament. All talk to the same one.",
"এক দেশে সংসদ একটা। সবাই সেটার সাথেই কথা বলে।",
r`using Microsoft.Extensions.DependencyInjection;

// 100 threads ask at the same moment
var seen = new System.Collections.Concurrent.ConcurrentBag<Settings>();
Parallel.For(0, 100, _ => seen.Add(Settings.Instance));
Console.WriteLine($"objects made: {Settings.Made}, all the same: {seen.All(s => ReferenceEquals(s, seen.First()))}");

// The modern way: a plain class, and DI keeps one
var services = new ServiceCollection();
services.AddSingleton<IClock, OfficeClock>();       // one for the whole app
services.AddScoped<Basket>();                       // one for each web request
services.AddTransient<Letter>();                    // a new one each time
using var root = services.BuildServiceProvider();

using (var request1 = root.CreateScope())
using (var request2 = root.CreateScope())
{
    var (p, q) = (request1.ServiceProvider, request2.ServiceProvider);
    Console.WriteLine($"singleton: same in two requests {Same<IClock>(p, q)}");
    Console.WriteLine($"scoped:    same in one request  {Same<Basket>(p, p)}, in two {Same<Basket>(p, q)}");
    Console.WriteLine($"transient: same in one request  {Same<Letter>(p, p)}");
}

//! var s = new Settings();

static bool Same<T>(IServiceProvider a, IServiceProvider b) where T : notnull =>
    ReferenceEquals(a.GetRequiredService<T>(), b.GetRequiredService<T>());

public sealed class Settings
{
    private static readonly Lazy<Settings> _one = new(() => new Settings());
    public static Settings Instance => _one.Value;
    public static int Made;
    private Settings() => Interlocked.Increment(ref Made);
}

public interface IClock { DateTime Now { get; } }
public class OfficeClock : IClock { public DateTime Now => DateTime.Now; }
public class Basket { }
public class Letter { }`,
"Putting a DbContext into a singleton. The DbContext is made for one request. It then lives for ever and mixes users.",
"Singleton-এর ভেতরে DbContext রাখা। DbContext এক request-এর জন্য। তখন চিরকাল বাঁচে আর user মিশে যায়।",
"Singleton or static class?",
"Singleton না static class?",
"A singleton is an object: it can have an interface, go through DI and be replaced. A static class cannot.",
"Singleton একটা object: interface থাকতে পারে, DI দিয়ে যায়, বদলানো যায়। Static class পারে না।",
{ lang: "csharp", check: r`from dotnet_lab import *
console(); wrong()` }],
  ],
  job: [
["Classes by their job: entity, DTO, view model, service and more · কাজ অনুযায়ী class: entity, DTO, view model, service আরও",
"At work you hear these names every day. They are not C# keywords. Most are normal classes or records with a clear job. We follow one loan through all of them in one small program.",
"চাকরিতে এই নামগুলো রোজ শোনেন। এগুলো C#-এর keyword না। বেশির ভাগই স্পষ্ট কাজের সাধারণ class বা record। ছোট এক program-এ একটা loan সবগুলোর ভেতর দিয়ে নিয়ে যাচ্ছি।",
"In a hospital the doctor, the nurse and the cashier are all people. The coat tells the job.",
"Hospital-এ ডাক্তার, nurse, cashier সবাই মানুষ। পোশাক কাজ বলে দেয়।",
r`var service = new LoanService(new MemoryLoans());

LoanAnswer ok = service.Ask(new LoanRequest("Rina", 50_000));
Console.WriteLine(ok);
Console.WriteLine(new LoanViewModel(ok).Title);

try { service.Ask(new LoanRequest("Karim", 9_000_000)); }
catch (LimitException e) { Console.WriteLine($"{e.Message} (limit {e.Limit:N0})"); }

var tag = (TableNameAttribute)Attribute.GetCustomAttribute(typeof(Loan), typeof(TableNameAttribute))!;
Console.WriteLine($"Loan goes to the table {tag.Name}");

// 1 ENTITY: one row of the database. Has an Id and changes over time
[TableName("LOANS")]
public class Loan { public int Id { get; set; } public string Customer { get; set; } = ""; public decimal Amount { get; set; } public string InnerNote { get; set; } = ""; }

// 2 DTO: what travels over the wire. No secrets, no logic
public record LoanRequest(string Customer, decimal Amount);
public record LoanAnswer(int Id, string Customer, decimal Amount);

// 3 VIEW MODEL: exactly what one page shows
public class LoanViewModel(LoanAnswer loan) { public string Title => $"Loan no. {loan.Id} for {loan.Customer}: {loan.Amount:N0} taka"; }

// 4 REPOSITORY: the only one who talks to the store
public interface ILoans { Loan Save(Loan loan); }
public class MemoryLoans : ILoans
{
    private readonly List<Loan> _rows = [];
    public Loan Save(Loan loan) { loan.Id = _rows.Count + 1; _rows.Add(loan); return loan; }
}

// 5 SERVICE: the rules of the business
public class LoanService(ILoans loans)
{
    private const decimal Limit = 1_000_000;
    public LoanAnswer Ask(LoanRequest r)
    {
        if (r.Amount > Limit) throw new LimitException(Limit);
        var saved = loans.Save(new Loan { Customer = r.Customer, Amount = r.Amount, InnerNote = "call his boss" });
        return new LoanAnswer(saved.Id, saved.Customer, saved.Amount);        // InnerNote stays inside
    }
}

// 6 EXCEPTION CLASS: a problem with a name
public class LimitException(decimal limit) : Exception("The amount is too high") { public decimal Limit { get; } = limit; }

// 7 ATTRIBUTE CLASS: a label on code
[AttributeUsage(AttributeTargets.Class)]
public class TableNameAttribute(string name) : Attribute { public string Name { get; } = name; }

// POCO = "plain old C# object": a class that needs no framework. Loan is one`,
"One class for the database, the API and the page. The first change in one breaks the other two.",
"Database, API আর page-এ এক class। একটায় বদল হলেই বাকি দুটো ভাঙে।",
"Is that not too many classes for a small app?",
"ছোট app-এ এত class কি বেশি না?",
"For a tiny one leave out the view model and the repository. Keep the entity and the DTO apart in every case.",
"খুব ছোট হলে view model আর repository বাদ দিন। Entity আর DTO সব সময় আলাদা রাখুন।",
{ lang: "csharp", check: r`from dotnet_lab import *
console()` }],
["Project: a salary system with every class type · Project: সব class type দিয়ে বেতন system",
"Now one program uses nearly all of them, each at the place where it fits. Read the comment above each type first and say why this kind was chosen. Then read the code.",
"এবার এক program-এ প্রায় সব ধরন, প্রতিটা তার মানানসই জায়গায়। আগে প্রতি type-এর উপরের comment পড়ে বলুন কেন এই ধরন। তারপর code পড়ুন।",
"A cricket team: each player stands where he is best.",
"Cricket দল: যে যেখানে ভালো, সে সেখানে দাঁড়ায়।",
r`var run = new SalaryRun([new MailSender(), new SmsSender()]);
run.Done += total => Console.WriteLine($"Total from the bank: {total}");

IReadOnlyList<PaySlip> slips = run.Pay(new Month(2026, 12),
    [new Officer("Rina", new Taka(60_000)), new Hourly("Karim", new Taka(200), 150), new Officer("Mina", new Taka(20_000))]);

Console.WriteLine($"same slip twice is equal: {slips[0] == slips[0] with { }}");
try { run.Pay(new Month(2026, 12), []); }
catch (AlreadyPaidException e) { Console.WriteLine(e.Message); }

// readonly record struct: a tiny value, copied and compared by value
public readonly record struct Taka(decimal Value)
{
    public static Taka operator +(Taka a, Taka b) => new(a.Value + b.Value);
    public static Taka operator -(Taka a, Taka b) => new(a.Value - b.Value);
    public override string ToString() => $"{Value:N0} taka";
}
public readonly record struct Month(int Year, int Number);

// enum: a fixed list
public enum Channel { Mail, Sms }

// record: a finished paper that nobody changes any more
public record PaySlip(string Name, Month Month, Taka Gross, Taka Tax) { public Taka Net => Gross - Tax; }

// static class: only maths, no data to keep
public static class TaxTable
{
    public static Taka For(Taka gross) => new(Math.Max(0, gross.Value - 25_000) * 0.10m);
}

// abstract class: shared by all employees, with one hole
public abstract class Employee(string name)
{
    public string Name { get; } = name;
    public abstract Channel Likes { get; }
    protected abstract Taka Gross();
    public PaySlip Slip(Month m) { var g = Gross(); return new(Name, m, g, TaxTable.For(g)); }
}

// sealed classes: the last step, no children planned
public sealed class Officer(string name, Taka salary) : Employee(name)
{
    public override Channel Likes => Channel.Mail;
    protected override Taka Gross() => salary;
}
public sealed class Hourly(string name, Taka perHour, int hours) : Employee(name)
{
    public override Channel Likes => Channel.Sms;
    protected override Taka Gross() => new(perHour.Value * hours);
}

// interface: many ways to send, the program does not care which
public interface ISender { Channel Channel { get; } void Send(string to, string text); }
public sealed class MailSender : ISender { public Channel Channel => Channel.Mail; public void Send(string to, string text) => Console.WriteLine($"  mail to {to}: {text}"); }
public sealed class SmsSender : ISender { public Channel Channel => Channel.Sms; public void Send(string to, string text) => Console.WriteLine($"  sms to {to}: {text}"); }

// exception class: a problem with a name
public sealed class AlreadyPaidException(Month m) : Exception($"Month {m.Number}/{m.Year} is already paid");

// normal class: it has a memory and does the work
public class SalaryRun(IEnumerable<ISender> senders)
{
    private readonly Archive<Month, IReadOnlyList<PaySlip>> _old = new();
    private readonly Dictionary<Channel, ISender> _by = senders.ToDictionary(s => s.Channel);
    public event Action<Taka>? Done;

    public IReadOnlyList<PaySlip> Pay(Month month, IReadOnlyList<Employee> staff)
    {
        if (_old.Has(month)) throw new AlreadyPaidException(month);
        var slips = new List<PaySlip>();
        foreach (var e in staff)
        {
            var slip = e.Slip(month);
            slips.Add(slip);
            _by[e.Likes].Send(e.Name, $"{slip.Net} (tax {slip.Tax})");
        }
        _old.Keep(month, slips);
        Done?.Invoke(slips.Aggregate(new Taka(0), (sum, s) => sum + s.Net));
        return slips;
    }

    // private nested generic class: a helper that only SalaryRun needs
    private sealed class Archive<TKey, TValue> where TKey : notnull
    {
        private readonly Dictionary<TKey, TValue> _data = [];
        public bool Has(TKey key) => _data.ContainsKey(key);
        public void Keep(TKey key, TValue value) => _data.Add(key, value);
    }
}`,
"Using every kind just to show that you know it. Here each one has a reason. No reason means: take the normal class.",
"জানেন দেখাতে সব ধরন ব্যবহার করা। এখানে প্রতিটার কারণ আছে। কারণ না থাকলে সাধারণ class নিন।",
"Your turn: what do I add?",
"এবার আমার পালা: কী যোগ করব?",
"A Trainee with a fixed 15,000 who likes mail. You need one new class and no change in SalaryRun. That proves the design.",
"15,000 নির্দিষ্ট বেতনের Trainee, যে mail চায়। লাগবে এক নতুন class, SalaryRun-এ কোনো বদল না। এতেই design-এর প্রমাণ।",
{ lang: "csharp", check: r`from dotnet_lab import *
console()` }],
["Which class type? Ten small cases · কোন class type? দশটা ছোট অবস্থা",
"Cover the right side. Read the case, choose the kind, and say one reason. This is how the question comes at work and in an interview.",
"ডান দিক ঢেকে রাখুন। অবস্থা পড়ুন, ধরন বাছুন, একটা কারণ বলুন। চাকরি আর interview-তে প্রশ্ন এভাবেই আসে।",
"The mechanic looks at the screw first, then takes the tool.",
"Mechanic আগে screw দেখে, পরে যন্ত্র নেয়।",
r`CASE                                                          CHOICE                    BECAUSE
 1 Turn taka into words, no data needed                       static class              only input and output
 2 JSON that an API gets                                      record                    data that does not change
 3 A row in the table Customers                               class (entity)            has an Id and changes
 4 Mail today, SMS tomorrow, a fake one in tests              interface                 many bodies, one promise
 5 Saving, current and fixed deposit accounts                 abstract class            a family with shared code
 6 A token checker that nobody may change                     sealed class              a child could break safety
 7 Latitude and longitude, a million of them                  readonly record struct    tiny, copied, fast
 8 New, Paid, Sent, Closed                                    enum                      a fixed list
 9 A cache that works for users and for products              generic class             same code, other type
10 Add a method to a class that EF Core writes again          partial class             your file stays safe

THE SHORT PATH
  Only functions, no data?             static class
  Only data, compared by value?        record. Very small? readonly record struct
  Several bodies for one promise?      interface
  A close family that shares code?     abstract class
  Else                                 normal class, sealed if no child is planned`,
"Starting with inheritance for everything. Ask first: can one class simply hold the other as a field? That is composition, and it is easier to change.",
"সবকিছুতে inheritance দিয়ে শুরু। আগে দেখুন: এক class অন্যটাকে field হিসেবে রাখলেই কি হয়? এটা composition, বদলানো সহজ।",
"Is there one right answer?",
"ঠিক উত্তর কি একটাই?",
"Often two would work. Say your reason aloud. The reason is what the other person wants to hear.",
"প্রায়ই দুটো চলে। কারণটা মুখে বলুন। সামনের মানুষ কারণটাই শুনতে চায়।",
{ lang: "text" }],
["Interview: 20 questions about class types · Interview: class type নিয়ে 20 প্রশ্ন",
"Short answers that you can say in one breath. For each one remember the lesson with the running code, so you can also show it.",
"এক নিঃশ্বাসে বলার মতো ছোট উত্তর। প্রতিটার সাথে চালানো code-এর lesson মনে রাখুন, যাতে দেখাতেও পারেন।",
"A good answer is like a good visiting card: small and clear.",
"ভালো উত্তর visiting card-এর মতো: ছোট ও স্পষ্ট।",
r` 1 Class and object?                 The drawing and the house.
 2 Class and struct?                 Reference, shared. Value, copied.
 3 Class and record?                 Compared by address. Compared by value.
 4 Abstract class and interface?     Is a, one parent, has data. Can do, many, no data.
 5 Can an abstract class be sealed?  No. One needs children, the other forbids them.
 6 Abstract class, no abstract method: allowed?   Yes. It still cannot be made with new.
 7 Abstract method in a normal class: allowed?    No.
 8 Static class: constructor?        Only a static one, no access word, no parameters.
 9 Can a static class implement an interface?     No.
10 virtual, override, new?           May change. Changes. Hides.
11 Default access?                   Class: internal. Member: private. Interface member: public.
12 const and readonly?               Fixed when compiled. Fixed at birth of the object.
13 Partial class: why?               A tool writes one file, you write the other.
14 Two parents for one class?        No. Many interfaces: yes.
15 Private constructor: why?         Singleton, builder, or a factory method.
16 Singleton, safe for threads?      Lazy<T>, or AddSingleton in DI.
17 What is where T : class, new()?   T is a reference type with an empty constructor.
18 Boxing?                           A value is packed into an object on the heap. Slow. Generics avoid it.
19 Order of constructors?            Parent first, then child.
20 Composition or inheritance?       Composition first. Inherit only for a true "is a".`,
"Saying only the definition. Add one place where you used it: \"in our salary system every employee inherits from ...\".",
"শুধু সংজ্ঞা বলা। কোথায় ব্যবহার করেছেন এক লাইনে বলুন: \"আমাদের বেতন system-এ সব employee inherit করে ...\"।",
"Which question comes most?",
"কোনটা সবচেয়ে বেশি আসে?",
"Number 4. Prepare it with your own example, not with animals.",
"4 নম্বর। প্রাণীর উদাহরণ না, নিজের উদাহরণ দিয়ে তৈরি করুন।",
{ lang: "text" }],
  ],
};
