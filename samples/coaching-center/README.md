# Coaching Center

A small but complete ASP.NET Core 10 project: students, monthly fees, dues, Excel, login with roles, and an API for a phone app.

```
src/Coaching.Core             rules and interfaces, no packages
src/Coaching.Infrastructure   EF Core, Identity tables, Excel, SMS
src/Coaching.Web              MVC pages, phone API, login, Serilog
tests/Coaching.Tests          rules without a database, and the whole app
```

Run it: `FirstPassword=choose-one-123 dotnet run --project src/Coaching.Web`, then log in as `admin@coaching.com` or `teacher@coaching.com`.
Test it: `dotnet test`. With Docker: write `FIRST_PASSWORD=...` in `.env`, then `docker compose up --build`.

It uses SQLite so it runs anywhere. For SQL Server change `UseSqlite` to `UseSqlServer`, take out the two `HasConversion<double>()` lines and use migrations in place of `EnsureCreated`.
