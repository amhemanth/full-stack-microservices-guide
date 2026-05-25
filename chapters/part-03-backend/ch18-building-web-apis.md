# Chapter 18: Building Web APIs

[← Chapter 17: .NET Core Basics](ch17-dotnet-core-basics.md) · [Chapter 19: GraphQL APIs →](ch19-graphql-apis.md)

**Time Estimate:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 17 (.NET Core Basics)

---

## Chapter Overview

Web APIs are how clients communicate with backend services. REST (Representational State Transfer) defines conventions for HTTP methods, status codes, and URLs. In this chapter, you'll learn to build production-grade Web APIs using ASP.NET Core controllers.

This includes handling HTTP verbs (GET, POST, PUT, DELETE), routing, status codes, validation, and returning proper HTTP responses.

---

## Learning Objectives

1. **Design** REST endpoints following HTTP conventions and status codes
2. **Implement** controllers with multiple action methods and routing strategies
3. **Apply** validation attributes to ensure data quality before processing
4. **Explain** HTTP status codes and when to use each (200, 201, 204, 400, 401, 403, 404, 500)
5. **Troubleshoot** API contract issues and routing conflicts
6. **Optimize** API response times using async and proper HTTP caching headers
7. **Deep Dive:** Compare **Minimal APIs** vs **Controllers** and understand the Middleware Pipeline.

---

## 🔗 Chapter Resources
*   **💻 Lab:** [Lab 18: Building Web APIs](../../labs/lab-18-building-web-apis/README.md)
*   **❓ Interesting Questions:** [Chapter 18 Questions](../../interesting-questions/ch18-interesting.md)
*   **🎤 Interview Prep:** [Web API Interview Questions](../../interviews/ch18-interviews.md)
*   **🏋️ Coding Drills:** [Chapter 18 Coding Drills](./ch18-coding-drills.md)

---

## ⚡ Deep Dive: Minimal APIs vs. Controllers

Since .NET 6, you have two ways to build APIs.

### 1. Controllers (The Classic Way)
*   **Structure:** Classes inheriting from `ControllerBase`.
*   **Pros:** Great for large apps, built-in filters, organized structure.
*   **Cons:** More boilerplate, slightly slower startup.

```csharp
[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new[] { "Alice", "Bob" });
}
```

### 2. Minimal APIs (The Modern Way)
*   **Structure:** Functional style in `Program.cs`.
*   **Pros:** Extremely fast, low ceremony, great for microservices.
*   **Cons:** Can get messy in a single file (needs organization).

```csharp
var app = WebApplication.Create(args);
app.MapGet("/api/users", () => new[] { "Alice", "Bob" });
app.Run();
```

---

## 🔄 The Middleware Pipeline (Visualized)

Every request goes through a "pipeline" of delegates. Order matters!

```mermaid
graph LR
    Request[Request] --> Exception[Exception Handler]
    Exception --> HSTS[HSTS]
    HSTS --> Https[HttpsRedirection]
    Https --> Static[Static Files]
    Static --> Routing[Routing]
    Routing --> CORS[CORS]
    CORS --> AuthN[Authentication]
    AuthN --> AuthZ[Authorization]
    AuthZ --> Endpoint[Endpoint (Controller)]
    
    Endpoint --> Response[Response]
    Response --> AuthZ
    AuthZ --> AuthN
    AuthN --> CORS
    CORS --> Routing
    Routing --> Static
    Static --> Https
    Https --> HSTS
    HSTS --> Exception
```

> **⚠️ Critical Rule:** If you put `app.UseCors()` *after* `app.UseAuthorization()`, your CORS headers won't be sent for unauthorized requests, and the browser will show a CORS error instead of a 401!

---

## 🔗 Chapter Resources
*   **💻 Lab:** [Lab 18: Web APIs](../../labs/lab-18-building-web-apis/README.md)
*   **❓ Interesting Questions:** [Chapter 18 Questions](../../interesting-questions/ch18-interesting.md)
*   **🎤 Interview Prep:** [Chapter 18 Interviews](../../interviews/ch18-interviews.md)
*   **🏋️ Coding Drills:** [Chapter 18 Coding Drills](../../coding-drills/ch18-coding-drills.md)

