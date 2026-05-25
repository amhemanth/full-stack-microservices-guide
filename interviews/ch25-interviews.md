# Interviews – Chapter 25: Backend Testing and Quality

## How to Use This File
- 8 detailed questions on testing strategies and patterns
- Unit, integration, and E2E examples with test doubles
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Distinguish unit, integration, and E2E tests.

**Answer:** Unit: test single function/class (fast, isolated). Integration: test multiple components + database (slower, realistic). E2E: test entire application via UI/API (slowest, true user flow). Use all three: unit for speed, integration for bugs, E2E for confidence.

**Code Example:**
```csharp
// Unit test: test business logic in isolation
[Test]
public void CalculateDiscount_UserHas100Orders_Returns10Percent() {
  var user = new User { OrderCount = 100 };
  var discount = _discountCalculator.CalculateDiscount(user);
  Assert.That(discount, Is.EqualTo(0.10));
}
// Fast: no database, no HTTP, just logic
// Simple: easy to understand, maintain
// Brittle: doesn't catch integration bugs

// Integration test: test service + repository + database
[Test]
public void CreateUser_WithValidEmail_SavesAndReturnsId() {
  // Arrange: set up real (in-memory) database
  var dbContext = new InMemoryDbContext();
  var repository = new UserRepository(dbContext);
  var service = new UserService(repository);
  
  // Act: call service
  var user = service.Create(new CreateUserRequest { 
    Name = "Alice", 
    Email = "alice@example.com" 
  });
  
  // Assert: verify database + response
  Assert.That(user.Id, Is.GreaterThan(0));
  Assert.That(dbContext.Users.Count(), Is.EqualTo(1));
}
// Slower: uses database
// More realistic: finds bugs in data access
// More setup: need database

// E2E test: test entire application via API/UI
[Test]
public async Task CreateUser_ViaApi_Returns201AndUserHasId() {
  // Arrange: start real server
  var client = new HttpClient { BaseAddress = new Uri("https://localhost:5001") };
  
  // Act: POST /users via HTTP
  var response = await client.PostAsJsonAsync("/users", new {
    name = "Alice",
    email = "alice@example.com"
  });
  
  // Assert: verify HTTP response + database
  Assert.That(response.StatusCode, Is.EqualTo(HttpStatusCode.Created));
  var body = await response.Content.ReadAsAsync<UserDto>();
  Assert.That(body.Id, Is.GreaterThan(0));
}
// Slowest: real server, HTTP
// Most realistic: true user flow
// Hardest to debug: multiple layers

// Test pyramid:
// Unit: 70% (fast, many)
// Integration: 20% (slower, fewer)
// E2E: 10% (slowest, critical paths only)
```

### Q2. How do you use test doubles (mocks, stubs, fakes)?

**Answer:** Test double: replaces real dependency. Stub: fake data (returns 200 OK). Mock: verifies calls (check method called). Fake: working implementation (in-memory database). Use to isolate unit under test.

**Code Example:**
```csharp
// Stub: fake data
var stubRepository = Substitute.For<IUserRepository>();
stubRepository.GetById(1).Returns(new User { Id = 1, Name = "Alice" });

var service = new UserService(stubRepository);
var user = service.GetUser(1);
Assert.That(user.Name, Is.EqualTo("Alice")); // Stub returns fake data

// Mock: verify calls
var mockRepository = new Mock<IUserRepository>();
var mockLogger = new Mock<ILogger>();

var service = new UserService(mockRepository.Object, mockLogger.Object);
service.DeleteUser(1);

mockRepository.Verify(r => r.Delete(1), Times.Once); // Verify Delete called
mockLogger.Verify(l => l.LogInformation(It.IsAny<string>()), Times.Once); // Verify Log called

// Fake: working implementation
public class InMemoryUserRepository : IUserRepository {
  private List<User> _users = new();
  
  public User GetById(int id) => _users.FirstOrDefault(u => u.Id == id);
  public void Add(User user) {
    user.Id = _users.Max(u => u.Id) + 1; // Auto-increment
    _users.Add(user);
  }
  public void Delete(int id) => _users.RemoveAll(u => u.Id == id);
}

var fakeRepository = new InMemoryUserRepository();
fakeRepository.Add(new User { Name = "Alice" });
var user = fakeRepository.GetById(1);
Assert.That(user.Name, Is.EqualTo("Alice")); // Fake works like real

// Unit test with fake
var fakeRepo = new InMemoryUserRepository();
fakeRepo.Add(new User { Id = 1, Name = "Alice" });
var service = new UserService(fakeRepo);
service.DeleteUser(1);
Assert.That(fakeRepo.GetById(1), Is.Null); // Fake verifies behavior

// Use doubles to isolate
// Real database: integration test (slow)
// Fake database: unit test (fast, isolated)
```

