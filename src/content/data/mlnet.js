const r = String.raw;
export default {
  basic: [
["What is ML.NET? · ML.NET কী?","ML.NET lets your C# program learn from examples. No Python is needed, and it is free.","ML.NET দিয়ে C# program উদাহরণ থেকে শেখে। Python লাগে না, আর এটা free।","A new shop boy watches the prices for a week. After that he can guess the price of a new item.","নতুন দোকানের ছেলে এক সপ্তাহ দাম দেখে। তারপর নতুন জিনিসের দাম আন্দাজ করতে পারে।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 0);

Ride[] rides = [new(2, 90), new(5, 150), new(8, 210), new(10, 250), new(12, 290), new(15, 350)];
var data = ml.Data.LoadFromEnumerable(rides);

var steps = ml.Transforms.Concatenate("Features", nameof(Ride.Km))
    .Append(ml.Transforms.NormalizeMinMax("Features"))
    .Append(ml.Regression.Trainers.OnlineGradientDescent(nameof(Ride.Fare), learningRate: 0.5f, decreaseLearningRate: false, numberOfIterations: 500));

var model = steps.Fit(data);                                    // learn

var guesser = ml.Model.CreatePredictionEngine<Ride, FareGuess>(model);
foreach (float km in new[] { 7f, 20f })
    Console.WriteLine($"{km} km -> {guesser.Predict(new Ride(km, 0)).Fare:N0} taka");

record Ride(float Km, float Fare);
class FareGuess { [ColumnName("Score")] public float Fare { get; set; } }`,"Using it for a rule that you know, such as VAT. A formula is exact, a model only guesses.","জানা নিয়মে ব্যবহার, যেমন VAT। সূত্র ঠিক, model শুধু আন্দাজ করে।","When ML.NET and when Python?","কখন ML.NET, কখন Python?","Tables inside a .NET app: ML.NET. New research, big neural networks: Python, and then ONNX to bring it over.",".NET app-এর ভেতরে table: ML.NET। নতুন গবেষণা, বড় neural network: Python, তারপর ONNX দিয়ে আনা।",{"lang": "csharp", "note": ["Packages: dotnet add package Microsoft.ML", "Package: dotnet add package Microsoft.ML"], "check": "from ml_lab import *\nml()"}],
["Load and look at data · Data আনা ও দেখা","Read a CSV file into an IDataView. It reads row by row, so even files bigger than the memory work.","CSV file-কে IDataView-তে পড়ুন। সারি ধরে পড়ে, তাই memory-র চেয়ে বড় file-ও চলে।","A conveyor belt, not a heap. Each box passes by, and you never have to hold all of them.","স্তূপ নয়, চলন্ত belt। প্রতি বাক্স পাশ দিয়ে যায়, সব একসাথে ধরতে হয় না।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 0);
var data = ml.Data.LoadFromTextFile<Flat>("flats.csv", new TextLoader.Options
{
    HasHeader = true, Separators = [','],
    MissingRealsAsNaNs = true,                           // without it an empty cell becomes 0
});

var rows = ml.Data.CreateEnumerable<Flat>(data, reuseRowObject: false).ToList();
Console.WriteLine($"{rows.Count} flats, {rows.Count(r => float.IsNaN(r.Size))} without a size");
foreach (var g in rows.GroupBy(r => r.City))
    Console.WriteLine($"  {g.Key,-8}{g.Count()} flats, average {g.Average(r => r.Price):N1} lakh");

// only sensible rows go on
var clean = ml.Data.FilterRowsByMissingValues(data, nameof(Flat.Size));
clean = ml.Data.FilterRowsByColumn(clean, nameof(Flat.Price), lowerBound: 1, upperBound: 1000);
Console.WriteLine($"{clean.GetColumn<float>(nameof(Flat.Price)).Count()} rows are left for learning");

class Flat
{
    [LoadColumn(0)] public string City { get; set; } = "";
    [LoadColumn(1)] public float Size { get; set; }
    [LoadColumn(2)] public float Rooms { get; set; }
    [LoadColumn(3)] public float Price { get; set; }      // in lakh taka
}
// === flats.csv
city,size,rooms,price
Dhaka,1200,3,95
Dhaka,850,2,62
Dhaka,,3,88
Khulna,1100,3,48
Khulna,900,2,39
Sylhet,1300,3,60
Sylhet,1000,2,9999`,"Leaving out MissingRealsAsNaNs. An empty cell then becomes 0: a flat with 0 square feet.","MissingRealsAsNaNs বাদ দেওয়া। তখন খালি ঘর 0 হয়: 0 square foot-এর flat।","Why are all numbers float and not int or decimal?","সব সংখ্যা int বা decimal না হয়ে float কেন?","The learners of ML.NET calculate with float. Read as float from the start.","ML.NET-এর learner float-এ হিসাব করে। শুরু থেকেই float পড়ুন।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Guess a number: flat prices · সংখ্যা আন্দাজ: flat-এর দাম","Regression guesses a number. We hide 20% of the rows, learn from the rest, and then compare.","Regression সংখ্যা আন্দাজ করে। 20% row লুকাই, বাকি থেকে শিখি, তারপর মেলাই।","A pupil practises with old papers. The marks come from a paper he has never seen.","ছাত্র পুরোনো প্রশ্নে অনুশীলন করে। নম্বর আসে না দেখা প্রশ্ন থেকে।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 1);
var data = ml.Data.LoadFromEnumerable(MakeFlats(1000));
var parts = ml.Data.TrainTestSplit(data, testFraction: 0.2);

var steps = ml.Transforms.Categorical.OneHotEncoding("CityCode", nameof(Flat.City))
    .Append(ml.Transforms.Concatenate("Features", "CityCode", nameof(Flat.Size), nameof(Flat.Rooms), nameof(Flat.Age)))
    .Append(ml.Regression.Trainers.FastTree(labelColumnName: nameof(Flat.Price), numberOfTrees: 200));

var model = steps.Fit(parts.TrainSet);
var m = ml.Regression.Evaluate(model.Transform(parts.TestSet), labelColumnName: nameof(Flat.Price));
Console.WriteLine($"MAE {m.MeanAbsoluteError:N1} lakh, RMSE {m.RootMeanSquaredError:N1}, R2 {m.RSquared:N2}");

float average = parts.TrainSet.GetColumn<float>(nameof(Flat.Price)).Average();
float lazy = parts.TestSet.GetColumn<float>(nameof(Flat.Price)).Average(p => Math.Abs(p - average));
Console.WriteLine($"Always saying the average: {lazy:N1} lakh off");

var guesser = ml.Model.CreatePredictionEngine<Flat, Guess>(model);
foreach (var f in new[] { new Flat("Dhaka", 1200, 3, 2), new Flat("Dhaka", 1200, 3, 30), new Flat("Khulna", 1200, 3, 2) })
    Console.WriteLine($"{f.City,-7}{f.Size} sqft, {f.Age,2} years -> {guesser.Predict(f).Score:N0} lakh");

static Flat[] MakeFlats(int n)                                     // made-up data with a hidden rule
{
    var r = new Random(1);
    return Enumerable.Range(0, n).Select(_ =>
    {
        string city = r.Next(3) switch { 0 => "Dhaka", 1 => "Khulna", _ => "Sylhet" };
        float size = r.Next(500, 2500), rooms = MathF.Round(size / 450), age = r.Next(0, 40);
        float each = city == "Dhaka" ? 0.085f : 0.045f;
        return new Flat(city, size, rooms, age, size * each * (1 - age * 0.01f) + r.Next(-6, 7));
    }).ToArray();
}

record Flat(string City, float Size, float Rooms, float Age, float Price = 0);
class Guess { public float Score { get; set; } }`,"Measuring with the rows it has learned from. The result is always too good.","শেখা row দিয়েই মাপা। ফল সবসময় বেশি ভালো আসে।","MAE is 4. What does that mean here?","MAE 4 হলে এখানে মানে কী?","On average the guess is 4 lakh taka off.","গড়ে আন্দাজ 4 লাখ টাকা এদিক-ওদিক।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Yes or no: who will leave the bank? · হ্যাঁ না না: কে bank ছাড়বে?","Binary classification answers yes or no and tells how sure it is.","Binary classification হ্যাঁ বা না বলে, আর কতটা নিশ্চিত তা-ও।","A teacher sees in the third week who may drop out: empty chair, no homework.","শিক্ষক তৃতীয় সপ্তাহেই বোঝেন কে ছেড়ে দিতে পারে: খালি চেয়ার, homework নেই।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 1);
var parts = ml.Data.TrainTestSplit(ml.Data.LoadFromEnumerable(MakeCustomers(5000)), testFraction: 0.2);

var steps = ml.Transforms.Concatenate("Features", nameof(Customer.Months), nameof(Customer.Logins), nameof(Customer.Complaints))
    .Append(ml.Transforms.NormalizeMinMax("Features"))
    .Append(ml.BinaryClassification.Trainers.LbfgsLogisticRegression(labelColumnName: nameof(Customer.Left)));
var model = steps.Fit(parts.TrainSet);

var m = ml.BinaryClassification.Evaluate(model.Transform(parts.TestSet), labelColumnName: nameof(Customer.Left));
Console.WriteLine($"accuracy {m.Accuracy:P0}, AUC {m.AreaUnderRocCurve:N2}");
Console.WriteLine($"precision {m.PositivePrecision:P0}, recall {m.PositiveRecall:P0}");
Console.WriteLine(m.ConfusionMatrix.GetFormattedConfusionTable().Split("\n").Skip(1).First(l => l.Contains("positive ||")).Trim());

var guesser = ml.Model.CreatePredictionEngine<Customer, Answer>(model);
foreach (var c in new[] { new Customer(48, 20, 0), new Customer(3, 1, 4) })
{
    var a = guesser.Predict(c);
    Console.WriteLine($"{c.Months} months, {c.Logins} logins, {c.Complaints} complaints -> {(a.Leaves ? "will leave" : "stays")} ({a.Probability:P0})");
}

static Customer[] MakeCustomers(int n)
{
    var r = new Random(2);
    return Enumerable.Range(0, n).Select(_ =>
    {
        float months = r.Next(1, 60), logins = r.Next(0, 25), complaints = r.Next(0, 5);
        double z = -0.5 - 0.04 * months - 0.12 * logins + 0.9 * complaints;
        return new Customer(months, logins, complaints, r.NextDouble() < 1 / (1 + Math.Exp(-z)));
    }).ToArray();
}

record Customer(float Months, float Logins, float Complaints, bool Left = false);
class Answer
{
    [ColumnName("PredictedLabel")] public bool Leaves { get; set; }
    public float Probability { get; set; }
}`,"Looking only at accuracy. If 10% leave, 'nobody leaves' is already 90% right.","শুধু accuracy দেখা। 10% ছাড়লে 'কেউ ছাড়বে না' বললেও 90% ঠিক।","What do you do with a probability of 0.6?","0.6 সম্ভাবনা দিয়ে কী করবেন?","Phone the customer. A call is cheap, a lost customer is not.","Customer-কে phone। Call সস্তা, customer হারানো নয়।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Save the model and use it elsewhere · Model রেখে অন্য জায়গায় ব্যবহার","A learned model is a zip file. One program learns at night, another one uses it all day.","শেখা model একটা zip file। এক program রাতে শেখে, আরেকটা সারাদিন ব্যবহার করে।","The baker bakes at night. In the morning the shop sells and needs no oven.","রুটিওয়ালা রাতে সেঁকে। সকালে দোকান বেচে, চুলা লাগে না।",r`using Microsoft.ML;
using Microsoft.ML.Data;

string file = Path.Combine(Path.GetTempPath(), "fare-v1.zip");
Learn(file);                                     // program 1, at night
Use(file);                                       // program 2, in the daytime

static void Learn(string file)
{
    var ml = new MLContext(seed: 0);
    var rides = Enumerable.Range(1, 200).Select(i => new Ride(i % 20 + 1, i % 3 == 0, 50 + 20 * (i % 20 + 1) + (i % 3 == 0 ? 40 : 0)));
    var data = ml.Data.LoadFromEnumerable(rides);
    var model = ml.Transforms.Conversion.ConvertType("NightNumber", nameof(Ride.Night), DataKind.Single)
        .Append(ml.Transforms.Concatenate("Features", nameof(Ride.Km), "NightNumber"))
        .Append(ml.Transforms.NormalizeMinMax("Features"))
        .Append(ml.Regression.Trainers.OnlineGradientDescent(nameof(Ride.Fare), learningRate: 0.5f, decreaseLearningRate: false, numberOfIterations: 500))
        .Fit(data);
    ml.Model.Save(model, data.Schema, file);
    Console.WriteLine($"Saved, {new FileInfo(file).Length / 1024} kB");
}

static void Use(string file)
{
    var ml = new MLContext();
    var model = ml.Model.Load(file, out DataViewSchema schema);
    Console.WriteLine("The file expects: " + string.Join(", ", schema.Select(c => $"{c.Name} ({c.Type})")));
    var guesser = ml.Model.CreatePredictionEngine<Ride, Guess>(model);
    foreach (bool night in new[] { false, true })
        Console.WriteLine($"10 km {(night ? "at night" : "by day  ")} -> {guesser.Predict(new Ride(10, night, 0)).Score:N0} taka");
}

record Ride(float Km, bool Night, float Fare);
class Guess { public float Score { get; set; } }`,"Training inside the web app at the start. It takes minutes and gives a different model on each server.","Web app-এর শুরুতেই train। মিনিট লাগে, আর প্রতি server-এ আলাদা model হয়।","What must stay equal between both programs?","দুই program-এ কী এক থাকতে হবে?","The names and types of the columns. The steps themselves are inside the file.","Column-এর নাম আর type। ধাপগুলো file-এর ভেতরেই।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
  ],
  mid: [
["Prepare the data in one chain · এক শিকলে data তৈরি","Fill gaps, turn text into numbers, bring all to one scale. All in one pipeline that is saved with the model.","ফাঁক ভরা, text-কে সংখ্যা, সবাইকে এক মাপে। সব এক pipeline-এ, model-এর সাথে save হয়।","A kitchen where the vegetables are always washed and cut in the same way, by day and by night.","এমন রান্নাঘর যেখানে সবজি দিনরাত একইভাবে ধোয়া আর কাটা হয়।",r`using Microsoft.ML;
using Microsoft.ML.Data;
using Microsoft.ML.Transforms;

var ml = new MLContext(seed: 0);
Loan[] rows =
[
    new("Dhaka", "job", 60, 200), new("Khulna", "shop", float.NaN, 100),
    new("Dhaka", "shop", 40, 400), new("Sylhet", "farm", 20, 50),
];
var data = ml.Data.LoadFromEnumerable(rows);

var steps = ml.Transforms.ReplaceMissingValues("IncomeFull", nameof(Loan.Income), MissingValueReplacingEstimator.ReplacementMode.Mean)
    .Append(ml.Transforms.IndicateMissingValues("IncomeGap", nameof(Loan.Income)))
    .Append(ml.Transforms.Conversion.ConvertType("IncomeGapNo", "IncomeGap", DataKind.Single))
    .Append(ml.Transforms.CustomMapping<Money, Share>((l, s) => s.PerIncome = float.IsNaN(l.Income) ? 0 : l.Wants / l.Income, contractName: null))
    .Append(ml.Transforms.Categorical.OneHotEncoding([new("CityCode", nameof(Loan.City)), new("WorkCode", nameof(Loan.Work))]))
    .Append(ml.Transforms.NormalizeMinMax("WantsScaled", nameof(Loan.Wants)))
    .Append(ml.Transforms.Concatenate("Features", "IncomeFull", "IncomeGapNo", "PerIncome", "WantsScaled", "CityCode", "WorkCode"));

var ready = steps.Fit(data);
Console.WriteLine("Columns inside Features: " + ready.Transform(data).Schema["Features"].Type);
Show("rows of the training", data);
Show("a new city", ml.Data.LoadFromEnumerable([new Loan("Bogura", "farm", 30, 100)]));

void Show(string title, IDataView d)
{
    Console.WriteLine(title);
    foreach (var v in ready.Transform(d).GetColumn<float[]>("Features"))
        Console.WriteLine("  " + string.Join(" ", v.Select(x => $"{x,5:0.##}")));
}

record Loan(string City, string Work, float Income, float Wants);
class Money { public float Income { get; set; } public float Wants { get; set; } }      // only what the formula needs
class Share { public float PerIncome { get; set; } }`,"Preparing the data by hand in C# before the training. In the web app you then forget one step.","Train-এর আগে হাতে C#-এ data তৈরি। Web app-এ তখন এক ধাপ ভোলেন।","What happens with a city that was never seen in training?","Training-এ না দেখা শহর এলে কী হয়?","All its columns are 0. No error, the model decides with the rest.","তার সব column 0। Error নেই, model বাকিটা দিয়ে ঠিক করে।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Read feelings in text, also Bangla · Text-এর অনুভূতি, বাংলাতেও","FeaturizeText turns a sentence into numbers: which words and which pieces of words are in it. Then a normal learner works on it.","FeaturizeText বাক্যকে সংখ্যা বানায়: কোন শব্দ আর শব্দের টুকরো আছে। তারপর সাধারণ learner কাজ করে।","You need not understand a song to hear if it is sad. Some sounds give it away.","গান দুঃখের কি না বুঝতে কথা বোঝা লাগে না। কিছু সুরেই ধরা যায়।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 0);
string[] good =
[
    "খুব ভালো সেবা, ধন্যবাদ", "ব্যবহার সুন্দর", "দ্রুত কাজ হয়েছে", "আমি খুশি", "অনেক ভালো লেগেছে", "সুন্দর আর দ্রুত",
    "very good service", "fast and friendly", "thank you, I am happy", "good food", "nice and quick", "I love this shop",
];
string[] bad =
[
    "খুব খারাপ সেবা", "অনেক দেরি হয়েছে", "টাকা ফেরত চাই", "কেউ phone ধরে না", "খাবার ঠান্ডা ছিল", "দেরিতে এসেছে, খারাপ",
    "very bad service", "late again and cold", "I want my money back", "nobody answers", "rude and slow", "broken when it came",
];
var data = ml.Data.LoadFromEnumerable(good.Select(t => new Review(t, true)).Concat(bad.Select(t => new Review(t, false))));

var model = ml.Transforms.Text.FeaturizeText("Features", nameof(Review.Text))
    .Append(ml.BinaryClassification.Trainers.LbfgsLogisticRegression(labelColumnName: nameof(Review.Happy), l1Regularization: 0, l2Regularization: 0.01f))
    .Fit(data);

var guesser = ml.Model.CreatePredictionEngine<Review, Mood>(model);
foreach (string t in new[] { "সেবাটা ভালো ছিল", "আবার দেরি করেছে", "the food was cold", "quick and good, thanks", "table" })
{
    var m = guesser.Predict(new Review(t));
    Console.WriteLine($"{(m.Probability > 0.6 ? "happy " : m.Probability < 0.4 ? "angry " : "unsure")} {m.Probability:P0}  {t}");
}

record Review(string Text, bool Happy = false);
class Mood { public float Probability { get; set; } }`,"Expecting that it understands irony. 'Great, late again!' contains a good word.","বিদ্রূপ বুঝবে ভাবা। 'দারুণ, আবার দেরি!' বাক্যে ভালো শব্দ আছে।","Why do pieces of words help in Bangla?","বাংলায় শব্দের টুকরো কেন কাজে লাগে?","Because one word has many endings. The beginning stays the same.","কারণ এক শব্দের অনেক শেষ থাকে। শুরুটা একই থাকে।",{"lang": "csharp", "note": ["24 sentences are only enough to show the way. A real model needs some thousand.", "24টা বাক্য শুধু পথ দেখানোর জন্য। আসল model-এ কয়েক হাজার লাগে।"], "check": "from ml_lab import *\nml()"}],
["Many classes: which desk gets the message? · অনেক class: বার্তা কোন desk-এ?","Multiclass classification chooses one of several labels and gives a score for each.","Multiclass classification কয়েক label-এর একটা বাছে, প্রতিটার score দেয়।","The post room: letters to accounts, to the card team, to the loan team.","চিঠির ঘর: হিসাব বিভাগ, card দল, loan দলের চিঠি আলাদা করা।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 0);
var known = new Dictionary<string, string[]>
{
    ["card"] = ["my card is lost", "card was swallowed by the machine", "please block my card", "new pin for the card", "card does not work in the shop", "my debit card expired"],
    ["loan"] = ["I want a home loan", "how much interest for a loan", "loan for a small business", "pay back my loan early", "which papers for a car loan", "monthly rate of the loan"],
    ["account"] = ["open a new account", "close my account", "change the address of my account", "statement of my account", "what is my account balance", "account for my child"],
};
var data = ml.Data.LoadFromEnumerable(known.SelectMany(k => k.Value.Select(t => new Message(t, k.Key))));

var steps = ml.Transforms.Conversion.MapValueToKey("Label", nameof(Message.Desk))
    .Append(ml.Transforms.Text.FeaturizeText("Features", nameof(Message.Text)))
    .Append(ml.MulticlassClassification.Trainers.LbfgsMaximumEntropy(l1Regularization: 0, l2Regularization: 0.01f))
    .Append(ml.Transforms.Conversion.MapKeyToValue("PredictedLabel"));

var checks = ml.MulticlassClassification.CrossValidate(data, steps, numberOfFolds: 3);
Console.WriteLine($"Checked three times: {checks.Average(c => c.Metrics.MacroAccuracy):P0} right");

var guesser = ml.Model.CreatePredictionEngine<Message, Answer>(steps.Fit(data));
foreach (string t in new[] { "somebody stole my card", "interest rate for a house loan", "please close it", "good morning" })
{
    var a = guesser.Predict(new Message(t));
    Console.WriteLine($"{(a.Score.Max() >= 0.7 ? a.Desk : "a person"),-9}{a.Score.Max():P0}  {t}");
}

record Message(string Text, string Desk = "");
class Answer
{
    [ColumnName("PredictedLabel")] public string Desk { get; set; } = "";
    public float[] Score { get; set; } = [];
}`,"Forgetting MapKeyToValue. You then get the number 2 and not the word 'loan'.","MapKeyToValue ভোলা। তখন 'loan' নয়, 2 সংখ্যা পান।","What do you do if the best score is only 0.35?","সেরা score মাত্র 0.35 হলে কী করবেন?","Give the message to a person, and later use his decision for learning.","বার্তা মানুষকে দিন, পরে তার সিদ্ধান্ত শেখায় ব্যবহার করুন।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Find groups of customers · Customer-দের দল খোঁজা","Clustering finds groups by itself, without answers. You look at the groups and give them names.","Clustering উত্তর ছাড়াই নিজে দল খোঁজে। দলগুলো দেখে নাম আপনি দেন।","At a wedding the guests form circles by themselves. You only see who stands with whom.","বিয়েতে অতিথিরা নিজেরাই গোল হয়ে দাঁড়ায়। আপনি শুধু দেখেন কে কার সাথে।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 3);
var customers = MakeCustomers();
var data = ml.Data.LoadFromEnumerable(customers);

var steps = ml.Transforms.Concatenate("Features", nameof(Customer.Visits), nameof(Customer.Spent), nameof(Customer.DaysAway))
    .Append(ml.Transforms.NormalizeMinMax("Features"));

foreach (int k in new[] { 2, 3, 4, 5 })
{
    var tried = steps.Append(ml.Clustering.Trainers.KMeans(numberOfClusters: k)).Fit(data);
    Console.WriteLine($"{k} groups: average distance {ml.Clustering.Evaluate(tried.Transform(data)).AverageDistance:N3}");
}

var model = steps.Append(ml.Clustering.Trainers.KMeans(numberOfClusters: 3)).Fit(data);
var group = model.Transform(data).GetColumn<uint>("PredictedLabel").ToArray();
Console.WriteLine("\ngroup  people  visits   spent  days away");
foreach (var g in customers.Zip(group).GroupBy(x => x.Second).OrderByDescending(g => g.Average(x => x.First.Spent)))
    Console.WriteLine($"{g.Key,5}{g.Count(),8}{g.Average(x => x.First.Visits),8:N0}{g.Average(x => x.First.Spent),8:N0}{g.Average(x => x.First.DaysAway),11:N0}");

static List<Customer> MakeCustomers()
{
    var r = new Random(1);
    IEnumerable<Customer> Some(int n, int visits, int spent, int away) =>
        Enumerable.Range(0, n).Select(_ => new Customer(visits + r.Next(-3, 4), spent + r.Next(-800, 800), away + r.Next(-4, 5)));
    return [.. Some(40, 20, 9000, 5), .. Some(100, 8, 2500, 10), .. Some(60, 4, 2000, 60)];
}

record Customer(float Visits, float Spent, float DaysAway);`,"Not scaling. Money up to 100,000 then decides alone, visits up to 30 count for nothing.","Scale না করা। তখন 100,000 পর্যন্ত টাকা একাই সব ঠিক করে, 30 পর্যন্ত visit কিছুই গোনে না।","How many groups should you take?","কয়টা দল নেবেন?","As many as you can treat differently. Three offers? Then three groups.","যতগুলোর সাথে আলাদা আচরণ করতে পারেন। তিন offer? তাহলে তিন দল।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Compare learners fairly · Learner-দের ন্যায্য তুলনা","Cross validation tests five times with other rows each time. So you see the average and how much luck is in it.","Cross validation প্রতিবার আলাদা row দিয়ে পাঁচবার test করে। তাই গড় আর ভাগ্যের পরিমাণ দুটোই দেখা যায়।","Five judges and not one. A single one may have had a bad day.","এক নয়, পাঁচ বিচারক। একজনের দিন খারাপ যেতে পারে।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 1);
var data = ml.Data.Cache(ml.Data.LoadFromEnumerable(MakeCustomers(6000)));

var prepare = ml.Transforms.Concatenate("Features", nameof(Customer.Months), nameof(Customer.Logins), nameof(Customer.Complaints))
    .Append(ml.Transforms.NormalizeMinMax("Features"));

var t = ml.BinaryClassification.Trainers;
var learners = new Dictionary<string, IEstimator<ITransformer>>
{
    ["Logistic regression"] = t.LbfgsLogisticRegression(),
    ["Fast tree"] = t.FastTree(numberOfTrees: 100),
    ["Fast forest"] = t.FastForest(numberOfTrees: 100),
    ["Gam"] = t.Gam(),
};
foreach (var (name, learner) in learners)
{
    // a forest gives no probability, so all are measured with AUC, which needs only the order
    var auc = ml.BinaryClassification.CrossValidateNonCalibrated(data, prepare.Append(learner), numberOfFolds: 5)
        .Select(r => r.Metrics.AreaUnderRocCurve).ToArray();
    double mean = auc.Average(), spread = Math.Sqrt(auc.Average(a => (a - mean) * (a - mean)));
    Console.WriteLine($"{name,-20} AUC {mean:N3} +/- {spread:N3}");
}

static Customer[] MakeCustomers(int n)
{
    var r = new Random(2);
    return Enumerable.Range(0, n).Select(_ =>
    {
        float months = r.Next(1, 60), logins = r.Next(0, 25), complaints = r.Next(0, 5);
        double z = -1.5 + 0.9 * complaints - 0.12 * logins + (months < 6 ? 4 : 0);      // the first half year is dangerous
        return new Customer(months, logins, complaints, r.NextDouble() < 1 / (1 + Math.Exp(-z)));
    }).ToArray();
}

record Customer(float Months, float Logins, float Complaints, bool Label);`,"Taking the winner by 0.001. Within the spread both are equal; take the simpler one.","0.001 বেশি পেয়ে জেতাকে নেওয়া। ছড়ানোর ভেতরে দুজন সমান; সহজটা নিন।","Why cache the data before training?","Train-এর আগে data cache করি কেন?","Learners read the data many times. From memory this is quicker than from the file.","Learner data অনেকবার পড়ে। File-এর চেয়ে memory থেকে দ্রুত।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
  ],
  adv: [
["Recommend products · Product সুপারিশ","Matrix factorization learns a few hidden tastes for each customer and each product. Where they fit, it recommends.","Matrix factorization প্রতি customer আর product-এর কয়েকটা লুকানো রুচি শেখে। যেখানে মেলে, সেখানে সুপারিশ।","A friend who says: you like the same films as Rafi, so watch this one.","এমন বন্ধু যে বলে: তোমার আর Rafi-র পছন্দ একই, তাই এটা দেখো।",r`using Microsoft.ML;
using Microsoft.ML.Data;
using Microsoft.ML.Trainers;

var ml = new MLContext(seed: 0);
string[] tea = ["green tea", "black tea", "honey", "biscuits"], sport = ["football", "shoes", "bottle", "jersey"];

// 40 tea lovers and 40 sports fans; each has rated 5 of the 8 products
var r = new Random(4);
var ratings = Enumerable.Range(1, 80).SelectMany(u => tea.Concat(sport).OrderBy(_ => r.Next()).Take(5)
    .Select(p => new Rating($"u{u}", p, (u <= 40 == tea.Contains(p) ? 5 : 1.5f) + r.NextSingle() - 0.5f))).ToList();
Console.WriteLine($"{ratings.Count} ratings, {80 * 8 - ratings.Count} places in the table are empty");

var parts = ml.Data.TrainTestSplit(ml.Data.LoadFromEnumerable(ratings), testFraction: 0.2);
var steps = ml.Transforms.Conversion.MapValueToKey("UserKey", nameof(Rating.User))
    .Append(ml.Transforms.Conversion.MapValueToKey("ItemKey", nameof(Rating.Item)))
    .Append(ml.Recommendation().Trainers.MatrixFactorization(new MatrixFactorizationTrainer.Options
    {
        MatrixColumnIndexColumnName = "UserKey", MatrixRowIndexColumnName = "ItemKey", LabelColumnName = nameof(Rating.Stars),
        NumberOfIterations = 100, ApproximationRank = 4, Lambda = 0.05, Quiet = true, NumberOfThreads = 1,
    }));
var model = steps.Fit(parts.TrainSet);
Console.WriteLine($"Hidden ratings: {ml.Regression.Evaluate(model.Transform(parts.TestSet), nameof(Rating.Stars)).MeanAbsoluteError:N1} stars off on average");

var guesser = ml.Model.CreatePredictionEngine<Rating, Guess>(model);
foreach (string user in new[] { "u5", "u70" })
{
    var has = ratings.Where(x => x.User == user).Select(x => x.Item).ToHashSet();
    var best = tea.Concat(sport).Where(p => !has.Contains(p))
        .Select(p => (p, stars: guesser.Predict(new Rating(user, p, 0)).Score)).MaxBy(x => x.stars);
    Console.WriteLine($"{user} rated {string.Join(", ", has)}\n   -> next: {best.p} ({best.stars:N1})");
}

record Rating(string User, string Item, float Stars);
class Guess { public float Score { get; set; } }`,"Recommending what he already has. Leave those out.","যা আগেই আছে তা সুপারিশ করা। ওগুলো বাদ দিন।","What do you recommend to a new customer without any history?","ইতিহাস ছাড়া নতুন customer-কে কী সুপারিশ করবেন?","The best sellers. The model knows nothing about him yet.","সবচেয়ে বেশি বিক্রি হওয়াগুলো। Model এখনো তাকে চেনে না।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Forecast sales · বিক্রির পূর্বাভাস","SSA looks at a series of numbers over time, finds the weekly wave and the trend, and draws both further.","SSA সময়ের সংখ্যার সারি দেখে, সাপ্তাহিক ঢেউ আর ঝোঁক খোঁজে, আর দুটোই সামনে টানে।","A farmer knows: after the dry weeks comes rain. He sees the pattern, not each day.","কৃষক জানে: শুকনো সপ্তাহের পরে বৃষ্টি। সে নকশা দেখে, প্রতি দিন নয়।",r`using Microsoft.ML;
using Microsoft.ML.Transforms.TimeSeries;

var ml = new MLContext(seed: 0);
var r = new Random(1);
// 26 weeks: slowly growing, strong on Friday and Saturday
Day[] days = [.. Enumerable.Range(0, 182).Select(i => new Day(200 + i * 0.5f + (i % 7) switch { 5 => 90, 6 => 60, 0 => -40, _ => 0 } + r.Next(-12, 13)))];
var past = days[..^14]; var future = days[^14..];                       // hide the last two weeks

var model = ml.Forecasting.ForecastBySsa(
    outputColumnName: nameof(Forecast.Cups), inputColumnName: nameof(Day.Cups),
    windowSize: 14, seriesLength: 60, trainSize: past.Length, horizon: 14,
    confidenceLevel: 0.95f, confidenceLowerBoundColumn: nameof(Forecast.Low), confidenceUpperBoundColumn: nameof(Forecast.High))
    .Fit(ml.Data.LoadFromEnumerable(past));

var engine = model.CreateTimeSeriesEngine<Day, Forecast>(ml);
Forecast f = engine.Predict();
for (int i = 0; i < 7; i++)
    Console.WriteLine($"day {i + 1}: {f.Cups[i],4:N0}  ({f.Low[i]:N0} to {f.High[i]:N0})   really {future[i].Cups,4:N0}");

double Off(Func<int, float> guess) => Enumerable.Range(0, 14).Average(i => Math.Abs(guess(i) - future[i].Cups));
Console.WriteLine($"\nOff by, on average: model {Off(i => f.Cups[i]):N0} cups");
Console.WriteLine($"  'like last week'   {Off(i => past[^(7 - i % 7)].Cups):N0} cups");
Console.WriteLine($"  'like yesterday'   {Off(_ => past[^1].Cups):N0} cups");

record Day(float Cups);
class Forecast
{
    public float[] Cups { get; set; } = [];
    public float[] Low { get; set; } = [];
    public float[] High { get; set; } = [];
}`,"Showing only one line. A forecast without a range pretends to know the future.","শুধু একটা রেখা দেখানো। সীমা ছাড়া পূর্বাভাস ভবিষ্যৎ জানার ভান করে।","What will the model not see coming?","Model কী আগে থেকে দেখবে না?","Eid, a strike, a new shop next door. Tell it, or correct by hand.","ঈদ, হরতাল, পাশে নতুন দোকান। তাকে জানান, বা হাতে ঠিক করুন।",{"lang": "csharp", "note": ["On Windows this runs at once. On Linux the forecast needs one more library: apt install libomp-dev, then ln -s /usr/lib/x86_64-linux-gnu/libomp.so.5 /usr/lib/x86_64-linux-gnu/libiomp5.so (the exact path depends on the version).", "Windows-এ সাথে সাথে চলে। Linux-এ forecast-এর জন্য আরেকটা library লাগে: apt install libomp-dev, তারপর ln -s /usr/lib/x86_64-linux-gnu/libomp.so.5 /usr/lib/x86_64-linux-gnu/libiomp5.so (ঠিক path version-এর উপর নির্ভর করে)।"], "check": "from ml_lab import *\nml()"}],
["Find strange numbers · অদ্ভুত সংখ্যা ধরা","A spike is one strange point. A change point is the day from which everything is different.","Spike হলো একটা অদ্ভুত বিন্দু। Change point হলো যেদিন থেকে সব আলাদা।","One cough is a spike. A fever from Monday on is a change.","একটা কাশি হলো spike। সোমবার থেকে জ্বর হলো change।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 0);
var r = new Random(5);
// withdrawals at a cash machine for each hour, in thousand taka
Hour[] hours = [.. Enumerable.Range(0, 120).Select(i => new Hour(50 + r.Next(-6, 7) + (i == 40 ? 60 : 0) + (i >= 80 ? 25 : 0)))];
var data = ml.Data.LoadFromEnumerable(hours);
var nothing = ml.Data.LoadFromEnumerable(Array.Empty<Hour>());         // these two learn while they read

var spikes = ml.Transforms.DetectIidSpike("Alarm", nameof(Hour.Taka), confidence: 99.0, pvalueHistoryLength: 30)
    .Fit(nothing).Transform(data).GetColumn<double[]>("Alarm").ToArray();
var changes = ml.Transforms.DetectIidChangePoint("Alarm", nameof(Hour.Taka), confidence: 90.0, changeHistoryLength: 12)
    .Fit(nothing).Transform(data).GetColumn<double[]>("Alarm").ToArray();

for (int i = 12; i < hours.Length; i++)                                // the first 12 hours it only gets to know what is normal
{
    if (spikes[i][0] == 1) Console.WriteLine($"hour {i,3}: {hours[i].Taka} thousand, spike (chance {spikes[i][2]:0.0000})");
    if (changes[i][0] == 1) Console.WriteLine($"hour {i,3}: {hours[i].Taka} thousand, something is different from about here");
}

record Hour(float Taka);`,"An alarm at every small jump. After a week nobody looks any more.","প্রতি ছোট লাফে alarm। এক সপ্তাহ পরে কেউ আর তাকায় না।","Do you need examples of fraud for this?","এর জন্য fraud-এর উদাহরণ লাগে?","No. It learns what is normal and shows what is not.","না। এটা স্বাভাবিকটা শেখে, আর যা স্বাভাবিক নয় তা দেখায়।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["Why did the model say no? · Model কেন না বলল?","Two questions: which columns matter for the model in general, and what decided this one case?","দুই প্রশ্ন: সব মিলিয়ে কোন column জরুরি, আর এই একটা ক্ষেত্রে কীসে ঠিক হলো?","A judge must give reasons. 'I had a feeling' is not enough.","বিচারককে কারণ বলতে হয়। 'মনে হলো' যথেষ্ট নয়।",r`using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 1);
string[] names = [nameof(Loan.Income), nameof(Loan.Debt), nameof(Loan.LatePayments), nameof(Loan.ShoeSize)];
var parts = ml.Data.TrainTestSplit(ml.Data.LoadFromEnumerable(MakeLoans(20000)), testFraction: 0.25);

var prepare = ml.Transforms.Concatenate("Features", names).Append(ml.Transforms.NormalizeMeanVariance("Features"));
var ready = prepare.Fit(parts.TrainSet);
var learner = ml.BinaryClassification.Trainers.LbfgsLogisticRegression(labelColumnName: nameof(Loan.PaidBack)).Fit(ready.Transform(parts.TrainSet));

Console.WriteLine("In general: how much AUC is lost if one column is mixed up?");
var importance = ml.BinaryClassification.PermutationFeatureImportance(learner, ready.Transform(parts.TestSet), labelColumnName: nameof(Loan.PaidBack), permutationCount: 5);
foreach (var (name, m) in names.Zip(importance).OrderBy(x => x.Second.AreaUnderRocCurve.Mean))
    Console.WriteLine($"  {name,-13}{-m.AreaUnderRocCurve.Mean,6:N3}");

Console.WriteLine("This one customer: what pushes up, what pushes down?");
var one = ml.Data.LoadFromEnumerable([new Loan(30, 45, 4, 42)]);
var explain = ml.Transforms.CalculateFeatureContribution(learner, numberOfPositiveContributions: 4, numberOfNegativeContributions: 4, normalize: false);
var scored = learner.Transform(ready.Transform(one));
float[] push = [.. explain.Fit(scored).Transform(scored).GetColumn<VBuffer<float>>("FeatureContributions").First().DenseValues()];
Console.WriteLine($"  chance to pay back: {scored.GetColumn<float>("Probability").First():P0}");
foreach (var (name, p) in names.Zip(push).OrderBy(x => x.Second))
    Console.WriteLine($"  {name,-13}{p,6:+0.00;-0.00;0.00}");

static Loan[] MakeLoans(int n)
{
    var r = new Random(3);
    return Enumerable.Range(0, n).Select(_ =>
    {
        float income = r.Next(15, 120), debt = r.Next(0, 60), late = r.Next(0, 6), shoe = r.Next(36, 46);
        double z = 1 + 0.04 * income - 0.05 * debt - 0.7 * late;
        return new Loan(income, debt, late, shoe, r.NextDouble() < 1 / (1 + Math.Exp(-z)));
    }).ToArray();
}

record Loan(float Income, float Debt, float LatePayments, float ShoeSize, bool PaidBack = false);`,"Reading importance as cause. Umbrellas do not make rain.","গুরুত্বকে কারণ ভাবা। ছাতা বৃষ্টি আনে না।","Why does a bank need this?","ব্যাংকের এটা কেন লাগে?","A refused customer may ask for the reason, and the auditor will ask as well.","ফিরিয়ে দেওয়া customer কারণ জানতে চাইতে পারে, auditor-ও চাইবে।",{"lang": "csharp", "check": "from ml_lab import *\nml()"}],
["AutoML: let the machine try · AutoML: যন্ত্রকে চেষ্টা করতে দিন","AutoML tries many learners and settings for a fixed time and gives you the best one.","AutoML বাঁধা সময় ধরে অনেক learner আর setting চেষ্টা করে সেরাটা দেয়।","Ten cooks cook the same dish for an hour. You taste and hire the best.","দশ রাঁধুনি এক ঘণ্টা একই পদ রাঁধে। চেখে সেরাজনকে নেন।",r`using Microsoft.ML;
using Microsoft.ML.AutoML;
using Microsoft.ML.Data;

var ml = new MLContext(seed: 1);
var parts = ml.Data.TrainTestSplit(ml.Data.LoadFromEnumerable(MakeFlats(1500)), testFraction: 0.2);

var plan = ml.Auto().Featurizer(parts.TrainSet, outputColumnName: "Features", excludeColumns: [nameof(Flat.Price)])
    .Append(ml.Auto().Regression(labelColumnName: nameof(Flat.Price), useSdca: false, useLgbm: false));

int tried = 0;
var log = new Count(() => tried++);
var experiment = ml.Auto().CreateExperiment()
    .SetPipeline(plan)
    .SetRegressionMetric(RegressionMetric.MeanAbsoluteError, labelColumn: nameof(Flat.Price))
    .SetDataset(parts.TrainSet, fold: 3)
    .SetMaxModelToExplore(40)
    .SetMonitor(log);
TrialResult best = await experiment.RunAsync();

Console.WriteLine($"{tried} models tried, best in the search: {best.Metric:N1} lakh off");
Console.WriteLine($"Winner: {plan.ToString(best.TrialSettings.Parameter).Split("=>").Last()}");
var hidden = ml.Regression.Evaluate(best.Model.Transform(parts.TestSet), nameof(Flat.Price));
Console.WriteLine($"On the hidden rows: {hidden.MeanAbsoluteError:N1} lakh off");

var own = ml.Transforms.Categorical.OneHotEncoding("CityCode", nameof(Flat.City))
    .Append(ml.Transforms.Concatenate("Features", "CityCode", nameof(Flat.Size), nameof(Flat.Age)))
    .Append(ml.Regression.Trainers.FastTree(nameof(Flat.Price), numberOfTrees: 200)).Fit(parts.TrainSet);
Console.WriteLine($"Our own simple model: {ml.Regression.Evaluate(own.Transform(parts.TestSet), nameof(Flat.Price)).MeanAbsoluteError:N1} lakh off");

static Flat[] MakeFlats(int n)
{
    var r = new Random(1);
    return Enumerable.Range(0, n).Select(_ =>
    {
        string city = r.Next(3) switch { 0 => "Dhaka", 1 => "Khulna", _ => "Sylhet" };
        float size = r.Next(500, 2500), age = r.Next(0, 40);
        return new Flat { City = city, Size = size, Age = age, Price = size * (city == "Dhaka" ? 0.085f : 0.045f) * (1 - age * 0.01f) + r.Next(-6, 7) };
    }).ToArray();
}

class Flat { public string City { get; set; } = ""; public float Size { get; set; } public float Age { get; set; } public float Price { get; set; } }
class Count(Action one) : IMonitor
{
    public void ReportCompletedTrial(TrialResult result) => one();
    public void ReportBestTrial(TrialResult result) { }
    public void ReportFailTrial(TrialSettings settings, Exception? exception = null) { }
    public void ReportRunningTrial(TrialSettings setting) { }
}`,"Giving it bad data and much time. It finds the best way to learn nonsense.","খারাপ data আর অনেক সময় দেওয়া। বাজে জিনিস শেখার সেরা উপায় খুঁজে পায়।","Does AutoML replace you?","AutoML কি আপনার জায়গা নেয়?","No. Which question, which data, which mistake is expensive: this stays with you.","না। কোন প্রশ্ন, কোন data, কোন ভুল দামি: এগুলো আপনারই কাজ।",{"lang": "csharp", "note": ["In Visual Studio the same thing is called Model Builder: right click on the project > Add > Machine Learning Model.", "Visual Studio-তে একই জিনিসের নাম Model Builder: project-এ right click > Add > Machine Learning Model।"], "check": "from ml_lab import *\nml()"}],
["A Python model inside C# with ONNX · ONNX দিয়ে C#-এ Python-এর model","ONNX is a common file format for models. Your colleague learns in Python, you use it in .NET, without Python on the server.","ONNX হলো model-এর সাধারণ file format। সহকর্মী Python-এ শেখায়, আপনি .NET-এ ব্যবহার করেন, server-এ Python ছাড়াই।","A PDF: written in Word, read everywhere.","PDF-এর মতো: Word-এ লেখা, সবখানে পড়া যায়।",r`# === learn.py
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from skl2onnx import to_onnx

rng = np.random.default_rng(0)
X = np.column_stack([rng.integers(15, 120, 2000), rng.integers(0, 60, 2000), rng.integers(0, 6, 2000)]).astype(np.float32)
y = (rng.random(2000) < 1 / (1 + np.exp(-(1 + 0.04 * X[:, 0] - 0.05 * X[:, 1] - 0.7 * X[:, 2])))).astype(int)
model = make_pipeline(StandardScaler(), LogisticRegression()).fit(X, y)

onnx = to_onnx(model, X[:1], options={"zipmap": False})          # scaler and model in one file
open("loan.onnx", "wb").write(onnx.SerializeToString())
check = np.array([[80, 10, 0], [30, 45, 4]], dtype=np.float32)
print("Python says:", model.predict_proba(check)[:, 1].round(4))
// === Program.cs
using Microsoft.ML;
using Microsoft.ML.Data;

var ml = new MLContext();
Loan[] loans = [new() { X = [80, 10, 0] }, new() { X = [30, 45, 4] }];
var data = ml.Data.LoadFromEnumerable(loans);

var model = ml.Transforms.ApplyOnnxModel(outputColumnNames: ["label", "probabilities"], inputColumnNames: ["X"], modelFile: "loan.onnx").Fit(data);

foreach (var p in model.Transform(data).GetColumn<float[]>("probabilities"))
    Console.WriteLine($"C# says: {p[1]:0.0000}  -> {(p[1] >= 0.5 ? "pays back" : "ask a person")}");

class Loan { [VectorType(3)] public float[] X { get; set; } = []; }`,"Preparing the data differently on both sides. Put the scaler into the ONNX file as well.","দুই পাশে data আলাদাভাবে তৈরি। Scaler-ও ONNX file-এ রাখুন।","How do you know that both sides give the same?","দুই পাশে একই ফল আসে, কীভাবে জানবেন?","Write ten inputs with their answers in Python and compare in a C# test.","Python-এ দশটা input আর উত্তর লিখে C# test-এ মেলান।",{"lang": "csharp", "check": "from ml_lab import *\nml(before=lambda d: (__import__(\"shutil\").copy(d / \"learn.py\", \"/tmp/dotnet-lab/learn.py\"), print(\"$ python learn.py\"), print(subprocess.run([\"python3\", \"learn.py\"], cwd=d, env=env, capture_output=True, text=True).stdout.rstrip())))"}],
  ],
  job: [
["Loan project 1: the trainer · Loan project ১: trainer","A bank wants to know which loans may fail. The trainer checks the data, learns, chooses the limit by money, and replaces the live model only with a better one.","Bank জানতে চায় কোন loan ফেরত না-ও আসতে পারে। Trainer data যাচাই করে, শেখে, টাকা দেখে সীমা বাছে, আর ভালো হলে তবেই live model বদলায়।","A driving school with a strict examiner: whoever does not drive better than the old driver does not get his job.","কড়া পরীক্ষকের driving school: পুরোনো driver-এর চেয়ে ভালো না চালালে তার চাকরি পাওয়া যায় না।",r`// === Shared/Loan.cs
using Microsoft.ML.Data;

namespace LoanRisk;

/// <summary>One old loan. The API and the trainer use the same class, so the columns can never differ.</summary>
public class Loan
{
    [LoadColumn(0)] public string Work { get; set; } = "";          // job, shop or farm
    [LoadColumn(1)] public float Income { get; set; }               // thousand taka a month
    [LoadColumn(2)] public float Wants { get; set; }                // thousand taka
    [LoadColumn(3)] public float Months { get; set; }
    [LoadColumn(4)] public float OldDebt { get; set; }
    [LoadColumn(5)] public float LatePayments { get; set; }
    [LoadColumn(6)] public bool Failed { get; set; }                // the answer: was it not paid back?
}

public class Risk
{
    public float Probability { get; set; }
}

/// <summary>What the trainer writes beside the model. The API reads the limit and the normal values from it.</summary>
public record ModelCard(string Version, double Auc, double Cut, Dictionary<string, Spread> Normal);

/// <summary>How the values of one column are spread: borders of up to ten boxes, and the share of loans in each box.</summary>
public record Spread(float[] Borders, double[] Shares)
{
    public static double[] Count(IReadOnlyCollection<float> values, float[] borders)
    {
        var share = new double[borders.Length + 1];
        foreach (float v in values) share[borders.Count(b => v >= b)] += 1.0 / values.Count;
        return share;
    }
    public static Spread Of(float[] values)
    {
        float[] sorted = [.. values.Where(v => !float.IsNaN(v)).Order()];
        float[] borders = [.. Enumerable.Range(1, 9).Select(i => sorted[sorted.Length * i / 10]).Distinct()];     // Months has only 4 values
        return new(borders, Count(sorted, borders));
    }
    /// <summary>PSI: 0 is the same, above 0.2 the people asking are different from those in the training.</summary>
    public double Psi(IReadOnlyCollection<float> now) =>
        Math.Round(Count(now, Borders).Zip(Shares, (n, old) => (Math.Max(n, 0.001) - Math.Max(old, 0.001)) * Math.Log(Math.Max(n, 0.001) / Math.Max(old, 0.001))).Sum(), 2);
}

public static class Columns
{
    public static readonly string[] Numbers = [nameof(Loan.Income), nameof(Loan.Wants), nameof(Loan.Months), nameof(Loan.OldDebt), nameof(Loan.LatePayments)];
}
// === Trainer/DataCheck.cs
namespace LoanRisk;

public static class DataCheck
{
    public static List<string> Problems(IReadOnlyList<Loan> rows)
    {
        var found = new List<string>();
        if (rows.Count < 1000) found.Add($"only {rows.Count} rows");
        void Rule(string name, Func<Loan, bool> bad)
        {
            int n = rows.Count(bad);
            if (n > rows.Count * 0.01) found.Add($"{name}: {n} bad rows");       // a few are normal, 1% is an alarm
        }
        Rule("Income", l => l.Income is not (> 0 and < 5000));
        Rule("Wants", l => l.Wants is not (> 0 and < 100_000));
        Rule("Work", l => l.Work is not ("job" or "shop" or "farm"));
        double failed = rows.Count(l => l.Failed) / (double)Math.Max(1, rows.Count);
        if (failed is < 0.02 or > 0.5) found.Add($"{failed:P0} failed, that cannot be right");
        return found;
    }
}
// === Trainer/Program.cs
using System.Text.Json;
using LoanRisk;
using Microsoft.ML;
using Microsoft.ML.Data;

// dotnet run --project Trainer -- loans.csv models 1.0
string csv = args[0], folder = args[1], version = args[2];
var ml = new MLContext(seed: 1);

// 1. check the data
var data = ml.Data.LoadFromTextFile<Loan>(csv, new TextLoader.Options { HasHeader = true, Separators = [','], MissingRealsAsNaNs = true });
var rows = ml.Data.CreateEnumerable<Loan>(data, false).ToList();
var problems = DataCheck.Problems(rows);
if (problems.Count > 0) { Console.WriteLine("STOP: " + string.Join("; ", problems)); return 1; }
Console.WriteLine($"{rows.Count} loans, {rows.Count(l => l.Failed) / (double)rows.Count:P0} failed");

// 2. learn; the cut is chosen on one part and proved on another
var exam = ml.Data.TrainTestSplit(data, testFraction: 0.2);
var inner = ml.Data.TrainTestSplit(exam.TrainSet, testFraction: 0.25);
var steps = ml.Transforms.ReplaceMissingValues(nameof(Loan.Income))
    .Append(ml.Transforms.Categorical.OneHotEncoding("WorkCode", nameof(Loan.Work)))
    .Append(ml.Transforms.Concatenate("Features", ["WorkCode", .. Columns.Numbers]))
    .Append(ml.BinaryClassification.Trainers.FastTree(labelColumnName: nameof(Loan.Failed), numberOfTrees: 150, numberOfLeaves: 8, learningRate: 0.08));
var model = steps.Fit(inner.TrainSet);

double cut = Enumerable.Range(2, 60).Select(i => i / 100.0).MaxBy(c => Money(inner.TestSet, c));
double auc = ml.BinaryClassification.Evaluate(model.Transform(exam.TestSet), nameof(Loan.Failed)).AreaUnderRocCurve;
Console.WriteLine($"AUC {auc:N3}, say no from a risk of {cut:P0}");
Console.WriteLine($"Exam rows: give to all {Money(exam.TestSet, 2):N0} thousand taka, with the model {Money(exam.TestSet, cut):N0}");

// 3. only a better model may go live
string cardFile = Path.Combine(folder, "card.json");
if (File.Exists(cardFile))
{
    var live = ml.Model.Load(Path.Combine(folder, "loan.zip"), out _);
    double old = ml.BinaryClassification.Evaluate(live.Transform(exam.TestSet), nameof(Loan.Failed)).AreaUnderRocCurve;
    if (auc < old + 0.002) { Console.WriteLine($"REFUSED: the live model has {old:N3} on the same rows"); return 2; }
}
Directory.CreateDirectory(folder);
var normal = Columns.Numbers.ToDictionary(c => c, c => Spread.Of([.. exam.TrainSet.GetColumn<float>(c)]));       // for the drift alarm
File.WriteAllText(cardFile, JsonSerializer.Serialize(new ModelCard(version, auc, cut, normal)));
ml.Model.Save(model, data.Schema, Path.Combine(folder, "loan.tmp"));
File.Move(Path.Combine(folder, "loan.tmp"), Path.Combine(folder, "loan.zip"), overwrite: true);       // in one step
Console.WriteLine($"Version {version} is live");
return 0;

// a good loan earns 12% of the sum, a failed one loses 60%
double Money(IDataView part, double limit)
{
    var scored = model.Transform(part);
    return scored.GetColumn<float>("Probability").Zip(scored.GetColumn<bool>(nameof(Loan.Failed)), scored.GetColumn<float>(nameof(Loan.Wants)))
        .Where(x => x.First < limit).Sum(x => x.Second ? -0.6 * x.Third : 0.12 * x.Third);
}`,"Taking 50% as the limit. A failed loan costs five times what a good one earns.","50% কে সীমা ধরা। ব্যর্থ loan-এর ক্ষতি ভালো loan-এর আয়ের পাঁচ গুণ।","Why is the limit chosen on other rows than the final exam?","সীমা শেষ পরীক্ষার row-তে না বেছে অন্য row-তে কেন?","Otherwise the exam would be a little too easy: you would have looked at the answers.","না হলে পরীক্ষা একটু বেশি সহজ হতো: উত্তর দেখে ফেলতেন।",{"lang": "csharp", "note": ["The loans are made up by a small script. Real ones are secret and never go into Git.", "Loan-গুলো ছোট script-এ বানানো। আসলগুলো গোপন, কখনো Git-এ যায় না।"], "check": "from ml_lab import *\nrisk_train()"}],
["Loan project 2: the API · Loan project ২: API","The API answers yes, no or 'a person decides', says what would help, and notices when the customers change.","API বলে হ্যাঁ, না, বা 'মানুষ ঠিক করবে', কী করলে ভালো হয় জানায়, আর customer বদলালে টের পায়।","A good officer does not only say no. He says: with a smaller sum it would work.","ভালো অফিসার শুধু না বলেন না। বলেন: কম টাকা হলে হতো।",r`// === Api/Program.cs
using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using LoanRisk;
using Microsoft.Extensions.ML;

var builder = WebApplication.CreateBuilder(args);
string folder = builder.Configuration["Models"] ?? "models";
builder.Services.AddPredictionEnginePool<Loan, Risk>()
    .FromFile(Path.Combine(folder, "loan.zip"), watchForChanges: true);        // a new file is taken over by itself
builder.Services.AddSingleton(new Memory(Path.Combine(folder, "card.json")));
builder.Services.AddValidation();
builder.Services.AddProblemDetails();
var app = builder.Build();

app.MapPost("/score", (Request q, PredictionEnginePool<Loan, Risk> pool, Memory memory, ILogger<Program> log) =>
{
    var loan = new Loan { Work = q.Work, Income = q.Income, Wants = q.Wants, Months = q.Months, OldDebt = q.OldDebt, LatePayments = q.LatePayments };
    var card = memory.Card();
    float risk = pool.Predict(loan).Probability;
    string answer = risk < card.Cut * 0.8 ? "yes" : risk < card.Cut * 1.5 ? "a person decides" : "no";

    // the reason: which one change would lower the risk most?
    var better = new (string Text, Action<Loan> Change)[]
    {
        ("smaller sum", l => l.Wants *= 0.6f), ("no late payments", l => l.LatePayments = 0), ("less old debt", l => l.OldDebt *= 0.3f),
    }.Select(c =>
    {
        var copy = new Loan { Work = loan.Work, Income = loan.Income, Wants = loan.Wants, Months = loan.Months, OldDebt = loan.OldDebt, LatePayments = loan.LatePayments };
        c.Change(copy);
        return (c.Text, Risk: pool.Predict(copy).Probability);
    }).MinBy(x => x.Risk);

    memory.Add(loan);
    log.LogInformation("score {Risk:N3} {Answer} model {Version}", risk, answer, card.Version);      // no names in the log
    return new Reply(answer, Math.Round(risk, 3), answer == "yes" ? null : $"{better.Text}: risk {better.Risk:P0}", card.Version);
});

app.MapGet("/drift", (Memory memory) => memory.Drift());
app.MapGet("/health", (Memory memory) => new { ok = true, model = memory.Card().Version });
app.Run();

public record Request([AllowedValues("job", "shop", "farm")] string Work, [Range(1, 5000)] float Income, [Range(1, 100_000)] float Wants,
    [Range(3, 120)] float Months, [Range(0, 100_000)] float OldDebt, [Range(0, 100)] float LatePayments);
public record Reply(string Answer, double Risk, string? WhatWouldHelp, string Model);

/// <summary>Keeps the last 1000 questions and compares them with the training data.</summary>
class Memory(string cardFile)
{
    readonly Queue<Loan> last = new();
    public ModelCard Card() => JsonSerializer.Deserialize<ModelCard>(File.ReadAllText(cardFile))!;
    public void Add(Loan l) { lock (last) { last.Enqueue(l); if (last.Count > 1000) last.Dequeue(); } }

    public object Drift()
    {
        Loan[] now; lock (last) now = [.. last];
        if (now.Length < 100) return new { questions = now.Length, state = "too few to say" };
        var psi = Card().Normal.ToDictionary(n => n.Key, n => n.Value.Psi([.. now.Select(l => Value(l, n.Key))]));
        return new { questions = now.Length, state = psi.Values.Max() > 0.2 ? "ALARM: train again" : "ok", psi };
    }
    static float Value(Loan l, string column) => column switch
    {
        nameof(Loan.Income) => l.Income, nameof(Loan.Wants) => l.Wants, nameof(Loan.Months) => l.Months, nameof(Loan.OldDebt) => l.OldDebt, _ => l.LatePayments,
    };
}

public partial class Program;`,"One PredictionEngine for all requests. It is not safe for several threads and mixes people up.","সব request-এর জন্য এক PredictionEngine। কয়েক thread-এ নিরাপদ নয়, মানুষ গুলিয়ে ফেলে।","What happens to the API when the trainer writes a new model?","Trainer নতুন model লিখলে API-র কী হয়?","It takes the new file by itself, without a restart.","Restart ছাড়াই নিজে নতুন file নেয়।",{"lang": "csharp", "check": "from ml_lab import *\nrisk_api(\"curl -s localhost:5000/score -H \\\"$J\\\" -d '{\\\"work\\\":\\\"job\\\",\\\"income\\\":60,\\\"wants\\\":200,\\\"months\\\":24,\\\"oldDebt\\\":20,\\\"latePayments\\\":0}'\", \"curl -s localhost:5000/score -H \\\"$J\\\" -d '{\\\"work\\\":\\\"shop\\\",\\\"income\\\":30,\\\"wants\\\":400,\\\"months\\\":12,\\\"oldDebt\\\":90,\\\"latePayments\\\":4}'\", \"curl -s localhost:5000/score -H \\\"$J\\\" -d '{\\\"work\\\":\\\"pirate\\\",\\\"income\\\":-5,\\\"wants\\\":200,\\\"months\\\":24,\\\"oldDebt\\\":0,\\\"latePayments\\\":0}' #! curl -s localhost:5000/score -H \\\"$J\\\" -d '{\\\"work\\\":\\\"pirate\\\",\\\"income\\\":-5,\\\"wants\\\":200,\\\"months\\\":24,\\\"oldDebt\\\":0,\\\"latePayments\\\":0}' | grep -o '\\\"errors.*}' | sed 's/,\\\"traceId.*//'\", \"300 questions like in the training, then curl -s localhost:5000/drift #! python3 $RISK/make_data.py 300 9 | tail -n +2 | awk -F, '$2!=\\\"\\\"{print \\\"{\\\\\\\"work\\\\\\\":\\\\\\\"\\\"$1\\\"\\\\\\\",\\\\\\\"income\\\\\\\":\\\"$2\\\",\\\\\\\"wants\\\\\\\":\\\"$3\\\",\\\\\\\"months\\\\\\\":\\\"$4\\\",\\\\\\\"oldDebt\\\\\\\":\\\"$5\\\",\\\\\\\"latePayments\\\\\\\":\\\"$6\\\"}\\\"}' | xargs -P 8 -d '\\\\n' -I{} curl -s -o /dev/null localhost:5000/score -H \\\"$J\\\" -d '{}'; curl -s localhost:5000/drift\", \"1000 questions from people with double income, then /drift #! python3 $RISK/make_data.py 1000 7 | tail -n +2 | awk -F, '$2!=\\\"\\\"{print \\\"{\\\\\\\"work\\\\\\\":\\\\\\\"\\\"$1\\\"\\\\\\\",\\\\\\\"income\\\\\\\":\\\"$2*2\\\",\\\\\\\"wants\\\\\\\":\\\"$3\\\",\\\\\\\"months\\\\\\\":\\\"$4\\\",\\\\\\\"oldDebt\\\\\\\":\\\"$5\\\",\\\\\\\"latePayments\\\\\\\":\\\"$6\\\"}\\\"}' | xargs -P 8 -d '\\\\n' -I{} curl -s -o /dev/null localhost:5000/score -H \\\"$J\\\" -d '{}'; curl -s localhost:5000/drift\")"}],
["Loan project 3: tests for data, model and API · Loan project ৩: data, model ও API-র test","Three kinds of tests: is the data check awake, does the model have common sense, does the API behave?","তিন ধরনের test: data যাচাই জেগে আছে কি, model-এর সাধারণ বুদ্ধি আছে কি, API ঠিক আচরণ করে কি?","A new cook is tested as well: does he smell bad fish, does he know that salt is salty, does he serve in time?","নতুন রাঁধুনিরও পরীক্ষা হয়: পচা মাছের গন্ধ পায়, লবণ নোনতা জানে, সময়ে দেয়?",r`// === Tests/LoanTests.cs
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using LoanRisk;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.ML;
using Microsoft.AspNetCore.Hosting;
using Xunit;

public class DataTests
{
    static List<Loan> Good() => [.. Enumerable.Range(0, 2000).Select(i => new Loan { Work = "job", Income = 40, Wants = 200, Months = 12, Failed = i % 5 == 0 })];

    [Fact] public void Good_data_passes() => Assert.Empty(DataCheck.Problems(Good()));

    [Fact] public void Income_in_taka_and_not_in_thousands_is_noticed()
    {
        var rows = Good();
        foreach (var l in rows.Take(100)) l.Income = 40_000;
        Assert.Contains("Income: 100 bad rows", DataCheck.Problems(rows));
    }

    [Fact] public void A_file_without_failures_is_noticed()
    {
        var rows = Good();
        rows.ForEach(l => l.Failed = false);
        Assert.Contains(DataCheck.Problems(rows), p => p.Contains("cannot be right"));
    }
}

/// <summary>What everybody at the bank knows must also hold for the model. MODELS is the folder with the live model.</summary>
public class ModelTests
{
    static readonly string folder = Environment.GetEnvironmentVariable("MODELS")!;
    static float Risk(Action<Loan> change)
    {
        var ml = new MLContext();
        var engine = ml.Model.CreatePredictionEngine<Loan, Risk>(ml.Model.Load(Path.Combine(folder, "loan.zip"), out _));
        var l = new Loan { Work = "job", Income = 50, Wants = 300, Months = 24, OldDebt = 50, LatePayments = 1 };
        change(l);
        return engine.Predict(l).Probability;
    }

    [Fact] public void Late_payments_raise_the_risk() => Assert.True(Risk(l => l.LatePayments = 6) > Risk(l => l.LatePayments = 0) + 0.1);
    [Fact] public void More_income_lowers_the_risk() => Assert.True(Risk(l => l.Income = 150) < Risk(l => l.Income = 25));
    [Fact] public void An_unknown_income_does_not_crash() => Assert.InRange(Risk(l => l.Income = float.NaN), 0, 1);
}

public class ApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    readonly HttpClient web = factory.WithWebHostBuilder(b => b.UseSetting("Models", Environment.GetEnvironmentVariable("MODELS"))).CreateClient();
    static object Ask(string work = "job", float income = 60, float late = 0) => new { work, income, wants = 100, months = 24, oldDebt = 0, latePayments = late };

    [Fact] public async Task A_careful_customer_gets_a_yes()
    {
        var r = await web.PostAsJsonAsync("/score", Ask());
        Assert.Equal("yes", (await r.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("answer").GetString());
    }

    [Fact] public async Task Wrong_input_is_refused() =>
        Assert.Equal(HttpStatusCode.BadRequest, (await web.PostAsJsonAsync("/score", Ask(work: "pirate", income: -5))).StatusCode);

    [Fact] public async Task Two_hundred_at_once()
    {
        var all = await Task.WhenAll(Enumerable.Range(0, 200).Select(_ => web.PostAsJsonAsync("/score", Ask(late: 9))));
        Assert.All(all, r => Assert.Equal(HttpStatusCode.OK, r.StatusCode));
        var answers = await Task.WhenAll(all.Select(r => r.Content.ReadAsStringAsync()));
        Assert.Single(answers.Distinct());                      // the pool never mixes two people
    }
}`,"Testing for an exact risk of 0.183. After each training this test is red.","ঠিক 0.183 ঝুঁকি test করা। প্রতি training-এর পরে এই test লাল।","What do you test in a model then?","তাহলে model-এ কী test করবেন?","Directions: more late payments must mean more risk.","দিক: বেশি দেরি মানে বেশি ঝুঁকি হতেই হবে।",{"lang": "csharp", "check": "from ml_lab import *\nrisk_tests()"}],
["Interview practice · Interview অনুশীলন","They ask less about formulas and more about decisions: why this learner, this limit, this check?","সূত্র কম, সিদ্ধান্ত বেশি জিজ্ঞেস করে: এই learner, এই সীমা, এই যাচাই কেন?","Nobody asks a baker for the chemistry of yeast. They ask why his bread is good each day.","রুটিওয়ালাকে কেউ yeast-এর রসায়ন জিজ্ঞেস করে না। জিজ্ঞেস করে রুটি রোজ ভালো হয় কেন।",r`Why ML.NET and not Python?
   Our app is .NET, the data is a table. One language, one release, no second server.
IDataView or a List?
   IDataView reads row by row, only when needed. A list holds all in memory.
PredictionEngine in a web app?
   Never a shared one: it is not safe for threads. PredictionEnginePool, or Transform for many rows.
FastTree, SDCA, LBFGS: when?
   Tables with bends: trees. Very many text columns or a straight relation: the linear ones.
   Then measure, never believe.
The model is 95% right. Are you happy?
   First question: how often is the answer yes? With 5% fraud "always no" is 95% right as well.
How do you choose the limit?
   By money: what does a false yes cost, what a false no?
How do you know that the model has become old?
   Input drift (PSI) at once, real results after some months.
A customer asks why he was refused.
   Feature contributions for the reason, "what if" for the advice. And a person can change the decision.
Is it fair?
   Compare the errors for each group. Leave out columns that stand for religion, sex or origin,
   also hidden ones such as the address.`,"Saying that ML solves everything. The strongest sentence is: here a simple rule was enough.","ML সব সমাধান করে বলা। সবচেয়ে শক্ত বাক্য: এখানে সহজ নিয়মই যথেষ্ট ছিল।","What do you show from your project?","Project থেকে কী দেখাবেন?","The three gates of the trainer, and the money with and without the model.","Trainer-এর তিন দরজা, আর model-সহ ও ছাড়া টাকার হিসাব।",{"lang": "text"}],
  ],
};