## Fun Conceptual Questions

### Q1: Why do REST APIs use HTTP verbs instead of custom method names?

**The Scenario:**
Early API: `POST /api/users/GetUser?id=1`. Modern API: `GET /api/users/1`. Both work. Why switch?

**The Answer:**
HTTP verbs (GET, POST, PUT, DELETE) are standardized semantic meanings:
- GET: Retrieve (safe, idempotent, cacheable)
- POST: Create (unsafe, not idempotent)
- PUT: Replace (idempotent, unsafe)
- DELETE: Remove (idempotent, unsafe)
- PATCH: Partial update

Benefits:
1. **Caching**: GET requests cached automatically by browsers/proxies
2. **Safety**: GET understood to not modify data
3. **Idempotency**: DELETE /user/1 five times = same result as once
4. **Semantics**: Code documents intent: POST = create, GET = retrieve

```csharp
// ❌ Old way (bad semantics)
POST /api/operations/GetUser?id=1

// ✅ REST way (clear semantics)
GET /api/users/1

// GET is cacheable
// GET doesn't modify data
// GET is safe to retry
```

---

### Q2: What makes a good API status code response?

**The Scenario:**
Your API always returns 200 OK, even on errors. Client can't distinguish success from failure without parsing body.

**The Answer:**
Status codes communicate result type to clients:

```csharp
// ❌ Bad: Always 200
POST /api/users
Response: 200 OK
Body: { "success": false, "error": "Email already exists" }

// ✅ Good: Status code matches result
POST /api/users
Response: 400 Bad Request
Body: { "error": "Email already exists" }

// Client can check status code, not parse body
if (response.StatusCode == 201) {  // Created
    var user = response.DeserializeJson<User>();
} else if (response.StatusCode == 400) {  // Bad request
    var error = response.DeserializeJson<ErrorResponse>();
    ShowError(error.Message);
}
```

Key codes:
- 200 OK: Request succeeded
- 201 Created: Resource created (POST should return 201, not 200)
- 204 No Content: Success, no body (DELETE often returns this)
- 400 Bad Request: Invalid input
- 401 Unauthorized: Missing/invalid credentials
- 403 Forbidden: Credentials valid, but no permission
- 404 Not Found: Resource doesn't exist
- 409 Conflict: Duplicate data or constraint violation
- 500 Internal Server Error: Server error

---

## Core Topics

### 1. Controllers and Action Methods

**Basic Controller Structure:**

```csharp
[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase {
    private readonly IUserService _userService;
    
    public UsersController(IUserService userService) {
        _userService = userService;
    }
    
    // GET /api/users
    [HttpGet]
    public async Task<ActionResult<List<UserDto>>> GetAllUsers() {
        var users = await _userService.GetAllAsync();
        return Ok(users);  // 200 OK
    }
    
    // GET /api/users/5
    [HttpGet("{id}")]
    public async Task<ActionResult<UserDto>> GetUser(int id) {
        var user = await _userService.GetAsync(id);
        
        if (user == null) {
            return NotFound();  // 404
        }
        
        return Ok(user);  // 200 OK
    }
    
    // POST /api/users
    [HttpPost]
    public async Task<ActionResult<UserDto>> CreateUser(CreateUserDto dto) {
        var user = await _userService.CreateAsync(dto);
        
        return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);
        // 201 Created with Location header
    }
    
    // PUT /api/users/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUser(int id, UpdateUserDto dto) {
        var success = await _userService.UpdateAsync(id, dto);
        
        if (!success) {
            return NotFound();  // 404
        }
        
        return NoContent();  // 204 No Content
    }
    
    // DELETE /api/users/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(int id) {
        var success = await _userService.DeleteAsync(id);
        
        if (!success) {
            return NotFound();  // 404
        }
        
        return NoContent();  // 204
    }
}
```

---

### 2. Routing Strategies

**Convention-Based Routing:**

