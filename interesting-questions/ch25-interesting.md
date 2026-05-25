# Interesting Questions – Chapter 25: Backend Testing and Quality

## Guidance
This chapter covers testing backend code: unit tests (isolated), integration tests (with dependencies), end-to-end tests (real environment). Each level catches different bugs; together they form confidence. Key concepts: test doubles (mocks, stubs, fakes), async testing, parameterized tests, error paths, test organization. Good testing practices prevent production bugs, enable refactoring safely, and accelerate development.

## Questions & Answers

### 1. What's the difference between unit, integration, and end-to-end tests?

- **Unit tests:** Test one component (service, method) in isolation; mock all dependencies. Fast (milliseconds), pinpointed (know exactly what failed), brittle (mock changes break tests). Example: test UserService.CreateUser without hitting database.
- **Integration tests:** Test multiple components together (service + repository + database). Medium speed (seconds), catches real interactions (dependencies work together), loose coupling to implementation. Example: test UserService.CreateUser with real database.
- **End-to-end tests:** Test entire app (API + database + external services). Slow (seconds to minutes), catches all bugs, requires full environment. Example: test POST /users end-to-end.

**Why it matters:** Each level catches different bugs. Together: confidence in code, dependencies, and end-to-end flows. Unit tests fast (run often); integration tests slower (run before commit); E2E tests slowest (run in CI/CD).

**Example:**
```csharp
// Unit test: isolated
[Test]
public void CreateUser_WithValidData_ReturnsUser() {
  var mockRepo = new Mock<IUserRepository>();
  mockRepo.Setup(r => r.Add(It.IsAny<User>())).Returns(new User { Id = 1 });
  
  var service = new UserService(mockRepo.Object);
  var user = service.CreateUser("Alice", "alice@example.com");
  
  Assert.That(user.Id, Is.EqualTo(1));
  mockRepo.Verify(r => r.Add(It.IsAny<User>()), Times.Once);
}

// Integration test: with real repository
[Test]
public void CreateUser_WithValidData_SavesAndReturnsUser() {
  var repository = new UserRepository(_db); // Real database
  var service = new UserService(repository);
  
  var user = service.CreateUser("Alice", "alice@example.com");
  
  Assert.That(user.Id, Is.GreaterThan(0));
  var saved = repository.GetById(user.Id);
  Assert.That(saved.Name, Is.EqualTo("Alice"));
}

// E2E test: entire API
[Test]
public async Task CreateUser_Via_Api_Returns201Created() {
  var client = new HttpClient { BaseAddress = new Uri("http://localhost:5000") };
  
  var response = await client.PostAsJsonAsync("/users", new { name = "Alice", email = "alice@example.com" });
  
  Assert.That(response.StatusCode, Is.EqualTo(HttpStatusCode.Created));
  var user = await response.Content.ReadAsAsync<User>();
  Assert.That(user.Id, Is.GreaterThan(0));
}
```

### 2. How do you test database interactions without a real database?

Options: (1) in-memory database (fast, not production-like), (2) test database (production-like, slower), (3) mock repository (fastest, no database). Choice depends on what you're testing. Unit test service: mock repository (no DB). Integration test repository: use test database (real queries).

**Why it matters:** Real database slow; in-memory fast. For unit tests (many), use in-memory or mock. For integration tests (fewer), use real database to catch real bugs.

**Example:**
```csharp
// In-memory (fast, simple)
var options = new DbContextOptionsBuilder<AppDbContext>()
  .UseInMemoryDatabase(databaseName: "test")
  .Options;
var db = new AppDbContext(options);
var repo = new UserRepository(db);

var user = repo.Add(new User { Name = "Alice" });
Assert.That(user.Id, Is.GreaterThan(0)); // Works

// Test database (production-like)
var connString = "Server=localhost;Database=TestDb;...";
var options = new DbContextOptionsBuilder<AppDbContext>()
  .UseSqlServer(connString)
  .Options;
var db = new AppDbContext(options);
// ... same test, runs against real SQL Server

// Mock (fastest)
var mockRepo = new Mock<IUserRepository>();
mockRepo.Setup(r => r.Add(It.IsAny<User>())).Returns(new User { Id = 1 });
// ... test service, no database at all
```

### 3. Why are test doubles (mocks, stubs, fakes) important for isolation?

Test double: fake implementation replacing real dependency. (1) Stub: returns hardcoded values (UserService returns user), (2) Mock: tracks method calls (was Add called with correct user?), (3) Fake: minimal working implementation (in-memory database). Benefits: isolation (test component alone), speed (no external I/O), reliability (no network/database flakiness).

**Why it matters:** Without isolation, test failures are hard to debug (which component failed? controller? service? database?). With isolation, know exactly what failed. Mocks verify interactions; stubs verify behavior.

