# Exercise 38.02: Unit of Work

##  Goal
Coordinate multiple repositories to share a single transaction.

##  Instructions

### 1. Define Interface
`csharp
public interface IUnitOfWork : IDisposable
{
    IOrderRepository Orders { get; }
    ICustomerRepository Customers { get; }
    Task<int> CompleteAsync();
}
`

### 2. Implement
`csharp
public class UnitOfWork : IUnitOfWork
{
    private readonly MyDbContext _context;
    public IOrderRepository Orders { get; private set; }

    public UnitOfWork(MyDbContext context)
    {
        _context = context;
        Orders = new OrderRepository(_context);
    }

    public async Task<int> CompleteAsync()
    {
        return await _context.SaveChangesAsync();
    }
}
`

### 3. Usage
`csharp
using (var unitOfWork = _serviceProvider.GetService<IUnitOfWork>())
{
    await unitOfWork.Orders.AddAsync(order);
    await unitOfWork.Customers.UpdateAsync(customer);
    await unitOfWork.CompleteAsync(); // Commit both
}
`

##  Verification
- Verify that if CompleteAsync is not called, nothing is saved.