```csharp
[ApiController]
[Route("api/[controller]")]  // Automatically becomes /api/users for UsersController
public class UsersController : ControllerBase {
    [HttpGet]                 // GET /api/users
    public IActionResult GetAll() { }
    
    [HttpGet("{id}")]         // GET /api/users/5
    public IActionResult Get(int id) { }
    
    [HttpPost]                // POST /api/users
    public IActionResult Create(CreateUserDto dto) { }
    
    [HttpPut("{id}")]         // PUT /api/users/5
    public IActionResult Update(int id, UpdateUserDto dto) { }
}
```

**Attribute-Based Routing:**

```csharp
[ApiController]
public class AdminController : ControllerBase {
    [HttpGet("api/admin/health")]
    public IActionResult Health() { }
    
    [HttpPost("api/admin/clear-cache")]
    public IActionResult ClearCache() { }
    
    [HttpGet("api/admin/users/{id}/orders/{orderId}")]
    public IActionResult GetUserOrder(int id, int orderId) { }
}
```

---

### 3. Data Validation

**Model Validation Attributes:**

```csharp
public class CreateUserDto {
    [Required(ErrorMessage = "Name is required")]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; }
    
    [Required]
    [EmailAddress]
    public string Email { get; set; }
    
    [Range(18, 150)]
    public int Age { get; set; }
}

[HttpPost]
public async Task<ActionResult<UserDto>> CreateUser([FromBody] CreateUserDto dto) {
    // Validation runs automatically
    if (!ModelState.IsValid) {
        return BadRequest(ModelState);  // 400 with validation errors
    }
    
    var user = await _userService.CreateAsync(dto);
    return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);
}
```

**Custom Validators:**

```csharp
public class EmailUniqueAttribute : ValidationAttribute {
    protected override ValidationResult IsValid(object value, ValidationContext context) {
        var userService = context.GetService<IUserService>();
        var email = value as string;
        
        if (userService.EmailExists(email)) {
            return new ValidationResult("Email already in use");
        }
        
        return ValidationResult.Success;
    }
}

public class CreateUserDto {
    [EmailAddress]
    [EmailUnique]
    public string Email { get; set; }
}
```

---

### 4. Status Codes and Error Handling

**Proper Status Code Responses:**

```csharp
public class UsersController : ControllerBase {
    // GET /api/users/5
    [HttpGet("{id}")]
    public async Task<ActionResult<UserDto>> GetUser(int id) {
        if (id <= 0) {
            return BadRequest("Id must be greater than 0");  // 400
        }
        
        var user = await _userService.GetAsync(id);
        
        if (user == null) {
            return NotFound();  // 404
        }
        
        return Ok(user);  // 200
    }
    
    // POST /api/users
    [HttpPost]
    public async Task<ActionResult<UserDto>> CreateUser(CreateUserDto dto) {
        if (!ModelState.IsValid) {
            return BadRequest(ModelState);  // 400
        }
        
        try {
            var user = await _userService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);  // 201
        } catch (DuplicateEmailException) {
            return Conflict("Email already exists");  // 409
        }
    }
}
```

**Global Exception Handler:**

```csharp
public class ExceptionHandlingMiddleware {
    private readonly RequestDelegate _next;
    
    public ExceptionHandlingMiddleware(RequestDelegate next) {
        _next = next;
    }
    
    public async Task InvokeAsync(HttpContext context) {
        try {
            await _next(context);
        } catch (Exception ex) {
            await HandleExceptionAsync(context, ex);
        }
    }
    
    private static Task HandleExceptionAsync(HttpContext context, Exception exception) {
        context.Response.ContentType = "application/json";
        
        return exception switch {
            NotFoundException => HandleNotFoundException(context),
            ValidationException => HandleValidationException(context, exception),
            _ => HandleInternalServerError(context, exception)
        };
    }
    
    private static Task HandleNotFoundException(HttpContext context) {
        context.Response.StatusCode = StatusCodes.Status404NotFound;
        return context.Response.WriteAsJsonAsync(new { error = "Resource not found" });
    }
    
    private static Task HandleValidationException(HttpContext context, Exception exception) {
        context.Response.StatusCode = StatusCodes.Status400BadRequest;
        return context.Response.WriteAsJsonAsync(new { error = exception.Message });
    }
    
    private static Task HandleInternalServerError(HttpContext context, Exception exception) {
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        return context.Response.WriteAsJsonAsync(new { error = "Internal server error" });
    }
}

// Register
app.UseMiddleware<ExceptionHandlingMiddleware>();
```

