using Coaching.Core;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.EntityFrameworkCore;
using Coaching.Infrastructure;

namespace Coaching.Web;

// A broken rule becomes a red message on the page the user came from. No try/catch in the controllers
public class RuleFilter(ITempDataDictionaryFactory tempData) : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        if (context.Exception is not RuleBroken e) return;
        tempData.GetTempData(context.HttpContext)["error"] = e.Message;
        context.Result = new RedirectResult(context.HttpContext.Request.Path);          // the same address with GET
        context.ExceptionHandled = true;
    }
}

public static class FirstData                                            // tables, roles and the first admin
{
    public static async Task AddAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<CoachingDb>().Database.EnsureCreatedAsync();       // when it is live: migrations
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        if (await roles.RoleExistsAsync("Admin") || app.Configuration["FirstPassword"] is not { Length: > 0 } password) return;
        foreach (string role in new[] { "Admin", "Teacher" })
        {
            await roles.CreateAsync(new(role));
            var user = new IdentityUser { UserName = role.ToLower() + "@coaching.com", Email = role.ToLower() + "@coaching.com" };
            var made = await users.CreateAsync(user, password);
            if (!made.Succeeded) throw new InvalidOperationException(string.Join(" ", made.Errors.Select(e => e.Description)));
            await users.AddToRoleAsync(user, role);
        }
    }
}