### Q3. Why is async testing tricky and how do you test async code?

**Answer:** Async tricky: tests complete before async work finishes (false pass). Solution: await async methods; use async Task in test. Flakiness: async race conditions; use delays sparingly, deterministic mocks.

**Code Example:**
```csharp
// ❌ Flaky test: doesn't await
[Test]
public void FetchUserAsync_MakesHttpCall() {
  var mockHttp = new Mock<IHttpClient>();
  mockHttp.Setup(h => h.GetAsync(It.IsAny<string>()))
    .Returns(Task.FromResult(new HttpResponseMessage { StatusCode = 200 }));
  
  var service = new UserService(mockHttp.Object);
  service.FetchUserAsync(); // Returns Task, not awaited
  // Test completes before FetchUserAsync finishes!
  Assert.Pass(); // False pass
}

// ✓ Correct test: await async
[Test]
public async Task FetchUserAsync_MakesHttpCall() {
  var mockHttp = new Mock<IHttpClient>();
  mockHttp.Setup(h => h.GetAsync(It.IsAny<string>()))
    .ReturnsAsync(new HttpResponseMessage { StatusCode = 200 });
  
  var service = new UserService(mockHttp.Object);
  await service.FetchUserAsync(); // Await completion
  
  mockHttp.Verify(h => h.GetAsync(It.IsAny<string>()), Times.Once);
}

// ❌ Flaky test: race condition with delay
[Test]
public async Task ProcessOrderAsync_CompletesProcessing() {
  var service = new OrderService();
  service.ProcessOrderAsync(123); // Don't await; schedule background work
  
  await Task.Delay(100); // Hope processing finishes in 100ms
  Assert.That(service.IsProcessed(123), Is.True); // May fail on slow machine
}

// ✓ Deterministic: await completion
[Test]
public async Task ProcessOrderAsync_CompletesProcessing() {
  var service = new OrderService();
  await service.ProcessOrderAsync(123); // Await; wait for actual completion
  
  Assert.That(service.IsProcessed(123), Is.True); // Always passes if implementation works
}

// Async test pattern
[Test]
public async Task MyAsyncTest() {
  // Arrange
  var mockService = new Mock<IService>();
  mockService.Setup(s => s.GetDataAsync())
    .ReturnsAsync(new Data { Value = 42 });
  
  // Act
  var result = await mockService.Object.GetDataAsync();
  
  // Assert
  Assert.That(result.Value, Is.EqualTo(42));
}
```

### Q4. Explain parameterized tests and why they reduce duplication.

