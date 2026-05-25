# Chapter 21: Clean Architecture

[← Chapter 20: Entity Framework Core](ch20-entity-framework-core.md) · [Chapter 22: Authentication & Authorization →](ch22-auth-dotnet.md)

**Time Estimate:** 5-6 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 20 (Entity Framework Core)

---

## Chapter Overview

Clean Architecture organizes code into layers with clear dependencies. This chapter covers the Onion Architecture model: Presentation → Application → Domain → Infrastructure. You'll learn how to structure code so business logic is testable, database agnostic, and maintainable.

This is where you stop writing procedural code and start designing systems.

---

## Learning Objectives

1. **Design** layered architecture with proper separation of concerns
2. **Implement** domain models that encapsulate business logic
3. **Apply** use cases (application services) for business workflows
4. **Explain** dependency inversion and how to prevent coupling
5. **Troubleshoot** architectural anti-patterns and coupling issues
6. **Optimize** code organization for team scalability

---

## Fun Conceptual Questions

### Q1: Why do companies like Amazon and Netflix build monoliths first, then split to microservices?

**The Scenario:**
Amazon started as a monolith. Years later, they split into microservices. Why not build microservices from day one?

**The Answer:**
Poor architecture in monolith is better than premature microservices:

```csharp
// Monolith with good architecture (can be split easily later)
// Orders Layer
public class CreateOrderUseCase {
    private readonly IOrderRepository _orderRepo;
    private readonly IPaymentService _paymentService;
    
    public async Task<Order> ExecuteAsync(CreateOrderRequest request) {
        var order = Order.CreateNew(request);
        await _paymentService.ChargeAsync(order.Total);
        await _orderRepo.SaveAsync(order);
        return order;
    }
}

// Can become microservice simply by exposing via gRPC/HTTP
// Clean architecture means clean boundaries

// Monolith with bad architecture (cannot be split)
public class OrderController {
    public void CreateOrder() {
        // SQL directly in controller
        var conn = new SqlConnection("...");
        conn.Open();
        var cmd = conn.CreateCommand();
        cmd.CommandText = "INSERT INTO orders ...";
        cmd.ExecuteNonQuery();
        
        // Business logic scattered
        // No way to split this into a service
    }
}
```

**Why This Matters:**
Good monolith architecture = easy to split later. Bad architecture = stuck in monolith forever. Amazon could split because their code was well-organized. Most companies stay monolith because the code is a tangle.

---

### Q2: What's the purpose of a domain model and how is it different from a database model?

**The Scenario:**
User entity with fields: Id, Email, PasswordHash, CreatedAt, IsActive. Database model has all these fields. Domain model should have?

**The Answer:**
Database model stores data. Domain model represents business concepts:

```csharp
// Database model (ORM)
public class User {  // Flat structure for persistence
    public int Id { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsActive { get; set; }
}

// Domain model (Business logic)
public class User {
    public UserId Id { get; set; }
    public Email Email { get; set; }
    private string _passwordHash;  // Private! Can't be set directly
    public CreatedDate CreatedDate { get; set; }
    
    // Business rules
    public void ChangeEmail(Email newEmail) {
        if (newEmail == Email) {
            throw new InvalidOperationException("Email is the same");
        }
        Email = newEmail;
    }
    
    public bool IsPasswordCorrect(string password) {
        return BCrypt.Verify(password, _passwordHash);
    }
    
    public void Deactivate() {
        // Business rule: can only deactivate if confirmed
        IsActive = false;
    }
}

// Value objects prevent invalid states
public class Email {
    public string Value { get; }
    
    public Email(string value) {
        if (!value.Contains("@")) throw new Exception("Invalid email");
        Value = value;
    }
}

public class UserId {
    public int Value { get; }
    
    public UserId(int value) {
        if (value <= 0) throw new Exception("Invalid id");
        Value = value;
    }
}
```

**Why This Matters:**
Domain models enforce business rules. Invalid states become impossible (Email must be valid). Database models are just data. Domain models are where business logic lives and is protected.

---

## Core Topics

### 1. Layered Architecture (Onion Model)

**Layer Structure:**

```
Presentation Layer (API Controllers)
    ↓ (depends on)
Application Layer (Use Cases / Services)
    ↓ (depends on)
Domain Layer (Entities, Business Logic)
    ↓ (depends on)
Infrastructure Layer (Database, External Services)
```

**Each Layer:**