---

### 5. Request and Response Handling

**Content Negotiation:**

```csharp
[HttpGet("{id}")]
public async Task<ActionResult<UserDto>> GetUser(int id) {
    var user = await _userService.GetAsync(id);
    
    if (user == null) {
        return NotFound();
    }
    
    return Ok(user);  // Automatically serializes to JSON (or XML if requested)
}

// Client requests: Accept: application/json
// Client requests: Accept: application/xml
// Server responds in requested format automatically
```

**Custom Response Formats:**

```csharp
[HttpGet("{id}")]
public async Task<ActionResult> GetUser(int id, [FromQuery] string format = "json") {
    var user = await _userService.GetAsync(id);
    
    if (user == null) {
        return NotFound();
    }
    
    if (format == "xml") {
        return Produces<UserDto>("application/xml")(Ok(user));
    }
    
    return Ok(user);  // JSON default
}
```

---

## Interview Questions

### Q1: Design a REST API for a blog. What endpoints and status codes would you use?

**STAR Answer:**

**Situation:** Designing API for blog platform with posts, comments, authentication.

**Task:** Design REST endpoints following HTTP conventions.

**Action:**
```csharp
// Posts
GET /api/posts                    // 200: List all posts
POST /api/posts                   // 201: Create post
GET /api/posts/{id}              // 200: Get post
PUT /api/posts/{id}              // 204: Update post
DELETE /api/posts/{id}           // 204: Delete post

// Comments
GET /api/posts/{postId}/comments  // 200: List comments on post
POST /api/posts/{postId}/comments // 201: Create comment
GET /api/comments/{id}            // 200: Get comment
PUT /api/comments/{id}            // 204: Update comment
DELETE /api/comments/{id}         // 204: Delete comment

// Error scenarios
GET /api/posts/999                // 404: Post not found
POST /api/posts (no auth)         // 401: Unauthorized
POST /api/posts (invalid data)    // 400: Bad request
DELETE /api/posts/2 (not owner)  // 403: Forbidden
POST /api/posts (duplicate)       // 409: Conflict
```

**Result:** Clear, RESTful API following HTTP conventions. Clients understand semantics from HTTP verbs and status codes.

---

### Q2: How do you handle validation errors in REST APIs?

**STAR Answer:**

**Situation:** API accepted invalid data because validation happened in business logic, not request. Errors varied by code path.

**Task:** Centralize validation, return consistent error format.

**Action:**
- Added DataAnnotations to DTOs
- Validation runs before controller action
- Global middleware formats all errors consistently
- Error responses include field-level details

**Result:** Validation standardized. Clients receive consistent error format. Invalid requests rejected immediately.

---

### Q3: Explain the difference between PUT and PATCH.

**STAR Answer:**

**Situation:** API had PUT /users/5. Client sent partial update (only email). Server cleared other fields.

**Task:** Support both full and partial updates.

**Action:**
- PUT: Full replacement (all fields required)
- PATCH: Partial update (only changed fields)
- Implemented both with different handling

**Result:** Clients can choose full or partial updates. No data loss from partial updates.

---

### Q4: How would you handle pagination for large result sets?

**STAR Answer:**

**Situation:** API returned 100,000 products in single response. Clients timeout, memory bloat.

**Task:** Implement pagination.

**Action:**
```csharp
[HttpGet]
public async Task<ActionResult<PaginatedResult<ProductDto>>> GetProducts(
    [FromQuery] int page = 1,
    [FromQuery] int pageSize = 20)
{
    var result = await _productService.GetProductsAsync(page, pageSize);
    return Ok(result);
}

// Returns: { "items": [...], "totalCount": 50000, "page": 1, "pageSize": 20 }
```

