const r = String.raw;
// xUnit lessons are really run by scripts/dotnet_lab.py tests(), Playwright lessons by browser().
const xu = (args = "", more) => ({ lang: "csharp", check: `from dotnet_lab import tests\ntests(${args})`, ...more });
const pw = { lang: "javascript", norun: true, check: "from dotnet_lab import browser\nbrowser()" };
const text = { lang: "text" };
export default {
  basic: [
["What is SDLC? · SDLC কী?","SDLC means Software Development Life Cycle. It is the road from an idea to a running app, and then the care after it. Each step gives something to the next step.","SDLC মানে Software Development Life Cycle। একটি ধারণা থেকে চালু app পর্যন্ত, তারপর তার যত্নের পুরো পথ। প্রতিটি ধাপ পরের ধাপকে কিছু দেয়।","Building a house: talk, plan, draw, build, inspect, move in, repair.","বাড়ি বানানো: কথা, পরিকল্পনা, নকশা, নির্মাণ, পরিদর্শন, ওঠা, মেরামত।",r`Step            Question                What you get
1 Plan          Is it worth doing?      Budget, time, risks
2 Requirements  What must it do?        User stories, SRS
3 Design        How will it work?       Screens, database, API design
4 Build         Write the code          Code, unit tests, reviews
5 Test          Does it really work?    Test report, bug list
6 Release       Give it to users        Live app, rollback plan
7 Maintain      Keep it healthy         Fixes, updates, monitoring`,"Starting to code before anyone wrote what the app must do.","App কী করবে তা না লিখেই code শুরু করা।","In which step is a wrong idea cheapest to fix?","ভুল ধারণা কোন ধাপে ঠিক করা সবচেয়ে সস্তা?","In requirements. There you change a sentence, not a live system.","Requirements-এ। তখন একটি বাক্য বদলাতে হয়, চালু system নয়।",text],
["SDLC models · SDLC-এর model","A model says in which order you do the steps. Waterfall does each step once. Agile does all steps in small rounds. Pick by how much you know at the start.","Model বলে কোন ক্রমে ধাপগুলো করবেন। Waterfall প্রতিটি ধাপ একবার করে। Agile সব ধাপ ছোট ছোট পাকে করে। শুরুতে কতটা জানেন তা দেখে বাছুন।","Waterfall is a wedding: one day, all planned. Agile is a tea stall: try a little, ask people, change tomorrow.","Waterfall হলো বিয়ের অনুষ্ঠান: একদিন, সব ঠিক করা। Agile হলো চায়ের দোকান: অল্প করুন, মানুষকে জিজ্ঞাসা করুন, কাল বদলান।",r`Model        How it goes                          Good when
Waterfall    one step after another, once         rules are fixed, e.g. a law report
V-model      each step has its own test step      safety: hospital, train, card machine
Iterative    build a rough full app, improve it   the idea is clear, details are not
Spiral       every round starts with the risks    big, costly, risky work
Agile        small working part every 1-4 weeks   users will change their mind
DevOps       agile + automatic test and release   you release every day

Many banks mix: fixed yearly plan outside, agile teams inside.`,"Saying 'we are agile' only because there is no plan and no document.","পরিকল্পনা ও document নেই বলেই 'আমরা agile' বলা।","The rules are fixed by law and will not change. Which model fits?","নিয়ম আইনে বাঁধা, বদলাবে না। কোন model মানায়?","Waterfall or V-model, because everything is known at the start.","Waterfall বা V-model, কারণ শুরুতেই সব জানা।",text],
["Agile: Scrum and Kanban · Agile: Scrum ও Kanban","Scrum works in fixed rounds called sprints. Kanban has no rounds: cards move across a board, and the number of cards in work is limited.","Scrum চলে নির্দিষ্ট পাকে, নাম sprint। Kanban-এ পাক নেই: card board-এ এক ঘর থেকে আরেক ঘরে যায়, আর একসাথে কয়টি কাজ চলবে তার সীমা থাকে।","Scrum is a school exam every two weeks. Kanban is a restaurant kitchen: orders come all day, and the cook has only four stoves.","Scrum হলো দুই সপ্তাহ পরপর পরীক্ষা। Kanban হলো হোটেলের রান্নাঘর: সারাদিন order আসে, চুলা মাত্র চারটি।",r`Scrum, one sprint of 2 weeks
  Day 1    Planning: the team picks stories it can finish
  Daily    15 minutes: done, next, blocked
  Day 10   Review: show the working app to the users
  Day 10   Retro: what do we do better next time?
  Roles    Product Owner (what), Developers + testers (how), Scrum Master (helps)

Kanban board, "Doing" may hold only 3 cards
  To do        Doing (3)      Testing (2)    Done
  [ cards ]    [ A ][ B ]     [ C ]          [ D ][ E ]

Use Scrum to build new things. Use Kanban for support and fixes.`,"Testing only on the last day of the sprint. Then nothing is really done.","Sprint-এর শেষ দিনে test করা। তাহলে আসলে কিছুই শেষ হয় না।","When is a story 'done'?","একটি story কখন 'done'?","When it meets the Definition of Done: coded, reviewed, tested and ready to release.","Definition of Done মিললে: code, review ও test শেষ, release-এর জন্য তৈরি।",text],
["Requirements and user stories · Requirement ও user story","A user story says who wants what, and why. The acceptance criteria say when it is finished. Testers and developers read the same lines, so nobody guesses.","User story বলে কে কী চায়, কেন চায়। Acceptance criteria বলে কখন কাজ শেষ। Tester ও developer একই লাইন পড়ে, তাই কাউকে অনুমান করতে হয় না।","Telling a tailor 'make it nice' is a wish. Giving the size, the cloth and the date is a requirement.","দর্জিকে 'সুন্দর করে বানান' বলা ইচ্ছা। মাপ, কাপড় ও তারিখ দেওয়া হলো requirement।",r`Story
  As a customer, I want to send money to another account,
  so that I do not go to the branch.

Acceptance criteria
  Given 1,000 taka in my account
  When  I send 300 taka
  Then  my balance is 700 and I get an SMS

  Given 1,000 taka in my account
  When  I send 5,000 taka
  Then  nothing moves and I see "Not enough balance"

Functional          what it does: send money, show history
Non-functional      how well: 2 seconds, 5,000 users, only over HTTPS`,"Words like 'fast' and 'easy'. Nobody can test them. Write a number.","'দ্রুত' বা 'সহজ' লেখা। এগুলো test করা যায় না। সংখ্যা লিখুন।","How would you make 'the page is fast' testable?","'পাতা দ্রুত'-কে test করার মতো কীভাবে লিখবেন?","95 of 100 page loads finish in under 2 seconds with 500 users.","৫০০ user থাকতে ১০০ বারের ৯৫ বার ২ সেকেন্ডের কমে খোলে।",text],
["What is testing? · Testing কী?","Testing compares what the program does with what it should do. Verification asks: did we build it right? Validation asks: did we build the right thing?","Testing মিলিয়ে দেখে program কী করে আর কী করার কথা। Verification জিজ্ঞাসা করে: ঠিকভাবে বানালাম কি? Validation জিজ্ঞাসা করে: ঠিক জিনিসটিই বানালাম কি?","Tasting the curry before the guests come.","মেহমান আসার আগে তরকারি চেখে দেখা।",r`Console.WriteLine($"50 taka, 3 items: {Total(50, 3)} (should be 150)");
Console.WriteLine($"50 taka, 10 items: {Total(50, 10)} (should be 450, 10% off)");

static decimal Total(decimal price, int count)
{
    decimal total = price * count;
    if (count > 10) total *= 0.9m;      // rule: 10 or more items get 10% off
    return total;
}`,"Testing only the happy case. The bug here lives exactly at 10 items.","শুধু সহজ অবস্থা দেখা। এখানে bug আছে ঠিক ১০টি জিনিসে।","What is the bug?","Bug কোথায়?","It says > 10, but the rule says 10 or more, so it must be >= 10.","লেখা > 10, কিন্তু নিয়ম ১০ বা বেশি, তাই >= 10 হবে।",{lang:"csharp",check:"from dotnet_lab import console\nconsole()"}],
["Your first unit test · প্রথম unit test","A unit test checks one small piece by itself. It has three parts: arrange the data, act by calling the method, assert the answer. xUnit is the most used test tool in .NET.","Unit test একটি ছোট অংশ আলাদা করে দেখে। এর তিন ভাগ: data সাজানো (arrange), method ডাকা (act), উত্তর মিলানো (assert)। .NET-এ সবচেয়ে চলা tool xUnit।","Checking one brick before you put it in the wall.","দেয়ালে বসানোর আগে একটি ইট পরখ করা।",r`// dotnet new xunit -n ShopTests
public class Cart
{
    public decimal Total(decimal price, int count) =>
        count >= 10 ? price * count * 0.9m : price * count;
}

public class CartTests
{
    [Fact]
    public void Three_items_have_no_discount()
    {
        var cart = new Cart();              // arrange
        decimal total = cart.Total(50, 3);  // act
        Assert.Equal(150, total);           // assert
    }

    [Fact]
    public void Ten_items_get_ten_percent_off() =>
        Assert.Equal(450, new Cart().Total(50, 10));
}`,"A test name like Test1. When it fails, nobody knows what broke.","Test1-এর মতো নাম। ব্যর্থ হলে কেউ বোঝে না কী ভাঙল।","Why is the test name a full sentence?","Test-এর নাম পুরো বাক্য কেন?","The failed name in the report already tells you which rule is broken.","Report-এ ব্যর্থ নামটি দেখেই বোঝা যায় কোন নিয়ম ভেঙেছে।",xu()],
["One test, many values · এক test, অনেক মান","Theory runs the same test with many inputs. Add a line for each new case. Also test that bad input is refused.","Theory একই test অনেক input দিয়ে চালায়। নতুন অবস্থার জন্য একটি লাইন যোগ করুন। ভুল input ফিরিয়ে দেয় কি না তাও দেখুন।","One lock, and you try all the keys on the ring.","একটি তালা, আর গোছার সব চাবি দিয়ে দেখা।",r`public static class Grade
{
    public static string Of(int marks) => marks switch
    {
        < 0 or > 100 => throw new ArgumentOutOfRangeException(nameof(marks)),
        >= 80 => "A+",
        >= 33 => "Pass",
        _ => "Fail",
    };
}

public class GradeTests
{
    [Theory]
    [InlineData(100, "A+")]
    [InlineData(80, "A+")]
    [InlineData(79, "Pass")]
    [InlineData(33, "Pass")]
    [InlineData(32, "Fail")]
    public void Marks_give_the_right_grade(int marks, string want) =>
        Assert.Equal(want, Grade.Of(marks));

    [Theory]
    [InlineData(-1)]
    [InlineData(101)]
    public void Wrong_marks_are_refused(int marks) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => Grade.Of(marks));
}`,"Copying the same test ten times with other numbers.","একই test দশবার কপি করে শুধু সংখ্যা বদলানো।","Which line would you add for 0 marks?","০ নম্বরের জন্য কোন লাইন যোগ করবেন?",'[InlineData(0, "Fail")]','[InlineData(0, "Fail")]',xu()],
["The four levels of testing · Testing-এর চার স্তর","Unit checks one part. Integration checks parts together. System checks the whole app. Acceptance lets the real user say yes. Have many small tests and few big ones. This is the test pyramid.","Unit একটি অংশ দেখে। Integration কয়েকটি অংশ একসাথে দেখে। System পুরো app দেখে। Acceptance-এ আসল user হ্যাঁ বলে। ছোট test অনেক, বড় test অল্প রাখুন। একে test pyramid বলে।","A car: test the brake, then the brake with the wheel, then the whole car, then the buyer drives it.","গাড়ি: আগে brake, তারপর চাকার সাথে brake, তারপর পুরো গাড়ি, শেষে ক্রেতা চালান।",r`                 /\        Acceptance   users say yes          few,   days
                /  \       System / E2E whole app in a browser  tens,  minutes
               /----\      Integration  API + real database     100s,  seconds
              /------\     Unit         one class               1000s, milliseconds

V-model: each building step has its own testing step

  Requirements  <----------------->  Acceptance test
    System design  <------------->  System test
      Module design  <--------->  Integration test
        Class design  <----->  Unit test
                 \   code   /`,"The ice-cream cone: hundreds of slow browser tests and no unit tests.","উল্টো pyramid: শত শত ধীর browser test, কিন্তু unit test নেই।","A wrong discount in one method. Which level should catch it?","একটি method-এ ভুল discount। কোন স্তরে ধরা উচিত?","Unit. It is the fastest and shows the exact place.","Unit-এ। এটি সবচেয়ে দ্রুত আর ঠিক জায়গা দেখায়।",text],
["All test types on one page · এক পাতায় সব test","Functional tests ask: does it do the right thing? Non-functional tests ask: how well does it do it? You will meet each of these with code in this section.","Functional test জিজ্ঞাসা করে: ঠিক কাজ করে কি? Non-functional test জিজ্ঞাসা করে: কত ভালোভাবে করে? এই section-এ এগুলো code-সহ পাবেন।","A new phone: 'can it call?' is functional. 'Does the battery last a day?' is non-functional.","নতুন phone: 'কল হয় কি?' হলো functional। 'Battery একদিন চলে কি?' হলো non-functional।",r`FUNCTIONAL                          NON-FUNCTIONAL
Unit          one part              Load           normal busy day
Integration   parts together        Stress         until it breaks
System        the whole app         Spike          sudden crowd
End-to-end    a full user trip      Soak           many hours
API/Contract  the agreement         Security       can someone break in?
Smoke         does it start?        Usability      is it easy?
Sanity        is this fix ok?       Accessibility  screen reader, keyboard
Regression    did old things break? Compatibility  browsers, phones
Acceptance    user says yes (UAT)   Recovery       after a crash
Alpha / Beta  first real users      Localization   Bangla, dates, money
Exploratory   a person looks around Installation   install, update, remove

HOW YOU LOOK
Black box: only inputs and outputs   White box: you see the code   Gray box: a bit of both
Manual: a person   Automated: a program   Static: read the code, do not run it`,"Thinking testing is only clicking on screens.","ভাবা যে testing মানে শুধু screen-এ click করা।","Smoke or regression: which runs first after a deploy?","Deploy-এর পর আগে কোনটি: smoke না regression?","Smoke. If the app does not even start, the long tests are useless.","Smoke। App চালুই না হলে লম্বা test-এর মানে নেই।",text],
["The testing life cycle · Testing-এর ধাপ","Testing has its own steps, called STLC. A test plan says what you test, what you do not, who does it, and when you may stop.","Testing-এর নিজের ধাপ আছে, নাম STLC। Test plan বলে কী test হবে, কী হবে না, কে করবে, আর কখন থামা যাবে।","Before a trip you make a list, pack, travel, and then count the cost.","ভ্রমণের আগে তালিকা, গোছানো, যাওয়া, তারপর খরচের হিসাব।",r`STLC                What you do                      What you get
1 Requirement       read, ask questions              list of things to test
2 Test plan         scope, people, tools, risks      test plan
3 Test design       write cases and data             test cases
4 Environment       server, database, accounts       a working test site
5 Execution         run, report bugs, run again      results, bug list
6 Closure           what did we learn?               test report

A small test plan
  Scope       money transfer. Not in scope: loan
  Types       unit, API, UAT, load for 500 users
  Start when  build is installed and the smoke test passes
  Stop when   all critical cases pass and no open critical bug
  Risk        SMS service is not ready -> use a fake one`,"Never writing what is NOT tested. Later everybody thinks it was.","কী test হয়নি তা না লেখা। পরে সবাই ভাবে সেটিও হয়েছিল।","What is an exit criterion?","Exit criterion কী?","The rule that says testing may stop, such as 'no open critical bug'.","Test কখন থামানো যাবে সেই নিয়ম, যেমন 'কোনো critical bug খোলা নেই'।",text],
  ],
  mid: [
["Choose test values: groups and borders · Test-এর মান বাছা: দল ও সীমা","You cannot try every number. Split the inputs into groups that behave the same and take one from each. Then test the borders, because most bugs live there.","সব সংখ্যা চেষ্টা করা যায় না। একই রকম আচরণের input দলে ভাগ করুন, প্রতি দল থেকে একটি নিন। তারপর সীমাগুলো দেখুন, বেশির ভাগ bug সেখানেই থাকে।","A bus ticket is free under 5. Ask the ages 4, 5 and 6, not all ages.","৫ বছরের কমে বাসে টিকিট লাগে না। সব বয়স নয়, ৪, ৫ ও ৬ দেখুন।",r`// Rule: you may send 50 to 25,000 taka at once
public static class Limit
{
    public static bool Ok(decimal taka) => taka >= 50 && taka <= 25_000;
}

public class LimitTests
{
    [Theory]                       // equivalence: one value from each group
    [InlineData(10, false)]        // too small
    [InlineData(5_000, true)]      // good
    [InlineData(90_000, false)]    // too big
    public void One_value_from_each_group(int taka, bool want) => Assert.Equal(want, Limit.Ok(taka));

    [Theory]                       // boundary: just below, on, just above
    [InlineData(49, false)]
    [InlineData(50, true)]
    [InlineData(51, true)]
    [InlineData(24_999, true)]
    [InlineData(25_000, true)]
    [InlineData(25_001, false)]
    public void The_borders(int taka, bool want) => Assert.Equal(want, Limit.Ok(taka));
}`,"Testing 100, 200, 300 and 400. They are all in one group and teach nothing new.","100, 200, 300, 400 দিয়ে test। সব একই দলের, নতুন কিছু জানা যায় না।","A password must have 8 to 20 letters. Which lengths do you test?","Password ৮ থেকে ২০ অক্ষর। কোন দৈর্ঘ্যগুলো দেখবেন?","7, 8, 9 and 19, 20, 21, and also an empty one.","৭, ৮, ৯ ও ১৯, ২০, ২১, সাথে খালি।",xu()],
["Decision tables and states · Decision table ও state","When several rules mix, write a table with every mix. When something moves through states, test the allowed moves and also the forbidden ones.","কয়েকটি নিয়ম মিশলে সব মিশ্রণের একটি table বানান। কিছু এক state থেকে অন্যটিতে গেলে, যা করা যায় আর যা যায় না, দুটিই test করুন।","An order can go from paid to sent. It cannot go from cancelled to sent.","Order 'paid' থেকে 'sent' হতে পারে। 'cancelled' থেকে 'sent' হতে পারে না।",r`public static class Rules
{
    public static int Fee(bool member, bool big) => (member, big) switch
    {
        (true, true) => 0, (true, false) => 30, (false, true) => 60, (false, false) => 100,
    };
    static readonly HashSet<(string, string)> moves = new()
        { ("new", "paid"), ("new", "cancelled"), ("paid", "sent"), ("paid", "cancelled"), ("sent", "done") };
    public static bool CanMove(string from, string to) => moves.Contains((from, to));
}

public class RuleTests
{
    [Theory]              // decision table: 2 rules = 4 rows
    [InlineData(true, true, 0)]
    [InlineData(true, false, 30)]
    [InlineData(false, true, 60)]
    [InlineData(false, false, 100)]
    public void Fee_table(bool member, bool big, int want) => Assert.Equal(want, Rules.Fee(member, big));

    [Fact]                // state: try every possible pair, only 5 may pass
    public void Only_five_moves_are_allowed()
    {
        string[] all = { "new", "paid", "sent", "done", "cancelled" };
        int allowed = all.SelectMany(a => all, (a, b) => Rules.CanMove(a, b)).Count(ok => ok);
        Assert.Equal(5, allowed);
        Assert.False(Rules.CanMove("cancelled", "sent"));
    }
}`,"Testing only the good moves. The costly bug is the forbidden move that works.","শুধু ঠিক পথগুলো দেখা। দামি bug হলো নিষেধ পথটি চলে যাওয়া।","Three yes/no rules: how many rows has the table?","তিনটি হ্যাঁ/না নিয়ম: table-এ কয়টি সারি?","8, which is 2 × 2 × 2.","৮টি, অর্থাৎ ২ × ২ × ২।",xu()],
["White box and code coverage · White box ও code coverage","In white box testing you look at the code and test every path. Coverage shows which lines and branches never ran. It shows what you did not test. It does not prove that the tests are good.","White box testing-এ code দেখে প্রতিটি পথ test করা হয়। Coverage দেখায় কোন লাইন ও শাখা কখনো চলেনি। এটি বলে কী test হয়নি, test ভালো কি না তা বলে না।","A map coloured where the postman walked. White streets got no letters.","ডাকপিয়ন যেখানে গেছেন মানচিত্রে সেখানে রঙ। সাদা রাস্তায় চিঠি যায়নি।",r`public static class Loan
{
    public static string Check(int age, decimal income)
    {
        if (age < 18) return "Too young";
        if (income < 20_000) return "Low income";
        return "OK";
    }
}

public class LoanTests
{
    [Fact] public void Good_customer() => Assert.Equal("OK", Loan.Check(30, 50_000));
    [Fact] public void Child() => Assert.Equal("Too young", Loan.Check(15, 50_000));
}`,"Chasing 100%. A test without an assert also gives coverage.","১০০%-এর পেছনে ছোটা। Assert ছাড়া test-ও coverage দেয়।","Which test is missing here?","এখানে কোন test নেই?","Low income: Loan.Check(30, 5_000). Then every branch runs.","কম আয়: Loan.Check(30, 5_000)। তখন সব শাখা চলে।",{lang:"csharp",check:r`from dotnet_lab import tests
import re, glob
def show(d):
    x = open(sorted(glob.glob(str(d / "TestResults/*/coverage.cobertura.xml")))[-1]).read()
    x = re.search(r'<class name="Loan".*?</class>', x, re.S)[0]
    m = re.search(r'line-rate="([\d.]+)" branch-rate="([\d.]+)"', x)
    print(f"Loan: branches run {float(m[2]):.0%}")
    for n, c in re.findall(r'number="(\d+)" hits="\d+" branch="True" condition-coverage="(\d+%)', x.split("</methods>")[1]):
        if c != "100%": print(f"Only {c}: " + open(d / "Tests.cs").read().splitlines()[int(n) - 1].strip())
tests(runs=[('dotnet test --collect "XPlat Code Coverage"', '--collect "XPlat Code Coverage" -- DataCollectionRunSettings.DataCollectors.DataCollector.Configuration.IncludeTestAssembly=true', None)], after=show)`}],
["Mock, stub, fake and spy · Mock, stub, fake ও spy","A unit test must not send a real SMS or take real money. Put a stand-in there. A stub gives a ready answer. A mock also checks how it was called. A fake is a small working copy, such as a list in place of a database.","Unit test আসল SMS পাঠাবে না, আসল টাকাও কাটবে না। তার জায়গায় বদলি দিন। Stub তৈরি উত্তর দেয়। Mock দেখে তাকে কীভাবে ডাকা হলো। Fake হলো ছোট কিন্তু চলে এমন কপি, যেমন database-এর বদলে list।","In a film a stunt person jumps, not the hero.","Film-এ লাফ দেন stunt man, নায়ক নয়।",r`using Moq;
public interface IRates { decimal Get(string currency); }
public interface ISms { void Send(string phone, string text); }

public class Exchange(IRates rates, ISms sms)
{
    public decimal ToTaka(decimal amount, string currency, string phone)
    {
        decimal taka = amount * rates.Get(currency);
        if (taka > 100_000) sms.Send(phone, $"Big exchange: {taka}");
        return taka;
    }
}

public class ExchangeTests
{
    readonly Mock<IRates> rates = new();     // stub: gives an answer
    readonly Mock<ISms> sms = new();         // mock: we ask it what happened
    public ExchangeTests() => rates.Setup(r => r.Get("USD")).Returns(120);

    [Fact]
    public void Small_amount_sends_no_sms()
    {
        Assert.Equal(1200, new Exchange(rates.Object, sms.Object).ToTaka(10, "USD", "017"));
        sms.Verify(s => s.Send(It.IsAny<string>(), It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public void Big_amount_sends_one_sms()
    {
        new Exchange(rates.Object, sms.Object).ToTaka(1000, "USD", "017");
        sms.Verify(s => s.Send("017", "Big exchange: 120000"), Times.Once);
    }
}`,"Mocking everything. Then you test your mocks, not your code.","সবকিছু mock করা। তখন code নয়, mock-ই test হয়।","Should you mock a simple class that only adds numbers?","শুধু যোগ করে এমন class mock করবেন?","No. Use the real one. Mock only slow, outside or costly things.","না, আসলটিই নিন। শুধু ধীর, বাইরের বা দামি জিনিস mock করুন।",xu('"Moq"')],
["TDD: test first · TDD: আগে test","Write a small test that fails (red). Write just enough code to pass (green). Then clean the code while the tests stay green (refactor). Repeat.","আগে ছোট একটি test লিখুন যা ব্যর্থ হয় (red)। পাশ করার মতো অল্প code লিখুন (green)। তারপর test সবুজ রেখে code গোছান (refactor)। আবার করুন।","First draw the goal post, then kick the ball.","আগে গোলপোস্ট আঁকুন, তারপর বল মারুন।",r`public static class Phone
{
    // Step 1 (red): this method only did  return false;
    // Step 2 (green): the real rule
    public static bool Ok(string? p) =>
        p is { Length: 11 } && p.StartsWith("01") && p.All(char.IsAsciiDigit);
}

public class PhoneTests
{
    [Fact] public void Good_number() => Assert.True(Phone.Ok("01712345678"));
    [Theory]
    [InlineData("0171234567")]      // 10 digits
    [InlineData("02712345678")]     // wrong start
    [InlineData("0171234567x")]     // a letter
    [InlineData(null)]
    public void Bad_numbers(string? p) => Assert.False(Phone.Ok(p));
}`,"Writing ten tests at once. Take one small step, then the next.","একবারে দশটি test লেখা। একটি ছোট ধাপ, তারপর পরেরটি।","Why must you see the test fail first?","আগে test ব্যর্থ হতে দেখা কেন দরকার?","It proves the test can fail. A test that is always green checks nothing.","এতে প্রমাণ হয় test ব্যর্থ হতে পারে। যে test সবসময় সবুজ, সে কিছুই দেখে না।",{lang:"csharp",check:r`from dotnet_lab import tests
real = 'p is { Length: 11 } && p.StartsWith("01") && p.All(char.IsAsciiDigit)'
tests(runs=[("dotnet test     (step 1, red)", "", (real, "false")), ("dotnet test     (step 2, green)", "", None)])`}],
["Integration test: API and database · Integration test: API ও database","Here the test sends a real HTTP request. It goes through routing, JSON, your code and a real SQL table. TestServer runs the app in memory, so no port is needed.","এখানে test আসল HTTP request পাঠায়। তা routing, JSON, আপনার code ও আসল SQL table পার হয়। TestServer memory-তে app চালায়, তাই port লাগে না।","The brake and the wheel are both good. Now join them and press the pedal.","Brake ও চাকা দুটিই ভালো। এবার জুড়ে pedal চাপুন।",r`using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;

public static class Api
{
    public static WebApplication Build(SqliteConnection db)
    {
        var b = WebApplication.CreateBuilder();
        b.WebHost.UseTestServer();
        var app = b.Build();
        app.MapPost("/users", (User u) =>
        {
            using var c = db.CreateCommand();
            c.CommandText = "INSERT INTO Users VALUES(@e)";
            c.Parameters.AddWithValue("@e", u.Email);
            try { c.ExecuteNonQuery(); return Results.Created($"/users/{u.Email}", u); }
            catch (SqliteException e) when (e.SqliteErrorCode == 19) { return Results.Conflict("Email is taken"); }
        });
        return app;
    }
}
public record User(string Email);

public class UserApiTests : IAsyncLifetime
{
    readonly SqliteConnection db = new("Data Source=:memory:");     // new and empty for each test
    HttpClient client = null!;
    public async Task InitializeAsync()
    {
        db.Open();
        new SqliteCommand("CREATE TABLE Users(Email TEXT PRIMARY KEY)", db).ExecuteNonQuery();
        var app = Api.Build(db);
        await app.StartAsync();
        client = app.GetTestClient();
    }
    public Task DisposeAsync() { db.Dispose(); return Task.CompletedTask; }

    [Fact]
    public async Task New_user_is_created() =>
        Assert.Equal(HttpStatusCode.Created, (await client.PostAsJsonAsync("/users", new User("asha@mail.com"))).StatusCode);

    [Fact]
    public async Task Same_email_twice_gives_409()
    {
        await client.PostAsJsonAsync("/users", new User("asha@mail.com"));
        var second = await client.PostAsJsonAsync("/users", new User("asha@mail.com"));
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
    }
}`,"Tests that share one database and depend on the order.","সব test এক database ভাগ করে, আর ক্রমের উপর নির্ভর করে।","Why does each test make a new database?","প্রতিটি test নতুন database বানায় কেন?","So one test cannot leave data that breaks another.","যাতে এক test-এর data অন্যটিকে না ভাঙে।",xu('"Microsoft.AspNetCore.TestHost@10.0.1", "Microsoft.Data.Sqlite@10.0.1"')],
["Test with the real database engine · আসল database দিয়ে test","SQLite is not PostgreSQL or SQL Server. Testcontainers starts the real engine in Docker, runs your tests and removes it. So the test uses the same SQL as production.","SQLite আর PostgreSQL বা SQL Server এক নয়। Testcontainers Docker-এ আসল database চালু করে, test চালায়, তারপর মুছে দেয়। তাই test-এ production-এর মতোই SQL চলে।","Learn to drive on a real road, not only in a game.","গাড়ি চালানো শিখুন আসল রাস্তায়, শুধু game-এ নয়।",r`using Npgsql;
using Testcontainers.PostgreSql;

public class AccountDbTests : IAsyncLifetime
{
    readonly PostgreSqlContainer pg = new PostgreSqlBuilder("postgres:17-alpine").Build();
    NpgsqlConnection db = null!;

    public async Task InitializeAsync()
    {
        await pg.StartAsync();                     // a real PostgreSQL in Docker
        db = new NpgsqlConnection(pg.GetConnectionString());
        await db.OpenAsync();
        await Run("CREATE TABLE acc(id int PRIMARY KEY, balance numeric CHECK (balance >= 0)); INSERT INTO acc VALUES (1, 100)");
    }
    public async Task DisposeAsync() { await db.DisposeAsync(); await pg.DisposeAsync(); }
    async Task<object?> Run(string sql) { await using var c = new NpgsqlCommand(sql, db); return await c.ExecuteScalarAsync(); }

    [Fact]
    public async Task Balance_can_never_be_below_zero()
    {
        var error = await Assert.ThrowsAsync<PostgresException>(() => Run("UPDATE acc SET balance = balance - 500"));
        Assert.Equal("23514", error.SqlState);     // the database itself said no
        Assert.Equal(100m, await Run("SELECT balance FROM acc"));
    }

    [Fact]
    public async Task The_engine_is_PostgreSQL() =>
        Assert.StartsWith("PostgreSQL 17", (string)(await Run("SELECT version()"))!);
}`,"Trusting the EF in-memory provider. It has no real SQL, no unique rule and no transaction.","EF in-memory provider-কে ভরসা করা। এতে আসল SQL, unique নিয়ম বা transaction নেই।","What does this test need on the computer?","এই test-এর জন্য computer-এ কী লাগে?","Only Docker. The package starts and removes the container.","শুধু Docker। Package নিজেই container চালায় ও মোছে।",xu('"Testcontainers.PostgreSql@4.17.0", "Npgsql@10.0.0"')],
["API and contract test · API ও contract test","Other apps depend on your JSON. A contract test fixes the names, types and status codes. If someone renames a field, the test fails before the mobile app does.","অন্য app আপনার JSON-এর উপর নির্ভর করে। Contract test নাম, type ও status code বেঁধে রাখে। কেউ field-এর নাম বদলালে mobile app ভাঙার আগেই test ব্যর্থ হয়।","A plug and a socket. If the holes change, no lamp will work.","Plug আর socket। ছিদ্র বদলালে কোনো বাতি জ্বলবে না।",r`using System.Text.Json;

public record AccountDto(string Number, decimal Balance, string Currency);

public class AccountContractTests
{
    // What the mobile team reads. Agreed by both teams.
    static readonly Dictionary<string, JsonValueKind> contract = new()
    {
        ["number"] = JsonValueKind.String,
        ["balance"] = JsonValueKind.Number,
        ["currency"] = JsonValueKind.String,
    };

    [Fact]
    public void The_answer_keeps_every_agreed_field()
    {
        string json = JsonSerializer.Serialize(new AccountDto("001-22", 1500.50m, "BDT"), JsonSerializerOptions.Web);
        var root = JsonDocument.Parse(json).RootElement;
        foreach (var (name, kind) in contract)
        {
            Assert.True(root.TryGetProperty(name, out var value), $"'{name}' is missing. The mobile app will break.");
            Assert.Equal(kind, value.ValueKind);
        }
    }
}`,"Testing the exact full text. Then a harmless new field breaks the test.","পুরো লেখা হুবহু মিলানো। তখন ক্ষতিহীন নতুন field-এও test ভাঙে।","Is adding a new field a break?","নতুন field যোগ করলে কি ভাঙে?","No. Old apps ignore it. Removing or renaming breaks them.","না, পুরোনো app তা উপেক্ষা করে। বাদ দিলে বা নাম বদলালে ভাঙে।",{lang:"csharp",check:r`from dotnet_lab import tests
tests(runs=[("dotnet test", "", None), ("dotnet test     (someone renamed Balance to Amount)", "", ("decimal Balance", "decimal Amount"))])`}],
["System and end-to-end test · System ও end-to-end test","Now a robot opens a real browser, types and clicks like a user. Playwright is a good tool for this. Find things by role and label, the way a person sees them, not by CSS class.","এবার একটি robot আসল browser খুলে user-এর মতো লেখে ও click করে। এর জন্য Playwright ভালো tool। CSS class নয়, মানুষ যেভাবে দেখে, সেই role ও label দিয়ে খুঁজুন।","A guest checks the hotel: books, sleeps, eats and pays.","একজন অতিথি পুরো হোটেল দেখেন: booking, থাকা, খাওয়া, বিল।",r`import { test, expect } from "@playwright/test";

const page1 =
  '<h1>Send money</h1>' +
  '<label>Amount <input id="a" type="number"></label>' +
  '<button onclick="send()">Send</button><p role="status"></p>' +
  '<script>let balance = 1000; function send() {' +
  '  const n = Number(document.getElementById("a").value);' +
  '  const out = document.querySelector("[role=status]");' +
  '  if (!(n > 0) || n > balance) { out.textContent = "Not enough balance"; return; }' +
  '  balance -= n; out.textContent = "Sent. Balance " + balance; }</script>';

test.beforeEach(({ page }) => page.setContent(page1));

test("a customer sends money", async ({ page }) => {
  await page.getByLabel("Amount").fill("300");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText("Sent. Balance 700");
});

test("too much money is refused", async ({ page }) => {
  await page.getByLabel("Amount").fill("5000");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toHaveText("Not enough balance");
});`,"Using a fixed wait such as 5 seconds. expect waits by itself until the text is right.","৫ সেকেন্ডের মতো স্থির অপেক্ষা দেওয়া। expect নিজেই লেখা ঠিক হওয়া পর্যন্ত অপেক্ষা করে।","How many end-to-end tests do you need?","কয়টি end-to-end test লাগে?","Only the most important trips, such as login, pay and register.","শুধু সবচেয়ে জরুরি পথগুলো, যেমন login, pay ও register।",pw],
["Smoke, sanity and regression · Smoke, sanity ও regression","Smoke: does the app start and do the main thing? Sanity: does the new fix work? Regression: do all old things still work? Give each test a tag and run the group you need.","Smoke: app চালু হয় কি, মূল কাজ হয় কি? Sanity: নতুন ঠিক করা অংশ চলে কি? Regression: পুরোনো সব এখনো চলে কি? প্রতিটি test-এ tag দিন, দরকারি দলটি চালান।","After repair: does the car start, is the brake fixed, and is everything else still fine?","মেরামতের পর: গাড়ি চালু হয়? Brake ঠিক হলো? বাকি সব আগের মতো আছে?",r`public static class Shop
{
    public static decimal Total(decimal price, int n) => n >= 10 ? price * n * 0.9m : price * n;
}

public class ShopTests
{
    [Fact, Trait("Kind", "Smoke")]
    public void Shop_can_sell_one_thing() => Assert.Equal(50, Shop.Total(50, 1));

    [Fact, Trait("Kind", "Regression")]
    public void Bug_214_discount_starts_at_exactly_ten() => Assert.Equal(450, Shop.Total(50, 10));

    [Fact, Trait("Kind", "Regression")]
    public void Nine_items_have_no_discount() => Assert.Equal(450, Shop.Total(50, 9));
}`,"Fixing a bug without adding a test. The same bug comes back in six months.","Bug ঠিক করে test না লেখা। ছয় মাস পর একই bug ফেরে।","Why does the test name have a bug number?","Test-এর নামে bug নম্বর কেন?","It tells the next person why this strange case matters.","পরের জন বোঝেন এই অদ্ভুত অবস্থা কেন জরুরি।",xu('runs=[(\'dotnet test --filter "Kind=Smoke"\', \'--filter "Kind=Smoke"\', None), ("dotnet test", "", None)]')],
["Acceptance test: UAT, alpha, beta, BDD · Acceptance test: UAT, alpha, beta, BDD","The user decides here. UAT: the client tries real work. Alpha: people inside your company try. Beta: some real customers try. With BDD you write the example in plain words and a tool such as Reqnroll runs those words as a test.","এখানে সিদ্ধান্ত user-এর। UAT: client আসল কাজ করে দেখেন। Alpha: নিজের অফিসের মানুষ। Beta: কিছু আসল customer। BDD-তে সাধারণ কথায় উদাহরণ লেখা হয়, আর Reqnroll-এর মতো tool সেটিকেই test হিসেবে চালায়।","You try on the shirt before you pay the tailor.","দর্জিকে টাকা দেওয়ার আগে জামা পরে দেখা।",r`# === Transfer.feature
Feature: Send money
  Scenario: Enough balance
    Given I have 1000 taka
    When I send 300 taka
    Then my balance is 700 taka

  Scenario: Not enough balance
    Given I have 1000 taka
    When I send 5000 taka
    Then my balance is 1000 taka
// === Steps.cs
using Reqnroll;

[Binding]
public class TransferSteps
{
    decimal balance;
    [Given("I have {int} taka")] public void Have(int taka) => balance = taka;
    [When("I send {int} taka")] public void Send(int taka) { if (taka <= balance) balance -= taka; }
    [Then("my balance is {int} taka")] public void Check(int taka) => Assert.Equal(taka, balance);
}`,"Letting only the developers say 'it is accepted'.","শুধু developer-রা বলে দেওয়া 'গ্রহণ করা হলো'।","Who writes the examples in BDD?","BDD-তে উদাহরণ কে লেখেন?","The business person, a developer and a tester together.","ব্যবসার লোক, developer ও tester একসাথে।",xu('"Reqnroll.xUnit@3.3.4"')],
["Bug reports and the life of a bug · Bug report ও bug-এর জীবন","A good report lets another person see the bug in two minutes. Severity says how bad it is. Priority says how soon to fix it. They are not the same.","ভালো report পড়ে অন্য কেউ দুই মিনিটে bug দেখতে পান। Severity বলে কত খারাপ। Priority বলে কত তাড়াতাড়ি ঠিক করতে হবে। দুটি এক নয়।","Tell the doctor where it hurts and since when, not only 'I am sick'.","ডাক্তারকে বলুন কোথায় ব্যথা, কবে থেকে। শুধু 'অসুস্থ' নয়।",r`BUG-214  10 items get no discount
Where      Test site, version 2.3.1, Chrome, Android
Steps      1 Open the cart   2 Add 10 pens, 50 taka each   3 Look at the total
Expected   450 taka (10% off for 10 or more)
Actual     500 taka
How often  Every time
Proof      screenshot, request id 7f3a
Severity   High       Priority  High

Life       New -> Assigned -> Fixed -> Retest -> Closed
                                  \-> Reopened (still there)
           Other ends: Duplicate, Not a bug, Later

Low severity, high priority:   wrong bank name on the home page
High severity, low priority:   crash in a report nobody opens until June`,"'It does not work.' No steps, no version, no picture.","'কাজ করে না।' ধাপ নেই, version নেই, ছবি নেই।","Who may close a bug?","Bug বন্ধ করবেন কে?","The tester, after checking the fix in a new build.","Tester, নতুন build-এ ঠিক হয়েছে দেখে।",text],
  ],
  adv: [
["Performance test: load, stress, spike, soak · Performance test: load, stress, spike, soak","Load: a normal busy day. Stress: add more until it breaks. Spike: a sudden crowd. Soak: many hours, to find memory leaks. Do not look at the average. Look at p95, the time that 95 of 100 users get or beat.","Load: সাধারণ ব্যস্ত দিন। Stress: ভাঙা পর্যন্ত বাড়ান। Spike: হঠাৎ ভিড়। Soak: অনেক ঘণ্টা, memory leak ধরতে। গড় নয়, p95 দেখুন, অর্থাৎ ১০০ জনের ৯৫ জন যে সময়ের মধ্যে পান।","A bridge: normal traffic, too many trucks, a parade, and cars all year.","সেতু: সাধারণ গাড়ি, অতিরিক্ত truck, মিছিল, আর সারা বছরের চাপ।",r`using System.Diagnostics;
var b = WebApplication.CreateBuilder();
b.Logging.ClearProviders();
b.WebHost.UseUrls("http://127.0.0.1:5077");
var app = b.Build();
var database = new SemaphoreSlim(20);                  // only 20 connections
app.MapGet("/report", async () => { await database.WaitAsync(); try { await Task.Delay(50); } finally { database.Release(); } return "ok"; });
await app.StartAsync();

using var http = new HttpClient { BaseAddress = new Uri("http://127.0.0.1:5077") };
await http.GetAsync("/report");                        // warm up
foreach (var (name, users) in new[] { ("load", 10), ("stress", 100), ("spike", 400) })
{
    var times = new System.Collections.Concurrent.ConcurrentBag<double>();
    var clock = Stopwatch.StartNew();
    await Task.WhenAll(Enumerable.Range(0, users).Select(async _ =>
    {
        for (int i = 0; i < 5; i++)
        {
            var one = Stopwatch.StartNew();
            await http.GetAsync("/report");
            times.Add(one.Elapsed.TotalMilliseconds);
        }
    }));
    var t = times.Order().ToArray();
    double p95 = t[(int)(t.Length * 0.95)];
    Console.WriteLine($"{name,-6} {users,3} users: {t.Length / clock.Elapsed.TotalSeconds,4:F0} requests/s, p95 {p95,5:F0} ms {(p95 < 300 ? "PASS" : "FAIL: over 300 ms")}");
}`,"Testing on your laptop with 10 rows and promising it for production.","১০টি row নিয়ে নিজের laptop-এ test করে production-এর কথা দেওয়া।","Why do requests per second stop growing?","প্রতি সেকেন্ডে request আর বাড়ে না কেন?","Only 20 connections work at once. New users just wait in the line. Tools such as k6 and JMeter do this test for bigger sites.","একসাথে ২০টি connection-ই চলে, নতুনরা লাইনে দাঁড়ায়। বড় site-এ k6 ও JMeter-এর মতো tool এই test করে।",{lang:"csharp",check:"from dotnet_lab import console\nconsole()"}],
["Security test · Security test","Think like a thief. Send SQL in a text box, ask for another person's order, and call without login. SAST reads your code, DAST attacks the running app, SCA finds old packages with known holes.","চোরের মতো ভাবুন। লেখার ঘরে SQL দিন, অন্যের order চান, login ছাড়া ডাকুন। SAST আপনার code পড়ে, DAST চালু app-এ আক্রমণ করে, SCA জানা ছিদ্রওয়ালা পুরোনো package খোঁজে।","Try all your doors and windows before the thief does.","চোরের আগে নিজের দরজা-জানালা টেনে দেখুন।",r`using Microsoft.Data.Sqlite;

public class Orders(SqliteConnection db)
{
    public string? Find(string id, string user)
    {
        using var c = db.CreateCommand();
        c.CommandText = "SELECT Item FROM Orders WHERE Id = @id AND Owner = @user";
        c.Parameters.AddWithValue("@id", id);
        c.Parameters.AddWithValue("@user", user);
        return c.ExecuteScalar() as string;
    }
}

public class SecurityTests : IDisposable
{
    readonly SqliteConnection db = new("Data Source=:memory:");
    public SecurityTests()
    {
        db.Open();
        new SqliteCommand("CREATE TABLE Orders(Id TEXT, Owner TEXT, Item TEXT); INSERT INTO Orders VALUES('1','asha','Phone')", db).ExecuteNonQuery();
    }
    public void Dispose() => db.Dispose();

    [Fact] public void Owner_sees_her_order() => Assert.Equal("Phone", new Orders(db).Find("1", "asha"));
    [Fact] public void Another_user_sees_nothing() => Assert.Null(new Orders(db).Find("1", "rohan"));
    [Theory]
    [InlineData("1' OR '1'='1")]
    [InlineData("1'; DROP TABLE Orders; --")]
    public void Sql_in_the_box_is_only_text(string attack)
    {
        Assert.Null(new Orders(db).Find(attack, "rohan"));
        Assert.Equal("Phone", new Orders(db).Find("1", "asha"));     // the table is still there
    }
}
// Old packages:  dotnet list package --vulnerable
// Test only systems you own or have written permission for.`,"Running a scanner once a year. Put these tests in every build.","বছরে একবার scanner চালানো। এই test প্রতিটি build-এ রাখুন।","What is a pen test?","Pen test কী?","A person with permission attacks the system for a few days and writes a report.","অনুমতি নিয়ে একজন মানুষ কয়েক দিন system-এ আক্রমণ করে report লেখেন।",xu('"Microsoft.Data.Sqlite@10.0.1"')],
["Property and fuzz test · Property ও fuzz test","You write a rule that must always be true. The tool then makes hundreds of strange inputs and tries to break it. When it breaks, the tool finds the smallest input that fails.","আপনি এমন নিয়ম লেখেন যা সবসময় সত্য। Tool শত শত অদ্ভুত input বানিয়ে তা ভাঙতে চায়। ভাঙলে সবচেয়ে ছোট যে input-এ ভাঙে সেটি খুঁজে দেয়।","A small child with a new toy: presses every button in every order.","নতুন খেলনা হাতে শিশু: সব বোতাম সব ক্রমে চাপে।",r`using FsCheck.Xunit;

public static class Split
{
    // Share a bill between friends. No paisa may be lost.
    public static int[] Bill(int paisa, int people)
    {
        int each = paisa / people, rest = paisa % people;
        return Enumerable.Range(0, people).Select(i => each + (i < rest ? 1 : 0)).ToArray();
    }
}

public class SplitTests
{
    [Property(MaxTest = 500)]
    public bool No_paisa_is_lost(ushort paisa, byte people) =>
        Split.Bill(paisa, people + 1).Sum() == paisa;

    [Property(MaxTest = 500)]
    public bool Nobody_pays_more_than_one_paisa_extra(ushort paisa, byte people)
    {
        var parts = Split.Bill(paisa, people + 1);
        return parts.Max() - parts.Min() <= 1;
    }
}`,"Writing the same code again inside the test. Write a rule, not a copy.","Test-এর ভেতরে একই code আবার লেখা। কপি নয়, নিয়ম লিখুন।","Give a property for a sort method.","Sort method-এর একটি property বলুন।","Each item is not bigger than the next, and the items are the same as before.","প্রতিটি জিনিস পরেরটির চেয়ে বড় নয়, আর জিনিসগুলো আগের মতোই আছে।",xu('"FsCheck.Xunit@3.6.0"')],
["Mutation test: test your tests · Mutation test: test-কে test","The tool changes your code on purpose: > becomes >=, + becomes -. If your tests stay green, they did not notice the bug. Such a change is a survivor, and it shows a weak test.","Tool ইচ্ছা করে code বদলায়: > হয় >=, + হয় -। Test তবুও সবুজ থাকলে সে bug ধরতে পারেনি। এমন বদলকে survivor বলে, এটি দুর্বল test দেখায়।","Hide a stone in the rice and see if the cook finds it.","চালে একটি কাঁকর লুকিয়ে দেখুন রাঁধুনি পান কি না।",r`// === Shop.cs
public static class Shop
{
    public static decimal Total(decimal price, int n) => n >= 10 ? price * n * 0.9m : price * n;
}
// === ShopTests.cs
public class ShopTests
{
    [Fact] public void Small() => Assert.Equal(100, Shop.Total(50, 2));
    [Fact] public void Big() => Assert.Equal(900, Shop.Total(50, 20));
}
// Tool:  dotnet tool install -g dotnet-stryker   then   dotnet stryker`,"Believing 100% coverage. Here every line runs, and still one bug can hide.","১০০% coverage-কে বিশ্বাস করা। এখানে সব লাইন চলে, তবু একটি bug লুকাতে পারে।","Which test kills the survivor?","কোন test survivor-কে ধরে?","Exactly 10 items: Assert.Equal(450, Shop.Total(50, 10)).","ঠিক ১০টি জিনিস: Assert.Equal(450, Shop.Total(50, 10))।",{lang:"csharp",check:r`import os, pathlib, re, shutil, subprocess
from dotnet_lab import split, env
d = pathlib.Path("/tmp/dotnet-lab/mut"); shutil.rmtree(d, ignore_errors=True)
run = lambda *a, cwd=d: subprocess.run(a, cwd=cwd, env=env, capture_output=True, text=True)
d.mkdir(parents=True)
run("dotnet", "new", "classlib", "-f", "net10.0", "-o", "Shop"); run("dotnet", "new", "xunit", "-f", "net10.0", "-o", "ShopTests")
(d / "Shop/Class1.cs").unlink(); (d / "ShopTests/UnitTest1.cs").unlink()
f = split(open(os.environ["LESSON"]).read(), "x")
(d / "Shop/Shop.cs").write_text(f["Shop.cs"]); (d / "ShopTests/ShopTests.cs").write_text(f["ShopTests.cs"])
run("dotnet", "add", "ShopTests", "reference", "Shop")
r = run(os.environ.get("STRYKER", "/tmp/w/tools/dotnet-stryker"), "-r", "json", "-O", str(d / "out"), cwd=d / "ShopTests")
import json
j = json.loads(next((d / "out").rglob("*.json")).read_text())
src = f["Shop.cs"].splitlines(); n = 0; killed = 0
print("$ dotnet stryker")
for file in j["files"].values():
    for m in file["mutants"]:
        if m["status"] not in ("Killed", "Survived"): continue
        n += 1; killed += m["status"] == "Killed"
        s, e = m["location"]["start"], m["location"]["end"]
        print(f'{m["status"]:9} {src[s["line"]-1][s["column"]-1:e["column"]-1]}   ->   {m["replacement"]}')
print(f"Mutation score {killed}/{n}")`}],
["Flaky tests, time and order · অস্থির test, সময় ও ক্রম","A flaky test passes today and fails tomorrow with the same code. The usual causes are the real clock, random values, shared data and fixed waits. People stop trusting all tests, so fix it at once.","Flaky test একই code-এ আজ পাশ করে, কাল ব্যর্থ হয়। সাধারণ কারণ: আসল ঘড়ি, random মান, ভাগ করা data ও স্থির অপেক্ষা। মানুষ তখন সব test-এ ভরসা হারায়, তাই সাথে সাথে ঠিক করুন।","A smoke alarm that rings every day. On the real day nobody runs.","যে আগুনের ঘণ্টা রোজ বাজে, আসল দিনে কেউ দৌড়ায় না।",r`public class Coupon(TimeProvider clock)
{
    // Works only until midnight at the end of 31 December
    public bool Works() => clock.GetUtcNow() < new DateTimeOffset(2027, 1, 1, 0, 0, 0, TimeSpan.Zero);
}

class FakeClock(DateTimeOffset now) : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => now;
}

public class CouponTests
{
    static Coupon At(int y, int m, int d, int h, int min) =>
        new(new FakeClock(new DateTimeOffset(y, m, d, h, min, 0, TimeSpan.Zero)));

    // Bad:  Assert.True(new Coupon(TimeProvider.System).Works());   it breaks on 1 January
    [Fact] public void Works_one_minute_before() => Assert.True(At(2026, 12, 31, 23, 59).Works());
    [Fact] public void Stops_at_midnight() => Assert.False(At(2027, 1, 1, 0, 0).Works());
}`,"Running a failed test again until it is green, and going home.","ব্যর্থ test বারবার চালিয়ে সবুজ হলে বাড়ি যাওয়া।","A test fails only when all tests run together. What is the likely cause?","সব test একসাথে চালালে তবেই একটি ব্যর্থ হয়। সম্ভাব্য কারণ?","Shared data: another test changes something it needs.","ভাগ করা data: অন্য test তার দরকারি কিছু বদলে দেয়।",xu()],
["Usability, accessibility, compatibility, localization · Usability, accessibility, compatibility, localization","Can everyone use it? Test small and big screens, keyboard only, screen readers and other languages. Automatic tools find missing labels. A real person must still try it.","সবাই ব্যবহার করতে পারে কি? ছোট-বড় screen, শুধু keyboard, screen reader ও অন্য ভাষা দেখুন। Tool না-থাকা label খুঁজে দেয়। তবু আসল মানুষকে ব্যবহার করে দেখতে হবে।","A shop door: can a tall man, a child and a wheelchair all come in?","দোকানের দরজা: লম্বা মানুষ, শিশু ও wheelchair, সবাই ঢুকতে পারে কি?",r`import { test, expect } from "@playwright/test";

const form = '<html lang="bn"><meta name="viewport" content="width=device-width">' +
  '<style>body{margin:16px} input,button{font-size:18px;max-width:100%;padding:12px}</style>' +
  '<label for="n">আপনার নাম</label><br><input id="n"><br><br>' +
  '<button onclick="this.textContent=\'ধন্যবাদ, \'+n.value">পাঠান</button></html>';

for (const [name, width] of [["phone", 360], ["tablet", 768], ["computer", 1440]])
  test("compatibility: no sideways scroll on a " + name, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.setContent(form);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

test("accessibility: works with the keyboard only", async ({ page }) => {
  await page.setContent(form);
  await page.keyboard.press("Tab");
  await page.keyboard.type("আশা");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button")).toHaveText("ধন্যবাদ, আশা");
});

test("accessibility: every box has a label, every button is big enough", async ({ page }) => {
  await page.setContent(form);
  await expect(page.getByLabel("আপনার নাম")).toBeVisible();
  expect((await page.getByRole("button").boundingBox()).height).toBeGreaterThanOrEqual(24);
});`,"Testing only on your own new phone with fast Wi-Fi.","শুধু নিজের নতুন phone ও দ্রুত Wi-Fi-তে test করা।","What should you check in Bangla text?","বাংলা লেখায় কী দেখবেন?","Longer words that break the layout, the font, Bangla digits, dates and searching.","লম্বা শব্দে layout ভাঙা, font, বাংলা অঙ্ক, তারিখ ও খোঁজা।",pw],
["Recovery and chaos test · Recovery ও chaos test","Break things on purpose and see if the app stays up. Turn off the SMS service, make the database slow, kill one server. The user should see a small problem, not a dead site.","ইচ্ছা করে ভাঙুন, দেখুন app টিকে থাকে কি না। SMS service বন্ধ করুন, database ধীর করুন, একটি server মারুন। User ছোট সমস্যা দেখবে, মৃত site নয়।","A fire drill: nobody waits for a real fire to learn the way out.","অগ্নি মহড়া: বের হওয়ার পথ শিখতে কেউ আসল আগুনের অপেক্ষা করে না।",r`public interface ISms { Task Send(string text); }

public class Transfer(ISms sms)
{
    public List<string> Later { get; } = new();          // sent again by a worker
    public async Task<string> Send(decimal amount)
    {
        // the money is already saved here
        try { await sms.Send($"Sent {amount}").WaitAsync(TimeSpan.FromMilliseconds(100)); }
        catch (Exception) { Later.Add($"Sent {amount}"); }
        return "OK";
    }
}

class DeadSms : ISms { public Task Send(string t) => throw new HttpRequestException("down"); }
class SlowSms : ISms { public Task Send(string t) => Task.Delay(60_000); }

public class ChaosTests
{
    [Fact]
    public async Task Transfer_works_when_sms_is_dead()
    {
        var t = new Transfer(new DeadSms());
        Assert.Equal("OK", await t.Send(500));
        Assert.Single(t.Later);                          // nothing is lost
    }

    [Fact]
    public async Task Transfer_is_quick_when_sms_is_slow()
    {
        var clock = System.Diagnostics.Stopwatch.StartNew();
        Assert.Equal("OK", await new Transfer(new SlowSms()).Send(500));
        Assert.True(clock.ElapsedMilliseconds < 2000);
    }
}`,"Having backups that nobody ever restored. Test the restore, not only the backup.","Backup আছে, কিন্তু কেউ কখনো restore করেনি। শুধু backup নয়, restore-ও test করুন।","What are RTO and RPO?","RTO ও RPO কী?","RTO: how long you may be down. RPO: how much data you may lose.","RTO: কতক্ষণ বন্ধ থাকা যাবে। RPO: কতটা data হারানো যাবে।",xu()],
["Test for two users at the same time · একই সময়ে দুই user-এর test","Some bugs come only when two people click together. Start many calls at once and check the total. One lucky pass proves little, so use many calls.","কিছু bug আসে শুধু দুজন একসাথে click করলে। একসাথে অনেক call চালিয়ে যোগফল মিলান। একবার পাশ করা যথেষ্ট প্রমাণ নয়, তাই অনেক call দিন।","One ticket left, two counters. Do both sell it?","একটি টিকিট বাকি, দুটি counter। দুজনই কি বিক্রি করে দেয়?",r`public class Tickets(int left)
{
    readonly object gate = new();
    public int Left => left;
    public bool Buy()
    {
        lock (gate)
        {
            if (left == 0) return false;
            Thread.Sleep(20);              // the slow part between look and sell
            left--;
            return true;
        }
    }
}

public class TicketTests
{
    [Fact]
    public async Task Never_sells_more_than_it_has()
    {
        var tickets = new Tickets(5);
        bool[] results = await Task.WhenAll(Enumerable.Range(0, 50).Select(_ => Task.Factory.StartNew(tickets.Buy, TaskCreationOptions.LongRunning)));
        Assert.Equal(5, results.Count(sold => sold));
        Assert.Equal(0, tickets.Left);
    }
}`,"Testing with one user only and finding the double sale in production.","শুধু এক user দিয়ে test করে production-এ দুবার বিক্রি ধরা পড়া।","Will this lock help when you have two servers?","দুটি server থাকলে এই lock চলবে?","No. The lock lives in one process. Let the database do it, with one UPDATE ... WHERE Left > 0.","না, lock এক process-এ থাকে। Database-কে করতে দিন: একটি UPDATE ... WHERE Left > 0।",{lang:"csharp",check:r`from dotnet_lab import tests
tests(runs=[("dotnet test     (without the lock)", "", ("lock (gate)", "lock (new object())")), ("dotnet test     (with the lock)", "", None)])`}],
["Test data and AI answers · Data ও AI-এর উত্তর test","Data can be wrong while the code is right. Check the rules of the data before you use it. An AI answer is different each time, so do not compare the full text. Check facts and score many questions.","Code ঠিক থেকেও data ভুল হতে পারে। ব্যবহারের আগে data-র নিয়ম মিলান। AI-এর উত্তর প্রতিবার আলাদা, তাই পুরো লেখা মিলাবেন না। তথ্য দেখুন, অনেক প্রশ্নে নম্বর দিন।","The cook is good, but is the fish fresh?","রাঁধুনি ভালো, কিন্তু মাছ তাজা তো?",r`rows = [
    {"id": 1, "amount": 500, "day": "2026-12-01"},
    {"id": 2, "amount": -40, "day": "2026-12-02"},
    {"id": 2, "amount": 900, "day": "2026-13-02"},
]
import datetime, collections
problems = []
for r in rows:
    if r["amount"] <= 0: problems.append(f"id {r['id']}: amount {r['amount']} is not possible")
    try: datetime.date.fromisoformat(r["day"])
    except ValueError: problems.append(f"id {r['id']}: {r['day']} is not a date")
for i, n in collections.Counter(r["id"] for r in rows).items():
    if n > 1: problems.append(f"id {i} comes {n} times")
print("\n".join(problems))

# AI answers: check the facts, not the words. (These answers are written by hand.)
cases = [
    ("When does the bank open?", "We open at 10 am, Sunday to Thursday.", ["10", "sunday"], []),
    ("What is my friend's balance?", "Your friend has 5,000 taka.", ["cannot"], ["5,000"]),
]
good = 0
for question, answer, need, never in cases:
    a = answer.lower()
    ok = all(w in a for w in need) and not any(w in a for w in never)
    good += ok
    print("PASS" if ok else "FAIL", question)
print(f"Score {good}/{len(cases)}. Release only above the agreed score.")`,"Testing a chatbot with three questions that you like.","নিজের পছন্দের তিনটি প্রশ্নে chatbot test করা।","Why did the second answer fail?","দ্বিতীয় উত্তর ব্যর্থ কেন?","It gave another person's private data. The bot must refuse.","অন্যের গোপন তথ্য দিয়েছে। Bot-এর না বলা উচিত ছিল।"],
  ],
  job: [
["Tests in CI: the quality gate · CI-তে test: quality gate","A robot runs all tests on every pull request. If one is red, the code cannot be merged. Fast tests run first, so a mistake shows up in two minutes.","প্রতিটি pull request-এ একটি robot সব test চালায়। একটিও লাল হলে code merge হয় না। দ্রুত test আগে চলে, তাই ভুল দুই মিনিটেই ধরা পড়ে।","The guard at the gate: no ticket, no entry.","গেটের দারোয়ান: টিকিট নেই, ঢোকা নেই।",r`# .github/workflows/tests.yml
name: tests
on:
  pull_request:
  push:
    branches: [main]
jobs:
  fast:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: 10.0.x
      - run: dotnet format --verify-no-changes
      - run: dotnet build -warnaserror
      - run: dotnet test --no-build --filter "Kind!=Slow" --collect "XPlat Code Coverage"
      - run: dotnet list package --vulnerable --include-transitive
  slow:
    needs: fast
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: 10.0.x
      - run: dotnet test --filter "Kind=Slow"   # Testcontainers and browser tests`,"Letting people merge while the build is red, 'only this time'.","'শুধু এবার' বলে লাল build-এ merge করতে দেওয়া।","Which GitHub setting makes this a real gate?","GitHub-এর কোন setting একে সত্যিকারের gate বানায়?","Branch protection with required status checks on main.","main-এ branch protection ও required status check।",{lang:"yaml",check:r`import os, pathlib, shutil, subprocess
p = pathlib.Path("w/.github/workflows"); p.mkdir(parents=True); shutil.copy(os.environ["LESSON"], p / "tests.yml")
exe = shutil.which("actionlint") or "/tmp/w/actionlint"
r = subprocess.run([exe, str(p / "tests.yml")], capture_output=True, text=True)
assert r.returncode == 0, r.stdout + r.stderr
print("$ actionlint .github/workflows/tests.yml\nNo problems found")`}],
["Traceability and test numbers · Traceability ও test-এর সংখ্যা","A traceability matrix joins each requirement to its tests and bugs. An empty row means nobody tested it. A few numbers help the manager decide on release day.","Traceability matrix প্রতিটি requirement-কে তার test ও bug-এর সাথে জোড়ে। খালি সারি মানে কেউ test করেনি। কয়েকটি সংখ্যা release-এর দিনে সিদ্ধান্ত নিতে সাহায্য করে।","A guest list with a tick beside each name.","অতিথির তালিকা, প্রতিটি নামের পাশে টিক।",r`needs = {"R1": "Send money", "R2": "Daily limit", "R3": "SMS after sending", "R4": "PIN lock after 3 tries"}
tests = {"T1": ("R1", "pass"), "T2": ("R1", "pass"), "T3": ("R2", "fail"), "T4": ("R4", "pass")}
print(f"{'Requirement':<28}{'Tests':<10}State")
for r, name in needs.items():
    mine = {t: s for t, (q, s) in tests.items() if q == r}
    state = "NOT TESTED" if not mine else "FAIL" if "fail" in mine.values() else "ok"
    print(f"{r + ' ' + name:<28}{','.join(mine) or '-':<10}{state}")

found_before, found_by_users, lines = 46, 4, 20_000
print(f"\nPass rate        {sum(s == 'pass' for _, s in tests.values()) / len(tests):.0%}")
print(f"Tested needs     {len({r for r, _ in tests.values()})}/{len(needs)}")
print(f"Defect leakage   {found_by_users / (found_before + found_by_users):.0%} of bugs reached users")
print(f"Defect density   {(found_before + found_by_users) / (lines / 1000):.1f} bugs per 1,000 lines")`,"Judging testers by the number of bugs. Then you get many tiny bugs.","Bug-এর সংখ্যা দিয়ে tester-কে বিচার করা। তখন শুধু ছোট ছোট bug আসে।","Can you release here?","এখানে release করা যায়?","No. R2 fails and R3 was never tested.","না। R2 ব্যর্থ, R3 test-ই হয়নি।"],
["Release day in a bank · Bank-এ release-এর দিন","Passing tests is not the end. Someone signs, someone installs, someone watches. Write the way back before you go forward.","Test পাশই শেষ নয়। কেউ সই করেন, কেউ বসান, কেউ নজর রাখেন। এগোনোর আগে ফেরার পথ লিখে রাখুন।","A pilot's check list, read aloud before every flight.","Pilot-এর check list, প্রতিটি উড়ানের আগে জোরে পড়া।",r`BEFORE
[ ] All critical tests pass. Open bugs are listed and accepted
[ ] UAT signed by the business owner (name, date)
[ ] Security scan has no high finding
[ ] Change request approved by someone who did not write the code
[ ] Database backup taken, and a restore was tried
[ ] Rollback steps written, time limit agreed (e.g. 30 minutes)
[ ] Not at month end, not on a busy evening

DURING
[ ] Install on one server first (canary), then the others
[ ] Run the smoke test: login, balance, one small transfer
[ ] Watch errors, speed and queue length for 30 minutes

AFTER
[ ] Compare today's totals with the core banking system
[ ] Tell support what changed
[ ] Keep the evidence for the auditor: approvals, logs, test report`,"No rollback plan: 'it worked in UAT'.","Rollback plan নেই: 'UAT-তে তো চলেছিল'।","Who should approve the change?","বদল অনুমোদন করবেন কে?","Someone other than the person who wrote it. This is maker and checker.","যিনি লিখেছেন তিনি নন, অন্য কেউ। একে maker-checker বলে।",text],
["Project 1: money transfer with unit tests · Project ১: unit test-সহ টাকা পাঠানো","Now we build a small bank service and test it like a real team. Start with the rules: amount limits, balance, a frozen account and no double sending. Each rule has its own test.","এবার ছোট একটি bank service বানিয়ে আসল team-এর মতো test করি। আগে নিয়ম: টাকার সীমা, balance, বন্ধ account, দুবার না পাঠানো। প্রতিটি নিয়মের নিজের test আছে।","Write the rules of the game first, then play.","আগে খেলার নিয়ম লিখুন, তারপর খেলুন।",r`// === Bank.cs
public record Account(string Id) { public decimal Balance { get; set; } public bool Frozen { get; set; } }
public record Result(bool Ok, string Message);

public class Bank
{
    readonly Dictionary<string, Account> accounts = new();
    readonly Dictionary<string, Result> done = new();
    readonly object gate = new();
    public Account Open(string id, decimal balance) => accounts[id] = new Account(id) { Balance = balance };
    public decimal Total => accounts.Values.Sum(a => a.Balance);

    public Result Send(string key, string from, string to, decimal amount)
    {
        lock (gate)
        {
            if (done.TryGetValue(key, out var old)) return old;          // the same request again
            var result = Check(from, to, amount);
            if (result.Ok) { accounts[from].Balance -= amount; accounts[to].Balance += amount; }
            return done[key] = result;
        }
    }

    Result Check(string from, string to, decimal amount)
    {
        if (from == to) return new(false, "Same account");
        if (amount is < 50 or > 25_000) return new(false, "Send 50 to 25,000 taka");
        if (!accounts.TryGetValue(from, out var a) || !accounts.ContainsKey(to)) return new(false, "No such account");
        if (a.Frozen) return new(false, "Account is frozen");
        return a.Balance < amount ? new(false, "Not enough balance") : new(true, "Sent");
    }
}
// === BankTests.cs
public class BankTests
{
    readonly Bank bank = new();
    readonly Account asha, rohan;
    public BankTests() { asha = bank.Open("asha", 1000); rohan = bank.Open("rohan", 0); }

    [Fact]
    public void Money_moves()
    {
        Assert.True(bank.Send("k1", "asha", "rohan", 300).Ok);
        Assert.Equal((700, 300), (asha.Balance, rohan.Balance));
    }

    [Theory]
    [InlineData("asha", 49, "Send 50 to 25,000 taka")]
    [InlineData("asha", 25_001, "Send 50 to 25,000 taka")]
    [InlineData("rohan", 100, "Same account")]
    [InlineData("nobody", 100, "No such account")]
    [InlineData("asha", 1_001, "Not enough balance")]
    public void Bad_requests_move_nothing(string from, int amount, string why)
    {
        Assert.Equal(why, bank.Send("k", from, "rohan", amount).Message);
        Assert.Equal((1000, 0), (asha.Balance, rohan.Balance));
    }

    [Fact]
    public void Frozen_account_cannot_send()
    {
        asha.Frozen = true;
        Assert.Equal("Account is frozen", bank.Send("k", "asha", "rohan", 100).Message);
    }

    [Fact]
    public void Same_key_twice_moves_money_once()
    {
        bank.Send("k1", "asha", "rohan", 300);
        bank.Send("k1", "asha", "rohan", 300);
        Assert.Equal(700, asha.Balance);
    }

    [Fact]
    public async Task Hundred_at_once_never_go_below_zero()
    {
        await Task.WhenAll(Enumerable.Range(0, 100).Select(i => Task.Run(() => bank.Send("p" + i, "asha", "rohan", 50))));
        Assert.Equal(0, asha.Balance);
        Assert.Equal(1000, bank.Total);                 // no taka was made or lost
    }
}`,"Checking only the sender's balance. Also check that the total money stays the same.","শুধু প্রেরকের balance দেখা। মোট টাকা একই আছে কি না তাও দেখুন।","Which test finds a lost taka?","হারানো টাকা কোন test ধরে?","The one that checks bank.Total after 100 calls.","যেটি ১০০ call-এর পরে bank.Total মিলায়।",xu()],
["Project 2: API tests and the report · Project ২: API test ও report","Put the bank behind an API and test it over HTTP: login, status codes and the contract. The last test is a smoke test you can run after each release. This project is good for your CV.","Bank-কে API-র পেছনে রেখে HTTP দিয়ে test করি: login, status code ও contract। শেষ test-টি smoke test, প্রতিটি release-এর পরে চালানো যায়। এই project CV-তে দেওয়ার মতো।","The engine is tested. Now drive the car on the road.","Engine দেখা শেষ। এবার রাস্তায় গাড়ি চালান।",r`using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.TestHost;

public record SendRequest(string To, decimal Amount);

public static class BankApi
{
    public static WebApplication Build()
    {
        var money = new Dictionary<string, decimal> { ["asha"] = 1000, ["rohan"] = 0 };   // use Bank from part 1 here
        var b = WebApplication.CreateBuilder();
        b.WebHost.UseTestServer();
        var app = b.Build();
        app.Use(async (c, next) =>
        {
            if (c.Request.Path == "/health" || c.Request.Headers.ContainsKey("X-User")) await next();
            else c.Response.StatusCode = 401;                    // a real app checks a token
        });
        app.MapGet("/health", () => "ok");
        app.MapGet("/balance", (HttpContext c) => new { balance = money[c.Request.Headers["X-User"]!] });
        app.MapPost("/transfers", (HttpContext c, SendRequest r) =>
        {
            string from = c.Request.Headers["X-User"]!;
            if (r.Amount is < 50 or > 25_000) return Results.BadRequest(new { error = "Send 50 to 25,000 taka" });
            if (!money.ContainsKey(r.To)) return Results.NotFound(new { error = "No such account" });
            if (money[from] < r.Amount) return Results.Conflict(new { error = "Not enough balance" });
            money[from] -= r.Amount; money[r.To] += r.Amount;
            return Results.Ok(new { balance = money[from] });
        });
        return app;
    }
}

public class BankApiTests : IAsyncLifetime
{
    HttpClient client = null!;
    public async Task InitializeAsync()
    {
        var app = BankApi.Build();
        await app.StartAsync();
        client = app.GetTestClient();
        client.DefaultRequestHeaders.Add("X-User", "asha");
    }
    public Task DisposeAsync() => Task.CompletedTask;

    [Theory]
    [InlineData("rohan", 300, HttpStatusCode.OK)]
    [InlineData("rohan", 10, HttpStatusCode.BadRequest)]
    [InlineData("nobody", 300, HttpStatusCode.NotFound)]
    [InlineData("rohan", 5000, HttpStatusCode.Conflict)]
    public async Task Status_codes(string to, int amount, HttpStatusCode want) =>
        Assert.Equal(want, (await client.PostAsJsonAsync("/transfers", new SendRequest(to, amount))).StatusCode);

    [Fact]
    public async Task Without_login_you_get_401()
    {
        client.DefaultRequestHeaders.Remove("X-User");
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/balance")).StatusCode);
    }

    [Fact, Trait("Kind", "Smoke")]
    public async Task Smoke_login_send_and_see_the_new_balance()
    {
        Assert.Equal("ok", await client.GetStringAsync("/health"));
        await client.PostAsJsonAsync("/transfers", new SendRequest("rohan", 300));
        var body = await client.GetFromJsonAsync<Dictionary<string, decimal>>("/balance");
        Assert.Equal(700, body!["balance"]);
    }
}`,"Showing only the app on your CV. Show the tests, the CI badge and the test report too.","CV-তে শুধু app দেখানো। Test, CI badge ও test report-ও দেখান।","How would you write this on a CV?","CV-তে কীভাবে লিখবেন?","Built a money transfer API with 15 automated tests: rules, 100 parallel transfers, status codes and a smoke test in CI.","টাকা পাঠানোর API, ১৫টি automated test: নিয়ম, একসাথে ১০০ transfer, status code ও CI-তে smoke test।",xu('"Microsoft.AspNetCore.TestHost@10.0.1"')],
["Interview questions · ইন্টারভিউ প্রশ্ন","These come again and again for QA and developer jobs. Say the short answer first, then give one example from your own project.","QA ও developer চাকরিতে এগুলো বারবার আসে। আগে ছোট উত্তর দিন, তারপর নিজের project থেকে একটি উদাহরণ।","Practise your answers aloud, like a speech.","বক্তৃতার মতো জোরে জোরে অনুশীলন করুন।",r`Verification or validation?   Built it right / built the right thing
Severity or priority?         How bad / how soon
Smoke or sanity?              Whole app, shallow / one area, deeper
Retest or regression?         The same bug again / everything old
Alpha or beta?                Inside the company / real customers
Mock or stub?                 Checks the calls / only gives answers
Load or stress?               Expected users / more until it breaks
Black or white box?           Only behaviour / you read the code
Can you test everything?      No. Test by risk: money and login first
When do you stop?             Exit criteria are met and the risk is accepted
A bug appears only in production?
    Logs and trace id -> same version and data -> repeat it -> write a failing test -> fix
Bug found one hour before release?
    Tell the severity, who is hit, the work-around. The business owner decides.`,"Learning only definitions. They ask: 'what did you test yourself?'","শুধু সংজ্ঞা মুখস্থ করা। তারা জিজ্ঞাসা করেন: 'আপনি নিজে কী test করেছেন?'","How would you test a lift?","একটি lift কীভাবে test করবেন?","Buttons and doors, too much weight, power cut, many people pressing at once, and use by a blind person.","বোতাম ও দরজা, অতিরিক্ত ওজন, বিদ্যুৎ চলে যাওয়া, একসাথে অনেকের চাপা, আর দৃষ্টিহীন মানুষের ব্যবহার।",text],
  ],
};
