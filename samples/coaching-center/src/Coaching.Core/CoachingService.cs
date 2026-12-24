namespace Coaching.Core;

public record NewStudent(string Name, string Phone, int BatchId);
public record DueRow(string Name, string Batch, string Phone, decimal Due);

public class CoachingService(IStudents students, ISms sms, TimeProvider clock)
{
    public DateOnly Today => DateOnly.FromDateTime(clock.GetLocalNow().DateTime);

    public async Task<int> AdmitAsync(NewStudent form, CancellationToken stop)
    {
        var batch = (await students.BatchesAsync(stop)).Find(b => b.Id == form.BatchId) ?? throw new RuleBroken("Choose a batch");
        var student = new Student(form.Name, form.Phone, batch, await students.CountInBatchAsync(batch.Id, stop), Today);
        students.Add(student);
        await students.SaveAsync(stop);
        return student.Id;
    }

    // Gives back what is still due
    public async Task<decimal> TakeFeeAsync(int studentId, decimal amount, Guid formId, string takenBy, CancellationToken stop)
    {
        var fee = await students.FeeAsync(studentId, stop) ?? throw new RuleBroken("No such student");
        decimal due = fee.Due(Today);
        if (await students.FormUsedAsync(formId, stop)) return due;                         // a double click: already done
        if (amount <= 0) throw new RuleBroken("The amount must be more than 0");
        if (amount > due) throw new RuleBroken($"The due is only {due:0}");

        students.Add(new Payment { StudentId = studentId, Amount = amount, FormId = formId, TakenBy = takenBy, At = clock.GetUtcNow().UtcDateTime });
        await students.SaveAsync(stop);
        await sms.SendAsync(fee.Phone, $"{fee.Name}: {amount:0} taka received. Due: {due - amount:0}", stop);
        return due - amount;
    }

    public async Task<List<DueRow>> DuesAsync(CancellationToken stop) =>
        [.. (await students.AllFeesAsync(stop)).Select(f => new DueRow(f.Name, f.Batch, f.Phone, f.Due(Today))).Where(d => d.Due > 0).OrderByDescending(d => d.Due)];
}