```csharp
// Domain Layer: Pure business logic (no dependencies)
public class Order {
    public OrderId Id { get; set; }
    public CustomerId CustomerId { get; set; }
    public Money Total { get; set; }
    public OrderStatus Status { get; set; }
    
    public void ConfirmPayment() {
        if (Status != OrderStatus.Pending) {
            throw new InvalidOperationException("Can only confirm pending orders");
        }
        Status = OrderStatus.Confirmed;
    }
}

// Application Layer: Use Cases
public class ConfirmOrderPaymentUseCase {
    private readonly IOrderRepository _orderRepository;
    
    public async Task ExecuteAsync(int orderId) {
        var order = await _orderRepository.GetByIdAsync(orderId);
        order.ConfirmPayment();  // Calls domain logic
        await _orderRepository.SaveAsync(order);
    }
}

// Presentation Layer: HTTP API
[ApiController]
[Route("api/orders")]
public class OrdersController {
    private readonly ConfirmOrderPaymentUseCase _confirmPayment;
    
    [HttpPost("{id}/confirm")]
    public async Task<IActionResult> ConfirmPayment(int id) {
        await _confirmPayment.ExecuteAsync(id);
        return Ok();
    }
}

// Infrastructure Layer: Data Access
public class EfOrderRepository : IOrderRepository {
    private readonly AppDbContext _db;
    
    public async Task<Order> GetByIdAsync(int id) {
        return await _db.Orders.FirstOrDefaultAsync(o => o.Id == id);
    }
    
    public async Task SaveAsync(Order order) {
        _db.Orders.Update(order);
        await _db.SaveChangesAsync();
    }
}
```

---

### 2. Domain Models and Business Logic

**Entity Base Class:**

```csharp
public abstract class Entity {
    public int Id { get; protected set; }
}

public class Order : Entity {
    private List<OrderItem> _items = new();
    
    public CustomerId CustomerId { get; private set; }
    public Money Total { get; private set; }
    public OrderStatus Status { get; private set; }
    
    // Business rule: Total must equal sum of items
    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly();
    
    public void AddItem(Product product, int quantity) {
        if (quantity <= 0) throw new ArgumentException("Quantity must be > 0");
        if (Status != OrderStatus.Draft) throw new InvalidOperationException("Can't modify non-draft order");
        
        _items.Add(new OrderItem(product, quantity));
        RecalculateTotal();
    }
    
    private void RecalculateTotal() {
        Total = _items.Sum(i => i.LineTotal);
    }
    
    public void Confirm() {
        if (_items.Count == 0) throw new InvalidOperationException("Order must have items");
        Status = OrderStatus.Confirmed;
    }
}

// Value Objects
public class Money {
    public decimal Value { get; }
    public string Currency { get; }
    
    public Money(decimal value, string currency = "USD") {
        if (value < 0) throw new ArgumentException("Amount cannot be negative");
        Value = value;
        Currency = currency;
    }
    
    public static Money operator +(Money a, Money b) => new(a.Value + b.Value);
}

public class OrderItem {
    public int ProductId { get; }
    public string ProductName { get; }
    public int Quantity { get; }
    public Money Price { get; }
    
    public Money LineTotal => new(Price.Value * Quantity);
    
    public OrderItem(Product product, int quantity) {
        ProductId = product.Id;
        ProductName = product.Name;
        Quantity = quantity;
        Price = product.Price;
    }
}
```

---

### 3. Use Cases (Application Services)

**Use Case Pattern:**

```csharp
// Request/Response DTOs (Application Layer)
public class CreateOrderRequest {
    public int CustomerId { get; set; }
    public List<CreateOrderItemRequest> Items { get; set; }
}

public class CreateOrderItemRequest {
    public int ProductId { get; set; }
    public int Quantity { get; set; }
}

public class CreateOrderResponse {
    public int OrderId { get; set; }
    public decimal Total { get; set; }
}

// Use Case
public class CreateOrderUseCase {
    private readonly IOrderRepository _orderRepository;
    private readonly IProductRepository _productRepository;
    
    public CreateOrderUseCase(
        IOrderRepository orderRepository,
        IProductRepository productRepository) {
        _orderRepository = orderRepository;
        _productRepository = productRepository;
    }
    
    public async Task<CreateOrderResponse> ExecuteAsync(CreateOrderRequest request) {
        // 1. Fetch products
        var products = await Task.WhenAll(
            request.Items.Select(i => _productRepository.GetByIdAsync(i.ProductId))
        );
        
        // 2. Create domain model
        var order = new Order(request.CustomerId);
        foreach (var item in request.Items) {
            var product = products.First(p => p.Id == item.ProductId);
            order.AddItem(product, item.Quantity);
        }
        order.Confirm();
        
        // 3. Persist
        await _orderRepository.SaveAsync(order);
        
        // 4. Return response
        return new CreateOrderResponse {
            OrderId = order.Id,
            Total = order.Total.Value
        };
    }
}
```

---

### 4. Dependency Inversion and Interfaces

**Avoid Coupling to Concrete Types:**

