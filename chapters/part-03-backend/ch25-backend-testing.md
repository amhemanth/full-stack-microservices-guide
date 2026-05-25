# Chapter 25: Backend Testing and Quality

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 1-9, Ch 17-23  
**Labs:** Lab 25 | Estimated Time: 4-5 hours

[<< Chapter 24: API Documentation](ch24-api-documentation.md) | [Main Table of Contents](../../README.md) | [Chapter 26: Real-Time Web with SignalR >>](ch26-real-time-signalr.md)

---

## Chapter Overview

Testing backend code ensures APIs work correctly, handle edge cases, and prevent regressions. This chapter covers unit testing (services, repositories), integration testing (with database), and end-to-end testing. You'll learn the testing pyramid: many unit tests, some integration tests, few E2E tests.

---

## Learning Objectives

1. **Design** testable code with dependencies mockable
2. **Implement** unit tests for services and repositories
3. **Apply** integration tests with test databases
4. **Explain** testing pyramid and test coverage strategies
5. **Troubleshoot** flaky tests and test isolation issues
6. **Optimize** test execution speed and resource usage

---

## Fun Conceptual Questions

### Q1: Why do companies hire QA teams if developers should write tests?

**The Scenario:**
Developer writes unit tests. Tests pass. Feature ships. Customer reports bug. QA finds edge case developer missed.

**The Answer:**
Different types of testing require different perspectives:

```csharp
// Unit test (developer writes)
// "Does OrderService.CreateOrder work with valid input?"
[Test]
public void CreateOrder_WithValidData_ReturnsOrder() {
    var service = new OrderService(mockRepo);
    var order = service.CreateOrder(validData);
    Assert.NotNull(order);
}

// QA test (QA writes)
// "What if user clicks checkout twice simultaneously?"
// "What if email invalid but passes regex?"
// "What if database is down?"
// Developer focuses on happy path
// QA finds edge cases and failure modes

// Developers test code works
// QA tests code handles failure gracefully
```

**Why This Matters:**
Developers and QA test differently. Developers test functionality. QA finds edge cases. Both needed for reliable software.

---

### Q2: Why is the testing pyramid important?

**The Scenario:**
100 integration tests, each taking 5 seconds. Test suite takes 500 seconds. Developers don't run tests (too slow). Bugs ship.

**The Answer:**
The testing pyramid guides test distribution:

```
       E2E (few - slow, brittle)
    Integration (some - medium speed)
 Unit (many - fast, isolated)
```

```csharp
// Unit tests: 1000 tests, 1 second total
// Test service logic in isolation, mock dependencies
[Test]
public void OrderService_CalculateDiscount_AppliesCorrectly() {
    var service = new OrderService(mockRepository);
    var discount = service.CalculateDiscount(100);
    Assert.AreEqual(10, discount);  // 10% discount
}

// Integration tests: 100 tests, 100 seconds total
// Test with real database, real email service
// Slower, but test real interactions
[Test]
public async Task OrderService_CreateOrder_SavesToDatabase() {
    using var testDb = new TestDatabaseFixture();
    var service = new OrderService(new EfOrderRepository(testDb.Context));
    
    var order = await service.CreateOrderAsync(validData);
    
    var saved = await testDb.Context.Orders.FindAsync(order.Id);
    Assert.NotNull(saved);
}

// E2E tests: 10 tests, 100 seconds total
// Test entire flow: API call → processing → response
// Very slow, test only critical paths
[Test]
public async Task API_CreateOrder_Returns201() {
    var client = new HttpClient { BaseAddress = new Uri("http://localhost:5000") };
    var response = await client.PostAsync("/api/orders", new StringContent(validJson));
    Assert.AreEqual(201, (int)response.StatusCode);
}
```

**Why This Matters:**
Many fast unit tests catch bugs early. Fewer slow integration/E2E tests verify critical flows. Total test time reasonable (< 5 minutes), developers run tests frequently.

---

## Core Topics

### 1. Unit Testing with xUnit and Moq

**Basic Unit Test:**

```csharp
using Xunit;
using Moq;

public class OrderServiceTests {
    [Fact]
    public async Task CreateOrder_WithValidData_ReturnsOrder() {
        // Arrange
        var mockRepository = new Mock<IOrderRepository>();
        var service = new OrderService(mockRepository.Object);
        
        var request = new CreateOrderRequest {
            CustomerId = 1,
            Items = new List<CreateOrderItemRequest> {
                new CreateOrderItemRequest { ProductId = 1, Quantity = 2 }
            }
        };
        
        // Act
        var order = await service.CreateOrderAsync(request);
        
        // Assert
        Assert.NotNull(order);
        Assert.Equal(request.CustomerId, order.CustomerId);
    }
    
    [Fact]
    public async Task CreateOrder_WithNoItems_ThrowsException() {
        var mockRepository = new Mock<IOrderRepository>();
        var service = new OrderService(mockRepository.Object);
        
        var request = new CreateOrderRequest { Items = new List<CreateOrderItemRequest>() };
        
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CreateOrderAsync(request)
        );
        
        Assert.Contains("must have items", exception.Message);
    }
}
```

