# Exercise 38.01: Repository Pattern

##  Goal
Abstract EF Core DbSet behind a repository interface.

##  Instructions

### 1. Define Interface
`csharp
public interface IRepository<T> where T : class
{
    Task<T> GetByIdAsync(int id);
    Task<IEnumerable<T>> GetAllAsync();
    Task AddAsync(T entity);
    void Remove(T entity);
}
`

### 2. Implement Generic Repository
`csharp
public class Repository<T> : IRepository<T> where T : class
{
    protected readonly DbContext _context;
    protected readonly DbSet<T> _dbSet;

    public Repository(DbContext context)
    {
        _context = context;
        _dbSet = context.Set<T>();
    }
    // Implement methods...
}
`

### 3. Specific Repository
`csharp
public class OrderRepository : Repository<Order>, IOrderRepository
{
    public async Task<IEnumerable<Order>> GetByCustomerAsync(int customerId)
    {
        return await _dbSet.Where(o => o.CustomerId == customerId).ToListAsync();
    }
}
`

##  Verification
- Refactor a Controller to use IOrderRepository instead of DbContext.