```csharp
// ❌ Bad: Depends on concrete types
public class OrderService {
    private readonly SqlOrderRepository _repo;  // Concrete!
    private readonly SmtpEmailService _email;  // Concrete!
    
    public OrderService() {
        _repo = new SqlOrderRepository();  // Creates concrete dependency
        _email = new SmtpEmailService();
    }
}

// ✅ Good: Depends on interfaces
public class OrderService {
    private readonly IOrderRepository _repo;  // Interface
    private readonly IEmailService _email;    // Interface
    
    public OrderService(IOrderRepository repo, IEmailService email) {
        _repo = repo;
        _email = email;
    }
}

// Can inject mock implementations for testing
var mockRepo = new Mock<IOrderRepository>();
var mockEmail = new Mock<IEmailService>();
var service = new OrderService(mockRepo.Object, mockEmail.Object);
```

---

## Interview Questions

### Q1: Explain the onion/clean architecture and why layer separation matters.

**STAR Answer:**

**Situation:** Business logic scattered throughout controllers. Database changes required controller changes. Unit testing impossible.

**Task:** Implement clean architecture.

**Action:**
- Domain layer: Order entity with business rules
- Application layer: Use cases for workflows
- Presentation layer: Controllers call use cases
- Infrastructure layer: EF repository

**Result:** Business logic independent of technology. Easy to test. Changes in infrastructure don't affect domain.

---

### Q2: What's a domain model and how's it different from a database model?

**STAR Answer:**

**Situation:** User could have invalid email. PasswordHash set directly. No business logic protection.

**Task:** Model business concepts properly.

**Action:**
- Domain model: Email value object validates email format
- Domain model: PasswordHash private, only changed through SetPassword method
- Domain model: Methods enforce business rules

**Result:** Invalid states impossible. Business rules protected. Database model is just mapping.

---

### Q3: How do you handle communication between aggregates?

**STAR Answer:**

**Situation:** Order needs to update Customer statistics. Order and Customer are separate aggregates. Updates should be independent.

**Task:** Aggregate communication without tight coupling.

**Action:**
- Order publishes domain event when confirmed
- Customer aggregate subscribes to OrderConfirmed event
- No direct dependency between aggregates

**Result:** Aggregates remain independent. Can test Order without Customer. Can deploy separately.

---

### Q4: What's the purpose of a repository and how's it different from a DAO?

**STAR Answer:**

**Situation:** Data access scattered throughout services. Different services access same entity differently.

**Task:** Centralize data access logic.

**Action:**
- Repository: Domain object collection-like interface (GetById, GetAll, Save)
- DAO: Lower-level CRUD with SQL-like operations
- Repository deals with aggregates, DAO deals with tables

**Result:** Data access consistent. Easy to swap implementations (EF to Dapper). Aggregates loaded with all required relationships.

---

### Q5: How do you prevent anemic domain models?

**STAR Answer:**

**Situation:** Order is just properties. Business logic scattered in OrderService. No encapsulation.

**Task:** Move logic into domain model.

**Action:**
- Order exposes AddItem(), ConfirmPayment() methods
- Item cannot be added to confirmed order (enforced in domain)
- Total calculated automatically
- Service calls domain methods, doesn't manipulate properties

**Result:** Valid states enforced. Logic centralized. Clear domain language.

---

### Q6: How do you organize a large codebase with many bounded contexts?

**STAR Answer:**

**Situation:** Monolith with 50+ entities, hard to navigate, unclear boundaries.

**Task:** Organize by business concepts (bounded contexts).

**Action:**
- Orders context: Order, OrderItem, OrderStatus
- Catalog context: Product, Category, Price
- Customers context: Customer, Address, Contact
- Each context has its own layers, models, repositories

**Result:** Clear code organization. Easy to understand. Future split to microservices.

---

## Common Pitfalls

### ❌ Pitfall 1: Anemic Domain Models

```csharp
// ❌ Bad: Entity is just data
public class Order {
    public int Id { get; set; }
    public List<OrderItem> Items { get; set; }
    public decimal Total { get; set; }
    public string Status { get; set; }
}

// ❌ Bad: Logic in service, no protection
public class OrderService {
    public void AddItem(Order order, Product product) {
        if (order.Status != "Draft") throw new Exception("");  // Should be in Order!
        order.Items.Add(...);
        order.Total += ...;  // Should be automatic!
    }
}

// ✅ Good: Entity has behavior
public class Order {
    private List<OrderItem> _items;
    public decimal Total { get; private set; }
    public OrderStatus Status { get; private set; }
    
    public void AddItem(Product product, int qty) {
        if (Status != OrderStatus.Draft) throw new InvalidOperationException("");
        _items.Add(...);
        RecalculateTotal();  // Automatic
    }
}
```

