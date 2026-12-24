using Coaching.Core;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Coaching.Infrastructure;

public class CoachingDb(DbContextOptions<CoachingDb> options) : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Batch> Batches => Set<Batch>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);                                          // the login tables. Forget this line and Identity breaks
        b.Entity<Student>().Property(s => s.Name).HasMaxLength(80);
        b.Entity<Student>().HasOne(s => s.Batch).WithMany().OnDelete(DeleteBehavior.Restrict);
        b.Entity<Student>().HasMany(s => s.Payments).WithOne().HasForeignKey(p => p.StudentId).OnDelete(DeleteBehavior.Restrict);
        b.Entity<Payment>().HasIndex(p => p.FormId).IsUnique();           // the last guard against paying twice
        b.Entity<Batch>().HasData(
            new Batch { Id = 1, Name = "SSC Math", MonthlyFee = 1000, Seats = 30 },
            new Batch { Id = 2, Name = "HSC Physics", MonthlyFee = 1500, Seats = 2 });
        // SQLite cannot add up decimals, so it gets a double. On SQL Server write HasPrecision(10, 2) instead
        b.Entity<Payment>().Property(p => p.Amount).HasConversion<double>();
        b.Entity<Batch>().Property(x => x.MonthlyFee).HasConversion<double>();
    }
}
