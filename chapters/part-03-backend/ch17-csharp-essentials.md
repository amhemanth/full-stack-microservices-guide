# Chapter 17: C# Essentials

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate (assumes OOP knowledge from Part 1)  
**Prerequisites:** Ch 1-9 (Foundations), basic object-oriented programming  
**Labs:** Lab 24 | Estimated Time: 4-5 hours

---

## Chapter Overview

C# is a modern, type-safe, object-oriented language that powers .NET development. While you may have exposure to C# syntax, this chapter focuses on the specific features and patterns that make C# powerful for backend development: properties, events, delegates, LINQ, async/await, and null safety.

This chapter bridges your foundational knowledge with the practical patterns you'll use building APIs, services, and enterprise applications in subsequent chapters.

---

## Learning Objectives

After completing this chapter, you will be able to:

1. **Design** C# classes using properties, auto-properties, and init-only properties to create maintainable data models
2. **Implement** delegates, events, and lambdas for event-driven architecture and functional patterns
3. **Apply** LINQ (Language Integrated Query) to transform collections efficiently with fluent syntax
4. **Explain** async/await mechanics and task-based concurrency patterns in backend services
5. **Troubleshoot** null reference exceptions using nullable reference types and null-coalescing operators
6. **Optimize** C# code using records, tuples, and pattern matching for cleaner, more readable implementations

---

## Fun Conceptual Questions

### Q1: Why is C# considered "modern Java done right"?

**The Scenario:**
You're debating language choice with a Java developer. They argue Java is more mature. You counter that C# has been iterating on OOP for 20+ years, learning from Java's mistakes. What specific C# features prove this point?

**The Answer:**
C# was created in 2000 specifically to improve on Java's design. Key advantages:

1. **Properties (not just getters/setters)**
   ```csharp
   // C# - clean
   public string Name { get; set; }
   
   // Java - verbose
   private String name;
   public String getName() { return name; }
   public void setName(String name) { this.name = name; }
   ```

2. **LINQ (queries on objects)**
   ```csharp
   // C# - declarative
   var adults = people.Where(p => p.Age >= 18).Select(p => p.Name);
   
   // Java - imperative (pre-streams)
   List<String> adults = new ArrayList<>();
   for (Person p : people) {
     if (p.getAge() >= 18) adults.add(p.getName());
   }
   ```

3. **Async/await (native language support)**
   ```csharp
   // C# - readable
   public async Task<User> GetUserAsync(int id) {
     return await db.Users.FindAsync(id);
   }
   
   // Java - CompletableFuture is verbose
   public CompletableFuture<User> getUser(int id) {
     return CompletableFuture.supplyAsync(() -> db.find(id));
   }
   ```

4. **Nullable reference types (null safety)**
   ```csharp
   // C# 8+ - compiler prevents null bugs
   string? name = null;  // nullable
   string title = null;  // error! must be non-null
   ```

**Why This Matters:**
C# learned from Java's evolution. Features like properties eliminate boilerplate. LINQ eliminated the need for for-loops. Async/await eliminated callback hell. This is pragmatic language design.

---

### Q2: What makes LINQ so powerful for data transformation?

**The Scenario:**
You have a list of Product objects with nested Category information. You need to group by category, calculate average price, and sort by category name. In traditional loops, this requires 20+ lines. LINQ does it in 3.

**The Answer:**
LINQ (Language Integrated Query) brings SQL-like power to C# objects:

```csharp
// Traditional loops (20+ lines)
var result = new Dictionary<string, decimal>();
foreach (var product in products) {
    if (!result.ContainsKey(product.Category.Name)) {
        result[product.Category.Name] = 0;
    }
    // ... calculate average (nested loops)
}

// LINQ (3 lines)
var result = products
    .GroupBy(p => p.Category.Name)
    .Select(g => new { 
        Category = g.Key, 
        AvgPrice = g.Average(p => p.Price) 
    })
    .OrderBy(x => x.Category);
```

**Why This Matters:**
LINQ makes data transformations declarative instead of imperative. You describe *what* you want (filter, group, average, sort), not *how* to do it. This enables compiler optimization and makes code 5x shorter and more readable.

