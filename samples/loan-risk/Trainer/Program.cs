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
}