**Result:** Large datasets handled efficiently. Clients fetch only needed pages. API remains responsive.

---

### Q5: How do you version APIs without breaking clients?

**STAR Answer:**

**Situation:** Need to change API contract. Existing clients still using old version.

**Task:** Support multiple API versions simultaneously.

**Action:**
```csharp
// URL versioning
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/users")]
public class UsersV1Controller { }

[ApiVersion("2.0")]
[Route("api/v{version:apiVersion}/users")]
public class UsersV2Controller { }

// Clients use: /api/v1/users or /api/v2/users
```

**Result:** Old clients use v1, new clients use v2. Can deprecate v1 after migration period.

---

### Q6: What's the best practice for error responses in APIs?

**STAR Answer:**

**Situation:** Different errors returned different formats. Clients couldn't parse errors consistently.

**Task:** Standardize error response format.

**Action:**
```csharp
// Consistent error format
{
    "type": "https://api.example.com/errors/validation-error",
    "title": "Validation failed",
    "status": 400,
    "detail": "One or more validation errors occurred",
    "errors": {
        "email": ["Email is required", "Email format invalid"],
        "age": ["Age must be between 18 and 150"]
    }
}
```

**Result:** Clients parse errors consistently. Detailed field-level feedback. Follows HTTP problem spec.

---

## Common Pitfalls

### ❌ Pitfall 1: Always Returning 200 OK

```csharp
// ❌ Bad: Status code doesn't match result
[HttpPost]
public IActionResult CreateUser(CreateUserDto dto) {
    if (!ModelState.IsValid) {
        return Ok(new { success = false, errors = ModelState });  // 200?!
    }
    
    var user = _userService.Create(dto);
    return Ok(new { success = true, user = user });  // 201?!
}

// ✅ Good: Status code matches result
[HttpPost]
public IActionResult CreateUser(CreateUserDto dto) {
    if (!ModelState.IsValid) {
        return BadRequest(ModelState);  // 400
    }
    
    var user = _userService.Create(dto);
    return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);  // 201
}
```

**Prevention:** Use appropriate status codes. Let HTTP semantics communicate result type.

---

### ❌ Pitfall 2: Synchronous I/O in Controllers

```csharp
// ❌ Bad: Blocks thread (not async)
[HttpGet("{id}")]
public UserDto GetUser(int id) {
    return _userService.GetUser(id);  // Blocking call
}

// ✅ Good: Async throughout
[HttpGet("{id}")]
public async Task<ActionResult<UserDto>> GetUser(int id) {
    return await _userService.GetUserAsync(id);  // Async call
}
```

**Prevention:** Use async/await throughout. Controller actions should be async.

---

### ❌ Pitfall 3: Exposing Internal Models as API Response

```csharp
// ❌ Bad: Exposing User entity with internal fields
public class User {
    public int Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }      // ❌ Don't expose!
    public DateTime CreatedAt { get; set; }       // ❌ Don't expose!
    public bool IsAdmin { get; set; }             // ❌ Don't expose!
}

[HttpGet("{id}")]
public ActionResult<User> GetUser(int id) {
    return _userService.GetUser(id);  // Exposes all fields!
}

// ✅ Good: DTOs control what's exposed
public class UserDto {
    public int Id { get; set; }
    public string Name { get; set; }
    public string Email { get; set; }
}

[HttpGet("{id}")]
public ActionResult<UserDto> GetUser(int id) {
    var user = _userService.GetUser(id);
    return new UserDto { Id = user.Id, Name = user.Name, Email = user.Email };
}
```

**Prevention:** Use DTOs for API contracts. Never expose internal entities directly.

---

## 💻 Coding Challenges

### Level 1: The "Async" Trap
**Scenario:** You have a controller method `public ActionResult Get() { Thread.Sleep(5000); return Ok(); }`.
**Task:** Convert this to a proper `async/await` method to prevent ThreadPool starvation.
*   *Hint:* Use `Task.Delay(5000)`.