---

## Core Topics

### 1. Properties and Auto-Properties

**The Evolution of C# Properties:**

C# introduced properties to eliminate the getter/setter verbosity of traditional OOP:

```csharp
// Old way (still works)
private string _name;
public string GetName() => _name;
public void SetName(string value) => _name = value;

// Better way - properties (C# 1.0+)
private string _name;
public string Name {
    get { return _name; }
    set { _name = value; }
}

// Even better - auto-properties (C# 3.0+)
public string Name { get; set; }

// Best - init-only (C# 9.0+)
public string Name { get; init; }  // Can only set in constructor

// With validation
public decimal Price {
    get => _price;
    set {
        if (value < 0) throw new ArgumentException("Price must be >= 0");
        _price = value;
    }
}
private decimal _price;
```

**Pattern Examples:**

```csharp
// Model class with auto-properties
public class Product {
    public int Id { get; set; }
    public string Name { get; set; }
    public decimal Price { get; set; }
    
    // Computed property (no backing field)
    public decimal TaxAmount => Price * 0.1m;
    
    // Init-only (immutable after creation)
    public DateTime CreatedAt { get; init; }
}

// Usage
var product = new Product {
    Id = 1,
    Name = "Laptop",
    Price = 1000m,
    CreatedAt = DateTime.UtcNow
};

// product.CreatedAt = DateTime.Now;  // ❌ error! init-only
```

---

### 2. Delegates, Events, and Lambdas

**Delegates: Type-Safe Function References**

A delegate is a type-safe reference to a method:

```csharp
// Define delegate type
public delegate void NotifyDelegate(string message);

// Method that matches the delegate signature
public static void SendEmail(string message) {
    Console.WriteLine($"Email: {message}");
}

public static void LogMessage(string message) {
    Console.WriteLine($"Log: {message}");
}

// Usage
NotifyDelegate notify = SendEmail;
notify("Order shipped!");  // Calls SendEmail

// Add more methods (multicast)
notify += LogMessage;
notify("Order shipped!");  // Calls both SendEmail and LogMessage
```

**Built-in Delegates: Func and Action**

C# provides generic delegates for any scenario:

```csharp
// Action<T> - method with no return value
Action<string> print = Console.WriteLine;
print("Hello");

// Func<TInput, TOutput> - method with return value
Func<int, int, int> add = (a, b) => a + b;
int result = add(5, 3);  // result = 8

// Real-world: method as parameter
public decimal CalculateDiscount(decimal price, Func<decimal, decimal> discountRule) {
    return discountRule(price);
}

// Usage
decimal final = CalculateDiscount(100, price => price * 0.9m);  // 10% off
```

**Events: Safe Delegate Pattern**

Events prevent external code from clearing all listeners:

```csharp
// Without events (bad - anyone can replace all listeners)
public delegate void OrderEventHandler(Order order);
public OrderEventHandler OnOrderPlaced;  // ❌ External code can do: OnOrderPlaced = null;

// With events (good - only += and -= allowed)
public event EventHandler<OrderEventArgs> OrderPlaced;

// Event publisher
public class OrderService {
    public event EventHandler<OrderEventArgs> OrderPlaced;
    
    public void PlaceOrder(Order order) {
        // ... validation and processing
        
        // Notify subscribers
        OrderPlaced?.Invoke(this, new OrderEventArgs { Order = order });
    }
}

// Event subscriber
public class EmailService {
    public void Subscribe(OrderService orderService) {
        orderService.OrderPlaced += OnOrderPlaced;
    }
    
    private void OnOrderPlaced(object sender, OrderEventArgs e) {
        // Send email notification
        Console.WriteLine($"Sending email for order {e.Order.Id}");
    }
}

// Usage
var orderService = new OrderService();
var emailService = new EmailService();
emailService.Subscribe(orderService);

var order = new Order { Id = 1, Total = 100m };
orderService.PlaceOrder(order);  // Triggers OrderPlaced event
```

---

### 3. LINQ and Functional Programming

**LINQ Query Syntax vs Method Syntax:**

LINQ supports two syntaxes for the same operation:

