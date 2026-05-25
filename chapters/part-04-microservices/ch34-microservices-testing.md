# Chapter 34: Microservices Testing Strategies

> **"Testing distributed systems is hard. Not testing them is fatal."**

In this chapter, we explore the unique challenges of testing microservices and how to implement a comprehensive testing strategy that includes unit, integration, contract, and end-to-end tests. We will move beyond simple unit tests and embrace **Testcontainers**, **Pact**, and **Chaos Engineering**.

---

##  Chapter Overview

| Section | Description |
| :--- | :--- |
| **34.1 The Testing Pyramid** | Adapting the pyramid for microservices. |
| **34.2 Unit & Integration Testing** | Testing services in isolation with Docker. |
| **34.3 Contract Testing** | Ensuring services can talk to each other (Pact). |
| **34.4 End-to-End Testing** | Validating full business flows. |
| **34.5 Chaos Engineering** | Testing system resilience by injecting faults. |

---

## 34.1 The Testing Pyramid

### Shift Left
In microservices, we rely heavily on lower-level tests to ensure speed and reliability.

1.  **Unit Tests (70%):** Fast, isolated, mock dependencies. Test domain logic, validators, and mappers.
2.  **Integration Tests (20%):** Test service with its database and message bus (Testcontainers).
3.  **Contract Tests (5%):** Verify API compatibility between consumer and provider.
4.  **E2E Tests (5%):** Verify critical user journeys across multiple services.

### The "Microservices Testing Trophy"
Some argue for a "Testing Trophy" where Integration Tests are the biggest layer, as they provide the most value for the cost in a distributed system.

---

## 34.2 Unit & Integration Testing

### Unit Tests
Use xUnit and Moq. Focus on your **Domain Layer** and **Application Handlers**.
`csharp
[Fact]
public void Order_Should_Calculate_Total_Correctly()
{
    var order = new Order();
    order.AddItem(new Product("Laptop", 1000), 2);
    Assert.Equal(2000, order.Total);
}
`

### Integration Tests with Testcontainers
Don't mock the database in integration tests. Use **Testcontainers** to spin up real dependencies (SQL Server, RabbitMQ, Redis) in Docker.

`csharp
public class OrderIntegrationTests : IClassFixture<WebApplicationFactory<Program>>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _dbContainer = new PostgreSqlBuilder()
        .WithImage("postgres:15-alpine")
        .Build();

    public async Task InitializeAsync()
    {
        await _dbContainer.StartAsync();
        // Override connection string in WebApplicationFactory
    }

    [Fact]
    public async Task CreateOrder_ReturnsCreated()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/orders", new OrderDto());
        response.EnsureSuccessStatusCode();
    }
}
`

---

## 34.3 Contract Testing (Pact)

### The Problem
Service A (Consumer) expects Service B (Provider) to return { "price": 100 }.
Service B changes it to { "cost": 100 }.
Service A crashes in production.

### The Solution: Pact
Pact allows consumers to define expectations (contracts) that providers must verify.

1.  **Consumer Test:** "I expect a field 	otalPrice as a number." -> Generates a .pact JSON file.
2.  **Pact Broker:** Stores the contract.
3.  **Provider Test:** Downloads the pact and replays the request against itself to verify it matches.

---

## 34.4 End-to-End Testing

### Scope
Limit E2E tests to critical paths (e.g., "User can checkout"). They are slow, flaky, and hard to debug.

### Tools
- **Playwright:** For UI-driven E2E tests.
- **Postman/Newman:** For API-driven E2E tests.
- **Aspire Dashboard:** Use .NET Aspire to spin up the whole system and run tests against it.

---

## 34.5 Chaos Engineering

### Simmy
Use **Simmy** (part of Polly) to inject faults into your application *on purpose*.
- **Latency:** Make DB calls take 5 seconds.
- **Exceptions:** Throw SocketException randomly.
- **Goal:** Verify that your **Resilience Policies** (Retry, Circuit Breaker) actually work.

`csharp
var chaosPolicy = MonkeyPolicy.InjectExceptionAsync(with =>
    with.Fault(new Exception("Chaos!"))
        .InjectionRate(0.1) // 10% of requests fail
        .Enabled()
);
`

---

##  Hands-On Practice

### Lab 34: Microservices Testing
**Location:** labs/lab-34-microservices-testing/  
**Time:** 4-5 hours | **Difficulty:**  Advanced

This lab focuses on implementing a robust testing strategy for your microservices solution.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Integration Tests](../../labs/lab-34-microservices-testing/ex-01-integration-tests/README.md) | Use Testcontainers for database integration tests. |
| **Ex 02** | [Contract Testing](../../labs/lab-34-microservices-testing/ex-02-contract-testing/README.md) | Implement consumer-driven contract tests with Pact. |
| **Ex 03** | [E2E Testing](../../labs/lab-34-microservices-testing/ex-03-e2e-testing/README.md) | Create end-to-end tests for a business flow. |
| **Ex 04** | [Load Testing](../../labs/lab-34-microservices-testing/ex-04-load-testing/README.md) | Simulate high traffic with k6. |
| **Ex 05** | [Chaos Testing](../../labs/lab-34-microservices-testing/ex-05-chaos-testing/README.md) | Inject faults and verify system recovery. |
| **Ex 06** | [CI Pipeline](../../labs/lab-34-microservices-testing/ex-06-ci-pipeline/README.md) | Automate tests in a CI/CD pipeline. |
| **Ex 07** | [Mocking External Services](../../labs/lab-34-microservices-testing/ex-07-mocking-external-services/README.md) | Use WireMock to simulate external APIs. |
| **Ex 08** | [Test Reporting](../../labs/lab-34-microservices-testing/ex-08-test-reporting/README.md) | Generate and analyze test coverage reports. |

**Prerequisites:**
- Lab 33 (API Gateway) completed

**Learning Outcomes:**
- Proficiency with Testcontainers and Pact
- Ability to write reliable integration tests
- Understanding of distributed testing strategies

---

##  Next Steps

This concludes Part 4: Microservices Architecture. In **Part 5: Data & Messaging**, we will dive deeper into advanced data patterns and messaging strategies.

---

## Key Takeaways
- **Testcontainers** make integration testing reliable and reproducible.
- **Contract tests** prevent breaking changes between services without needing E2E tests.
- **E2E tests** should be minimized and focused on critical paths.
- **Chaos engineering** builds confidence in system resilience.

---

##  Interesting Questions
[Read Chapter 34 Interesting Questions](../../interesting-questions/ch34-interesting.md)

##  Interview Prep
[Read Chapter 34 Interview Questions](../../interviews/ch34-interviews.md)


## 💻 Coding Drills
[Start Chapter 34 Coding Drills](../../coding-drills/ch34-coding-drills.md)
