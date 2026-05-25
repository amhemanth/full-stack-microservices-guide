# Chapter 31: Microservices Testing and Monitoring

**Time to Read:** 5-6 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Ch 25-30  
**Labs:** Lab 38 | Estimated Time: 7-8 hours

---

## Chapter Overview

Monolith testing is local. Microservices testing spans networks, databases, message queues. Integration tests become complex. Contract tests prevent API changes from breaking consumers. Monitoring distributed systems requires correlation IDs and distributed tracing. This chapter covers testing strategies, contract testing, and observability across services.

---

## Learning Objectives

1. **Design** testing strategies for distributed systems
2. **Implement** contract tests and consumer-driven contracts
3. **Apply** distributed tracing and correlation IDs
4. **Explain** testing pyramid for microservices
5. **Troubleshoot** distributed test failures
6. **Optimize** test reliability and speed

---

## Core Topics

### 1. Testing Pyramid for Microservices

```csharp
// Traditional pyramid (monolith)
//          E2E (few, slow, 15 minutes)
//       Integration (some, medium, 5 minutes)
//    Unit (many, fast, 1 second)

// Microservices pyramid (different approach)
// Each service: Unit heavy, minimal integration
// Cross-service: Contract tests, E2E on specific scenarios

// Service Unit Tests
[TestClass]
public class OrderServiceTests {
    private readonly Mock<IPaymentService> _paymentServiceMock;
    private readonly OrderService _orderService;
    
    [TestMethod]
    public async Task CreateOrder_WithValidRequest_CreatesOrder() {
        // Arrange
        var request = new CreateOrderRequest(
            CustomerId: 123,
            Amount: 100,
            Items: new[] { new OrderItem(ProductId: 1, Quantity: 2) }
        );
        
        // Act
        var order = await _orderService.CreateAsync(request);
        
        // Assert
        Assert.IsNotNull(order);
        Assert.AreEqual(123, order.CustomerId);
        Assert.AreEqual(100, order.Amount);
    }
    
    [TestMethod]
    [ExpectedException(typeof(InvalidOperationException))]
    public async Task CreateOrder_WithNegativeAmount_ThrowsException() {
        // Arrange
        var request = new CreateOrderRequest(
            CustomerId: 123,
            Amount: -100,
            Items: new[] { new OrderItem(ProductId: 1, Quantity: 2) }
        );
        
        // Act & Assert
        await _orderService.CreateAsync(request);
    }
}

// Service Integration Tests (with real database)
[TestClass]
public class OrderServiceIntegrationTests {
    private readonly OrderDbContext _context;
    private readonly OrderService _orderService;
    
    [TestInitialize]
    public void Setup() {
        // Use in-memory database
        var options = new DbContextOptionsBuilder<OrderDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        
        _context = new OrderDbContext(options);
        _orderService = new OrderService(_context);
    }
    
    [TestMethod]
    public async Task CreateOrder_PersistsToDatabase() {
        // Arrange
        var request = new CreateOrderRequest(CustomerId: 123, Amount: 100, Items: new[] { });
        
        // Act
        var order = await _orderService.CreateAsync(request);
        
        // Assert
        var persisted = await _context.Orders.FindAsync(order.Id);
        Assert.IsNotNull(persisted);
        Assert.AreEqual(123, persisted.CustomerId);
    }
}
```

### 2. Contract Tests

