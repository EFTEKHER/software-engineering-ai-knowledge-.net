using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Coaching.Web.Controllers;

[AllowAnonymous]
public class AccountController(SignInManager<IdentityUser> signIn) : Controller
{
    [HttpGet] public IActionResult Login(string? returnUrl) => View((object?)returnUrl);

    [HttpPost, EnableRateLimiting("login")]
    public async Task<IActionResult> Login(string email, string password, string? returnUrl)
    {
        var result = await signIn.PasswordSignInAsync(email ?? "", password ?? "", isPersistent: false, lockoutOnFailure: true);
        if (result.Succeeded) return LocalRedirect(Url.IsLocalUrl(returnUrl) ? returnUrl! : "/");
        TempData["error"] = result.IsLockedOut ? "Too many tries. Wait 5 minutes." : "Wrong email or password";
        return RedirectToAction("Login", new { returnUrl });
    }
    [HttpPost] public async Task<IActionResult> Logout() { await signIn.SignOutAsync(); return RedirectToAction("Login"); }
    public IActionResult Denied() { Response.StatusCode = 403; return View("Message", "Only the office may open this page"); }
    public IActionResult Error() => View("Message", "Something went wrong. Please try again.");
}
