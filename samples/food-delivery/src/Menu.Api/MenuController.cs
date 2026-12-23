using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using System.ComponentModel.DataAnnotations;

namespace Food.Menu;

public record DishView(int Id, string Name, decimal Price);
public record NewPrice([Range(1, 100_000)] decimal Price);

[ApiController, Route("")]
public class MenuController(MenuDb db, HybridCache cache) : ControllerBase       // this service uses controllers, the others use minimal APIs
{
    [HttpGet]
    public async Task<List<DishView>> All(CancellationToken stop) =>
        await cache.GetOrCreateAsync("all", async ct =>                          // 1,000 people at once = only one database question
            await db.Dishes.Where(d => d.Available).OrderBy(d => d.Id).Select(d => new DishView(d.Id, d.Name, d.Price)).ToListAsync(ct),
            new() { Expiration = TimeSpan.FromMinutes(5), LocalCacheExpiration = TimeSpan.FromSeconds(10) }, ["menu"], stop);

    [HttpPut("{id:int}/price"), Authorize("kitchen")]
    public async Task<IActionResult> ChangePrice(int id, NewPrice body, CancellationToken stop)
    {
        int changed = await db.Dishes.Where(d => d.Id == id).ExecuteUpdateAsync(s => s.SetProperty(d => d.Price, body.Price), stop);
        if (changed == 0) return NotFound();
        await cache.RemoveByTagAsync("menu", stop);                              // the next reader gets the new price
        return NoContent();
    }
}