**Example:**
```csharp
// Stub: returns data
var stubRepo = new Mock<IUserRepository>();
stubRepo.Setup(r => r.GetById(1)).Returns(new User { Id = 1, Name = "Alice" });
var service = new UserService(stubRepo.Object);

var user = service.GetUser(1);
Assert.That(user.Name, Is.EqualTo("Alice")); // Tests service behavior

// Mock: verifies interaction
var mockRepo = new Mock<IUserRepository>();
var service = new UserService(mockRepo.Object);

service.CreateUser("Alice", "alice@example.com");
mockRepo.Verify(r => r.Add(It.Is<User>(u => u.Name == "Alice")), Times.Once); // Verifies interaction

// Fake: minimal implementation
public class FakeUserRepository : IUserRepository {
  private List<User> _users = new();
  
  public User Add(User user) {
    user.Id = _users.Count + 1;
    _users.Add(user);
    return user;
  }
  
  public User GetById(int id) => _users.FirstOrDefault(u => u.Id == id);
}

var fakeRepo = new FakeUserRepository();
var service = new UserService(fakeRepo);
// ... test with minimal working implementation
```

### 4. How do you test async code and ensure tests don't become flaky?

Async testing: use async test methods, await all async calls. Flakiness: async code with timing issues (race conditions, timeouts). To prevent: (1) don't use Thread.Sleep (flaky timing), (2) use timeouts (CancellationToken with timeout), (3) use fakes for timing (control time flow). Example: test timeout on slow request; don't actually wait 30 seconds.

**Why it matters:** Flaky tests fail intermittently; destroy confidence. Developers stop running tests. Must be deterministic.

**Example:**
```csharp
// Flaky: relies on timing
[Test]
public async Task LoadUser_WhenSlow_TimesOut() {
  var service = new UserService(); // Real service; actual API call
  
  var task = service.GetUserAsync(1);
  Task.Delay(5000).Wait(); // Sleep 5 seconds hoping it times out; unreliable
  
  // Sometimes succeeds before 5s, sometimes after; test is flaky
}

// Better: use timeout
[Test]
[Timeout(2000)] // Test fails if exceeds 2 seconds
public async Task LoadUser_WhenSlow_TimesOut() {
  var mockHttpClient = new Mock<HttpClient>();
  mockHttpClient.Setup(c => c.GetAsync(It.IsAny<string>()))
    .Returns(async () => {
      await Task.Delay(10000); // Simulate slow response
      return new HttpResponseMessage();
    });
  
  var service = new UserService(mockHttpClient.Object);
  
  Assert.ThrowsAsync<OperationCanceledException>(
    () => service.GetUserAsync(1, cancellationToken: CancellationToken.FromTimeout(TimeSpan.FromSeconds(1)))
  );
}

// Best: fake time
[Test]
public async Task LoadUser_WhenSlow_TimesOut() {
  var fakeTimer = new FakeTimer();
  var mockService = new Mock<IUserService>();
  mockService.Setup(s => s.GetUserAsync(It.IsAny<int>()))
    .Returns(async () => {
      await fakeTimer.Delay(10000); // Fake delay
      return new User();
    });
  
  var task = mockService.Object.GetUserAsync(1);
  fakeTimer.Advance(TimeSpan.FromSeconds(15)); // Fake time passing
  
  // Test completes instantly; no real waiting
  Assert.ThrowsAsync<TimeoutException>(() => task);
}
```

### 5. What makes parameterized tests reduce duplication?

Parameterized test: run same test logic with different inputs. Example: test email validation with multiple emails ("valid@example.com" → true, "invalid" → false, "" → false). Without parameterization: 3 test methods (duplicated). With parameterization: 1 test method, 3 data sets.

**Why it matters:** Reduces duplicate test code. Easier to maintain (change logic once). More comprehensive (easy to add more cases).

**Example:**
```csharp
// Without parameterization: duplicated
[Test]
public void ValidateEmail_WithValidEmail_ReturnsTrue() {
  Assert.That(EmailValidator.IsValid("alice@example.com"), Is.True);
}

[Test]
public void ValidateEmail_WithInvalidEmail_ReturnsFalse() {
  Assert.That(EmailValidator.IsValid("invalid"), Is.False);
}

[Test]
public void ValidateEmail_WithEmpty_ReturnsFalse() {
  Assert.That(EmailValidator.IsValid(""), Is.False);
}

// With parameterization: DRY
[TestCase("alice@example.com", true)]
[TestCase("invalid", false)]
[TestCase("", false)]
[TestCase("bob@example.co.uk", true)]
[TestCase("no-at-sign.com", false)]
public void ValidateEmail(string email, bool expected) {
  Assert.That(EmailValidator.IsValid(email), Is.EqualTo(expected));
}
```

### 6. How do you test error paths and exception handling?

Error path testing: verify correct exception thrown with message, test exception handling (catch, retry, log). Example: test CreateUser with null email → ArgumentNullException. Test timeout on API call → retries 3 times. Without error testing: bugs in error handling (crash instead of graceful degradation).

**Why it matters:** Most bugs in error handling; most untested code in error paths. Test them; catch bugs before production.

