# Interviews – Chapter 21: Clean Architecture and Domain-Driven Design

## How to Use This File
- 8 detailed questions on architectural patterns and best practices
- Practical layer structure and dependency examples
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain layered architecture. How does it improve maintainability?

**Answer:** Layers: Presentation (API), Application (use cases), Domain (business logic), Data (persistence). Each layer depends on abstraction (interface), not concrete implementation. Benefits: clear responsibilities (controller doesn't access database), testable (mock data layer), reusable (domain logic shared).

**Code Example:**
```
Layering:
Presentation Layer (Controllers, DTOs) →
Application Layer (Services, UseCases) →
Domain Layer (Entities, ValueObjects, Interfaces) →
Data Layer (Repositories, DbContext)

// Presentation: accept HTTP request
[HttpPost("users")]
public IActionResult CreateUser(CreateUserRequest request) {
  var user = _userService.Create(request); // Delegate to application
  return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);
}

// Application: business logic
public class UserService : IUserService {
  public User Create(CreateUserRequest request) {
    if (_repository.ExistsByEmail(request.Email)) {
      throw new DuplicateEmailException();
    }
    
    var user = new User(request.Name, request.Email);
    _repository.Add(user);
    _repository.SaveChanges();
    return user;
  }
}

// Domain: core business logic
public class User {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Email { get; set; }
}

// Data: persistence abstraction
public interface IUserRepository {
  void Add(User user);
  User GetById(int id);
  void SaveChanges();
}
```

**Benefits:**
- Change database (only data layer changes)
- Test business logic (mock data layer)
- Reuse domain across UI, API, jobs

### Q2. Why is dependency inversion critical for testability?

**Answer:** Dependency inversion: depend on abstractions (interfaces), not concrete types. Benefits: (1) testable (inject mock), (2) flexible (swap implementations), (3) loosely coupled.

**Code Example:**
```csharp
// ❌ Without DIP: tightly coupled
public class UserService {
  private readonly SqlUserRepository _repo = new(); // Hard-coded concrete type
  
  public User GetUser(int id) => _repo.GetById(id);
}

// Testing: must use real database (slow, fragile)
var service = new UserService();
var user = service.GetUser(1); // Uses real DB

// ✓ With DIP: loosely coupled
public interface IUserRepository {
  User GetById(int id);
}

public class UserService {
  private readonly IUserRepository _repo;
  
  public UserService(IUserRepository repo) {
    _repo = repo;
  }
  
  public User GetUser(int id) => _repo.GetById(id);
}

// Testing: inject mock (fast, reliable)
var mockRepo = new Mock<IUserRepository>();
mockRepo.Setup(r => r.GetById(1)).Returns(new User { Id = 1, Name = "Alice" });
var service = new UserService(mockRepo.Object);
var user = service.GetUser(1); // Uses mock, not real DB
Assert.That(user.Name, Is.EqualTo("Alice"));
```

### Q3. Explain CQRS. When is it worth the complexity?

**Answer:** CQRS: separate read and write operations. Commands (write): normalized data, transactions. Queries (read): denormalized, optimized. Benefit: optimize each separately. Cost: complexity (sync two models).

**Worth it when:** Complex domain with different read/write patterns. Not worth for simple CRUD.

**Code Example:**
```csharp
// Command: modify state (normalized)
public class CreateUserCommand {
  public string Name { get; set; }
  public string Email { get; set; }
}

public class CreateUserCommandHandler {
  public void Handle(CreateUserCommand cmd) {
    var user = new User { Name = cmd.Name, Email = cmd.Email };
    _db.Users.Add(user); // Write to normalized User table
    _db.SaveChanges();
    
    // Replicate to read model
    _readDb.UserReadModels.Add(new UserReadModel {
      Id = user.Id,
      Name = user.Name,
      Email = user.Email,
      OrderCount = 0, // Pre-computed
      TotalSpent = 0  // Pre-computed
    });
  }
}

// Query: read state (denormalized)
public class GetUsersQuery { }

public class GetUsersQueryHandler {
  public List<UserReadModel> Handle(GetUsersQuery query) {
    // Read from optimized read model; no joins needed
    return _readDb.UserReadModels.ToList();
  }
}

// Without CQRS:
// Query: SELECT u.*, COUNT(o.Id), SUM(o.Total)
// FROM Users u LEFT JOIN Orders o ON u.Id = o.UserId
// GROUP BY u.Id;

// With CQRS:
// Query: SELECT * FROM UserReadModels; // No joins, much faster
```

### Q4. How do domain events decouple services?

**Answer:** Domain events: occur when something important happens (UserCreated, OrderPlaced). Other services subscribe. Benefits: loose coupling (UserService doesn't know about EmailService), consistency (all handlers run in same transaction).

**Code Example:**
```csharp
// Domain event
public class UserCreatedEvent : DomainEvent {
  public int UserId { get; set; }
  public string Email { get; set; }
}

// UserService publishes
public class CreateUserService {
  public void Create(CreateUserCommand cmd) {
    var user = new User { Name = cmd.Name, Email = cmd.Email };
    _db.Users.Add(user);
    _db.SaveChanges();
    
    // Publish event
    _eventBus.Publish(new UserCreatedEvent { UserId = user.Id, Email = user.Email });
  }
}

// EmailService subscribes (automatic)
public class EmailServiceEventHandler {
  public void Handle(UserCreatedEvent @event) {
    _emailService.SendWelcomeEmail(@event.Email);
  }
}

// AuditService also subscribes
public class AuditServiceEventHandler {
  public void Handle(UserCreatedEvent @event) {
    _auditLog.LogUserCreation(@event.UserId);
  }
}

// Add new service without modifying UserService
public class NotificationServiceEventHandler {
  public void Handle(UserCreatedEvent @event) {
    _pushNotification.NotifyAdmins($"New user: {event.Email}");
  }
}
```

### Q5. Why do repositories abstract data access?

**Answer:** Repository: abstraction for data access. Example: `IUserRepository` with `GetById`, `Add`, `Delete`. Implementation: SQL Server, MongoDB, memory—all implement same interface. Benefits: swappable (change DB), testable (use in-memory), consistent (single interface).

**Code Example:**
```csharp
// Repository interface
public interface IUserRepository {
  User GetById(int id);
  void Add(User user);
  void Update(User user);
  void Delete(int id);
  IEnumerable<User> GetAll();
}

// SQL Server implementation
public class SqlUserRepository : IUserRepository {
  public User GetById(int id) => _dbContext.Users.FirstOrDefault(u => u.Id == id);
  public void Add(User user) => _dbContext.Users.Add(user);
  public void Update(User user) => _dbContext.Users.Update(user);
  public void Delete(int id) => _dbContext.Users.Remove(_dbContext.Users.Find(id));
  public IEnumerable<User> GetAll() => _dbContext.Users.ToList();
}

// MongoDB implementation
public class MongoUserRepository : IUserRepository {
  public User GetById(int id) => _mongoDb.Users.Find(u => u.Id == id).FirstOrDefault();
  public void Add(User user) => _mongoDb.Users.InsertOne(user);
  // ...
}

// In-memory implementation (testing)
public class InMemoryUserRepository : IUserRepository {
  private List<User> _users = new();
  
  public User GetById(int id) => _users.FirstOrDefault(u => u.Id == id);
  public void Add(User user) => _users.Add(user);
  // ...
}

// Business logic: same regardless of implementation
public class UserService {
  public UserService(IUserRepository repo) => _repo = repo;
  public User GetUser(int id) => _repo.GetById(id); // Works with SQL or Mongo
}
```

### Q6. How do you prevent business logic from leaking into other layers?

**Answer:** Keep layers clean: domain logic in domain (entities, value objects); application logic in services; infrastructure logic in repositories. Leaking causes scattered logic, hard to reuse, test, understand.

**Code Example:**
```csharp
// ❌ Business logic in repository (wrong)
public class UserRepository {
  public bool IsUserActive(int id) {
    var user = GetById(id);
    return user.Status == "Active" && user.SubscriptionEndDate > DateTime.Now;
  }
}

// ✓ Business logic in domain (right)
public class User {
  public bool IsActive => Status == "Active" && SubscriptionEndDate > DateTime.Now;
}

// Usage
var user = _repo.GetById(1);
if (user.IsActive) { /* ... */ }

// ❌ Business logic in controller (wrong)
[HttpPost("checkout")]
public IActionResult Checkout(Order order) {
  var discount = order.TotalAmount > 1000 ? 0.1 : 0; // Pricing logic in controller
  var finalAmount = order.TotalAmount * (1 - discount);
  return Ok(new { amount = finalAmount });
}

// ✓ Business logic in domain (right)
public class Order {
  public decimal GetFinalAmount() {
    var discount = TotalAmount > 1000 ? 0.1 : 0;
    return TotalAmount * (1 - discount);
  }
}

// Controller
[HttpPost("checkout")]
public IActionResult Checkout(Order order) {
  return Ok(new { amount = order.GetFinalAmount() });
}
```

### Q7. What is domain-driven design and why does it matter?

**Answer:** DDD: organize code around business domain. Model domain concepts (User, Order, Payment) as entities/value objects. Identify bounded contexts (separate domains don't mix). Benefit: code reflects business understanding; easier to reason about, communicate with stakeholders, evolve.

**Code Example:**
```csharp
// Bounded contexts
// Order context: doesn't know about Invoice context
// Invoice context: doesn't know about Order context
// Shared: OrderId, UserId (identities only; no direct dependencies)

// Order context
public class Order {
  public int Id { get; set; }
  public int UserId { get; set; } // Reference; doesn't own User
  public List<OrderItem> Items { get; set; }
  public void PlaceOrder() { /* ... */ }
}

// Invoice context (separate)
public class Invoice {
  public int Id { get; set; }
  public int OrderId { get; set; } // Reference; doesn't own Order
  public void GenerateFromOrder(int orderId) { /* ... */ }
}

// Clear separation prevents tight coupling
// Change Order logic; Invoice unaffected
```

### Q8. How do entities and value objects differ and improve modeling?

**Answer:** Entity: has identity (User identified by ID; same attributes = different user). Value object: no identity (Address; same attributes = same address). Benefits: clarity (intent), simplicity (value objects immutable).

**Code Example:**
```csharp
// Entity: has identity
public class User {
  public int Id { get; set; } // Identity
  public string Name { get; set; }
  public Address Address { get; set; } // Value object
}

// Value object: no identity, immutable
public record Address(string Street, string City, string Zip);

// Usage: value equality
var address1 = new Address("123 Main", "NYC", "10001");
var address2 = new Address("123 Main", "NYC", "10001");
address1 == address2; // true (value equality)

// Entity: reference equality
var user1 = new User { Id = 1, Name = "Alice", Address = address1 };
var user2 = new User { Id = 1, Name = "Alice", Address = address2 };
user1 == user2; // false (reference equality; different objects)

// Immutable value objects prevent bugs
var originalAddress = new Address("123 Main", "NYC", "10001");
var modifiedAddress = originalAddress with { Zip = "10002" }; // Creates new
// originalAddress unchanged; no mutation surprise
```

## Rapid-Fire Checks

**Definitions:**
- **Layer:** Logical grouping of components (presentation, application, domain, data)
- **DIP:** Dependency Inversion Principle; depend on abstractions
- **CQRS:** Command Query Responsibility Segregation
- **Domain event:** Something important happened (UserCreated, OrderPlaced)
- **Repository:** Abstraction for data access
- **Entity:** Has identity; entities with same attributes are different
- **Value object:** No identity; value equality

**Trade-offs:**
- **Layered vs. flat:** Layered more structure; flat simpler for small apps
- **CQRS vs. simple CRUD:** CQRS flexible; overkill for simple domains

**Pitfalls:**
1. Leaking domain logic to other layers → scattered, unmaintainable
2. Tight coupling → hard to test, change
3. Over-architecting → too much complexity for simple domain
4. CQRS without async → sync models become bottleneck

## Cross-Links
- **Related chapters:** `ch07-backend-fundamentals.md` (backend patterns), `ch24-backend-testing.md` (testing architecture)
- **Related books:** Clean Architecture (Robert C. Martin), Domain-Driven Design (Eric Evans)