```csharp
// Problem: Order service expects customer.Name, Customer service doesn't provide it
// Solution: Contract tests validate API contracts

[TestClass]
public class OrderServiceCustomerServiceContractTests {
    private readonly PactBuilder _pact = new PactBuilder();
    
    [TestInitialize]
    public void Setup() {
        _pact.Start();
    }
    
    [TestMethod]
    public async Task GetCustomer_ReturnsExpectedContract() {
        // Arrange
        var expectedCustomer = new {
            id = 123,
            name = "John Doe",
            email = "john@example.com"
        };
        
        _pact
            .Given("customer 123 exists")
            .UponReceiving("a request for customer 123")
            .With(new PactRequest {
                Method = HttpMethod.Get,
                Path = "/api/customers/123"
            })
            .WillRespondWith(new PactResponse {
                Status = 200,
                Body = expectedCustomer
            });
        
        await _pact.VerifyAsync();
        
        // Act: Call actual Customer service API
        var httpClient = new HttpClient { BaseAddress = new Uri(_pact.ServiceUri) };
        var response = await httpClient.GetAsync("/api/customers/123");
        var customer = JsonConvert.DeserializeObject<Customer>(
            await response.Content.ReadAsStringAsync()
        );
        
        // Assert
        Assert.AreEqual(200, response.StatusCode);
        Assert.AreEqual(123, customer.id);
        Assert.AreEqual("John Doe", customer.name);
    }
    
    [TestMethod]
    public async Task OrderService_CallsCustomerServiceWithCorrectPath() {
        // Arrange
        _pact
            .Given("customer 456 exists")
            .UponReceiving("order service getting customer")
            .With(new PactRequest {
                Method = HttpMethod.Get,
                Path = "/api/customers/456"
            })
            .WillRespondWith(new PactResponse { Status = 200 });
        
        // Act
        var orderService = new OrderService(new HttpClient { BaseAddress = _pact.ServiceUri });
        var customer = await orderService.GetCustomerAsync(456);
        
        // Assert
        Assert.IsNotNull(customer);
    }
}

// Consumer-driven contracts flow
// 1. Order service (consumer) defines what it needs from Customer service
// 2. Customer service (provider) implements that contract
// 3. Contract verified before deployment
// 4. No breaking changes possible
```

### 3. Integration Tests with Containers

```csharp
// Use Docker for realistic integration tests

[TestClass]
public class OrderServiceWithDependenciesTests {
    private DockerContainer _databaseContainer;
    private DockerContainer _messageBusContainer;
    private OrderService _orderService;
    
    [TestInitialize]
    public async Task Setup() {
        // Start database container
        _databaseContainer = await new ContainerBuilder()
            .WithImage("mcr.microsoft.com/mssql/server:2022-latest")
            .WithEnvironment("SA_PASSWORD", "YourPassword123!")
            .WithExposedPort(1433)
            .BuildAsync();
        
        // Start message bus container
        _messageBusContainer = await new ContainerBuilder()
            .WithImage("rabbitmq:3.13-management")
            .WithExposedPort(5672)
            .WithExposedPort(15672)
            .BuildAsync();
        
        // Create service with container dependencies
        var connectionString = $"Server=localhost,{_databaseContainer.GetMappedPublicPort(1433)};" +
                              "User Id=sa;Password=YourPassword123!";
        
        var options = new DbContextOptionsBuilder<OrderDbContext>()
            .UseSqlServer(connectionString)
            .Options;
        
        var context = new OrderDbContext(options);
        var messageBusUri = $"amqp://guest:guest@localhost:{_messageBusContainer.GetMappedPublicPort(5672)}/";
        var messageBus = new RabbitMqMessageBus(messageBusUri);
        
        _orderService = new OrderService(context, messageBus);
    }
    
    [TestCleanup]
    public async Task Cleanup() {
        await _databaseContainer.StopAsync();
        await _messageBusContainer.StopAsync();
    }
    
    [TestMethod]
    public async Task CreateOrder_PublishesEvent() {
        // Arrange
        var request = new CreateOrderRequest(CustomerId: 123, Amount: 100, Items: new[] { });
        
        // Act
        var order = await _orderService.CreateAsync(request);
        
        // Assert
        var publishedEvent = await WaitForEventAsync("OrderCreated");
        Assert.IsNotNull(publishedEvent);
        Assert.AreEqual(order.Id, publishedEvent.OrderId);
    }
}
```

### 4. Distributed Tracing

