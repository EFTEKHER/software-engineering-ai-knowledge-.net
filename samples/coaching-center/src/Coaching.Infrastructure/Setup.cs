using ClosedXML.Excel;
using Coaching.Core;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Coaching.Infrastructure;

public static class Setup
{
    // Program.cs calls this one line and does not know which classes are inside
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<CoachingDb>(o => o.UseSqlite(config.GetConnectionString("Db") ?? "Data Source=coaching.db"));
        services.AddScoped<IStudents, EfStudents>();
        services.AddScoped<ISms, LogSms>();
        services.AddSingleton<IExcel, ClosedXmlExcel>();
        return services;
    }
}
public class LogSms(ILogger<LogSms> log) : ISms                           // later: a class that calls the SMS company
{
    public Task SendAsync(string phone, string text, CancellationToken stop)
    {
        log.LogInformation("SMS to {Phone}: {Text}", phone[..5] + "****" + phone[^2..], text);
        return Task.CompletedTask;
    }
}
public class ClosedXmlExcel : IExcel
{
    public byte[] Table<T>(string title, IEnumerable<T> rows)
    {
        using var book = new XLWorkbook();
        var sheet = book.AddWorksheet(title);
        sheet.Cell(1, 1).InsertTable(rows);
        sheet.Columns().AdjustToContents();
        using var stream = new MemoryStream();
        book.SaveAs(stream);
        return stream.ToArray();
    }
}
