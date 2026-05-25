namespace Shared.Kernel;

public record OrderCreatedEvent(int OrderId, int ProductId, int Quantity);