**Testing with Mocks:**

```csharp
[Test]
public async Task CreateOrder_CallsRepository() {
    // Arrange
    var mockRepository = new Mock<IOrderRepository>();
    var service = new OrderService(mockRepository.Object);
    
    var request = new CreateOrderRequest { CustomerId = 1 };
    
    // Act
    await service.CreateOrderAsync(request);
    
    // Assert: Verify repository.SaveAsync was called once with any Order
    mockRepository.Verify(r => r.SaveAsync(It.IsAny<Order>()), Times.Once);
}

[Test]
public async Task CreateOrder_WithProductOutOfStock_ReturnsError() {
    // Arrange
    var mockRepository = new Mock<IOrderRepository>();
    mockRepository
        .Setup(r => r.GetProductAsync(It.IsAny<int>()))
        .ReturnsAsync((Product)null);  // Product not found/out of stock
    
    var service = new OrderService(mockRepository.Object);
    
    // Act & Assert
    await Assert.ThrowsAsync<InvalidOperationException>(
        () => service.CreateOrderAsync(validRequest)
    );
}
```

---

### 2. Integration Testing

**Test Database Fixture:**

```csharp
public class DatabaseFixture : IAsyncLifetime {
    private readonly string _connectionString;
    public AppDbContext Context { get; private set; }
    
    public DatabaseFixture() {
        _connectionString = "Server=(local);Database=testdb_" + Guid.NewGuid() + ";Integrated Security=true;";
    }
    
    public async Task InitializeAsync() {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlServer(_connectionString)
            .Options;
        
        Context = new AppDbContext(options);
        await Context.Database.EnsureCreatedAsync();
    }
    
    public async Task DisposeAsync() {
        await Context.Database.EnsureDeletedAsync();
        Context.Dispose();
    }
}

public class OrderRepositoryIntegrationTests : IAsyncLifetime {
    private DatabaseFixture _fixture;
    private IOrderRepository _repository;
    
    public async Task InitializeAsync() {
        _fixture = new DatabaseFixture();
        await _fixture.InitializeAsync();
        _repository = new EfOrderRepository(_fixture.Context);
    }
    
    public async Task DisposeAsync() {
        await _fixture.DisposeAsync();
    }
    
    [Fact]
    public async Task SaveOrder_PersistsToDatabase() {
        // Arrange
        var order = new Order { CustomerId = 1, Total = 100 };
        
        // Act
        await _repository.SaveAsync(order);
        
        // Assert: Query database directly
        var saved = await _fixture.Context.Orders.FirstOrDefaultAsync(o => o.Id == order.Id);
        Assert.NotNull(saved);
        Assert.Equal(100, saved.Total);
    }
    
    [Fact]
    public async Task GetOrder_WithInvalidId_ReturnsNull() {
        var order = await _repository.GetByIdAsync(999);
        Assert.Null(order);
    }
}
```

---

### 3. Testing Web APIs

**API Integration Tests:**

```csharp
public class OrdersApiTests : IAsyncLifetime {
    private WebApplicationFactory<Program> _factory;
    private HttpClient _client;
    
    public async Task InitializeAsync() {
        _factory = new WebApplicationFactory<Program>();
        _client = _factory.CreateClient();
    }
    
    public async Task DisposeAsync() {
        _client.Dispose();
        _factory.Dispose();
    }
    
    [Fact]
    public async Task CreateOrder_WithValidData_Returns201() {
        // Arrange
        var request = new CreateOrderRequest {
            CustomerId = 1,
            Items = new List<CreateOrderItemRequest> {
                new CreateOrderItemRequest { ProductId = 1, Quantity = 2 }
            }
        };
        
        var content = new StringContent(
            JsonSerializer.Serialize(request),
            Encoding.UTF8,
            "application/json"
        );
        
        // Act
        var response = await _client.PostAsync("/api/orders", content);
        
        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        
        var responseContent = await response.Content.ReadAsAsync<CreateOrderResponse>();
        Assert.NotNull(responseContent.OrderId);
    }
    
    [Fact]
    public async Task GetOrder_WithInvalidId_Returns404() {
        var response = await _client.GetAsync("/api/orders/999");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
    
    [Fact]
    public async Task CreateOrder_Unauthorized_Returns401() {
        var request = new CreateOrderRequest { CustomerId = 1 };
        var content = new StringContent(
            JsonSerializer.Serialize(request),
            Encoding.UTF8,
            "application/json"
        );
        
        var response = await _client.PostAsync("/api/orders", content);
        
        // Not authenticated, should get 401
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
```