```csharp
// Correlation IDs track requests across services

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase {
    private readonly IOrderService _orderService;
    private readonly ILogger<OrdersController> _logger;
    
    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder(CreateOrderRequest request) {
        // Extract or generate correlation ID
        var correlationId = HttpContext.Request.Headers.TryGetValue(
            "X-Correlation-Id",
            out var header
        ) ? header.ToString() : Guid.NewGuid().ToString();
        
        using (_logger.BeginScope(new { CorrelationId = correlationId })) {
            _logger.LogInformation("Creating order {CorrelationId}", correlationId);
            
            var order = await _orderService.CreateAsync(request, correlationId);
            
            return CreatedAtAction(nameof(GetOrder), order);
        }
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<OrderDto>> GetOrder(int id) {
        var correlationId = HttpContext.TraceIdentifier;
        
        using (_logger.BeginScope(new { CorrelationId = correlationId })) {
            var order = await _orderService.GetAsync(id, correlationId);
            return Ok(order);
        }
    }
}

// Service passes correlation ID to other services
public class OrderService {
    private readonly HttpClient _httpClient;
    
    public async Task<Order> CreateAsync(CreateOrderRequest request, string correlationId) {
        // Create order
        var order = new Order { CustomerId = request.CustomerId };
        
        // Call customer service with correlation ID
        var customerRequest = new HttpRequestMessage(
            HttpMethod.Get,
            $"http://customer-service/api/customers/{request.CustomerId}"
        );
        customerRequest.Headers.Add("X-Correlation-Id", correlationId);
        
        var response = await _httpClient.SendAsync(customerRequest);
        var customer = JsonConvert.DeserializeObject<Customer>(
            await response.Content.ReadAsStringAsync()
        );
        
        // Call payment service with correlation ID
        var paymentRequest = new HttpRequestMessage(
            HttpMethod.Post,
            "http://payment-service/api/payments"
        );
        paymentRequest.Headers.Add("X-Correlation-Id", correlationId);
        
        var response = await _httpClient.SendAsync(paymentRequest);
        
        return order;
    }
}

// Logs aggregated by correlation ID
// OrderService: [abc-123] Creating order
// CustomerService: [abc-123] Getting customer 123
// PaymentService: [abc-123] Processing payment
// All related by correlation ID in ELK stack
```

### 5. Health Checks

```csharp
// Each service reports health

[ApiController]
[Route("health")]
public class HealthController : ControllerBase {
    private readonly IHealthCheckService _healthCheckService;
    
    [HttpGet]
    public async Task<ActionResult<HealthResponse>> GetHealth() {
        var response = new HealthResponse {
            Status = "Healthy",
            Checks = new Dictionary<string, HealthCheckResult>()
        };
        
        // Check database
        try {
            await _healthCheckService.CheckDatabaseAsync();
            response.Checks["database"] = new HealthCheckResult { Status = "Healthy" };
        } catch (Exception ex) {
            response.Checks["database"] = new HealthCheckResult { 
                Status = "Unhealthy", 
                Error = ex.Message 
            };
            response.Status = "Unhealthy";
        }
        
        // Check dependencies (other services)
        try {
            await _healthCheckService.CheckPaymentServiceAsync();
            response.Checks["payment-service"] = new HealthCheckResult { Status = "Healthy" };
        } catch (Exception ex) {
            response.Checks["payment-service"] = new HealthCheckResult { 
                Status = "Degraded", 
                Error = ex.Message 
            };
            // Mark degraded, not unhealthy (can still function)
        }
        
        var httpStatusCode = response.Status == "Healthy" ? 200 : 503;
        return StatusCode(httpStatusCode, response);
    }
}

// Kubernetes uses this for liveness and readiness probes
// livenessProbe: Restart container if unhealthy
// readinessProbe: Remove from load balancer if not ready
```

---

## Interview Questions

### Q1: How do you test microservices that depend on each other?

**STAR Answer:**

**Situation:** Order service depends on Payment and Customer services. Can't mock in integration tests.

**Task:** Test integration realistically.

**Action:**
- Unit tests: Mock dependencies, test business logic
- Integration tests: Use real database, mock external services
- Contract tests: Verify API contracts with Pact
- Docker containers: Start actual services for E2E tests
- Staged deployments: Test in staging with real services

**Result:** Found integration issue (API field mismatch) before production.

---

### Q2: How do you track requests across services?

**STAR Answer:**

**Situation:** Order processing slow. Not sure which service is bottleneck.

**Task:** Track request flow.

**Action:**
- Generated correlation ID in entry service
- Passed through all service-to-service calls
- Logged with correlation ID in each service
- Aggregated logs in ELK (Elasticsearch, Logstash, Kibana)

**Result:** Found payment service taking 2 seconds (5x expected).

---

## Key Takeaways

1. **Unit tests** for individual service logic
2. **Integration tests** with real dependencies
3. **Contract tests** prevent API breaking changes
4. **Docker containers** for realistic environment
5. **Correlation IDs** trace requests across services
6. **Distributed tracing** identifies bottlenecks
7. **Health checks** for orchestration
8. **Monitoring** crucial for distributed systems

---

**Part 4 Complete! Ready for Part 5: Data and Messaging!**