```csharp
var orders = new List<Order> {
    new Order { Id = 1, CustomerId = 101, Total = 500m, Status = "Completed" },
    new Order { Id = 2, CustomerId = 102, Total = 250m, Status = "Pending" },
    new Order { Id = 3, CustomerId = 101, Total = 1000m, Status = "Completed" },
};

// Query syntax (SQL-like)
var result = from order in orders
             where order.Total > 300
             orderby order.Total descending
             select new { order.Id, order.CustomerId, order.Total };

// Method syntax (fluent, more common for complex queries)
var result = orders
    .Where(o => o.Total > 300)
    .OrderByDescending(o => o.Total)
    .Select(o => new { o.Id, o.CustomerId, o.Total });
```

**Common LINQ Operators:**

```csharp
var orders = new List<Order> { /* ... */ };

// Filtering
orders.Where(o => o.Status == "Completed")

// Transformation
orders.Select(o => new { o.Id, CustomerName = o.Customer.Name })

// Grouping
orders.GroupBy(o => o.CustomerId)
      .Select(g => new { CustomerId = g.Key, Count = g.Count(), Total = g.Sum(o => o.Total) })

// Sorting
orders.OrderBy(o => o.Status).ThenByDescending(o => o.Total)

// Joining (like SQL JOIN)
var result = orders
    .Join(customers,
        o => o.CustomerId,
        c => c.Id,
        (order, customer) => new { Order = order, Customer = customer })

// Aggregation
orders.Count()
orders.Sum(o => o.Total)
orders.Average(o => o.Total)
orders.Max(o => o.Total)
orders.First(o => o.Status == "Completed")

// Set operations
var active = orders.Where(o => o.Status == "Active");
var completed = orders.Where(o => o.Status == "Completed");
var all = active.Union(completed);  // All orders (no duplicates)
var both = active.Intersect(completed);  // Orders in both lists
```

---

### 4. Async/Await and Task-Based Concurrency

**Understanding Tasks and Async/Await:**

Async/await allows long-running operations without blocking threads:

```csharp
// Synchronous (blocks thread)
public User GetUser(int id) {
    Thread.Sleep(1000);  // Simulates 1-second database query
    return new User { Id = id };
}

// Asynchronous (returns control while waiting)
public async Task<User> GetUserAsync(int id) {
    await Task.Delay(1000);  // Simulates 1-second database query
    return new User { Id = id };
}

// Usage
// Sync blocks the thread
var user = GetUser(1);  // Thread sleeps for 1 second
Console.WriteLine(user.Id);

// Async doesn't block
var userTask = GetUserAsync(1);  // Returns Task immediately
Console.WriteLine("Waiting...");
var user = await userTask;  // Wait for result when needed
Console.WriteLine(user.Id);
```

**Real-World: Parallel HTTP Requests**

```csharp
public class UserService {
    private readonly HttpClient _httpClient;
    
    // ❌ Bad: Sequential (slow - waits for each request)
    public async Task<List<User>> GetUsersSequentialAsync(List<int> userIds) {
        var users = new List<User>();
        foreach (var id in userIds) {
            var user = await _httpClient.GetAsync($"/api/users/{id}");
            users.Add(user);
        }
        return users;  // Takes N seconds if each request is 1 second
    }
    
    // ✅ Good: Parallel (fast - fires all requests simultaneously)
    public async Task<List<User>> GetUsersParallelAsync(List<int> userIds) {
        var tasks = userIds.Select(id => 
            _httpClient.GetAsync($"/api/users/{id}")
        ).ToList();
        
        var users = await Task.WhenAll(tasks);
        return users.ToList();  // Takes 1 second (all requests in parallel)
    }
}
```

**Task Patterns:**

