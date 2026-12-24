using Coaching.Core;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;

namespace Coaching.Web;

public record PhoneLogin(string Email, string Password);

public static class PhoneApi                                             // JSON for the phone app of the teachers
{
    public static void MapPhoneApi(this WebApplication app)
    {
        app.MapPost("/api/login", async (PhoneLogin body, SignInManager<IdentityUser> signIn) =>
        {
            signIn.AuthenticationScheme = IdentityConstants.BearerScheme;         // a token in place of a cookie
            var result = await signIn.PasswordSignInAsync(body.Email, body.Password, false, lockoutOnFailure: true);
            return result.Succeeded ? Results.Empty : Results.Unauthorized();     // Identity has already written the token
        }).AllowAnonymous().RequireRateLimiting("login");

        var api = app.MapGroup("/api").RequireAuthorization(new AuthorizeAttribute { AuthenticationSchemes = IdentityConstants.BearerScheme });
        api.MapGet("/students/{id:int}", async (int id, IStudents students, CoachingService service, CancellationToken stop) =>
            await students.FeeAsync(id, stop) is { } f ? Results.Ok(new { f.Id, f.Name, f.Batch, due = f.Due(service.Today) }) : Results.NotFound());
        api.MapGet("/dues", (CoachingService service, CancellationToken stop) => service.DuesAsync(stop));
    }
}