**Example:**
```csharp
// Test exception throwing
[Test]
public void CreateUser_WithNullEmail_ThrowsArgumentNullException() {
  var service = new UserService(new Mock<IUserRepository>().Object);
  
  Assert.Throws<ArgumentNullException>(() => service.CreateUser("Alice", null));
}

// Test exception handling
[Test]
public async Task GetUser_WhenTimeout_RetriesAndSucceeds() {
  var mockService = new Mock<IUserService>();
  mockService.SetupSequence(s => s.GetUserAsync(1))
    .ThrowsAsync(new TimeoutException())
    .ThrowsAsync(new TimeoutException())
    .ReturnsAsync(new User { Id = 1 }); // 3rd attempt succeeds
  
  var service = new ResilientUserService(mockService.Object, retries: 3);
  var user = await service.GetUserAsync(1); // Should retry and succeed
  
  Assert.That(user.Id, Is.EqualTo(1));
  mockService.Verify(s => s.GetUserAsync(1), Times.Exactly(3));
}

// Test graceful degradation
[Test]
public void LogError_WhenLogServiceFails_DoesNotThrow() {
  var mockLogger = new Mock<ILogger>();
  mockLogger.Setup(l => l.Log(It.IsAny<string>())).Throws(new Exception("Log failed"));
  
  var service = new UserService(logger: mockLogger.Object);
  
  Assert.DoesNotThrow(() => service.CreateUser("Alice", "alice@example.com"));
  // Service continues despite logger failure
}
```

### 7. What patterns prevent test code from becoming unmaintainable?

Test maintenance: (1) DRY principle (extract setup to helper methods), (2) clear naming (test name explains what's tested), (3) arrange-act-assert (setup, test, verify), (4) test fixtures (reusable setup), (5) builders (readable test data). Anti-pattern: duplicated setup, long tests, unclear assertions.

**Why it matters:** Unmaintainable tests are skipped (developers stop running them). Must be as maintainable as production code.

**Example:**
```csharp
// ❌ Unmaintainable: duplicated, unclear
[Test]
public void T1() {
  var u = new User { Id = 1, Name = "A" };
  var db = new AppDbContext();
  db.Users.Add(u);
  db.SaveChanges();
  var r = new UserRepository(db);
  var us = new UserService(r);
  var result = us.GetUser(1);
  Assert.That(result != null, Is.True);
}

// ✓ Maintainable: clear setup, DRY, AAA pattern
private UserService CreateUserServiceWithTestData() {
  var options = new DbContextOptionsBuilder<AppDbContext>()
    .UseInMemoryDatabase("test").Options;
  var db = new AppDbContext(options);
  var repo = new UserRepository(db);
  return new UserService(repo);
}

[Test]
public void GetUser_WithExistingId_ReturnsUser() {
  // Arrange
  var service = CreateUserServiceWithTestData();
  var user = new UserBuilder().WithId(1).WithName("Alice").Build();
  service.Add(user);
  
  // Act
  var result = service.GetUser(1);
  
  // Assert
  Assert.That(result, Is.Not.Null);
  Assert.That(result.Name, Is.EqualTo("Alice"));
}
```

### 8. Why is test organization and naming critical for debugging failures?

Test organization: group tests by component (UserServiceTests, UserRepositoryTests), organize into test classes. Naming: describe what's tested and expected outcome (GetUser_WithExistingId_ReturnsUser). When test fails: name explains quickly what broke (not "T1 failed"). Good organization: find failing test quickly.

**Why it matters:** Failing test: developer must understand what broke. Clear naming saves minutes; bad naming wastes time ("what's T1 testing? no idea").

**Example:**
```csharp
// ❌ Bad organization and naming
public class Tests {
  [Test]
  public void T1() { ... }
  
  [Test]
  public void T2() { ... }
}

// ✓ Good organization and naming
public class UserServiceTests {
  [TestFixture]
  public class CreateUserTests {
    [Test]
    public void WithValidData_ReturnsUser() { ... }
    
    [Test]
    public void WithDuplicateEmail_ThrowsException() { ... }
  }
  
  [TestFixture]
  public class GetUserTests {
    [Test]
    public void WithExistingId_ReturnsUser() { ... }
    
    [Test]
    public void WithNonexistentId_ReturnsNull() { ... }
  }
}

// Test failure output:
// ❌ FAIL: Tests.T1
// ✓ FAIL: UserServiceTests.CreateUserTests.WithDuplicateEmail_ThrowsException
// (Clear what failed immediately)
```

## Key Points

- **Unit/integration/E2E:** Each level catches different bugs; use all three
- **Test doubles:** Isolate components; use stubs (data), mocks (interactions), fakes (implementations)
- **Async testing:** Use async test methods, timeouts, and fake time; avoid Thread.Sleep
- **Parameterized tests:** Reduce duplication; test multiple cases in one test
- **Error paths:** Test exception throwing and handling; catch bugs before production
- **Test maintainability:** DRY, clear naming, AAA pattern, fixtures, builders
- **Organization and naming:** Group by component; name explains what's tested

## References
- NUnit Documentation: https://docs.nunit.org/
- Moq Documentation: https://github.com/moq/moq4
- xUnit.net Documentation: https://xunit.net/
- Test Naming Conventions: https://osherove.com/blog/2005/4/3/naming-standards-for-unit-tests.html