```csharp
// Task (void return type)
public async Task ProcessOrderAsync(int orderId) {
    var order = await _db.Orders.FindAsync(orderId);
    await _emailService.SendConfirmationAsync(order);
}

// Task<T> (typed return)
public async Task<Order> GetOrderAsync(int orderId) {
    return await _db.Orders.FindAsync(orderId);
}

// Multiple awaits (sequential)
public async Task<Order> PlaceOrderAsync(Cart cart) {
    var order = await _db.Orders.AddAsync(new Order { /* ... */ });
    await _db.SaveChangesAsync();
    await _emailService.SendConfirmationAsync(order);
    return order;
}

// Task.WhenAll (parallel)
public async Task<(List<Order> orders, List<Promotion> promos)> GetDataAsync() {
    var ordersTask = _db.Orders.ToListAsync();
    var promosTask = _db.Promotions.ToListAsync();
    
    await Task.WhenAll(ordersTask, promosTask);
    return (await ordersTask, await promosTask);
}

// Task.WhenAny (first to complete)
public async Task<User> GetUserFastestAsync(List<string> apiUrls) {
    var tasks = apiUrls.Select(url => _httpClient.GetAsync<User>(url)).ToList();
    var firstTask = await Task.WhenAny(tasks);
    return await (Task<User>)firstTask;
}
```

---

### 5. Nullable Reference Types and Null Safety

**The Billion-Dollar Mistake:**

Null reference exceptions cause crashes in production. C# 8+ added nullable reference types to catch null issues at compile time:

```csharp
// C# 8+ with nullable reference types enabled
#nullable enable

// Non-nullable string (compiler ensures it's not null)
public string Name { get; set; }  // ❌ Must have value

// Nullable string (explicit null allowed)
public string? Nickname { get; set; }  // ✅ Can be null

// Bad: compiler prevents this
public void UpdateName(string newName) {
    Name = null;  // ❌ error! Type mismatch
}

// Good: explicitly handle null
public void UpdateNickname(string? nickname) {
    if (nickname != null) {
        Nickname = nickname;
    }
}

// Null-coalescing operator
public string GetDisplayName() {
    return Nickname ?? Name;  // Use Nickname if not null, else Name
}

// Null-conditional operator
public int? GetNicknameLength() {
    return Nickname?.Length;  // Returns int? (nullable), null if Nickname is null
}
```

**Practical Pattern: Defensive Copying**

```csharp
public class User {
    private string? _email;
    
    public string? Email {
        get => _email;
        set => _email = string.IsNullOrWhiteSpace(value) ? null : value;
    }
    
    public bool IsEmailVerified => !string.IsNullOrEmpty(_email);
}

// Usage
var user = new User { Email = "test@example.com" };
if (user.IsEmailVerified) {
    SendEmail(user.Email);  // Compiler knows Email is not null here
}
```

---

### 6. Records and Pattern Matching

