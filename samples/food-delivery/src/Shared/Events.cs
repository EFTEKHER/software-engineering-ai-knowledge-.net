namespace Food.Shared;

// The only things the services share: small facts about what happened. Never entities, never logic.
public interface IEvent { static abstract string Key { get; } }

public record OrderPlaced(Guid OrderId, string CustomerId, decimal Total) : IEvent { public static string Key => "order.placed"; }
public record OrderPaid(Guid OrderId, string[] Items) : IEvent { public static string Key => "order.paid"; }
public record OrderCancelled(Guid OrderId, string Reason, bool Refund) : IEvent { public static string Key => "order.cancelled"; }
public record OrderStatusChanged(Guid OrderId, string CustomerId, string Status, string? Reason) : IEvent { public static string Key => "order.status"; }

public record PaymentDone(Guid OrderId) : IEvent { public static string Key => "payment.done"; }
public record PaymentFailed(Guid OrderId, string Reason) : IEvent { public static string Key => "payment.failed"; }
public record PaymentRefunded(Guid OrderId, decimal Amount) : IEvent { public static string Key => "payment.refunded"; }

public record KitchenAccepted(Guid OrderId) : IEvent { public static string Key => "kitchen.accepted"; }
public record KitchenRejected(Guid OrderId, string Reason) : IEvent { public static string Key => "kitchen.rejected"; }
public record KitchenReady(Guid OrderId) : IEvent { public static string Key => "kitchen.ready"; }
public record KitchenTicketChanged(Guid OrderId, string Status) : IEvent { public static string Key => "kitchen.ticket"; }
