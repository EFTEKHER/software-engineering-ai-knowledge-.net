using System.Diagnostics;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace Food.Shared;

public class OutboxMessage
{
    public Guid Id { get; init; } = Guid.CreateVersion7();       // version 7 = sorted by time
    public required string Key { get; init; }
    public required string Body { get; init; }
    public string? TraceParent { get; init; }                    // so one trace goes through the whole system
    public DateTime CreatedAt { get; init; } = DateTime.UtcNow;
    public DateTime? SentAt { get; set; }
}

public class InboxMessage
{
    public required Guid Id { get; init; }
    public DateTime DoneAt { get; init; } = DateTime.UtcNow;
}

/// Every service has its own database, and each one has an outbox and an inbox.
public abstract class ServiceDb(DbContextOptions options) : DbContext(options)
{
    public DbSet<OutboxMessage> Outbox => Set<OutboxMessage>();
    public DbSet<InboxMessage> Inbox => Set<InboxMessage>();

    /// Saved together with your data in one SaveChanges. The OutboxSender sends it a moment later.
    public void Publish<T>(T e) where T : IEvent =>
        Outbox.Add(new OutboxMessage { Key = T.Key, Body = JsonSerializer.Serialize(e, JsonSerializerOptions.Web), TraceParent = Activity.Current?.Id });

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<OutboxMessage>().HasIndex(x => x.CreatedAt).HasFilter("\"SentAt\" IS NULL");
        b.Entity<InboxMessage>().Property(x => x.Id).ValueGeneratedNever();
    }
}