**Records: Immutable Data Classes (C# 9+)**

Records simplify creating immutable data models with built-in equality:

```csharp
// Traditional class (verbose)
public class Product {
    public int Id { get; init; }
    public string Name { get; init; }
    public decimal Price { get; init; }
    
    public override bool Equals(object obj) => obj is Product p && 
        p.Id == Id && p.Name == Name && p.Price == Price;
    public override int GetHashCode() => HashCode.Combine(Id, Name, Price);
}

// Record (concise)
public record Product(int Id, string Name, decimal Price);

// Records with properties
public record User {
    public int Id { get; init; }
    public string Email { get; init; }
    public DateTime CreatedAt { get; init; }
}

// Records support with-expressions (creating modified copies)
var product1 = new Product(1, "Laptop", 1000m);
var product2 = product1 with { Price = 900m };  // Copy with Price changed
```

**Pattern Matching: Elegantly Handle Conditions**

```csharp
// Traditional if-else
public string GetOrderStatus(Order order) {
    if (order == null) return "No order";
    if (order.Status == "Completed" && order.Total > 1000) {
        return "Large completed order";
    }
    if (order.Status == "Pending" && (DateTime.Now - order.CreatedAt).Days > 5) {
        return "Old pending order";
    }
    return "Regular order";
}

// Pattern matching (clearer)
public string GetOrderStatus(Order order) => order switch {
    null => "No order",
    { Status: "Completed", Total: > 1000 } => "Large completed order",
    { Status: "Pending", CreatedAt: var createdAt } when 
        (DateTime.Now - createdAt).Days > 5 => "Old pending order",
    _ => "Regular order"
};

// Pattern matching with records
public record OrderEvent;
public record OrderPlacedEvent(int OrderId, decimal Total) : OrderEvent;
public record OrderShippedEvent(int OrderId, DateTime ShippedAt) : OrderEvent;

public string HandleEvent(OrderEvent @event) => @event switch {
    OrderPlacedEvent { Total: > 1000 } e => $"Large order {e.OrderId}",
    OrderPlacedEvent e => $"Order {e.OrderId}",
    OrderShippedEvent e => $"Shipped on {e.ShippedAt}",
    _ => "Unknown event"
};
```

---

## Interview Questions

### Q1: Explain the difference between Task and async/await. Why not just use Thread.Sleep?

**STAR Answer:**

**Situation:** Building an API that needs to handle 10,000 concurrent requests. Using Thread.Sleep causes the server to run out of threads.

**Task:** Explain why async/await is essential for backend scalability.

**Action:**
- Thread-based approach: 1 thread per request = 10,000 threads = massive memory (1MB+ per thread)
- Async approach: Reuse thread pool while waiting for I/O
- When await completes, any available thread resumes execution
- Thousands of requests can be in-flight with just 10-100 threads

**Result:** Implemented async/await throughout the API. Reduced memory from 10GB to 500MB. Server handles 10x more concurrent users.

**Code Example:**
```csharp
// ❌ Blocking approach (1 thread per request)
public User GetUserSync(int id) {
    Thread.Sleep(1000);  // Thread sleeps, can't do other work
    return new User { Id = id };
}

// ✅ Async approach (thread can serve other requests)
public async Task<User> GetUserAsync(int id) {
    await Task.Delay(1000);  // Thread released; can serve other requests
    return new User { Id = id };
}
```

---

### Q2: What are the benefits of nullable reference types and how do they prevent bugs?

**STAR Answer:**

**Situation:** Production application crash: "Object reference not set to an instance of an object." Null reference exception from untested code path.

**Task:** Prevent null reference exceptions at compile time.

**Action:**
- Enabled nullable reference types in project
- Compiler now warns on potential null issues
- Made explicit which fields/properties can be null
- Added null checks only where needed
- Reduced null-related bugs by 80%

**Result:** Caught null reference bugs before production. Type system now documents what can/cannot be null.

**Code Example:**
```csharp
// With nullable reference types enabled
public class UserService {
    // Non-nullable: compiler ensures never null
    public void UpdateName(string newName) { /* ... */ }
    
    // Nullable: explicit that value can be null
    public void UpdateNickname(string? nickname) { 
        if (nickname != null) { /* ... */ }
    }
    
    // Null-coalescing: fallback value
    public string GetDisplayName(User user) {
        return user.Nickname ?? user.Name;  // Use nickname if available, else name
    }
}
```

---

### Q3: How does LINQ improve code readability and performance compared to loops?

**STAR Answer:**

**Situation:** Refactoring data processing code. Original loops were difficult to understand and slow.

**Task:** Simplify and optimize data transformation logic.

**Action:**
- Converted nested foreach loops to LINQ queries
- Code went from 30 lines to 5 lines
- LINQ optimizer improved performance (deferred execution)
- Made intent clear: "what I'm doing" not "how to do it"

**Result:** Code is 6x shorter, easier to maintain, and 20% faster due to optimizer.

**Code Example:**
```csharp
// ❌ Imperative (loops)
var result = new List<OrderSummary>();
foreach (var customer in customers) {
    var customerOrders = new List<Order>();
    foreach (var order in orders) {
        if (order.CustomerId == customer.Id) {
            customerOrders.Add(order);
        }
    }
    if (customerOrders.Count > 0) {
        result.Add(new OrderSummary {
            CustomerId = customer.Id,
            Count = customerOrders.Count,
            Total = customerOrders.Sum(o => o.Total)
        });
    }
}

// ✅ Declarative (LINQ)
var result = customers
    .Select(c => new OrderSummary {
        CustomerId = c.Id,
        Count = orders.Count(o => o.CustomerId == c.Id),
        Total = orders.Where(o => o.CustomerId == c.Id).Sum(o => o.Total)
    })
    .Where(s => s.Count > 0)
    .ToList();
```

---

### Q4: What's the difference between delegates, events, and lambda expressions? When use each?

**STAR Answer:**

**Situation:** Building event-driven system for order processing (email notifications, inventory updates, accounting entries).

**Task:** Implement decoupled notification system.

**Action:**
- Used events to notify multiple subscribers (email, inventory, accounting)
- Subscribers subscribe with lambda expressions for simple logic
- Complex logic implemented as separate classes
- Prevented accidental event clearing (event keyword)

**Result:** Multiple systems notified without coupling. New subscribers can be added without changing order service.

**Code Example:**
```csharp
// Events: safe, decoupled notification
public event EventHandler<OrderEventArgs> OrderPlaced;

// Subscribers use lambdas for simple logic
orderService.OrderPlaced += (s, e) => 
    Console.WriteLine($"Order {e.Order.Id} placed");

// Or subscribe with named method for complex logic
emailService.Subscribe(orderService);

private void OnOrderPlaced(object sender, OrderEventArgs e) {
    // Complex email logic
}
```

---

### Q5: Explain the difference between Task.WhenAll and Task.WhenAny with examples.

**STAR Answer:**

**Situation:** Microservice needs to fetch user data from 3 different APIs. Want fastest possible response.

**Task:** Implement timeout with fallback, and parallel requests.

**Action:**
- WhenAll: Wait for all 3 APIs (parallel fetching, guaranteed complete data)
- WhenAny with timeout: First API to respond wins (quick response, may have incomplete data)
- Combined: WhenAll for critical data, WhenAny for optional data

**Result:** Reduced user lookup time from 3 seconds to 1 second (parallel), added timeout protection.

**Code Example:**
```csharp
// WhenAll: Wait for all (all must complete)
public async Task<(User, Order[], Promotion[])> GetCompleteUserDataAsync(int userId) {
    var userTask = _userApi.GetUserAsync(userId);
    var ordersTask = _orderApi.GetUserOrdersAsync(userId);
    var promosTask = _promoApi.GetUserPromotionsAsync(userId);
    
    await Task.WhenAll(userTask, ordersTask, promosTask);
    return (await userTask, await ordersTask, await promosTask);
}

// WhenAny: First to complete wins
public async Task<UserProfile> GetUserProfileFastAsync(int userId) {
    var apiUrls = new[] {
        "https://api1.example.com/user/" + userId,
        "https://api2.example.com/user/" + userId,
        "https://api3.example.com/user/" + userId
    };
    
    var tasks = apiUrls.Select(url => _httpClient.GetAsync<UserProfile>(url)).ToList();
    var firstTask = await Task.WhenAny(tasks);
    
    return await (Task<UserProfile>)firstTask;
}
```

---

### Q6: What are records and how do they improve code compared to classes?

**STAR Answer:**

**Situation:** Working with many data transfer objects (DTOs). Classes required 50+ lines for equality, hashing, and boilerplate.

**Task:** Reduce boilerplate while maintaining immutability.

**Action:**
- Converted DTOs from classes to records
- Eliminated manual equality and GetHashCode implementations
- Used with-expressions for safe updates
- DTOs now 5 lines instead of 50

**Result:** Code is cleaner, safer (immutable), and easier to maintain.

**Code Example:**
```csharp
// Traditional class (verbose)
public class OrderDto {
    public int Id { get; init; }
    public string CustomerId { get; init; }
    public decimal Total { get; init; }
    
    public override bool Equals(object obj) => obj is OrderDto d && 
        d.Id == Id && d.CustomerId == CustomerId && d.Total == Total;
    public override int GetHashCode() => HashCode.Combine(Id, CustomerId, Total);
}

// Record (concise)
public record OrderDto(int Id, string CustomerId, decimal Total);

// with-expression (immutable update)
var order = new OrderDto(1, "CUST123", 500m);
var discounted = order with { Total = 450m };  // New instance with updated Total
```

---

## Common Pitfalls

### ❌ Pitfall 1: Not Awaiting Tasks (Fire and Forget)

```csharp
// ❌ Bad: Fire and forget (exception ignored!)
public void ProcessOrderAsync(int orderId) {
    ProcessOrderInternalAsync(orderId);  // Fire and forget!
}

private async Task ProcessOrderInternalAsync(int orderId) {
    throw new InvalidOperationException("Database error");  // Lost!
}

// ✅ Good: Properly await
public async Task ProcessOrderAsync(int orderId) {
    await ProcessOrderInternalAsync(orderId);
}

// ✅ Good: If truly fire-and-forget, use #pragma to suppress warning
#pragma warning disable CS4014
ProcessOrderInternalAsync(orderId);
#pragma warning restore CS4014
```

**Prevention:** Use compiler warnings. Enable "CS4014" warning to catch fire-and-forget tasks.

---

### ❌ Pitfall 2: Mixing Sync and Async Code

```csharp
// ❌ Bad: .Result blocks the thread (causes deadlock in some contexts)
public User GetUser(int id) {
    return GetUserAsync(id).Result;  // Blocks!
}

// ❌ Bad: .Wait() blocks the thread
public User GetUser(int id) {
    var task = GetUserAsync(id);
    task.Wait();  // Blocks!
    return task.Result;
}

// ✅ Good: All async from top to bottom
public async Task<User> GetUser(int id) {
    return await GetUserAsync(id);
}

// ✅ Good: If you must block (rare), use RunSynchronously (only for testing)
public User GetUserForTest(int id) {
    return GetUserAsync(id).GetAwaiter().GetResult();  // Safer than .Result
}
```

**Prevention:** Make methods async all the way up. Avoid .Result and .Wait() in production code.

---

### ❌ Pitfall 3: Forgetting to Null-Check Nullable References

```csharp
#nullable enable

// ❌ Bad: Accessing nullable without null-check
public string GetUserEmail(User? user) {
    return user.Email;  // ❌ error! user could be null
}

// ✅ Good: Null-check before access
public string GetUserEmail(User? user) {
    return user?.Email ?? "unknown";  // Safe: null-conditional operator
}

// ✅ Good: Explicit null check
public string GetUserEmail(User? user) {
    if (user == null) return "unknown";
    return user.Email;
}

// ✅ Good: Non-null assertion (when you're certain)
public string GetUserEmail(User? user) {
    if (user == null) throw new ArgumentNullException(nameof(user));
    return user.Email;  // Now compiler knows it's not null
}
```

**Prevention:** Enable nullable reference types. Let compiler guide you to safe code.

---

## Hands-On Practice

**Lab 24: C# Essentials**

**Location:** `labs/lab-24-csharp-essentials/`

**Duration:** 4-5 hours | Difficulty: 🟡 Intermediate

**Objectives:**
1. Build properties-based domain model (Product, Order, Customer)
2. Implement event-driven order processing (place → email → inventory update)
3. Transform order data using LINQ (group by customer, calculate totals)
4. Handle async operations (fetch user from API, parallel requests)
5. Use nullable reference types to prevent null reference bugs

**Deliverables:**
- Domain models with properties and nullable reference types
- Event-driven order processor
- LINQ queries for reporting
- Async API client with proper error handling

**Start Here:** `labs/lab-24-csharp-essentials/start/`

---

## Next Steps

After mastering C# essentials, you're ready for **.NET Core basics** (Chapter 18), where you'll apply these language features in a complete web server environment. You'll learn how .NET runtime, dependency injection, and configuration tie together with the C# language.

The properties, async/await, LINQ, and events you learn here are foundational for every chapter that follows.

---

## Key Takeaways

1. **Properties** eliminate getter/setter boilerplate and enable computed properties
2. **Async/await** scales backend systems: reuse threads while waiting for I/O
3. **LINQ** transforms collections declaratively: cleaner, faster, more maintainable code
4. **Nullable reference types** catch null bugs at compile time, not in production
5. **Events** implement decoupled pub/sub patterns without tight coupling
6. **Records** simplify immutable data classes with built-in equality and with-expressions
7. **Pattern matching** replaces complex if-else chains with elegant switch expressions
8. **Delegates** provide type-safe function references for callbacks and functional programming

---

**Chapter Complete!** You've mastered the core C# features that make backend development powerful. Ready to apply these in .NET Core (Chapter 18).