### Level 2: Middleware Master
**Task:** Write a custom middleware that measures the time taken for every request and logs it.
*   *Requirement:* Must use `Stopwatch` and `HttpContext.Response.OnStarting`.

### Level 3: Minimal API Refactor
**Task:** Take a standard `WeatherForecastController` and rewrite it as a Minimal API in `Program.cs`.
*   *Bonus:* Add a validation filter to it.

---

## 🧪 Hands-On Practice

### Lab 18: Building Web APIs
**Location:** `labs/lab-18-building-web-apis/`
**Time:** 4-5 hours | **Difficulty:** 🟡 Intermediate

In this lab, you will build a robust REST API for a product catalog, implementing CRUD operations, DTO mapping, and proper status codes.

---

## 🧪 Hands-On Practice

### Lab 18: Building Web APIs
**Location:** `labs/lab-18-building-web-apis/`  
**Time:** 4-5 hours | **Difficulty:** 🟡 Intermediate

This lab suite focuses on building RESTful APIs using ASP.NET Core Controllers, covering routing, model binding, and content negotiation.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Product Controller](../../labs/lab-18-building-web-apis/ex-01-product-controller/README.md) | Create a controller with CRUD actions for Products. |
| **Ex 02** | [Routing](../../labs/lab-18-building-web-apis/ex-02-routing/README.md) | Define attribute routes and test them with Postman. |
| **Ex 03** | [Model Binding](../../labs/lab-18-building-web-apis/ex-03-model-binding/README.md) | Demonstrate binding from Route, Query, Body, and Header. |
| **Ex 04** | [Action Filters](../../labs/lab-18-building-web-apis/ex-04-action-filters/README.md) | Create a filter to validate model state before the action executes. |
| **Ex 05** | [Content Negotiation](../../labs/lab-18-building-web-apis/ex-05-content-negotiation/README.md) | Configure the API to support both JSON and XML responses based on the `Accept` header. |
| **Ex 06** | [Versioning](../../labs/lab-18-building-web-apis/ex-06-versioning/README.md) | Implement API versioning to support breaking changes without disrupting clients. |
| **Ex 07** | [Custom Formatters](../../labs/lab-18-building-web-apis/ex-07-custom-formatters/README.md) | Create a custom output formatter (e.g., CSV or YAML). |
| **Ex 08** | [Performance Tuning](../../labs/lab-18-building-web-apis/ex-08-performance-tuning/README.md) | Optimize JSON serialization using `System.Text.Json` source generators. |

**Prerequisites:**
- Lab 17 (.NET Core Basics) completed

**Learning Outcomes:**
- Ability to design and implement RESTful APIs
- Proficiency in handling HTTP requests and responses
- Understanding of API versioning and content negotiation

---

## ➡️ Next Steps

After building Web APIs, you'll learn **GraphQL APIs** (Chapter 19), an alternative to REST that allows clients to request exactly the data they need. Then you'll move on to **Entity Framework** (Chapter 20) to persist data.

---

## Key Takeaways

1. **HTTP verbs** communicate intent: GET (retrieve), POST (create), PUT (replace), PATCH (update), DELETE (remove)
2. **Status codes** tell clients the result: 200 (ok), 201 (created), 400 (bad request), 404 (not found), 500 (error)
3. **DTOs** protect your API contract from internal model changes
4. **Validation** catches errors early, before reaching business logic
5. **Async controllers** scale to thousands of concurrent requests
6. **Exception handling** middleware centralizes error responses
7. **RESTful design** makes APIs intuitive and predictable
8. **Pagination** handles large datasets without overwhelming clients

---

**Chapter Complete!** REST APIs are the primary way clients communicate with backends. Ready to persist data with Entity Framework (Chapter 20).



---

## 🧠 Interesting Questions
[Read Chapter 18 Interesting Questions](../../interesting-questions/ch18-interesting.md)

## 🎤 Interview Prep
[Read Chapter 18 Interview Questions](../../interviews/ch18-interviews.md)