**Answer:** Parameterized tests: run same test with different data. Instead of 10 nearly-identical tests, 1 test with 10 data sets. Benefits: DRY (don't repeat), easier to add cases, clear test matrix.

**Code Example:**
```csharp
// ❌ Duplicate tests
[Test]
public void IsEmailValid_WithValidEmail1_ReturnsTrue() {
  Assert.That(_validator.IsValid("alice@example.com"), Is.True);
}

[Test]
public void IsEmailValid_WithValidEmail2_ReturnsTrue() {
  Assert.That(_validator.IsValid("bob@example.org"), Is.True);
}

[Test]
public void IsEmailValid_WithInvalidEmail1_ReturnsFalse() {
  Assert.That(_validator.IsValid("not-an-email"), Is.False);
}

[Test]
public void IsEmailValid_WithInvalidEmail2_ReturnsFalse() {
  Assert.That(_validator.IsValid("@example.com"), Is.False);
}

// ✓ Parameterized test (DRY)
[TestCase("alice@example.com", true)]
[TestCase("bob@example.org", true)]
[TestCase("not-an-email", false)]
[TestCase("@example.com", false)]
[TestCase("", false)]
public void IsEmailValid_WithVariousInputs_ReturnsExpected(string email, bool expected) {
  Assert.That(_validator.IsValid(email), Is.EqualTo(expected));
}

// Test matrix visible at a glance
// Valid: alice@example.com, bob@example.org
// Invalid: not-an-email, @example.com, ""

// Easier to add cases
// New case: just add [TestCase] attribute

// Data-driven approach
[TestCaseSource(nameof(GetEmailTestCases))]
public void IsEmailValid_WithVariousInputs_ReturnsExpected(string email, bool expected) {
  Assert.That(_validator.IsValid(email), Is.EqualTo(expected));
}

private static IEnumerable<TestCaseData> GetEmailTestCases() {
  yield return new TestCaseData("alice@example.com", true).SetName("Valid: alice@example.com");
  yield return new TestCaseData("bob@example.org", true).SetName("Valid: bob@example.org");
  yield return new TestCaseData("not-an-email", false).SetName("Invalid: no @");
  yield return new TestCaseData("@example.com", false).SetName("Invalid: no local part");
}

// Test output
// IsEmailValid_WithVariousInputs_ReturnsExpected (Valid: alice@example.com) ... PASS
// IsEmailValid_WithVariousInputs_ReturnsExpected (Valid: bob@example.org) ... PASS
// IsEmailValid_WithVariousInputs_ReturnsExpected (Invalid: no @) ... PASS
// IsEmailValid_WithVariousInputs_ReturnsExpected (Invalid: no local part) ... PASS
```

### Q5. How do you test error paths and edge cases?

**Answer:** Error paths: exceptions, edge cases (empty, null, boundary). Test: expected behavior under bad conditions (throws, returns error). Benefit: robustness; handles real-world problems.

**Code Example:**
```csharp
// Happy path: success case
[Test]
public void Divide_WithValidNumbers_ReturnsQuotient() {
  Assert.That(_calculator.Divide(10, 2), Is.EqualTo(5));
}

// Error path: division by zero
[Test]
public void Divide_WithZeroDivisor_ThrowsDivideByZeroException() {
  Assert.That(() => _calculator.Divide(10, 0), 
    Throws.TypeOf<DivideByZeroException>()
      .With.Message.Contains("Cannot divide by zero"));
}

// Edge case: negative numbers
[Test]
[TestCase(10, -2, -5)]
[TestCase(-10, 2, -5)]
[TestCase(-10, -2, 5)]
public void Divide_WithNegativeNumbers_ReturnsCorrectQuotient(int a, int b, int expected) {
  Assert.That(_calculator.Divide(a, b), Is.EqualTo(expected));
}

// Boundary: very large/small numbers
[Test]
public void Divide_WithVeryLargeNumbers_ReturnsQuotient() {
  Assert.That(_calculator.Divide(long.MaxValue, 2), Is.EqualTo(long.MaxValue / 2));
}

// Error handling in service
[Test]
public void CreateUser_WithDuplicateEmail_ThrowsException() {
  var email = "alice@example.com";
  _service.Create(new CreateUserRequest { Name = "Alice", Email = email });
  
  Assert.That(() => _service.Create(new CreateUserRequest { Name = "Bob", Email = email }),
    Throws.TypeOf<DuplicateEmailException>()
      .With.Message.Contains(email));
}

[Test]
public void CreateUser_WithEmptyName_ThrowsValidationException() {
  Assert.That(() => _service.Create(new CreateUserRequest { Name = "", Email = "alice@example.com" }),
    Throws.TypeOf<ValidationException>()
      .With.Message.Contains("Name"));
}

[Test]
public void CreateUser_WithNullEmail_ThrowsArgumentNullException() {
  Assert.That(() => _service.Create(new CreateUserRequest { Name = "Alice", Email = null }),
    Throws.TypeOf<ArgumentNullException>()
      .With.Message.Contains("email"));
}
```

### Q6. How do you maintain test code quality and avoid brittle tests?

**Answer:** Brittle tests: break easily; hard to maintain. Causes: tight coupling (implementation details), magic values, unclear assertions. Solutions: test behavior (not implementation), use constants, clear test structure (AAA), reusable fixtures.

**Code Example:**
```csharp
// ❌ Brittle test: implementation details
[Test]
public void GetUserFullName_WithFirstAndLastName_ReturnsFormatted() {
  var user = new User();
  user._firstName = "Alice"; // Private field; test breaks if renamed
  user._lastName = "Smith";
  
  Assert.That(user.FullName, Is.EqualTo("Alice Smith")); // Magic string; breaks if format changes
}

// ✓ Better: public API, clear assertion
[Test]
public void GetUserFullName_WithFirstAndLastName_ReturnsFormatted() {
  var user = new User { FirstName = "Alice", LastName = "Smith" };
  
  Assert.That(user.FullName, Is.EqualTo("Alice Smith"));
}

// ❌ Magic values
[Test]
public void CreateOrder_WithTen_Plus_Five_Items() {
  var order = _service.CreateOrder(10);
  _service.AddItems(order.Id, 5);
  
  Assert.That(_service.GetOrder(order.Id).ItemCount, Is.EqualTo(15)); // Why 15? Hard to understand
}

// ✓ Clear constants
[Test]
public void AddItems_WithExistingAndNewItems_CombinesCount() {
  const int initialItems = 10;
  const int itemsAdded = 5;
  const int expectedTotal = 15;
  
  var order = _service.CreateOrder(initialItems);
  _service.AddItems(order.Id, itemsAdded);
  
  Assert.That(_service.GetOrder(order.Id).ItemCount, Is.EqualTo(expectedTotal));
}

// ❌ Unclear structure
[Test]
public void UserService() {
  var repo = new InMemoryUserRepository();
  var user = new User { Id = 1, Name = "Alice", Email = "alice@example.com" };
  repo.Add(user);
  var service = new UserService(repo);
  service.UpdateUser(new UpdateUserRequest { Id = 1, Name = "Bob" });
  var updated = service.GetUser(1);
  Assert.That(updated.Name, Is.EqualTo("Bob"));
  Assert.That(updated.Email, Is.EqualTo("alice@example.com")); // What's being tested?
}

// ✓ Clear AAA structure
[Test]
public void UpdateUser_WithNewName_UpdatesNameOnly() {
  // Arrange
  var repository = new InMemoryUserRepository();
  var originalUser = new User { Id = 1, Name = "Alice", Email = "alice@example.com" };
  repository.Add(originalUser);
  var service = new UserService(repository);
  
  // Act
  service.UpdateUser(new UpdateUserRequest { Id = 1, Name = "Bob" });
  
  // Assert
  var updated = service.GetUser(1);
  Assert.That(updated.Name, Is.EqualTo("Bob"), "Name should be updated");
  Assert.That(updated.Email, Is.EqualTo("alice@example.com"), "Email should remain unchanged");
}

// Reusable fixtures
[TestFixture]
public class UserServiceTests {
  private InMemoryUserRepository _repository;
  private UserService _service;
  
  [SetUp]
  public void SetUp() {
    _repository = new InMemoryUserRepository();
    _service = new UserService(_repository);
  }
  
  [Test]
  public void CreateUser_WithValidData_ReturnsId() {
    var user = _service.Create(new CreateUserRequest { Name = "Alice", Email = "alice@example.com" });
    Assert.That(user.Id, Is.GreaterThan(0));
  }
  
  [Test]
  public void GetUser_WithExistingId_ReturnsUser() {
    var created = _service.Create(new CreateUserRequest { Name = "Alice", Email = "alice@example.com" });
    var retrieved = _service.GetUser(created.Id);
    Assert.That(retrieved.Name, Is.EqualTo("Alice"));
  }
}
```

### Q7. How do you organize tests for readability and maintenance?

**Answer:** Organization: group by class/feature; clear naming (method_condition_result); single assertion per test (usually). Benefit: easy to find tests, understand what breaks, add new tests.

**Code Example:**
```
Tests/
  UserServiceTests.cs
    CreateUser_Tests
      CreateUser_WithValidData_ReturnsId
      CreateUser_WithDuplicateEmail_ThrowsException
      CreateUser_WithEmptyName_ThrowsValidationException
    UpdateUser_Tests
      UpdateUser_WithNewName_UpdatesName
      UpdateUser_WithNullEmail_ThrowsException
    DeleteUser_Tests
      DeleteUser_WithExistingId_RemovesUser
      DeleteUser_WithNonExistentId_ThrowsNotFoundException

// File: UserServiceTests.cs
[TestFixture]
public class UserServiceTests {
  // Inner classes for organization
  [TestFixture]
  public class CreateUserTests {
    [Test]
    public void WithValidData_ReturnsId() { /* ... */ }
    
    [Test]
    public void WithDuplicateEmail_ThrowsException() { /* ... */ }
  }
  
  [TestFixture]
  public class UpdateUserTests {
    [Test]
    public void WithNewName_UpdatesName() { /* ... */ }
  }
  
  [TestFixture]
  public class DeleteUserTests {
    [Test]
    public void WithExistingId_RemovesUser() { /* ... */ }
  }
}

// Test naming: Method_Condition_Result
// Method: CreateUser
// Condition: WithValidData
// Result: ReturnsId

[Test]
public void CreateUser_WithValidData_ReturnsId() { /* ... */ }

[Test]
public void CreateUser_WithDuplicateEmail_ThrowsException() { /* ... */ }

// Single assertion per test (when possible)
[Test]
public void CreateUser_WithValidData_ReturnsId() {
  var result = _service.Create(...);
  Assert.That(result.Id, Is.GreaterThan(0)); // One assertion
}

[Test]
public void CreateUser_WithValidData_SetsDefaults() {
  var result = _service.Create(...);
  Assert.That(result.CreatedAt, Is.GreaterThan(DateTime.MinValue)); // Separate test for each behavior
}
```

### Q8. How do you test database interactions without a real database?

**Answer:** Real database in tests: slow, flaky (dependent on test data), hard to parallelize. Solution: in-memory database (SQLite, EF Core In-Memory), repository fakes. Benefits: fast, isolated, repeatable.

**Code Example:**
```csharp
// ❌ Real database (slow, flaky)
[Test]
public void CreateUser_SavesToDatabase() {
  // Depends on SQL Server running
  var dbContext = new AppDbContext(
    new DbContextOptionsBuilder<AppDbContext>()
      .UseSqlServer("Server=localhost;Database=TestDb")
      .Options
  );
  
  // Test data depends on other tests (flaky)
  var user = new User { Name = "Alice", Email = "alice@example.com" };
  dbContext.Users.Add(user);
  dbContext.SaveChanges();
  
  // Slow: real database I/O
  var result = dbContext.Users.FirstOrDefault(u => u.Email == "alice@example.com");
  Assert.That(result, Is.Not.Null);
  
  // Cleanup required; test order dependent
  dbContext.Users.Remove(user);
  dbContext.SaveChanges();
}

// ✓ In-memory database (fast, isolated)
[Test]
public void CreateUser_SavesToDatabase() {
  // Arrange: create in-memory database
  var dbContext = new AppDbContext(
    new DbContextOptionsBuilder<AppDbContext>()
      .UseInMemoryDatabase("TestDb")
      .Options
  );
  
  // Act: save user
  var user = new User { Name = "Alice", Email = "alice@example.com" };
  dbContext.Users.Add(user);
  dbContext.SaveChanges();
  
  // Assert: verify in-memory data
  var result = dbContext.Users.FirstOrDefault(u => u.Email == "alice@example.com");
  Assert.That(result, Is.Not.Null);
  Assert.That(result.Name, Is.EqualTo("Alice"));
  
  // No cleanup needed; each test isolated
}

// ✓ Repository fake (even better)
[Test]
public void UserService_CreateUser_CallsRepository() {
  var repository = new InMemoryUserRepository(); // Fake
  var service = new UserService(repository);
  
  var user = service.Create(new CreateUserRequest { Name = "Alice", Email = "alice@example.com" });
  
  Assert.That(user.Id, Is.GreaterThan(0));
  Assert.That(repository.GetById(user.Id).Name, Is.EqualTo("Alice"));
}

// In-memory database patterns
[TestFixture]
public class UserRepositoryTests {
  private AppDbContext _dbContext;
  
  [SetUp]
  public void SetUp() {
    var options = new DbContextOptionsBuilder<AppDbContext>()
      .UseInMemoryDatabase(Guid.NewGuid().ToString()) // Unique per test; isolated
      .Options;
    
    _dbContext = new AppDbContext(options);
    _dbContext.Database.EnsureCreated(); // Create schema
  }
  
  [TearDown]
  public void TearDown() {
    _dbContext.Dispose();
  }
  
  [Test]
  public void GetUser_WithExistingId_ReturnsUser() {
    var user = new User { Name = "Alice", Email = "alice@example.com" };
    _dbContext.Users.Add(user);
    _dbContext.SaveChanges();
    
    var result = _dbContext.Users.FirstOrDefault(u => u.Email == "alice@example.com");
    Assert.That(result, Is.Not.Null);
  }
}
```

## Rapid-Fire Checks

**Definitions:**
- **Unit test:** Test single unit (function/class) in isolation
- **Integration test:** Test multiple units together (with database)
- **E2E test:** Test entire application (UI/API to database)
- **Test double:** Mock, stub, or fake object
- **Mock:** Verify method calls
- **Stub:** Return fake data
- **Fake:** Working implementation (in-memory database)
- **Parameterized test:** Run same test with different data

**Trade-offs:**
- **Unit vs. integration:** Unit fast but misses integration bugs; integration slower but more realistic
- **Real vs. in-memory database:** Real finds bugs; in-memory fast and isolated
- **Single vs. multiple assertions:** Single clearer; multiple reduces setup duplication

**Pitfalls:**
1. Tests that don't await async → false passes
2. Brittle tests (magic values, tight coupling) → break constantly
3. Only happy path tests → miss real bugs
4. No error path testing → exceptions surprise in production
5. Test code duplication → hard to maintain
6. Tests dependent on order or shared state → flaky
7. Too many assertions → unclear what broke

## Cross-Links
- **Related chapters:** `ch07-backend-fundamentals.md` (testing in context), `ch18-dotnet-core.md` (dependency injection for testing)
- **Related labs:** Individual labs have test examples and patterns
