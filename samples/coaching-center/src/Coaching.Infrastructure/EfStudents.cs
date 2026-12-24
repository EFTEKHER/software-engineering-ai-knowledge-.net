using System.Linq.Expressions;
using Coaching.Core;
using Microsoft.EntityFrameworkCore;

namespace Coaching.Infrastructure;

public class EfStudents(CoachingDb db) : IStudents
{
    public Task<List<Batch>> BatchesAsync(CancellationToken stop) => db.Batches.AsNoTracking().OrderBy(b => b.Name).ToListAsync(stop);
    public Task<int> CountInBatchAsync(int batchId, CancellationToken stop) => db.Students.CountAsync(s => s.BatchId == batchId, stop);

    public async Task<(List<StudentFee> Items, int Total)> SearchAsync(string? word, int page, int size, CancellationToken stop)
    {
        var q = db.Students.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(word)) q = q.Where(s => s.Name.Contains(word) || s.GuardianPhone.Contains(word));
        int total = await q.CountAsync(stop);
        return (await q.OrderBy(s => s.Name).ThenBy(s => s.Id).Skip((page - 1) * size).Take(size).Select(ToFee).ToListAsync(stop), total);
    }
    public Task<List<StudentFee>> AllFeesAsync(CancellationToken stop) => db.Students.AsNoTracking().Select(ToFee).ToListAsync(stop);
    public Task<StudentFee?> FeeAsync(int id, CancellationToken stop) => db.Students.AsNoTracking().Where(s => s.Id == id).Select(ToFee).SingleOrDefaultAsync(stop);
    public Task<bool> FormUsedAsync(Guid formId, CancellationToken stop) => db.Payments.AnyAsync(p => p.FormId == formId, stop);
    public void Add(Student student) => db.Students.Add(student);
    public void Add(Payment payment) => db.Payments.Add(payment);
    public Task SaveAsync(CancellationToken stop) => db.SaveChangesAsync(stop);

    // One place that turns a row into a StudentFee. The database makes the sum
    static readonly Expression<Func<Student, StudentFee>> ToFee = s =>
        new StudentFee(s.Id, s.Name, s.GuardianPhone, s.Batch!.Name, s.Batch.MonthlyFee, s.Joined, (decimal)s.Payments.Sum(p => (double)p.Amount));
}