---

### 4. Mocking External Services

**Mocking Email and Payment Services:**

```csharp
[Fact]
public async Task CreateOrder_SendsConfirmationEmail() {
    // Arrange
    var mockEmailService = new Mock<IEmailService>();
    var mockPaymentService = new Mock<IPaymentService>();
    var realRepository = new OrderRepository(dbContext);
    
    var service = new OrderService(realRepository, mockEmailService.Object, mockPaymentService.Object);
    
    // Act
    var order = await service.CreateOrderAsync(validRequest);
    
    // Assert: Email was sent
    mockEmailService.Verify(
        e => e.SendAsync(
            It.IsAny<string>(),  // Email address
            "Order Confirmation",
            It.IsAny<string>()   // Email body
        ),
        Times.Once
    );
    
    // Assert: Payment was processed
    mockPaymentService.Verify(
        p => p.ChargeAsync(It.IsAny<decimal>()),
        Times.Once
    );
}
```

---

### 5. Test Coverage and Metrics

**Running Tests with Coverage:**

```bash
# Install coverage tool
dotnet add package OpenCover

# Run tests with coverage
dotnet test /p:CollectCoverage=true /p:CoverageFormat=cobertura

# View coverage report
# Look for OpenCover.xml or coverage.json for coverage details
```

**Target Coverage (by test type):**

```
Unit tests:     80%+ coverage (most important logic)
Integration:    60%+ coverage (workflows)
Total:          70%+ coverage (critical paths)

Don't aim for 100% - diminishing returns
Focus on critical business logic
Accept technical/boilerplate code at low coverage
```

---

## Interview Questions

### Q1: Explain the testing pyramid and why it matters.

**STAR Answer:**

**Situation:** Test suite took 30 minutes to run. Developers didn't run tests. Bugs shipped.

**Task:** Redesign test strategy.

**Action:**
- Pyramid: Many unit tests (fast), some integration tests (medium), few E2E tests (slow)
- Increased unit tests from 10 to 500
- Reduced integration tests from 200 to 50
- Total time: 30 mins → 2 mins
- Developers run tests frequently now

**Result:** Bugs caught early. Fast feedback. Better code quality.

---

### Q2: What's the difference between unit, integration, and E2E testing?

**STAR Answer:**

**Situation:** Different test types served different purposes. Needed clear testing strategy.

**Task:** Clarify test types.

**Action:**
- Unit: Service logic with mocks (1 second)
- Integration: Real database, mock external services (5 seconds)
- E2E: Full API call, real everything (30 seconds)

**Result:** Clear what each test type verifies. Right tests at right levels.

---

### Q3: How do you test async code in .NET?

**STAR Answer:**

**Situation:** Tests hung when testing async code. Deadlocks and race conditions.

**Task:** Test async correctly.

**Action:**
- Use async/await in test methods
- Use Task-returning test methods
- Use async assertions
- Never .Wait() on tasks

**Result:** Async tests work reliably without deadlocks.

---

### Q4: How do you handle database state in integration tests?

**STAR Answer:**

**Situation:** Tests affected each other. One test's data changed another test's results.

**Task:** Isolate test database state.

**Action:**
- Create fresh database per test
- Seed known data
- Clean up after test
- Use transactions that rollback

**Result:** Tests independent. No side effects. Reliable results.

---

### Q5: What's the purpose of mocking and when shouldn't you mock?

**STAR Answer:**

**Situation:** All services mocked. Integration issues not caught until production.

**Task:** Mock strategically.

**Action:**
- Mock external services (email, payment)
- Mock slow dependencies (http calls)
- Don't mock database (integration test it)
- Don't mock your own services (test them)

**Result:** Fast unit tests catch logic bugs. Integration tests catch real interaction bugs.

---

### Q6: How do you handle flaky tests?

**STAR Answer:**

**Situation:** Same test passed sometimes, failed sometimes. Made CI unreliable.

**Task:** Eliminate flakiness.

**Action:**
- Avoid timestamps (use fixed times in tests)
- Avoid random data (use deterministic test data)
- Avoid external APIs (mock them)
- Avoid parallelization (tests modify same resources)
- Add retry logic for known flaky tests

**Result:** Consistent test results. CI reliable.

---

## Common Pitfalls

### ❌ Pitfall 1: Testing Implementation Instead of Behavior

```csharp
// ❌ Bad: Tests implementation details
[Test]
public void OrderService_CreatesOrderObject() {
    var service = new OrderService(mockRepo);
    var order = service.CreateOrder(data);
    
    Assert.IsNotNull(order);  // Just checks object exists
    Assert.AreEqual(typeof(Order), order.GetType());  // Tests type
}

// ✅ Good: Tests behavior
[Test]
public void OrderService_CreateOrder_PersistsData() {
    var service = new OrderService(mockRepo);
    var order = service.CreateOrder(data);
    
    // Verify what matters: data saved correctly
    mockRepo.Verify(r => r.Save(It.IsAny<Order>()));
    Assert.Equal(data.CustomerId, order.CustomerId);
}
```

