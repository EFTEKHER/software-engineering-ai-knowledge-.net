using System.ComponentModel.DataAnnotations;
using Coaching.Core;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Coaching.Web.Controllers;

public class AdmitForm
{
    [Required, StringLength(80)] public string Name { get; set; } = "";
    [Required, Display(Name = "Guardian phone"), RegularExpression(@"^01\d{9}$", ErrorMessage = "Like 01711000000")] public string Phone { get; set; } = "";
    [Range(1, int.MaxValue, ErrorMessage = "Choose a batch")] public int BatchId { get; set; }
}
public record ListPage(List<StudentFee> Items, int Total, int Page, string? Word, DateOnly Today) { public int Last => Math.Max(1, (Total + 9) / 10); }

public class StudentsController(IStudents students, CoachingService service, IExcel excel) : Controller
{
    public async Task<IActionResult> Index(string? word, CancellationToken stop, int page = 1)
    {
        page = Math.Max(1, page);
        var (items, total) = await students.SearchAsync(word, page, 10, stop);
        return View(new ListPage(items, total, page, word, service.Today));
    }

    [HttpGet] public async Task<IActionResult> Admit(CancellationToken stop) { ViewBag.Batches = await students.BatchesAsync(stop); return View(new AdmitForm()); }
    [HttpPost] public async Task<IActionResult> Admit(AdmitForm form, CancellationToken stop)
    {
        if (!ModelState.IsValid) { ViewBag.Batches = await students.BatchesAsync(stop); return View(form); }
        int id = await service.AdmitAsync(new(form.Name, form.Phone, form.BatchId), stop);
        TempData["ok"] = form.Name + " is admitted";
        return RedirectToAction("Fee", new { id });
    }

    [HttpGet] public async Task<IActionResult> Fee(int id, CancellationToken stop)
    {
        ViewBag.Today = service.Today;
        return await students.FeeAsync(id, stop) is { } fee ? View(fee) : NotFound();
    }
    [HttpPost] public async Task<IActionResult> Fee(int id, decimal amount, Guid formId, CancellationToken stop)
    {
        decimal due = await service.TakeFeeAsync(id, amount, formId, User.Identity!.Name!, stop);
        TempData["ok"] = $"{amount:0} taka received. Due now: {due:0}";
        return RedirectToAction("Fee", new { id });                       // after a POST always go to a GET
    }

    [Authorize("Office")] public async Task<IActionResult> Dues(CancellationToken stop) => View(await service.DuesAsync(stop));
    [Authorize("Office")] public async Task<IActionResult> DuesExcel(CancellationToken stop) =>
        File(excel.Table("Dues", await service.DuesAsync(stop)), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"dues-{service.Today:yyyy-MM}.xlsx");
}
