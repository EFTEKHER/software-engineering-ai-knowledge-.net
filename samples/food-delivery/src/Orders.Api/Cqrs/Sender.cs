using System.Diagnostics;
using System.Reflection;
using Food.Orders.Domain;
using Food.Shared;

namespace Food.Orders.Cqrs;

public interface IRequest<TResult>;
public interface ICommand<TResult> : IRequest<TResult>;         // changes something
public interface IQuery<TResult> : IRequest<TResult>;           // only reads

public interface IHandler<TRequest, TResult> where TRequest : IRequest<TResult> { Task<TResult> Handle(TRequest request, CancellationToken stop); }

/// A step around every handler, like middleware but for commands and queries.
public interface IStep<TRequest, TResult> where TRequest : IRequest<TResult> { Task<TResult> Handle(TRequest request, Func<Task<TResult>> next, CancellationToken stop); }

/// Finds the handler and runs the steps around it. This is all that a library like MediatR does for us, in a few lines.
public class Sender(IServiceProvider services)
{
    public Task<TResult> Send<TResult>(IRequest<TResult> request, CancellationToken stop = default) =>
        (Task<TResult>)typeof(Sender).GetMethod(nameof(Run), BindingFlags.NonPublic | BindingFlags.Instance)!
            .MakeGenericMethod(request.GetType(), typeof(TResult)).Invoke(this, [request, stop])!;

    Task<TResult> Run<TRequest, TResult>(TRequest request, CancellationToken stop) where TRequest : IRequest<TResult>
    {
        Func<Task<TResult>> run = () => services.GetRequiredService<IHandler<TRequest, TResult>>().Handle(request, stop);
        foreach (var step in services.GetServices<IStep<TRequest, TResult>>().Reverse())
        {
            var next = run;
            run = () => step.Handle(request, next, stop);
        }
        return run();
    }
}

public class LogStep<TRequest, TResult>(ILogger<LogStep<TRequest, TResult>> log) : IStep<TRequest, TResult> where TRequest : IRequest<TResult>
{
    public async Task<TResult> Handle(TRequest request, Func<Task<TResult>> next, CancellationToken stop)
    {
        using var activity = Telemetry.Source.StartActivity(typeof(TRequest).Name);
        long start = Stopwatch.GetTimestamp();
        var result = await next();
        log.LogInformation("{Request} took {Milliseconds:0} ms", typeof(TRequest).Name, Stopwatch.GetElapsedTime(start).TotalMilliseconds);
        return result;
    }
}

/// The domain does not know HTTP. Here a broken business rule becomes an answer for the user (409).
public class RuleStep<TRequest, TResult> : IStep<TRequest, TResult> where TRequest : IRequest<TResult>
{
    public async Task<TResult> Handle(TRequest request, Func<Task<TResult>> next, CancellationToken stop)
    {
        try { return await next(); }
        catch (DomainException e) { throw new RuleException(e.Message); }
    }
}

public static class CqrsSetup
{
    public static IServiceCollection AddCqrs(this IServiceCollection services)
    {
        services.AddScoped<Sender>();
        services.AddScoped(typeof(IStep<,>), typeof(LogStep<,>));                  // first = outside
        services.AddScoped(typeof(IStep<,>), typeof(RuleStep<,>));
        foreach (var type in typeof(CqrsSetup).Assembly.GetTypes().Where(t => !t.IsAbstract && !t.IsGenericType))
            foreach (var face in type.GetInterfaces().Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IHandler<,>)))
                services.AddScoped(face, type);                                    // finds all handlers by itself
        return services;
    }
}
