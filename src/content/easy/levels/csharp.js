// Intermediate (m, mc) and Advanced (a, ac, q) content for the C# lessons.
// Outputs come from scripts/run-level-code.mjs, which really runs mc and ac.
const cs = String.raw;
export default {
  "17-0": {
    m: ["dotnet run does two jobs: it builds your code into a .dll file, then starts it. The .csproj file says which .NET version to use. Lines at the top of Program.cs run from top to bottom.", "dotnet run দুটি কাজ করে: code থেকে .dll file বানায়, তারপর চালায়। কোন .NET version লাগবে তা .csproj file-এ লেখা থাকে। Program.cs-এর লাইনগুলো উপর থেকে নিচে চলে।"],
    mc: cs`Console.WriteLine("1. The program starts");
Console.WriteLine($"2. .NET version: {Environment.Version.Major}");
Console.WriteLine("3. The program ends");`,
    a: ["C# first becomes IL, a middle language. At run time the JIT turns IL into machine code for your computer. So one .dll runs on Windows and Linux. The exit code tells other programs if it worked: 0 is good, anything else is a failure.", "C# আগে IL নামের মাঝের ভাষায় বদলায়। চলার সময় JIT সেটিকে আপনার computer-এর machine code বানায়। তাই একই .dll Windows ও Linux-এ চলে। Exit code বলে কাজ হয়েছে কি না: 0 মানে ঠিক, অন্য কিছু মানে ব্যর্থ।"],
    ac: cs`bool saved = true;
Console.WriteLine(saved ? "Saved" : "Could not save");
Environment.ExitCode = saved ? 0 : 1;
Console.WriteLine($"Exit code: {Environment.ExitCode}");`,
    q: ["What is the difference between dotnet build and dotnet run?", "Build only makes the .dll. Run builds it if needed and then starts it.", "dotnet build আর dotnet run-এর পার্থক্য কী?", "Build শুধু .dll বানায়। Run দরকার হলে build করে, তারপর চালায়।"],
  },
  "17-1": {
    m: ["Put $ before the text and you can place values inside { }. After a colon you can choose the look: N2 means two decimals, and ,8 means use 8 spaces so columns line up.", "লেখার আগে $ দিলে { }-এর ভেতরে মান বসানো যায়। Colon-এর পরে চেহারা ঠিক করা যায়: N2 মানে দুই দশমিক, আর ,8 মানে ৮ ঘর জায়গা, যাতে column সোজা থাকে।"],
    mc: cs`Console.WriteLine($"{"Item",-8}{"Price",10}");
Console.WriteLine($"{"Rice",-8}{1250.5,10:N2}");
Console.WriteLine($"{"Tea",-8}{80,10:N2}");`,
    a: ["Write and WriteLine send text to standard output. Errors should go to Console.Error, so a script can save them apart. In a server app use ILogger, not Console, because logs need a level, a time and a search.", "Write ও WriteLine লেখা standard output-এ পাঠায়। Error পাঠান Console.Error-এ, তাহলে script সেগুলো আলাদা রাখতে পারে। Server app-এ Console নয়, ILogger ব্যবহার করুন, কারণ log-এ level, সময় ও খোঁজার সুবিধা লাগে।"],
    ac: cs`var normal = new StringWriter();
var errors = new StringWriter();
Console.SetOut(normal);
Console.SetError(errors);
Console.WriteLine("12 rows read");
Console.Error.WriteLine("Row 7 is broken");
Console.SetOut(new StreamWriter(Console.OpenStandardOutput()) { AutoFlush = true });
Console.Write($"Output: {normal}Errors: {errors}");`,
    q: ["Why should a server not use Console.WriteLine for logs?", "It has no level, no filter and no structure. ILogger gives all three.", "Server-এ log-এর জন্য Console.WriteLine কেন নয়?", "এতে level, filter বা গঠন নেই। ILogger তিনটিই দেয়।"],
  },
  "17-2": {
    m: ["ReadLine always gives text, or null when there is no more input. Clean it before you use it: Trim removes extra spaces, and IsNullOrWhiteSpace finds empty answers.", "ReadLine সবসময় লেখা দেয়, আর input শেষ হলে null। ব্যবহারের আগে পরিষ্কার করুন: Trim বাড়তি ফাঁকা সরায়, IsNullOrWhiteSpace খালি উত্তর ধরে।"],
    mc: cs`Console.SetIn(new StringReader("   \n  Rahim  \n")); // two typed lines
string? name;
do
{
    name = Console.ReadLine()?.Trim();
    if (string.IsNullOrWhiteSpace(name)) Console.WriteLine("Please type a name");
} while (string.IsNullOrWhiteSpace(name));
Console.WriteLine($"Hi, {name}!");`,
    a: ["Input can also come from a file: dotnet run < names.txt. Then nobody is there to answer a question, so a loop that waits for a good answer must also stop on null. If not, it runs forever.", "Input file থেকেও আসতে পারে: dotnet run < names.txt। তখন উত্তর দেওয়ার কেউ নেই। তাই ভালো উত্তরের অপেক্ষায় থাকা loop-কে null পেলেও থামতে হবে, নইলে চলতেই থাকবে।"],
    ac: cs`Console.SetIn(new StringReader("10\nabc\n30\n"));
int sum = 0, bad = 0;
while (Console.ReadLine() is string line)      // null means the end
{
    if (int.TryParse(line, out int n)) sum += n;
    else bad++;
}
Console.WriteLine($"Sum {sum}, bad lines {bad}");`,
    q: ["When does Console.ReadLine return null?", "When the input has ended, for example at the end of a file sent to the program.", "Console.ReadLine কখন null দেয়?", "Input শেষ হলে, যেমন program-এ পাঠানো file-এর শেষে।"],
  },
  "17-3": {
    m: ["Every statement ends with ; and a group of statements sits in { }. C# cares about big and small letters: age and Age are two names. Write a comment for why, because the code already says what.", "প্রতিটি statement শেষ হয় ; দিয়ে, আর কয়েকটি statement থাকে { }-এ। C#-এ বড়-ছোট হাতের অক্ষর আলাদা: age ও Age দুটি নাম। Comment-এ 'কেন' লিখুন, কারণ 'কী' তা code-ই বলে।"],
    mc: cs`int age = 20;
int Age = 65;                 // a different variable
// The bank gives senior citizens a better rate, so we check 60.
if (Age >= 60)
{
    Console.WriteLine("Senior rate");
}
Console.WriteLine($"{age} and {Age}");`,
    a: ["/// is a special comment. Visual Studio shows it when someone uses your method, and tools can make documents from it. Do not keep old code in comments. Git already remembers it.", "/// একটি বিশেষ comment। কেউ আপনার method ব্যবহার করলে Visual Studio এটি দেখায়, আর এটি থেকে document বানানো যায়। পুরোনো code comment করে রাখবেন না, Git তা মনে রাখে।"],
    ac: cs`Console.WriteLine(Bill.WithVat(200m));
static class Bill
{
    /// <summary>Adds 15% VAT and rounds to 2 decimals.</summary>
    /// <param name="amount">Price before VAT, in taka.</param>
    public static decimal WithVat(decimal amount) => Math.Round(amount * 1.15m, 2);
}`,
    q: ["What makes a comment useful?", "It tells the reason, a rule or a danger that the code cannot show.", "ভালো comment কোনটি?", "যেটি কারণ, নিয়ম বা বিপদ বলে, যা code দেখে বোঝা যায় না।"],
  },
  "17-4": {
    m: ["A value type (int, decimal, bool, struct) is copied when you assign it. A reference type (class, array, List) is shared: two variables point to one object, so a change through one is seen by the other.", "Value type (int, decimal, bool, struct) দিলে কপি হয়। Reference type (class, array, List) ভাগাভাগি হয়: দুটি variable একই object দেখায়, তাই একটিতে বদলালে অন্যটিতেও দেখা যায়।"],
    mc: cs`int a = 5;
int b = a;
b = 9;
Console.WriteLine($"a={a}, b={b}");
int[] x = { 1, 2 };
int[] y = x;
y[0] = 99;
Console.WriteLine($"x[0]={x[0]}");`,
    a: ["Putting a value type in an object makes a new box on the heap. This is boxing, and millions of boxes are slow. String is a reference type, but it can never change, so it feels like a value.", "Value type-কে object-এ রাখলে heap-এ নতুন box তৈরি হয়। একে boxing বলে, লাখ লাখ box মানে ধীর। String reference type, কিন্তু কখনো বদলায় না, তাই value-র মতো লাগে।"],
    ac: cs`long before = GC.GetAllocatedBytesForCurrentThread();
object[] boxed = new object[1000];
for (int i = 0; i < 1000; i++) boxed[i] = i;
long withBox = GC.GetAllocatedBytesForCurrentThread() - before;
before = GC.GetAllocatedBytesForCurrentThread();
int[] plain = new int[1000];
for (int i = 0; i < 1000; i++) plain[i] = i;
long noBox = GC.GetAllocatedBytesForCurrentThread() - before;
Console.WriteLine($"object[]: {withBox} bytes, int[]: {noBox} bytes");`,
    q: ["Is string a value type or a reference type?", "A reference type. It is immutable, so a change always makes a new string, and == compares the text.", "String value type না reference type?", "Reference type। এটি বদলায় না, তাই বদলাতে গেলে নতুন string হয়, আর == লেখা মিলায়।"],
  },
  "17-5": {
    m: ["var does not mean 'any type'. The compiler looks at the right side and fixes the type for ever. Use const for a value that never changes, such as a tax rate.", "var মানে 'যেকোনো type' নয়। Compiler ডান পাশ দেখে type ঠিক করে দেয়, পরে আর বদলায় না। যা কখনো বদলাবে না, যেমন কর হার, তার জন্য const দিন।"],
    mc: cs`const decimal VatRate = 0.15m;
var price = 200m;              // decimal, because of m
price += 50m;
Console.WriteLine(price.GetType().Name);
Console.WriteLine(price * (1 + VatRate));`,
    a: ["A number type has a limit. When int passes about 2.1 billion it silently turns negative. Use checked when a wrong number would cost money, or use long. For money always use decimal, because double cannot hold 0.1 exactly.", "প্রতিটি number type-এর সীমা আছে। int প্রায় ২১০ কোটি পার হলে চুপচাপ ঋণাত্মক হয়ে যায়। ভুল সংখ্যায় টাকার ক্ষতি হলে checked বা long দিন। টাকার জন্য সবসময় decimal, কারণ double 0.1 ঠিকমতো রাখতে পারে না।"],
    ac: cs`int big = int.MaxValue;
Console.WriteLine(unchecked(big + 1));
try { Console.WriteLine(checked(big + 1)); }
catch (OverflowException) { Console.WriteLine("checked stopped the wrong number"); }
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1m + 0.2m == 0.3m);`,
    q: ["Why use decimal for money?", "It stores decimal fractions exactly. double is binary, so 0.1 + 0.2 is not 0.3.", "টাকার জন্য decimal কেন?", "এটি দশমিক ভগ্নাংশ ঠিক রাখে। double binary, তাই 0.1 + 0.2 ঠিক 0.3 হয় না।"],
  },
  "17-6": {
    m: ["Going from small to big (int to long) is automatic. Going from big to small needs a cast, and the fraction is cut, not rounded. Text to number needs TryParse.", "ছোট থেকে বড় (int থেকে long) নিজে থেকেই হয়। বড় থেকে ছোট করতে cast লাগে, আর ভগ্নাংশ কেটে যায়, round হয় না। লেখা থেকে সংখ্যায় TryParse লাগে।"],
    mc: cs`int items = 7;
double wide = items;            // automatic
int cut = (int)9.99;            // cast: cuts, does not round
Console.WriteLine($"{wide}, {cut}, {Math.Round(9.99)}");
foreach (var text in new[] { "42", "4x2", "" })
    Console.WriteLine(int.TryParse(text, out int n) ? $"ok {n}" : $"bad '{text}'");`,
    a: ["The same text can mean two numbers in two countries. 1,5 is one and a half in Germany. For files and APIs always give CultureInfo.InvariantCulture, or the code works on your computer and fails on the server.", "একই লেখা দুই দেশে দুই সংখ্যা হতে পারে। জার্মানিতে 1,5 মানে দেড়। File ও API-তে সবসময় CultureInfo.InvariantCulture দিন, নইলে আপনার computer-এ চলবে, server-এ ভুল হবে।"],
    ac: cs`using System.Globalization;
string text = "1.500";
decimal us = decimal.Parse(text, CultureInfo.InvariantCulture);
decimal de = decimal.Parse(text, new NumberFormatInfo { NumberDecimalSeparator = ",", NumberGroupSeparator = "." });
Console.WriteLine($"Invariant: {us:0.###}");
Console.WriteLine($"German style: {de:0.###}");`,
    q: ["Parse or TryParse?", "TryParse for text from users, because bad text is normal there. Parse when bad text means a bug.", "Parse না TryParse?", "User-এর লেখায় TryParse, কারণ সেখানে ভুল স্বাভাবিক। ভুল মানেই bug হলে Parse।"],
  },
  "17-7": {
    m: ["int divided by int gives int, and the fraction is lost. Make one side decimal to keep it. % gives what is left over. It is great for even/odd and for splitting time.", "int-কে int দিয়ে ভাগ করলে int আসে, ভগ্নাংশ হারায়। এক পাশ decimal করলে থাকে। % দেয় ভাগশেষ। জোড়/বিজোড় ও সময় ভাগে এটি খুব কাজের।"],
    mc: cs`Console.WriteLine(10 / 4);
Console.WriteLine(10 / 4m);
int minutes = 135;
Console.WriteLine($"{minutes / 60}h {minutes % 60}m");
Console.WriteLine(7 % 2 == 0 ? "even" : "odd");`,
    a: ["&& and || stop early. If the left side already gives the answer, the right side never runs. So put the null check or the cheap check on the left. Banks also care how .5 is rounded: C# rounds to the even number unless you tell it.", "&& ও || আগেই থেমে যায়। বাম পাশেই উত্তর পেলে ডান পাশ চলে না। তাই null check বা সহজ check বামে দিন। Bank-এ .5 কীভাবে round হয় তাও জরুরি: না বললে C# জোড় সংখ্যার দিকে নেয়।"],
    ac: cs`bool Slow() { Console.WriteLine("slow check ran"); return true; }
bool ok = false && Slow();
Console.WriteLine(ok);
Console.WriteLine(Math.Round(2.5m));
Console.WriteLine(Math.Round(2.5m, MidpointRounding.AwayFromZero));`,
    q: ["What does Math.Round(2.5) return?", "2. The default is banker's rounding, to the nearest even number.", "Math.Round(2.5) কত দেয়?", "2। Default হলো banker's rounding, কাছের জোড় সংখ্যা।"],
  },
  "17-8": {
    m: ["Conditions are checked from top to bottom, and only the first true one runs. So write the hardest rule first. You can join rules with && (both) and || (any one).", "শর্ত উপর থেকে নিচে দেখা হয়, প্রথম সত্যটিই চলে। তাই সবচেয়ে কঠিন নিয়ম আগে লিখুন। && দিয়ে দুটিই, || দিয়ে যেকোনো একটি বোঝায়।"],
    mc: cs`foreach (int marks in new[] { 85, 65, 30 })
{
    string grade;
    if (marks >= 80) grade = "A+";
    else if (marks >= 60) grade = "Pass";
    else grade = "Try again";
    Console.WriteLine($"{marks}: {grade}");
}`,
    a: ["Many ifs inside ifs are hard to read. Check the bad cases first and leave at once. This is a guard clause. The main work then stays flat at the bottom.", "if-এর ভেতরে অনেক if পড়া কঠিন। খারাপ অবস্থাগুলো আগে দেখে সাথে সাথে বের হয়ে যান। একে guard clause বলে। তখন আসল কাজ নিচে সোজা থাকে।"],
    ac: cs`Console.WriteLine(Withdraw(1000, -5));
Console.WriteLine(Withdraw(1000, 5000));
Console.WriteLine(Withdraw(1000, 400));
static string Withdraw(decimal balance, decimal amount)
{
    if (amount <= 0) return "Amount must be more than 0";
    if (amount > balance) return "Not enough money";
    return $"OK, {balance - amount} left";
}`,
    q: ["What is a guard clause?", "An early return for a bad case, so the main path is not nested.", "Guard clause কী?", "খারাপ অবস্থায় আগেই return, যাতে আসল কাজ nested না হয়।"],
  },
  "17-9": {
    m: ["break leaves the loop now. continue skips to the next turn. Use foreach when you only read the items, and for when you need the position number.", "break এখনই loop থেকে বের করে। continue পরের পাকে চলে যায়। শুধু জিনিস পড়তে foreach, আর কত নম্বর তা লাগলে for।"],
    mc: cs`int[] sales = { 120, 0, 340, -1, 500 };
int total = 0;
foreach (int s in sales)
{
    if (s == 0) continue;   // closed that day
    if (s < 0) break;       // -1 marks the end
    total += s;
}
Console.WriteLine(total);`,
    a: ["You cannot add or remove items from a list while foreach is reading it. Use RemoveAll, or a for loop that goes backwards. Also watch loops inside loops: 10,000 × 10,000 is 100 million steps.", "foreach পড়ার সময় list-এ যোগ বা বাদ দেওয়া যায় না। RemoveAll বা উল্টো দিকের for ব্যবহার করুন। Loop-এর ভেতরে loop-ও খেয়াল রাখুন: ১০,০০০ × ১০,০০০ মানে ১০ কোটি ধাপ।"],
    ac: cs`var list = new List<int> { 1, 2, 3, 4 };
try { foreach (var n in list) if (n == 2) list.Remove(n); }
catch (InvalidOperationException) { Console.WriteLine("Cannot change a list inside foreach"); }
list = new List<int> { 1, 2, 3, 4 };
list.RemoveAll(n => n % 2 == 0);
Console.WriteLine(string.Join(",", list));`,
    q: ["Why does removing inside foreach fail?", "The enumerator sees that the list changed and throws InvalidOperationException.", "foreach-এর ভেতরে remove করলে error কেন?", "Enumerator দেখে list বদলে গেছে, তাই InvalidOperationException দেয়।"],
  },
  "17-10": {
    m: ["A method should do one job and have a verb name. A parameter can have a default value. You can also write the parameter name in the call, so true or 0 is easy to understand.", "একটি method একটি কাজ করবে, নাম হবে কাজের নাম। Parameter-এ default মান দেওয়া যায়। ডাকার সময় parameter-এর নামও লেখা যায়, তাহলে true বা 0-র মানে বোঝা সহজ।"],
    mc: cs`decimal Total(decimal price, int count = 1, decimal discount = 0)
    => price * count - discount;
Console.WriteLine(Total(50));
Console.WriteLine(Total(50, 3));
Console.WriteLine(Total(50, count: 3, discount: 20));`,
    a: ["A pure method uses only its inputs and changes nothing outside. It is easy to test and safe to run many times. Keep math pure, and do the file or database work around it. To return two values, use a tuple.", "Pure method শুধু নিজের input ব্যবহার করে, বাইরে কিছু বদলায় না। Test করা সহজ, বারবার চালালেও ক্ষতি নেই। হিসাব pure রাখুন, file বা database-এর কাজ বাইরে রাখুন। দুটি মান ফেরত দিতে tuple।"],
    ac: cs`var (net, vat) = Split(1150m);
Console.WriteLine($"Net {net}, VAT {vat}");
static (decimal Net, decimal Vat) Split(decimal gross)
{
    decimal net = Math.Round(gross / 1.15m, 2);
    return (net, gross - net);
}`,
    q: ["What is a pure function?", "Same input gives the same output, and nothing outside changes.", "Pure function কী?", "একই input-এ একই output, আর বাইরে কিছু বদলায় না।"],
  },
  "17-11": {
    m: ["Scope means where a name is alive. A variable made inside { } dies at }. A void method gives nothing back, so it must do something you can see: print, save or send.", "Scope মানে নামটি কোথায় বেঁচে থাকে। { }-এর ভেতরের variable }-এ শেষ। void method কিছু ফেরত দেয় না, তাই এটি এমন কিছু করে যা দেখা যায়: লেখা, save বা পাঠানো।"],
    mc: cs`int total = 0;
void AddSale(int amount)
{
    int fee = 5;            // lives only here
    total += amount - fee;  // total comes from outside
}
AddSale(100);
AddSale(50);
Console.WriteLine(total);`,
    a: ["When you pass a list, the method gets the same list, so its changes stay. When you give the parameter a new list, the caller does not see it. ref and out change the caller's own variable. Use them rarely.", "List পাঠালে method একই list পায়, তাই বদল থেকে যায়। কিন্তু parameter-এ নতুন list বসালে caller তা দেখে না। ref ও out caller-এর নিজের variable বদলায়। কম ব্যবহার করুন।"],
    ac: cs`var cart = new List<string> { "Rice" };
Add(cart);
Replace(cart);
Console.WriteLine(string.Join(",", cart));
ReplaceRef(ref cart);
Console.WriteLine(string.Join(",", cart));
static void Add(List<string> c) => c.Add("Tea");
static void Replace(List<string> c) => c = new() { "Lost" };
static void ReplaceRef(ref List<string> c) => c = new() { "New" };`,
    q: ["Are C# objects passed by reference?", "The reference is passed by value. You can change the object, but you cannot swap the caller's variable without ref.", "C#-এ object কি reference দিয়ে যায়?", "Reference-এর কপি যায়। Object বদলানো যায়, কিন্তু ref ছাড়া caller-এর variable বদলানো যায় না।"],
  },
  "17-12": {
    m: ["The compiler picks the overload by looking at the types and the number of inputs, before the program runs. Two methods cannot differ only by return type.", "Program চলার আগেই compiler input-এর type ও সংখ্যা দেখে কোন overload চলবে ঠিক করে। শুধু return type আলাদা হলে দুটি method হয় না।"],
    mc: cs`Show.Print(5);
Show.Print("five");
Show.Print(5, "taka");
static class Show
{
    public static void Print(int n) => Console.WriteLine($"number {n}");
    public static void Print(string s) => Console.WriteLine($"text {s}");
    public static void Print(int n, string unit) => Console.WriteLine($"{n} {unit}");
}`,
    a: ["Overload is chosen by the variable's type. Override is chosen by the real object while running. People mix these two in interviews. If you have many overloads, one method with an options object is cleaner.", "Overload ঠিক হয় variable-এর type দেখে। Override ঠিক হয় চলার সময় আসল object দেখে। Interview-তে এ দুটি অনেকে গুলিয়ে ফেলে। Overload বেশি হলে একটি options object ভালো।"],
    ac: cs`Animal pet = new Dog();
Console.WriteLine(pet.Speak());     // override: real object
Console.WriteLine(Name.Of(pet));    // overload: variable type
static class Name
{
    public static string Of(Animal a) => "animal";
    public static string Of(Dog d) => "dog";
}
class Animal { public virtual string Speak() => "..."; }
class Dog : Animal { public override string Speak() => "Woof"; }`,
    q: ["Overloading or overriding: which is decided at run time?", "Overriding. Overloading is decided by the compiler.", "Overloading না overriding, কোনটি চলার সময় ঠিক হয়?", "Overriding। Overloading ঠিক করে compiler।"],
  },
  "17-13": {
    m: ["Read => as 'goes to'. Left side is the input, right side is the answer. Func gives an answer back. Action gives nothing back. For more than one line, use { } and return.", "=>-কে পড়ুন 'থেকে হয়'। বামে input, ডানে উত্তর। Func উত্তর ফেরত দেয়, Action কিছু দেয় না। এক লাইনের বেশি হলে { } ও return দিন।"],
    mc: cs`Func<decimal, decimal> addVat = p => p * 1.15m;
Action<string> say = text => Console.WriteLine(text);
Func<int, string> size = n =>
{
    if (n > 100) return "big";
    return "small";
};
say($"{addVat(100)}");
say(size(150));`,
    a: ["A lambda can use a variable from outside. It keeps the variable itself, not its old value. This is a closure. In a for loop all lambdas share one i, so copy it first.", "Lambda বাইরের variable ব্যবহার করতে পারে। এটি variable-টিই ধরে রাখে, পুরোনো মান নয়। একে closure বলে। for loop-এ সব lambda একই i ভাগ করে, তাই আগে কপি নিন।"],
    ac: cs`var wrong = new List<Func<int>>();
var right = new List<Func<int>>();
for (int i = 0; i < 3; i++)
{
    wrong.Add(() => i);
    int copy = i;
    right.Add(() => copy);
}
Console.WriteLine(string.Join(",", wrong.Select(f => f())));
Console.WriteLine(string.Join(",", right.Select(f => f())));`,
    q: ["What is a closure?", "A lambda together with the outside variables it uses. It sees their latest value.", "Closure কী?", "Lambda আর তার ব্যবহার করা বাইরের variable একসাথে। এটি সর্বশেষ মান দেখে।"],
  },
  "17-14": {
    m: ["A delegate lets you pass a method to another method. So one method can do the common work, and the caller chooses the changing part.", "Delegate দিয়ে একটি method-কে আরেকটি method-এ পাঠানো যায়। তাই সাধারণ কাজ একটি method করে, বদলের অংশ caller ঠিক করে।"],
    mc: cs`decimal Pay(decimal price, Func<decimal, decimal> discount) => discount(price);
Console.WriteLine(Pay(1000, p => p));            // normal day
Console.WriteLine(Pay(1000, p => p * 0.9m));     // Eid sale
Console.WriteLine(Pay(1000, p => p - 150));      // coupon`,
    a: ["One delegate can hold many methods with +=. An event is a delegate that only its owner can fire. If you subscribe and never do -=, the publisher keeps your object alive. That is a common memory leak.", "+= দিয়ে এক delegate-এ অনেক method রাখা যায়। Event হলো এমন delegate যা শুধু মালিক চালাতে পারে। Subscribe করে -= না করলে publisher আপনার object-কে ধরে রাখে। এটি সাধারণ memory leak।"],
    ac: cs`var shop = new Shop();
void Sms(string order) => Console.WriteLine($"SMS: {order}");
shop.Sold += Sms;
shop.Sold += order => Console.WriteLine($"Stock: {order}");
shop.Sell("Rice");
shop.Sold -= Sms;            // stop listening
shop.Sell("Tea");
class Shop
{
    public event Action<string>? Sold;
    public void Sell(string order) => Sold?.Invoke(order);
}`,
    q: ["Delegate or event: what is the difference?", "An event wraps a delegate. Outside code can only += and -=, it cannot fire or clear it.", "Delegate ও event-এর পার্থক্য কী?", "Event হলো মোড়ানো delegate। বাইরে থেকে শুধু += ও -= করা যায়, চালানো বা মুছে ফেলা যায় না।"],
  },
  "17-15": {
    m: ["An array has a fixed size. The first item is [0] and the last is [^1]. A range like [1..3] takes items 1 and 2. If you need to add items later, use List.", "Array-র size বদলায় না। প্রথমটি [0], শেষটি [^1]। [1..3] মানে ১ ও ২ নম্বর। পরে যোগ করতে হলে List নিন।"],
    mc: cs`int[] nums = { 40, 10, 30, 20 };
Console.WriteLine($"{nums[0]} {nums[^1]}");
Console.WriteLine(string.Join(",", nums[1..3]));
Array.Sort(nums);
Console.WriteLine(string.Join(",", nums));`,
    a: ["All items sit side by side in memory. So reading by index is one step, and a loop is very fast because the CPU loads neighbours together. The price: putting an item in the middle means a new array and a full copy.", "Memory-তে সব জিনিস পাশাপাশি থাকে। তাই index দিয়ে পড়া এক ধাপ, আর loop খুব দ্রুত, কারণ CPU পাশেরগুলো একসাথে আনে। দাম: মাঝে বসাতে হলে নতুন array ও পুরো কপি।"],
    ac: cs`int[,] seats = new int[2, 3];         // one block, 2 rows x 3 columns
seats[1, 2] = 7;
int[][] jagged = { new[] { 1 }, new[] { 2, 3, 4 } };  // rows of different size
Console.WriteLine($"{seats.Length} cells, last = {seats[1, 2]}");
Console.WriteLine($"{jagged.Length} rows, second has {jagged[1].Length}");`,
    q: ["Why is array access O(1)?", "The address is start + index × item size. It is one calculation.", "Array থেকে পড়া O(1) কেন?", "ঠিকানা = শুরু + index × আকার। একটিই হিসাব।"],
  },
  "17-16": {
    m: ["List grows by itself. Add puts at the end, Insert puts at a place, Remove takes out the first match and Count tells how many. Contains looks at items one by one.", "List নিজে থেকে বড় হয়। Add শেষে, Insert নির্দিষ্ট জায়গায়, Remove প্রথম মিলটি সরায়, Count কয়টি বলে। Contains একে একে খোঁজে।"],
    mc: cs`var cart = new List<string> { "Rice", "Tea" };
cart.Add("Oil");
cart.Insert(0, "Milk");
cart.Remove("Tea");
Console.WriteLine($"{cart.Count}: {string.Join(", ", cart)}");
Console.WriteLine(cart.Contains("Oil"));`,
    a: ["Inside a List is an array. When it is full, .NET makes one twice as big and copies everything. If you know the size, give it at the start and skip the copies. For many Contains checks use a HashSet.", "List-এর ভেতরে একটি array আছে। ভরে গেলে .NET দ্বিগুণ বড় array বানিয়ে সব কপি করে। কত লাগবে জানা থাকলে শুরুতেই দিন, কপি বাঁচবে। বারবার Contains লাগলে HashSet।"],
    ac: cs`var list = new List<int>();
int last = -1;
for (int i = 0; i < 20; i++)
{
    list.Add(i);
    if (list.Capacity != last) { last = list.Capacity; Console.Write($"{last} "); }
}
Console.WriteLine();
Console.WriteLine(new List<int>(1000).Capacity);`,
    q: ["What is the cost of List.Add?", "O(1) on average. Sometimes the inner array grows, and that one Add copies all items.", "List.Add-এর খরচ কত?", "গড়ে O(1)। মাঝে মাঝে ভেতরের array বড় হয়, তখন ওই Add সব কপি করে।"],
  },
  "17-17": {
    m: ["A constructor makes sure a new object starts in a good state. private hides a field, so only the class can change it, by its own rules.", "Constructor নতুন object-কে সঠিক অবস্থায় শুরু করায়। private field লুকিয়ে রাখে, তাই শুধু class নিজেই নিজের নিয়মে তা বদলায়।"],
    mc: cs`var acc = new Account("Rohan", 500);
acc.Deposit(200);
Console.WriteLine($"{acc.Owner}: {acc.Balance}");
class Account(string owner, decimal opening)
{
    public string Owner { get; } = owner;
    public decimal Balance { get; private set; } = opening;
    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentException("Must be more than 0");
        Balance += amount;
    }
}`,
    a: ["Keep the rule next to the data. If every screen changes Balance by itself, one of them will forget the check. Two objects with equal data are still not equal with ==, because a class compares the reference. Use a record when the data is the identity.", "নিয়ম রাখুন data-র পাশে। প্রতিটি screen নিজে Balance বদলালে কেউ একজন check ভুলবে। একই data-র দুটি object == দিয়ে সমান নয়, কারণ class reference মিলায়। Data-ই পরিচয় হলে record নিন।"],
    ac: cs`Console.WriteLine(new P1("Asha") == new P1("Asha"));
Console.WriteLine(new P2("Asha") == new P2("Asha"));
Console.WriteLine($"Made {P1.Made} objects");
class P1 { public static int Made; public string Name; public P1(string n) { Name = n; Made++; } }
record P2(string Name);`,
    q: ["Class or record?", "Record for data that is compared by value, such as a DTO. Class for things with identity and changing state.", "Class না record?", "মান দিয়ে মিলানো data, যেমন DTO, হলে record। পরিচয় ও বদলানো অবস্থা থাকলে class।"],
  },
  "17-18": {
    m: ["Where keeps the items that pass the test and leaves the first list as it is. You can use real objects and join rules with &&.", "যেগুলো শর্ত পাশ করে Where শুধু সেগুলো রাখে, আসল list একই থাকে। আসল object-এও চলে, && দিয়ে শর্ত জোড়া যায়।"],
    mc: cs`var staff = new[]
{
    new { Name = "Asha", Dept = "IT", Pay = 60000 },
    new { Name = "Rohan", Dept = "IT", Pay = 35000 },
    new { Name = "Mina", Dept = "HR", Pay = 70000 },
};
foreach (var s in staff.Where(s => s.Dept == "IT" && s.Pay > 40000))
    Console.WriteLine(s.Name);`,
    a: ["Where does not run when you write it. It runs when you loop, and it runs again each time. If you use the result twice, save it with ToList. When you only ask 'is there one?', Any stops at the first match.", "Where লেখার সময় চলে না। Loop করলে চলে, আর প্রতিবার আবার চলে। ফল দুবার লাগলে ToList দিয়ে রাখুন। 'একটিও আছে?' জানতে Any, প্রথম মিলেই থামে।"],
    ac: cs`int checks = 0;
var query = Enumerable.Range(1, 1000).Where(n => { checks++; return n > 3; });
Console.WriteLine($"After writing: {checks}");
_ = query.Any();
Console.WriteLine($"Any: {checks} checks");
checks = 0;
_ = query.Count() > 0;
Console.WriteLine($"Count() > 0: {checks} checks");`,
    q: ["Any() or Count() > 0?", "Any stops at the first item. Count reads all of them.", "Any() না Count() > 0?", "Any প্রথমটিতেই থামে। Count সব পড়ে।"],
  },
  "17-19": {
    m: ["Select makes a new shape from each item. It is how you send only the needed fields. SelectMany opens lists inside a list and gives one flat list.", "Select প্রতিটি জিনিস থেকে নতুন আকার বানায়। এভাবেই শুধু দরকারি field পাঠানো হয়। SelectMany list-এর ভেতরের list খুলে একটি সমান list দেয়।"],
    mc: cs`var orders = new[]
{
    new { Id = 1, Items = new[] { "Rice", "Oil" }, Secret = "x" },
    new { Id = 2, Items = new[] { "Tea" }, Secret = "y" },
};
foreach (var o in orders.Select(o => new { o.Id, Count = o.Items.Length }))
    Console.WriteLine(o);
Console.WriteLine(string.Join(", ", orders.SelectMany(o => o.Items)));`,
    a: ["With a database, Select decides which columns the SQL reads. Without it, EF Core loads every column, even a big photo. Do not save data inside Select. It may run zero, one or many times.", "Database-এ Select ঠিক করে SQL কোন column পড়বে। না দিলে EF Core সব column আনে, বড় ছবিও। Select-এর ভেতরে data save করবেন না, এটি শূন্য, এক বা অনেকবার চলতে পারে।"],
    ac: cs`string[] lines = { "3,Rice,120", "bad line", "1,Tea,80" };
var good = lines
    .Select((text, i) => (Row: i + 1, Parts: text.Split(',')))
    .Where(x => x.Parts.Length == 3)
    .Select(x => (x.Row, Name: x.Parts[1], Total: int.Parse(x.Parts[0]) * int.Parse(x.Parts[2])));
foreach (var g in good) Console.WriteLine($"row {g.Row}: {g.Name} = {g.Total}");`,
    q: ["Select or SelectMany?", "Select gives one result for one item. SelectMany gives many results for one item in one flat list.", "Select না SelectMany?", "Select একটি থেকে একটি দেয়। SelectMany একটি থেকে অনেক দেয়, সব এক list-এ।"],
  },
  "17-20": {
    m: ["OrderBy sorts by one key. ThenBy breaks a tie. Do not write OrderBy twice, because the second one throws the first away.", "OrderBy একটি key দিয়ে সাজায়। সমান হলে ThenBy ঠিক করে। দুবার OrderBy লিখবেন না, দ্বিতীয়টি প্রথমটি বাতিল করে।"],
    mc: cs`var students = new[] { ("Mina", 80), ("Asha", 90), ("Karim", 80) };
foreach (var (name, marks) in students
             .OrderByDescending(s => s.Item2)
             .ThenBy(s => s.Item1))
    Console.WriteLine($"{name} {marks}");`,
    a: ["LINQ sort is stable: equal items keep their old order. For pages, always end with a unique key like Id. If not, a row can come on two pages or on none. To get only the top 3 of a million, a heap is cheaper than a full sort.", "LINQ-এর sort stable: সমান জিনিস আগের ক্রমেই থাকে। Page করতে শেষে Id-র মতো unique key দিন, নইলে একটি row দুই page-এ আসতে পারে বা হারাতে পারে। দশ লাখের মধ্যে সেরা ৩টি লাগলে পুরো sort-এর চেয়ে heap সস্তা।"],
    ac: cs`var top = new PriorityQueue<int, int>();     // smallest on top
foreach (int n in new[] { 7, 42, 3, 99, 15, 60 })
{
    top.Enqueue(n, n);
    if (top.Count > 3) top.Dequeue();         // throw away the smallest
}
var best = new List<int>();
while (top.Count > 0) best.Add(top.Dequeue());
Console.WriteLine(string.Join(",", best));`,
    q: ["What does a stable sort mean?", "Items with the same key stay in the order they had before.", "Stable sort মানে কী?", "একই key-র জিনিস আগের ক্রমেই থাকে।"],
  },
  "17-21": {
    m: ["First throws an error when nothing is found. FirstOrDefault gives null, or 0 for numbers. ?. goes on only if the value is not null, and ?? gives a backup value.", "কিছু না পেলে First error দেয়। FirstOrDefault দেয় null, সংখ্যায় 0। ?. মান null না হলে তবেই এগোয়, আর ?? বদলি মান দেয়।"],
    mc: cs`var users = new[] { new User("Asha", "asha@mail.com"), new User("Rohan", null) };
foreach (var name in new[] { "Asha", "Rohan", "Zara" })
{
    var user = users.FirstOrDefault(u => u.Name == name);
    Console.WriteLine($"{name}: {user?.Email ?? "no email"}");
}
record User(string Name, string? Email);`,
    a: ["With numbers, 0 can mean 'not found' or a real zero. Give your own default, such as -1, or use int?. Use Single when two matches would be a bug. It fails loudly and saves you from picking the wrong customer.", "সংখ্যায় 0 মানে 'পাওয়া যায়নি' নাকি সত্যিই শূন্য, বোঝা যায় না। নিজের default দিন, যেমন -1, বা int?। দুটি মিল থাকা মানেই bug হলে Single দিন। এটি জোরে error দেয়, ভুল customer নেওয়া থেকে বাঁচায়।"],
    ac: cs`int[] stock = { 0, 5, 8 };
Console.WriteLine(stock.FirstOrDefault(n => n > 100));
Console.WriteLine(stock.FirstOrDefault(n => n > 100, -1));
try { stock.Single(n => n > 1); }
catch (InvalidOperationException) { Console.WriteLine("Single: more than one match"); }`,
    q: ["First, FirstOrDefault or Single?", "First: there must be one. FirstOrDefault: maybe none. Single: exactly one, or it is a bug.", "First, FirstOrDefault না Single?", "First: অন্তত একটি থাকবেই। FirstOrDefault: নাও থাকতে পারে। Single: ঠিক একটিই, নইলে bug।"],
  },
  "17-22": {
    m: ["Catch the exact error you can fix. finally runs in both cases, good and bad. Put the clean-up there. For normal wrong input use TryParse, not an exception.", "যে error সামলাতে পারবেন শুধু সেটিই ধরুন। ভালো-খারাপ দুই অবস্থায়ই finally চলে, গোছানোর কাজ সেখানে। সাধারণ ভুল input-এ exception নয়, TryParse।"],
    mc: cs`foreach (string text in new[] { "10", "0", "x" })
{
    try { Console.WriteLine(100 / int.Parse(text)); }
    catch (DivideByZeroException) { Console.WriteLine("Cannot divide by zero"); }
    catch (FormatException) { Console.WriteLine($"'{text}' is not a number"); }
    finally { Console.WriteLine("-- done"); }
}`,
    a: ["throw; keeps the place where the error began. throw ex; loses it. An empty catch hides bugs for months. In a web API do not catch in every method. Let one exception handler log it and return a clean 500.", "throw; error কোথায় শুরু হয়েছিল তা রাখে, throw ex; হারিয়ে ফেলে। খালি catch মাসের পর মাস bug লুকায়। Web API-তে প্রতিটি method-এ catch নয়, একটি exception handler log করে পরিষ্কার 500 দেবে।"],
    ac: cs`try { Transfer(5000); }
catch (TransferException ex)
{
    Console.WriteLine(ex.Message);
    Console.WriteLine($"Real reason: {ex.InnerException!.Message}");
}
static void Transfer(decimal amount)
{
    try { throw new TimeoutException("Database did not answer"); }
    catch (TimeoutException ex) { throw new TransferException($"Transfer of {amount} failed", ex); }
}
class TransferException(string m, Exception inner) : Exception(m, inner);`,
    q: ["throw; or throw ex;?", "throw; keeps the first stack trace. throw ex; starts a new one and hides the real place.", "throw; না throw ex;?", "throw; আসল stack trace রাখে। throw ex; নতুন শুরু করে, আসল জায়গা লুকায়।"],
  },
  "17-23": {
    m: ["The last index is Count - 1. Most errors come from <= in a for loop. For a dictionary or a safe read, use TryGetValue or ElementAtOrDefault.", "শেষ index হলো Count - 1। বেশির ভাগ error আসে for loop-এ <= লেখায়। নিরাপদে পড়তে TryGetValue বা ElementAtOrDefault।"],
    mc: cs`var days = new List<string> { "Sat", "Sun", "Mon" };
for (int i = 0; i < days.Count; i++)
    Console.WriteLine($"{i}: {days[i]}");
Console.WriteLine(days.ElementAtOrDefault(9) ?? "no such day");`,
    a: ["The bounds check is a safety wall. C and C++ do not have it, so a wrong index there can read another part of memory. That is how many security holes began. In C# you get an exception instead. Never take an index from a user without a check.", "Bounds check একটি নিরাপত্তার দেয়াল। C ও C++-এ এটি নেই, তাই ভুল index-এ memory-র অন্য অংশ পড়া যায়। অনেক security সমস্যা এভাবেই হয়েছে। C#-এ exception আসে। User-এর দেওয়া index না দেখে ব্যবহার করবেন না।"],
    ac: cs`string[] menu = { "Balance", "Transfer", "Exit" };
Console.WriteLine(Pick("2"));
Console.WriteLine(Pick("9"));
Console.WriteLine(Pick("-1"));
string Pick(string typed) =>
    int.TryParse(typed, out int n) && (uint)(n - 1) < (uint)menu.Length
        ? menu[n - 1]
        : "Please choose 1 to 3";`,
    q: ["What is an off-by-one error?", "A loop or index that goes one step too far or stops one step too early.", "Off-by-one error কী?", "Loop বা index এক ধাপ বেশি যায় বা এক ধাপ আগে থামে।"],
  },
  "17-24": {
    m: ["A Span is a window over memory you already have. Changing the window changes the real array. Slicing text with AsSpan does not make a new string.", "Span হলো আগে থেকে থাকা memory-র উপর একটি জানালা। জানালায় বদলালে আসল array বদলায়। AsSpan দিয়ে লেখা কাটলে নতুন string হয় না।"],
    mc: cs`int[] data = { 10, 20, 30, 40 };
Span<int> middle = data.AsSpan(1, 2);
middle[0] = 99;
Console.WriteLine(string.Join(",", data));
ReadOnlySpan<char> date = "2026-12-23";
Console.WriteLine(int.Parse(date[..4]) + 1);`,
    a: ["Span may live only on the stack. So it cannot be a class field and cannot cross an await. When you need that, use Memory<T>. Reach for Span only in hot code that a profiler has shown, such as reading a huge file.", "Span শুধু stack-এ থাকে। তাই এটি class-এর field হতে পারে না, await পার হতে পারে না। তখন Memory<T>। Profiler যেখানে ধীর দেখায়, যেমন বিশাল file পড়া, শুধু সেখানেই Span ধরুন।"],
    ac: cs`string line = "1001,Rahim,25000";
long start = GC.GetAllocatedBytesForCurrentThread();
int a = 0;
for (int i = 0; i < 1000; i++) a += int.Parse(line.Split(',')[2]);
long split = GC.GetAllocatedBytesForCurrentThread() - start;
start = GC.GetAllocatedBytesForCurrentThread();
int b = 0;
for (int i = 0; i < 1000; i++) { var s = line.AsSpan(); b += int.Parse(s[(s.LastIndexOf(',') + 1)..]); }
long span = GC.GetAllocatedBytesForCurrentThread() - start;
Console.WriteLine($"Same answer: {a == b}");
Console.WriteLine($"Split: {split} bytes, Span: {span} bytes");`,
    q: ["Why can a Span not be used across await?", "It is a ref struct and lives only on the stack. An async method may continue on another thread later.", "await-এর ওপারে Span কেন নেওয়া যায় না?", "এটি ref struct, শুধু stack-এ থাকে। Async method পরে অন্য thread-এ চলতে পারে।"],
  },
  "17-25": {
    m: ["Build a path with Path.Combine, not with + and slashes. ReadAllLines gives an array of lines. The path starts from the folder where the program runs, not where the code file is.", "+ আর slash দিয়ে নয়, Path.Combine দিয়ে path বানান। ReadAllLines লাইনের array দেয়। Path শুরু হয় program যে folder-এ চলে সেখান থেকে, code file-এর জায়গা থেকে নয়।"],
    mc: cs`string path = Path.Combine(Path.GetTempPath(), "sales.csv");
File.WriteAllText(path, "Rice,120\nTea,80\n");
int total = 0;
foreach (string line in File.ReadAllLines(path))
    total += int.Parse(line.Split(',')[1]);
Console.WriteLine($"{Path.GetFileName(path)}: {total}");
File.Delete(path);`,
    a: ["ReadAllText puts the whole file in memory. A 2 GB log will hurt your server. File.ReadLines gives one line at a time. Never join a user's file name to a path without a check: ../../ can walk out to secret files.", "ReadAllText পুরো file memory-তে আনে। ২ GB log server-কে ভোগাবে। File.ReadLines এক লাইন করে দেয়। User-এর দেওয়া file নাম না দেখে path-এ জুড়বেন না: ../../ দিয়ে গোপন file-এ চলে যাওয়া যায়।"],
    ac: cs`string root = Path.Combine(Path.GetTempPath(), "uploads");
foreach (string asked in new[] { "photo.jpg", "../../etc/passwd" })
{
    string full = Path.GetFullPath(Path.Combine(root, asked));
    bool safe = full.StartsWith(root + Path.DirectorySeparatorChar);
    Console.WriteLine($"{asked}: {(safe ? "ok" : "blocked")}");
}`,
    q: ["What is path traversal?", "An attacker sends ../ in a file name to read files outside the allowed folder. Check the full path first.", "Path traversal কী?", "Attacker file-এর নামে ../ পাঠিয়ে অনুমতির বাইরের file পড়ে। আগে পুরো path দেখে নিন।"],
  },
  "17-26": {
    m: ["WriteAllText replaces the old file. AppendAllText adds to the end. Create the folder first. CreateDirectory is safe to call even if the folder is already there.", "WriteAllText পুরোনো file মুছে নতুন লেখে। AppendAllText শেষে যোগ করে। আগে folder বানান। Folder থাকলেও CreateDirectory ডাকা নিরাপদ।"],
    mc: cs`string dir = Path.Combine(Path.GetTempPath(), "diary");
Directory.CreateDirectory(dir);
string file = Path.Combine(dir, "day.txt");
File.WriteAllText(file, "Morning\n");
File.AppendAllText(file, "Evening\n");
Console.Write(File.ReadAllText(file));
Directory.Delete(dir, recursive: true);`,
    a: ["If the power goes while you write, you get half a file. Write to a temporary file, then move it over the old one. The move is one step, so readers see the old file or the new one, never half.", "লেখার মাঝে বিদ্যুৎ গেলে অর্ধেক file থাকে। আগে অস্থায়ী file-এ লিখুন, তারপর পুরোনোটির উপর move করুন। Move এক ধাপের কাজ, তাই পাঠক পুরোনো বা নতুন দেখে, অর্ধেক কখনো নয়।"],
    ac: cs`string file = Path.Combine(Path.GetTempPath(), "settings.json");
File.WriteAllText(file, "{ \"version\": 1 }");
SaveSafely(file, "{ \"version\": 2 }");
Console.WriteLine(File.ReadAllText(file));
Console.WriteLine($"Temp file left: {File.Exists(file + ".tmp")}");
static void SaveSafely(string path, string text)
{
    File.WriteAllText(path + ".tmp", text);
    File.Move(path + ".tmp", path, overwrite: true);
}`,
    q: ["How do you save a file safely?", "Write a temp file in the same folder, then rename it over the old one.", "File নিরাপদে save করবেন কীভাবে?", "একই folder-এ temp file লিখে পুরোনোটির উপর rename করুন।"],
  },
  "17-27": {
    m: ["StreamReader reads a little at a time, so a huge file needs little memory. using closes the file for you. ReadLineAsync gives null at the end, and that is the best way to stop.", "StreamReader অল্প অল্প পড়ে, তাই বিশাল file-এও কম memory লাগে। using নিজে থেকে file বন্ধ করে। শেষে ReadLineAsync null দেয়, থামার সেরা উপায় সেটিই।"],
    mc: cs`string path = Path.Combine(Path.GetTempPath(), "app.log");
await File.WriteAllTextAsync(path, "INFO start\nERROR db down\nINFO ok\nERROR timeout\n");
int errors = 0;
using (var reader = new StreamReader(path))
    while (await reader.ReadLineAsync() is string line)
        if (line.StartsWith("ERROR")) errors++;
Console.WriteLine($"{errors} errors");
File.Delete(path);`,
    a: ["Async does not make one file faster. It frees the thread while the disk works, so a web server can help other users. await foreach with File.ReadLinesAsync is the short modern way. Pass a CancellationToken for long files.", "Async এক file-কে দ্রুত করে না। Disk কাজ করার সময় thread ছেড়ে দেয়, তাই web server অন্য user-কে সেবা দিতে পারে। আধুনিক ছোট উপায়: await foreach ও File.ReadLinesAsync। লম্বা file-এ CancellationToken দিন।"],
    ac: cs`string path = Path.Combine(Path.GetTempPath(), "big.csv");
await File.WriteAllLinesAsync(path, Enumerable.Range(1, 100_000).Select(i => $"{i},{i % 7}"));
long sum = 0;
await foreach (string line in File.ReadLinesAsync(path))
    sum += line[^1] - '0';
Console.WriteLine($"Sum {sum} from {new FileInfo(path).Length / 1024} KB, one line at a time");
File.Delete(path);`,
    q: ["Does async make file reading faster?", "Not for one file. It lets the server do other work while it waits.", "Async কি file পড়া দ্রুত করে?", "একটি file-এ নয়। অপেক্ষার সময় server অন্য কাজ করতে পারে।"],
  },
  "17-28": {
    m: ["Words after the program name come in args. Send them with dotnet run -- add Rice. The -- keeps dotnet from reading them itself. Always show help when args are wrong.", "Program-এর নামের পরের শব্দগুলো args-এ আসে। পাঠান এভাবে: dotnet run -- add Rice। -- না দিলে dotnet নিজেই পড়ে ফেলে। args ভুল হলে সবসময় help দেখান।"],
    mc: cs`Run("add", "Rice");
Run("remove");
Run();
static void Run(params string[] args)
{
    string message = args switch
    {
        ["add", var item] => $"Added {item}",
        ["list"] => "Rice, Tea",
        _ => "Use: add <item> | list",
    };
    Console.WriteLine(message);
}`,
    a: ["Never pass a password in args. Every user on the server can see it with ps, and the shell saves it in history. Use an environment variable or a secret store. Return a non-zero exit code on failure, so cron or CI knows.", "Password কখনো args-এ দেবেন না। Server-এর যেকোনো user ps দিয়ে দেখতে পারে, আর shell history-তে রেখে দেয়। Environment variable বা secret store দিন। ব্যর্থ হলে শূন্য নয় এমন exit code দিন, যাতে cron বা CI জানে।"],
    ac: cs`Environment.SetEnvironmentVariable("DB_PASSWORD", "s3cret");
Console.WriteLine(Start("--host", "db1"));
Console.WriteLine(Start("--password", "abc"));
static int Start(params string[] args)
{
    if (args.Contains("--password")) { Console.WriteLine("Use DB_PASSWORD, not args"); return 2; }
    bool ready = Environment.GetEnvironmentVariable("DB_PASSWORD") is { Length: > 0 };
    return ready ? 0 : 1;
}`,
    q: ["Why not pass secrets as arguments?", "The process list and the shell history show them.", "Secret কেন argument-এ নয়?", "Process list ও shell history-তে তা দেখা যায়।"],
  },
  "17-29": {
    m: ["await frees the thread while the slow work runs. If two jobs do not need each other, start both and wait once with Task.WhenAll. Then you wait for the slowest one, not for the sum.", "ধীর কাজ চলার সময় await thread ছেড়ে দেয়। দুটি কাজের একে অন্যকে না লাগলে দুটিই শুরু করে Task.WhenAll দিয়ে একবার অপেক্ষা করুন। তখন সবচেয়ে ধীরটির সময় লাগে, যোগফল নয়।"],
    mc: cs`var clock = System.Diagnostics.Stopwatch.StartNew();
Task<int> stock = LoadAsync(200, 12);
Task<int> price = LoadAsync(200, 80);
await Task.WhenAll(stock, price);
Console.WriteLine(await stock * await price);
Console.WriteLine(clock.ElapsedMilliseconds < 380 ? "Ran together" : "Ran one by one");
static async Task<int> LoadAsync(int ms, int value) { await Task.Delay(ms); return value; }`,
    a: [".Result and .Wait() block a thread. Under load all threads get stuck and the site stops. async void cannot be awaited, and its error can kill the app. Go async all the way. To call 1,000 APIs, limit how many run at once.", ".Result ও .Wait() thread আটকে রাখে। চাপ বাড়লে সব thread আটকে site থেমে যায়। async void-এর জন্য অপেক্ষা করা যায় না, এর error app বন্ধ করে দিতে পারে। পুরোটা async রাখুন। ১,০০০ API ডাকতে একসাথে কয়টি চলবে তা বেঁধে দিন।"],
    ac: cs`int running = 0, most = 0;
var options = new ParallelOptions { MaxDegreeOfParallelism = 3 };
await Parallel.ForEachAsync(Enumerable.Range(1, 12), options, async (id, token) =>
{
    int now = Interlocked.Increment(ref running);
    InterlockedMax(ref most, now);
    await Task.Delay(20, token);
    Interlocked.Decrement(ref running);
});
Console.WriteLine($"12 calls, never more than {most} at once");
static void InterlockedMax(ref int target, int value)
{
    int seen;
    while (value > (seen = Volatile.Read(ref target)) && Interlocked.CompareExchange(ref target, value, seen) != seen) { }
}`,
    q: ["Why is .Result dangerous?", "It blocks a thread. In a busy server the thread pool runs out, and with some UI apps it deadlocks.", ".Result কেন বিপদ?", "এটি thread আটকায়। ব্যস্ত server-এ thread ফুরিয়ে যায়, কিছু UI app-এ deadlock হয়।"],
  },
  "17-30": {
    m: ["string means 'never null' and string? means 'may be null'. The compiler warns you before the user sees a crash. After an if (x is not null) check, the compiler knows it is safe.", "string মানে 'কখনো null নয়', string? মানে 'null হতে পারে'। User crash দেখার আগেই compiler সতর্ক করে। if (x is not null) দেখার পর compiler জানে এটি নিরাপদ।"],
    mc: cs`#nullable enable
Console.WriteLine(Greet("Asha"));
Console.WriteLine(Greet(null));
static string Greet(string? name)
{
    if (string.IsNullOrWhiteSpace(name)) return "Hello, guest";
    return $"Hello, {name.ToUpperInvariant()}";   // no warning here
}`,
    a: ["These are only warnings. JSON, a database or old code can still give null at run time. So check at the edge of the app, once, and trust the type inside. ! hides the warning but does not fix the null. Use it rarely.", "এগুলো শুধু সতর্কতা। JSON, database বা পুরোনো code চলার সময় তবুও null দিতে পারে। তাই app-এর প্রান্তে একবার দেখে নিন, ভেতরে type-কে বিশ্বাস করুন। ! সতর্কতা লুকায়, null ঠিক করে না। কম ব্যবহার করুন।"],
    ac: cs`#nullable enable
using System.Text.Json;
var user = JsonSerializer.Deserialize<User>("{\"Name\":null}");
Console.WriteLine(user!.Name is null ? "Null got in, the type did not stop it" : "ok");
try { new Safe(null!); }
catch (ArgumentException ex) { Console.WriteLine(ex.ParamName + " is checked at the edge"); }
record User(string Name);
record Safe
{
    public string Name { get; }
    public Safe(string name) { ArgumentException.ThrowIfNullOrWhiteSpace(name); Name = name; }
}`,
    q: ["Do nullable reference types stop null at run time?", "No. They only give compiler warnings. Check data that comes from outside.", "Nullable reference type কি চলার সময় null আটকায়?", "না, শুধু compiler warning দেয়। বাইরের data নিজে দেখে নিন।"],
  },
  "17-31": {
    m: ["You use generics every day: List<int>, Task<string>. Write your own when the same code works for many types. The where rule tells the compiler what T can do.", "আপনি প্রতিদিন generic ব্যবহার করেন: List<int>, Task<string>। একই code অনেক type-এ চললে নিজের generic লিখুন। where নিয়ম compiler-কে বলে T কী কী পারে।"],
    mc: cs`var page = new Page<string>(new[] { "Rice", "Tea" }, Total: 57, Size: 2);
Console.WriteLine($"{string.Join(", ", page.Items)} | {page.Pages} pages");
var numbers = new Page<int>(new[] { 1 }, Total: 1, Size: 10);
Console.WriteLine(numbers.Pages);
record Page<T>(IReadOnlyList<T> Items, int Total, int Size)
{
    public int Pages => (int)Math.Ceiling(Total / (double)Size);
}`,
    a: ["For value types .NET makes special machine code for each T, so List<int> has no boxing. out T means you only give T out, so IEnumerable<Dog> can be used as IEnumerable<Animal>. Do not make a generic for only one type.", "Value type-এর জন্য .NET প্রতিটি T-র আলাদা machine code বানায়, তাই List<int>-এ boxing নেই। out T মানে T শুধু বের হয়, তাই IEnumerable<Dog>-কে IEnumerable<Animal> হিসেবে নেওয়া যায়। মাত্র একটি type-এর জন্য generic বানাবেন না।"],
    ac: cs`Console.WriteLine(Sum(new[] { 1, 2, 3 }));
Console.WriteLine(Sum(new[] { 1.5m, 2.25m }));
IEnumerable<object> objects = new List<string> { "strings", "are", "objects" };
Console.WriteLine(objects.Count());
static T Sum<T>(IEnumerable<T> items) where T : System.Numerics.INumber<T>
{
    T total = T.Zero;
    foreach (var i in items) total += i;
    return total;
}`,
    q: ["What does a generic constraint do?", "It limits which types T can be, so the code may safely use their members.", "Generic constraint কী করে?", "T কোন type হতে পারবে তা বেঁধে দেয়, তাই তার member নিরাপদে ব্যবহার করা যায়।"],
  },
  "17-32": {
    m: ["A record compares by its data and prints itself nicely. with makes a copy with one change. init means you may set a value only while making the object.", "Record data দিয়ে মিলায় আর নিজেকে সুন্দর করে লেখে। with একটি বদলসহ কপি বানায়। init মানে object বানানোর সময়ই মান দেওয়া যায়, পরে নয়।"],
    mc: cs`var a = new Address("Dhaka", "1207");
var b = new Address("Dhaka", "1207");
Console.WriteLine(a == b);
Console.WriteLine(a with { Zip = "1209" });
var set = new HashSet<Address> { a, b };
Console.WriteLine(set.Count);
record Address(string City, string Zip);`,
    a: ["with makes a shallow copy. A list inside is still shared by both records. A record with a List is also not equal by the items, because List compares the reference. Do not use a record as an EF Core entity: EF needs identity and change.", "with উপর উপর কপি করে। ভেতরের list দুটি record-এ একই থাকে। List থাকা record জিনিস দিয়ে মিলায় না, কারণ List reference মিলায়। EF Core entity-তে record নয়: EF-এর পরিচয় ও বদল লাগে।"],
    ac: cs`var first = new Cart("Asha", new List<string> { "Rice" });
var second = first with { Owner = "Rohan" };
second.Items.Add("Tea");
Console.WriteLine($"First cart now has {first.Items.Count} items");
Console.WriteLine(new Cart("A", new()) == new Cart("A", new()));
record Cart(string Owner, List<string> Items);`,
    q: ["Is a record deeply immutable?", "No. Only its own properties are fixed. A list inside it can still change.", "Record কি পুরোপুরি অপরিবর্তনীয়?", "না। শুধু নিজের property স্থির। ভেতরের list বদলাতে পারে।"],
  },
  "17-33": {
    m: ["A Dictionary finds a value by its key in about one step, even with a million items. It is the best tool to count and to group.", "Dictionary key দিয়ে প্রায় এক ধাপে মান খুঁজে পায়, দশ লাখ জিনিসেও। গোনা ও দল করার সেরা উপায় এটি।"],
    mc: cs`var count = new Dictionary<string, int>();
foreach (string item in new[] { "tea", "rice", "tea", "oil", "tea" })
    count[item] = count.GetValueOrDefault(item) + 1;
foreach (var (item, n) in count.OrderByDescending(p => p.Value))
    Console.WriteLine($"{item}: {n}");`,
    a: ["The key's GetHashCode chooses a bucket. If a key changes after you add it, you can never find it again, so use keys that do not change. Many threads writing at once can break a Dictionary. Use ConcurrentDictionary there.", "Key-র GetHashCode ঠিক করে কোন ঘরে থাকবে। যোগ করার পর key বদলালে আর পাওয়া যায় না, তাই না-বদলানো key নিন। অনেক thread একসাথে লিখলে Dictionary নষ্ট হতে পারে, তখন ConcurrentDictionary।"],
    ac: cs`using System.Collections.Concurrent;
var hits = new ConcurrentDictionary<string, int>();
Parallel.For(0, 10_000, i => hits.AddOrUpdate(i % 2 == 0 ? "even" : "odd", 1, (_, n) => n + 1));
Console.WriteLine($"{hits["even"]} + {hits["odd"]}");
var key = new Box { Id = 1 };
var map = new Dictionary<Box, string> { [key] = "gold" };
key.Id = 2;
Console.WriteLine(map.ContainsKey(key) ? "found" : "lost: the key changed");
class Box { public int Id; public override int GetHashCode() => Id; public override bool Equals(object? o) => o is Box b && b.Id == Id; }`,
    q: ["How does a Dictionary find a key so fast?", "GetHashCode gives the bucket, then Equals checks the few items there. Average O(1).", "Dictionary এত দ্রুত key পায় কীভাবে?", "GetHashCode ঘর বলে দেয়, তারপর Equals সেখানকার অল্প কয়টি মিলায়। গড়ে O(1)।"],
  },
  "17-34": {
    m: ["Files, connections and streams are not only memory. The operating system lends them, and you must give them back. using calls Dispose for you, even when an error happens.", "File, connection ও stream শুধু memory নয়। Operating system এগুলো ধার দেয়, ফেরত দিতে হয়। Error হলেও using নিজে Dispose ডাকে।"],
    mc: cs`try
{
    using var door = new Door();
    Console.WriteLine("Working");
    throw new Exception("Something broke");
}
catch (Exception ex) { Console.WriteLine($"Caught: {ex.Message}"); }
class Door : IDisposable
{
    public Door() => Console.WriteLine("Open");
    public void Dispose() => Console.WriteLine("Closed");
}`,
    a: ["The garbage collector frees memory, but you do not know when. A connection left open waits for it, and the pool runs out. Dispose is only for what you own. Do not dispose things that dependency injection gave you, and do not make a new HttpClient for each call.", "Garbage collector memory ছাড়ে, কিন্তু কখন তা জানা নেই। খোলা connection তার অপেক্ষায় থাকে, pool ফুরিয়ে যায়। শুধু নিজের জিনিস dispose করুন। Dependency injection-এর দেওয়া জিনিস নয়, আর প্রতি call-এ নতুন HttpClient-ও নয়।"],
    ac: cs`var pool = new Pool(2);
for (int i = 0; i < 5; i++) { using var c = pool.Rent(); }
Console.WriteLine($"With using: {pool.Free} free");
pool.Rent(); pool.Rent();                 // forgot to give back
try { pool.Rent(); } catch (TimeoutException ex) { Console.WriteLine(ex.Message); }
class Pool(int size)
{
    public int Free = size;
    public Conn Rent() { if (Free == 0) throw new TimeoutException("Pool is empty"); Free--; return new Conn(this); }
}
class Conn(Pool p) : IDisposable { public void Dispose() => p.Free++; }`,
    q: ["Does the garbage collector close my file?", "Not at a time you can trust. Call Dispose, with using, to close it now.", "Garbage collector কি আমার file বন্ধ করে?", "কখন করবে ভরসা নেই। using দিয়ে Dispose করে এখনই বন্ধ করুন।"],
  },
  "17-35": {
    m: ["A pattern checks the shape and takes the value out in one step. A switch expression returns an answer, so there is no break and no forgotten variable.", "Pattern এক ধাপে আকার দেখে ও মান বের করে। Switch expression উত্তর ফেরত দেয়, তাই break নেই, variable ভুলে যাওয়াও নেই।"],
    mc: cs`Console.WriteLine(Fee(new Order(3000, "Dhaka")));
Console.WriteLine(Fee(new Order(500, "Dhaka")));
Console.WriteLine(Fee(new Order(500, "Sylhet")));
static decimal Fee(Order o) => o switch
{
    { Total: >= 2000 } => 0,
    { City: "Dhaka" } => 60,
    _ => 120,
};
record Order(decimal Total, string City);`,
    a: ["The order matters: the first match wins, and the compiler reports a case that can never run. With an enum, leave out _ and the compiler warns when someone adds a new value. That is safer than a silent default.", "ক্রম জরুরি: প্রথম মিলটিই জেতে, আর যে case কখনো চলবে না compiler তা জানায়। Enum-এ _ না দিলে কেউ নতুন মান যোগ করলে compiler সতর্ক করে। চুপচাপ default-এর চেয়ে এটি নিরাপদ।"],
    ac: cs`Shape[] shapes = { new Circle(1), new Rect(2, 3), new Rect(4, 4) };
foreach (var s in shapes)
    Console.WriteLine(s switch
    {
        Circle(var r) => $"circle {Math.PI * r * r:F2}",
        Rect(var w, var h) when w == h => $"square {w * h}",
        Rect(var w, var h) => $"rect {w * h}",
        _ => throw new NotSupportedException(s.GetType().Name),
    });
abstract record Shape;
record Circle(double R) : Shape;
record Rect(double W, double H) : Shape;`,
    q: ["When is polymorphism better than switch?", "When new types are added often. With a virtual method each type brings its own code, and old code stays the same.", "Switch-এর চেয়ে polymorphism কখন ভালো?", "নতুন type ঘন ঘন এলে। Virtual method-এ প্রতিটি type নিজের code আনে, পুরোনো code একই থাকে।"],
  },
  "17-36": {
    m: ["Web JSON uses small first letters: orderId. JsonSerializerDefaults.Web does this for you. JsonPropertyName sets an exact name. Make the options once and use them again.", "Web-এর JSON-এ প্রথম অক্ষর ছোট হয়: orderId। JsonSerializerDefaults.Web এটি নিজে করে। JsonPropertyName ঠিক যে নাম চান তা দেয়। Options একবার বানিয়ে বারবার ব্যবহার করুন।"],
    mc: cs`using System.Text.Json;
using System.Text.Json.Serialization;
var web = new JsonSerializerOptions(JsonSerializerDefaults.Web);
var pay = new Payment(7, 250.50m, Status.Paid, null);
Console.WriteLine(JsonSerializer.Serialize(pay, web));
record Payment(int OrderId, decimal Amount,
    [property: JsonConverter(typeof(JsonStringEnumConverter))] Status Status,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Note);
enum Status { New, Paid }`,
    a: ["A JSON shape is a promise to other apps. Adding a field is safe. Renaming or removing one breaks them. Never return the database entity itself, because one new column could leak to the world. Return a DTO.", "JSON-এর আকার অন্য app-এর কাছে একটি কথা দেওয়া। Field যোগ করা নিরাপদ, নাম বদলানো বা বাদ দেওয়া তাদের ভাঙে। Database entity সরাসরি ফেরত দেবেন না, নতুন column সবার কাছে চলে যেতে পারে। DTO দিন।"],
    ac: cs`using System.Text.Json;
var web = new JsonSerializerOptions(JsonSerializerDefaults.Web);
string newer = "{\"id\":7,\"total\":25,\"currency\":\"BDT\"}";     // server added a field
Console.WriteLine(JsonSerializer.Deserialize<OldOrder>(newer, web));
string renamed = "{\"orderId\":7,\"total\":25}";                   // server renamed id
Console.WriteLine(JsonSerializer.Deserialize<OldOrder>(renamed, web));
record OldOrder(int Id, decimal Total);`,
    q: ["Which API change is breaking?", "Removing or renaming a field, or changing its type. Adding an optional field is safe.", "কোন API বদল অন্যদের ভাঙে?", "Field বাদ দেওয়া, নাম বা type বদলানো। Optional field যোগ করা নিরাপদ।"],
  },
  "17-37": {
    m: ["Save time in UTC and show it in the user's time zone. DateTimeOffset keeps the difference from UTC, so two servers in two countries mean the same moment.", "সময় UTC-তে রাখুন, user-কে তার time zone-এ দেখান। DateTimeOffset UTC থেকে পার্থক্য মনে রাখে, তাই দুই দেশের দুই server একই মুহূর্ত বোঝে।"],
    mc: cs`var utc = new DateTimeOffset(2026, 12, 31, 20, 0, 0, TimeSpan.Zero);
var dhaka = utc.ToOffset(TimeSpan.FromHours(6));
Console.WriteLine($"{utc:yyyy-MM-dd HH:mm} UTC");
Console.WriteLine($"{dhaka:yyyy-MM-dd HH:mm} Dhaka");
Console.WriteLine(utc == dhaka);`,
    a: ["Code that calls DateTime.Now cannot be tested for 'tomorrow'. Take a TimeProvider and give a fake clock in the test. For a future meeting save the local time and the zone name, because a country can change its clock rules.", "DateTime.Now ডাকা code-এ 'আগামীকাল' test করা যায় না। TimeProvider নিন, test-এ নকল ঘড়ি দিন। ভবিষ্যতের meeting-এ স্থানীয় সময় ও zone-এর নাম রাখুন, কারণ দেশ ঘড়ির নিয়ম বদলাতে পারে।"],
    ac: cs`var clock = new FakeClock(new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero));
var otp = new Otp(clock);
Console.WriteLine(otp.IsValid());
clock.Now = clock.Now.AddMinutes(6);
Console.WriteLine(otp.IsValid());
class Otp(TimeProvider time)
{
    readonly DateTimeOffset expires = time.GetUtcNow().AddMinutes(5);
    public bool IsValid() => time.GetUtcNow() < expires;
}
class FakeClock(DateTimeOffset now) : TimeProvider
{
    public DateTimeOffset Now = now;
    public override DateTimeOffset GetUtcNow() => Now;
}`,
    q: ["Why inject TimeProvider?", "A test can move the clock and check expiry at once, with no real waiting.", "TimeProvider inject কেন?", "Test-এ ঘড়ি এগিয়ে মেয়াদ সাথে সাথে দেখা যায়, আসল অপেক্ষা লাগে না।"],
  },
  "17-38": {
    m: ["IEnumerable works on data that is already in memory. IQueryable is still a question for the database: each Where is added to the SQL. The SQL is sent when you call ToList, First or Count.", "IEnumerable memory-তে থাকা data-র উপর চলে। IQueryable এখনো database-এর জন্য একটি প্রশ্ন: প্রতিটি Where SQL-এ যোগ হয়। ToList, First বা Count ডাকলে SQL যায়।"],
    mc: cs`using Microsoft.EntityFrameworkCore;
using var db = new Shop();
db.Database.OpenConnection();
db.Database.EnsureCreated();
db.AddRange(new Item { Name = "Rice", Price = 120 }, new Item { Name = "Tea", Price = 80 });
db.SaveChanges();
var query = db.Items.Where(i => i.Price > 100).Select(i => i.Name);
Console.WriteLine(query.ToQueryString());
Console.WriteLine(string.Join(",", query));
class Item { public int Id { get; set; } public string Name { get; set; } = ""; public int Price { get; set; } }
class Shop : DbContext
{
    public DbSet<Item> Items => Set<Item>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=:memory:");
}`,
    a: ["AsEnumerable or an early ToList moves the rest of the work into your app. Then the database sends every row, and your app throws most of them away. It looks fine with 10 test rows and dies with 10 million. Filter first, then ToList.", "AsEnumerable বা আগেভাগে ToList বাকি কাজ আপনার app-এ আনে। তখন database সব row পাঠায়, app বেশির ভাগ ফেলে দেয়। ১০ row-তে ঠিক লাগে, ১ কোটিতে মরে যায়। আগে filter, পরে ToList।"],
    ac: cs`using Microsoft.EntityFrameworkCore;
using var db = new Shop();
db.Database.OpenConnection();
db.Database.EnsureCreated();
db.AddRange(Enumerable.Range(1, 5000).Select(i => new Item { Price = i }));
db.SaveChanges();
db.ChangeTracker.Clear();
var late = db.Items.ToList().Where(i => i.Price > 4990).ToList();
Console.WriteLine($"ToList first: {db.ChangeTracker.Entries().Count()} rows loaded, {late.Count} used");
db.ChangeTracker.Clear();
var early = db.Items.Where(i => i.Price > 4990).ToList();
Console.WriteLine($"Where first: {db.ChangeTracker.Entries().Count()} rows loaded, {early.Count} used");
class Item { public int Id { get; set; } public int Price { get; set; } }
class Shop : DbContext
{
    public DbSet<Item> Items => Set<Item>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=:memory:");
}`,
    q: ["IEnumerable or IQueryable in a repository?", "IQueryable lets the filter run in SQL. IEnumerable after ToList filters in the app's memory.", "Repository-তে IEnumerable না IQueryable?", "IQueryable-এ filter SQL-এ চলে। ToList-এর পরে IEnumerable হলে app-এর memory-তে চলে।"],
  },
};
