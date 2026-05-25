# Interesting Questions – Chapter 21: Clean Architecture and Domain-Driven Design

## Guidance
This chapter covers architectural patterns that scale with complexity: layered architecture (separate concerns into layers), dependency inversion (depend on abstractions), CQRS (separate read/write), domain events, repositories, and domain-driven design. These patterns solve "spaghetti code" problem: everything depends on everything; changes cascade everywhere. Good architecture isolates changes.

## Questions & Answers

### 1. How do layers separate concerns and enable maintainability?

Layers: separate concerns into presentation (controllers/views), application (business logic/use cases), domain (entities/value objects), data (persistence). Benefits: (1) clear responsibility (controller doesn't access database directly), (2) testable (mock data layer), (3) reusable (data layer shared across controllers), (4) changeable (swap implementation). Example: change database from SQL Server to PostgreSQL; only data layer changes.

**Why it matters:** Unmaintainable code has mixed concerns (database access in controller, business logic in view). Layered architecture prevents this. Clear boundaries = easy changes.

**Example:**
```
Presentation Layer (API Controllers)
↓ depends on
Application Layer (Use Cases, DTOs)
↓ depends on
Domain Layer (Entities, Value Objects, Interfaces)
↓ depends on
Data Layer (DbContext, Repositories)

// Layering enables:
// - Change database: only data layer changes
// - Change controller: only presentation layer changes
// - Reuse domain logic: shared across layers
// - Test business logic: mock data layer
```

### 2. Why is the dependency inversion principle critical for testability?

Dependency inversion: depend on abstractions (interfaces), not concrete implementations. Example: don't inject `SqlUserRepository`; inject `IUserRepository` (might be SQL, might be in-memory for tests). Benefits: (1) testable (inject mock IUserRepository), (2) flexible (swap implementations), (3) loosely coupled (change implementation without changing consumers).

**Why it matters:** Without inversion, classes depend on concrete types (hard-coded). Hard to test; hard to change. With inversion, depend on interfaces; easy to swap implementations.

**Example:**
```csharp
// Without DIP: tightly coupled
public class UserService {
  private SqlUserRepository _repo = new SqlUserRepository(); // Hard-coded
  
  public User GetUser(int id) => _repo.GetById(id);
}

// Testing: must use real database (slow, fragile)
var service = new UserService();
var user = service.GetUser(1); // Uses real DB

// With DIP: loosely coupled
public class UserService {
  private readonly IUserRepository _repo;
  
  public UserService(IUserRepository repo) {
    _repo = repo;
  }
  
  public User GetUser(int id) => _repo.GetById(id);
}

// Testing: inject mock (fast, reliable)
var mockRepo = new Mock<IUserRepository>();
mockRepo.Setup(r => r.GetById(1)).Returns(new User { Id = 1 });
var service = new UserService(mockRepo.Object);
var user = service.GetUser(1); // Uses mock
```

### 3. What's CQRS and when does complexity justify using it?

CQRS (Command Query Responsibility Segregation): separate read and write operations. Commands: create/update/delete (modify state). Queries: read (state unchanged). Separate models: write model (normalized, for transactions), read model (denormalized, optimized for queries). Example: write to normalized User table; replicate to denormalized User_Reporting table (with extra fields for reporting).

**Why it matters:** Read and write have different needs. CQRS optimizes each. Cost: complexity (sync models, two code paths). Worth it for complex domains with different read/write patterns.

**Example:**
```csharp
// Command: modify state
public class CreateUserCommand {
  public string Name { get; set; }
  public string Email { get; set; }
}

public class CreateUserCommandHandler {
  public void Handle(CreateUserCommand command) {
    // Write to normalized model
    var user = new User { Name = command.Name, Email = command.Email };
    _db.Users.Add(user);
    _db.SaveChanges();
    
    // Replicate to read model
    _readDb.Users.Add(new UserReadModel { ... });
  }
}

// Query: read state (no changes)
public class GetUsersQuery { }

public class GetUsersQueryHandler {
  public List<UserReadModel> Handle(GetUsersQuery query) {
    // Read from optimized read model
    return _readDb.Users.ToList(); // Already has computed fields
  }
}
```

### 4. How do domain events decouple services while preserving consistency?

Domain events: occur when something important happens (UserCreated, OrderPlaced). Other services subscribe (email service sends welcome email on UserCreated). Benefits: (1) loose coupling (UserService doesn't know about EmailService), (2) consistency (event handlers run within same transaction), (3) extensibility (add handlers without changing core logic).

**Why it matters:** Without events, services call each other directly (tight coupling). Hard to add new services (modify existing code). With events, services publish; others subscribe. New service added without touching existing code.

**Example:**
```csharp
// Domain event
public class UserCreatedEvent : DomainEvent {
  public int UserId { get; set; }
  public string Email { get; set; }
}

// UserService publishes
public class CreateUserService {
  public void Create(CreateUserCommand command) {
    var user = new User { Name = command.Name, Email = command.Email };
    _db.Users.Add(user);
    _db.SaveChanges();
    
    _eventBus.Publish(new UserCreatedEvent { UserId = user.Id, Email = user.Email });
  }
}

// EmailService subscribes
public class EmailServiceEventHandler {
  public void Handle(UserCreatedEvent @event) {
    _emailService.SendWelcomeEmail(@event.Email); // Automatic
  }
}
```

### 5. Why do repositories abstract data access and enable flexibility?

Repository: abstraction for data access. Example: `IUserRepository` with `GetById`, `Add`, `Delete`. Implementation: SQL Server, PostgreSQL, MongoDB—all implement same interface. Benefits: (1) swappable (change database without changing business logic), (2) testable (use in-memory repository for tests), (3) consistent (single place to query users).

**Why it matters:** Without abstraction, data access scattered throughout codebase (SQL in controllers, services). Hard to change database, test, understand data flow. With repository, data access centralized; single interface.

**Example:**
```csharp
// Repository interface
public interface IUserRepository {
  User GetById(int id);
  void Add(User user);
  void Update(User user);
  void Delete(int id);
}

// SQL Server implementation
public class SqlUserRepository : IUserRepository {
  public User GetById(int id) => _dbContext.Users.FirstOrDefault(u => u.Id == id);
  public void Add(User user) => _dbContext.Users.Add(user);
  // ...
}

// MongoDB implementation
public class MongoUserRepository : IUserRepository {
  public User GetById(int id) => _mongoDb.Users.Find(u => u.Id == id).First();
  public void Add(User user) => _mongoDb.Users.InsertOne(user);
  // ...
}

// Business logic: same regardless of implementation
public class UserService {
  public UserService(IUserRepository repo) => _repo = repo;
  public User GetUser(int id) => _repo.GetById(id); // Works with SQL or Mongo
}
```

### 6. How do you prevent business logic from leaking into layers?

Business logic in wrong layer: repository has `IsUserActive()` (should be domain logic), controller calculates discounts (should be service). Result: logic scattered; hard to reuse, test, understand. Pattern: domain logic in domain entities/value objects; application logic in services; infrastructure logic in repositories. Keep layers clean.

**Why it matters:** Mixed concerns = maintenance nightmare. Changes to business rule require touching multiple layers. Clear separation = changes in one place.

**Example:**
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
```

### 7. What makes domain-driven design valuable for complex systems?

Domain-driven design (DDD): organize code around business domain. Model domain concepts (User, Order, Payment) as entities/value objects. Identify bounded contexts (separate problem domains; Order context doesn't know Invoice context details). Benefits: code mirrors business understanding; easier to reason about, communicate with domain experts, evolve with business.

**Why it matters:** Complex systems have complex domains. DDD forces you to understand domain deeply; code becomes clear reflection of that understanding. Changes to business translate clearly to code changes.

### 8. How do value objects and entities improve modeling?

Entity: object with identity (User identified by ID; even if attributes same, different users). Value object: object without identity (Address; two addresses with same street/city are equivalent). Benefits: (1) clarity (entity vs. value is clear intent), (2) simplicity (value objects immutable; no state management), (3) correctness (can't accidentally treat address as mutable).

**Why it matters:** Distinguishing entities from values prevents mistakes. Treat value as entity → state management bugs. Treat entity as value → identity lost.

**Example:**
```csharp
// Entity: has identity
public class User {
  public int Id { get; set; } // Identity
  public string Name { get; set; }
  public Address Address { get; set; } // Value object
}

// Value object: no identity, immutable
public record Address(string Street, string City, string Zip);

// Usage:
var address1 = new Address("123 Main", "NYC", "10001");
var address2 = new Address("123 Main", "NYC", "10001");
address1 == address2; // true (value equality)

var user1 = new User { Id = 1, Address = address1 };
var user2 = new User { Id = 1, Address = address2 };
user1 == user2; // false (entity identity; different objects)
```

## Key Points

- **Layers:** Separate concerns (presentation, application, domain, data); enable testability and reusability
- **DIP:** Depend on abstractions (interfaces); enable testing and flexibility
- **CQRS:** Separate read/write for complex domains with different access patterns
- **Domain events:** Decouple services; publish-subscribe pattern
- **Repositories:** Abstract data access; enable database swaps
- **Clean layers:** Business logic in domain; prevent leaking into other layers
- **DDD:** Model around business domain; code mirrors understanding
- **Entities vs. values:** Entities have identity; values are immutable and equivalent by content

## References
- Clean Architecture: A Craftsman's Guide to Software Structure and Design (Robert C. Martin)
- Domain-Driven Design (Eric Evans)
- CQRS Pattern: https://martinfowler.com/bliki/CQRS.html
