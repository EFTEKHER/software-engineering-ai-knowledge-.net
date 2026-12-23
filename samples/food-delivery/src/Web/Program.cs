using Food.Web;
using Food.Web.Components;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorComponents().AddInteractiveServerComponents();
builder.Services.AddHttpClient<Api>(c => c.BaseAddress = new(builder.Configuration["Gateway"]!));
builder.Services.AddScoped<Session>();                                 // one for each open tab
var app = builder.Build();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();
app.Run();
