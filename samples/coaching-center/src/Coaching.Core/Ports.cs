namespace Coaching.Core;

// What the Core NEEDS from the outside. The outside (Infrastructure) keeps these promises
public interface IStudents
{
    Task<List<Batch>> BatchesAsync(CancellationToken stop);
    Task<int> CountInBatchAsync(int batchId, CancellationToken stop);
    Task<(List<StudentFee> Items, int Total)> SearchAsync(string? word, int page, int size, CancellationToken stop);
    Task<List<StudentFee>> AllFeesAsync(CancellationToken stop);
    Task<StudentFee?> FeeAsync(int id, CancellationToken stop);
    Task<bool> FormUsedAsync(Guid formId, CancellationToken stop);
    void Add(Student student);
    void Add(Payment payment);
    Task SaveAsync(CancellationToken stop);
}
public interface ISms { Task SendAsync(string phone, string text, CancellationToken stop); }
public interface IExcel { byte[] Table<T>(string title, IEnumerable<T> rows); }