**Prevention:** Test behavior (what the user sees), not implementation (how it works).

---

### ❌ Pitfall 2: Not Cleaning Up After Tests

```csharp
// ❌ Bad: Test creates database, doesn't clean up
[Test]
public void TestCreateOrder() {
    var db = new AppDbContext();
    // ...
    // No cleanup, database file left behind
}

// ✅ Good: Clean up in finally or dispose
[Test]
public async Task TestCreateOrder() {
    using var fixture = new DatabaseFixture();
    await fixture.InitializeAsync();
    
    // ... test ...
    
    // Automatically cleaned up in IAsyncLifetime
}
```

**Prevention:** Use IAsyncLifetime or finally blocks to ensure cleanup.

---

### ❌ Pitfall 3: Overmocking (Mocking Everything)

```csharp
// ❌ Bad: Mocks your own classes (defeats purpose)
var mockOrder = new Mock<Order>();
var mockRepository = new Mock<IOrderRepository>();
var mockService = new Mock<IOrderService>();

// Now you're not testing anything real!

// ✅ Good: Only mock external dependencies
var mockEmailService = new Mock<IEmailService>();
var mockPaymentService = new Mock<IPaymentService>();
var realRepository = new OrderRepository(dbContext);
var realService = new OrderService(realRepository, mockEmailService.Object);

// Tests service and repository, mocks externals
```

**Prevention:** Mock external services, test your code.

---

## 🧪 Hands-On Practice

### Lab 25: Backend Testing
**Location:** `labs/lab-25-backend-testing/`  
**Time:** 4-5 hours | **Difficulty:** 🔴 Advanced

This lab suite focuses on ensuring the quality and reliability of your backend code through comprehensive testing strategies.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [xUnit Basics](../../labs/lab-25-backend-testing/ex-01-xunit-basics/README.md) | Write unit tests for domain entities and value objects. |
| **Ex 02** | [Assertions](../../labs/lab-25-backend-testing/ex-02-assertions/README.md) | Use FluentAssertions for expressive tests. |
| **Ex 03** | [Moq](../../labs/lab-25-backend-testing/ex-03-moq/README.md) | Use Moq to mock repositories and external services. |
| **Ex 04** | [Integration Tests](../../labs/lab-25-backend-testing/ex-04-integration-tests/README.md) | Test database interactions using EF Core in-memory or SQLite. |
| **Ex 05** | [Testcontainers](../../labs/lab-25-backend-testing/ex-05-testcontainers/README.md) | Run integration tests against real Docker containers. |
| **Ex 06** | [WebApplicationFactory](../../labs/lab-25-backend-testing/ex-06-webapplicationfactory/README.md) | Test Web API endpoints in-memory. |
| **Ex 07** | [Mutation Testing](../../labs/lab-25-backend-testing/ex-07-mutation-testing/README.md) | Use Stryker to test the quality of your tests. |
| **Ex 08** | [Fuzzing](../../labs/lab-25-backend-testing/ex-08-fuzzing/README.md) | Use fuzz testing to find edge cases. |

**Prerequisites:**
- Lab 24 (API Documentation) completed

**Learning Outcomes:**
- Proficiency with xUnit and Moq
- Ability to write effective unit and integration tests
- Understanding of test isolation and data management
- Skill in measuring and improving test coverage

---

## ➡️ Next Steps

With your backend fully tested, you're ready to add real-time capabilities. In **Chapter 26: Real-Time Web with SignalR**, you'll learn how to push updates to clients instantly using WebSockets.

---

## 🧠 Key Takeaways

1. **Testing pyramid** guides distribution: many unit tests, some integration, few E2E
2. **Unit tests** use mocks for speed and isolation
3. **Integration tests** use real database to verify interactions
4. **E2E tests** verify full workflows but are slow
5. **Mock external services** (email, payment, HTTP)
6. **Don't mock your own code** - test it instead
7. **Clean up test data** between tests for isolation
8. **Measure coverage** targeting 70%+ on critical code
9. **Fix flaky tests** immediately - unreliable tests are worse than none
10. **Test behavior, not implementation** - implementation changes shouldn't break tests


---

## 🧠 Interesting Questions
[Read Chapter 25 Interesting Questions](../../interesting-questions/ch25-interesting.md)

## 🎤 Interview Prep
[Read Chapter 25 Interview Questions](../../interviews/ch25-interviews.md)



## 💻 Coding Drills
[Start Chapter 25 Coding Drills](../../coding-drills/ch25-coding-drills.md)