**Prevention:** Move business logic into domain models. Entities should protect invariants.

---

### ❌ Pitfall 2: Circular Dependencies

```csharp
// ❌ Bad: Circular dependency
public class OrderService {
    private readonly CustomerService _customerService;
}

public class CustomerService {
    private readonly OrderService _orderService;  // Circular!
}

// ✅ Good: Depend on data, publish events
public class OrderService {
    private readonly IOrderRepository _orderRepository;
    // Publishes OrderConfirmedEvent
}

public class CustomerService {
    private readonly IEventBus _eventBus;
    // Subscribes to OrderConfirmedEvent
}
```

**Prevention:** Use events for inter-aggregate communication. Don't call service from service.

---

### ❌ Pitfall 3: Infrastructure Leaking into Domain

```csharp
// ❌ Bad: EF attributes in domain model
[Table("orders")]
public class Order : Entity {
    [Column("order_id")]
    public int Id { get; set; }
    
    [MaxLength(255)]
    public string Status { get; set; }
}

// ✅ Good: Clean domain model, separate mapping
public class Order {
    public int Id { get; set; }
    public OrderStatus Status { get; set; }
}

// Mapping in infrastructure layer
modelBuilder.Entity<Order>().ToTable("orders");
modelBuilder.Entity<Order>().Property(o => o.Id).HasColumnName("order_id");
```

**Prevention:** Domain models should have NO infrastructure annotations. Mapping happens in infrastructure layer.

---

## 🧪 Hands-On Practice

### Lab 21: Clean Architecture
**Location:** `labs/lab-21-clean-architecture/`  
**Time:** 6-7 hours | **Difficulty:** 🔴 Advanced

This lab suite guides you through refactoring a monolithic application into a Clean Architecture structure, emphasizing separation of concerns and testability.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Layered Structure](../../labs/lab-21-clean-architecture/ex-01-layered-structure/README.md) | Set up the solution folders: Domain, Application, Infrastructure, API. |
| **Ex 02** | [Dependency Rule](../../labs/lab-21-clean-architecture/ex-02-dependency-rule/README.md) | Ensure dependencies point inwards (API -> Application -> Domain). |
| **Ex 03** | [MediatR Basics](../../labs/lab-21-clean-architecture/ex-03-mediatr-basics/README.md) | Implement the Command/Query pattern using MediatR for a simple use case. |
| **Ex 04** | [CQRS Separation](../../labs/lab-21-clean-architecture/ex-04-cqrs-separation/README.md) | Separate read and write models for the Product feature. |
| **Ex 05** | [Domain Events](../../labs/lab-21-clean-architecture/ex-05-domain-events/README.md) | Raise and handle domain events (e.g., `OrderPlaced`) to decouple side effects. |
| **Ex 06** | [Specifications](../../labs/lab-21-clean-architecture/ex-06-specifications/README.md) | Implement the Specification pattern for reusable query logic. |
| **Ex 07** | [Architecture Tests](../../labs/lab-21-clean-architecture/ex-07-architecture-tests/README.md) | Use NetArchTest to enforce architectural rules (e.g., "Domain cannot depend on Infrastructure"). |
| **Ex 08** | [Modular Monolith](../../labs/lab-21-clean-architecture/ex-08-modular-monolith/README.md) | Refactor the solution to enforce strict module boundaries. |

**Prerequisites:**
- Lab 20 (Entity Framework Core) completed

**Learning Outcomes:**
- Ability to structure complex applications
- Understanding of Domain-Driven Design (DDD) principles
- Proficiency in decoupling business logic from infrastructure

---

## ➡️ Next Steps

With a solid architecture in place, you need to secure your application. In **Chapter 22: Authentication & Authorization**, you'll learn how to implement robust security using ASP.NET Core Identity and JWTs.

---

## Key Takeaways

1. **Layered architecture** separates concerns: Domain → Application → Presentation → Infrastructure
2. **Domain models** encapsulate business logic and enforce invariants
3. **Use cases** implement workflows and orchestrate domain logic
4. **Dependency inversion** prevents coupling to concrete types
5. **Repositories** abstract data access from business logic
6. **Events** enable communication between independent aggregates
7. **Value objects** prevent invalid states
8. **Bounded contexts** organize large codebases into understandable chunks

---

**Chapter Complete!** You've mastered system architecture. Ready for Authentication and Authorization (Chapter 22).



---

## 🧠 Interesting Questions
[Read Chapter 21 Interesting Questions](../../interesting-questions/ch21-interesting.md)

## 🎤 Interview Prep
[Read Chapter 21 Interview Questions](../../interviews/ch21-interviews.md)



## 💻 Coding Drills
[Start Chapter 21 Coding Drills](../../coding-drills/ch21-coding-drills.md)
