using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Food.Shared;
using Food.Users;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args).AddDefaults("users").AddDatabase<UsersDb>();
builder.Services.AddValidation();                                       // .NET 10: checks [Required], [EmailAddress] ... by itself
builder.Services.AddSingleton<PasswordHasher<User>>();
builder.Services.AddSingleton<Tokens>();
var app = builder.Build().UseDefaults();
await app.Migrate<UsersDb>();
await Seed.Kitchen(app);

app.MapPost("/register", async (Register r, UsersDb db, PasswordHasher<User> hasher, Tokens tokens) =>
{
    string email = r.Email.Trim().ToLowerInvariant();
    if (await db.Users.AnyAsync(u => u.Email == email)) throw new RuleException("This email has an account");
    var user = new User { Email = email, Role = "customer" };
    user.PasswordHash = hasher.HashPassword(user, r.Password);          // never save the password itself
    db.Add(user);
    await db.SaveChangesAsync();
    return TypedResults.Ok(tokens.For(user));
});

app.MapPost("/login", async Task<IResult> (Login l, UsersDb db, PasswordHasher<User> hasher, Tokens tokens) =>
{
    var user = await db.Users.SingleOrDefaultAsync(u => u.Email == l.Email.Trim().ToLowerInvariant());
    bool ok = user is not null && hasher.VerifyHashedPassword(user, user.PasswordHash, l.Password) != PasswordVerificationResult.Failed;
    return ok ? TypedResults.Ok(tokens.For(user!)) : TypedResults.Problem("Wrong email or password", statusCode: 401);     // do not say which one
});
app.Run();

public record Register([Required, EmailAddress] string Email, [Required, MinLength(8)] string Password);
public record Login([Required] string Email, [Required] string Password);
public record Token(string AccessToken, string Role);

namespace Food.Users
{
    public class User { public Guid Id { get; init; } = Guid.CreateVersion7(); public required string Email { get; init; } public string PasswordHash { get; set; } = ""; public required string Role { get; init; } }

    public class UsersDb(DbContextOptions<UsersDb> o) : DbContext(o)
    {
        public DbSet<User> Users => Set<User>();
        protected override void OnModelCreating(ModelBuilder b) => b.Entity<User>().HasIndex(x => x.Email).IsUnique();
    }

    public class Tokens(IConfiguration config)
    {
        public Token For(User u) => new(new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = "food", Audience = "food", Expires = DateTime.UtcNow.AddHours(1),
            SigningCredentials = new(Defaults.Key(config), SecurityAlgorithms.HmacSha256),
            Subject = new ClaimsIdentity([new("sub", u.Id.ToString()), new("role", u.Role)])
        }), u.Role);
    }

    static class Seed
    {
        public static async Task Kitchen(WebApplication app)            // the first staff user comes from settings, not from the public form
        {
            if (app.Configuration["KitchenPassword"] is not { Length: >= 8 } password) return;
            await using var scope = app.Services.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<UsersDb>();
            if (await db.Users.AnyAsync(u => u.Role == "kitchen")) return;
            var user = new User { Email = "kitchen@food.local", Role = "kitchen" };
            user.PasswordHash = scope.ServiceProvider.GetRequiredService<PasswordHasher<User>>().HashPassword(user, password);
            db.Add(user); await db.SaveChangesAsync();
        }
    }
}
