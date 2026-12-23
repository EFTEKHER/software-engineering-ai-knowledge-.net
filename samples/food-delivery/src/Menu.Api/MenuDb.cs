using Microsoft.EntityFrameworkCore;

namespace Food.Menu;

public class Dish { public int Id { get; set; } public required string Name { get; set; } public decimal Price { get; set; } public bool Available { get; set; } = true; }

public class MenuDb(DbContextOptions<MenuDb> o) : DbContext(o)
{
    public DbSet<Dish> Dishes => Set<Dish>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Dish>().Property(x => x.Price).HasPrecision(10, 2);
        b.Entity<Dish>().HasData(
            new Dish { Id = 1, Name = "Kacchi Biryani", Price = 350 }, new Dish { Id = 2, Name = "Beef Tehari", Price = 220 },
            new Dish { Id = 3, Name = "Borhani", Price = 60 }, new Dish { Id = 4, Name = "Wedding box for 20", Price = 7000 });
    }
}
