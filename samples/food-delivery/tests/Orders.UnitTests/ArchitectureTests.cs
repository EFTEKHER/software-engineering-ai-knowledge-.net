using System.Reflection;
using Food.Orders.Domain;

public class ArchitectureTests
{
    [Fact]
    public void The_domain_uses_only_dotnet_itself()
    {
        var others = typeof(Order).Assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => !n.StartsWith("System") && n != "netstandard" && n != "mscorlib");
        Assert.Empty(others);                        // somebody adds EF Core to the domain? this test turns red
    }

    [Fact]
    public void Nobody_can_set_an_order_from_outside()
    {
        var open = typeof(Order).GetProperties().Where(p => p.SetMethod?.IsPublic == true).Select(p => p.Name);
        Assert.Empty(open);
    }
}
