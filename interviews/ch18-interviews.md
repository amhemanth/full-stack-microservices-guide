# Interviews – Chapter 18: Web APIs and REST

## How to Use This File
- 8 detailed questions on REST API design and implementation
- Practical examples with HTTP methods and responses
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Explain REST principles and why they make APIs intuitive. Give an endpoint examples.

**Answer:** REST: Resource-centered, standard HTTP methods, stateless. Resources (entities) mapped to URLs; HTTP methods (GET, POST, PUT, DELETE) indicate operations. Intuitive: follows conventions (developers guess endpoints correctly).

**Code Example:**
```
REST endpoints (intuitive):
GET    /api/users           → List users
POST   /api/users           → Create user
GET    /api/users/{id}      → Get user
PUT    /api/users/{id}      → Replace user
PATCH  /api/users/{id}      → Update user
DELETE /api/users/{id}      → Delete user

Implementation:
[HttpGet]
public IActionResult GetUsers([FromQuery] int page = 1, [FromQuery] int limit = 20) {
  var users = _service.GetUsers(page, limit);
  return Ok(users);
}

[HttpPost]
public IActionResult CreateUser([FromBody] CreateUserRequest request) {
  if (!ModelState.IsValid) return BadRequest(ModelState);
  var user = _service.Create(request);
  return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);
}

[HttpGet("{id}")]
public IActionResult GetUser(int id) {
  var user = _service.GetById(id);
  if (user == null) return NotFound();
  return Ok(user);
}

[HttpPut("{id}")]
public IActionResult UpdateUser(int id, [FromBody] UpdateUserRequest request) {
  if (!ModelState.IsValid) return BadRequest(ModelState);
  _service.Update(id, request);
  return NoContent(); // 204
}

[HttpDelete("{id}")]
public IActionResult DeleteUser(int id) {
  _service.Delete(id);
  return NoContent(); // 204
}
```

**Why REST works:** Predictable (developers guess endpoints), scalable (stateless), cacheable (GET idempotent), standard (all developers know HTTP methods).

### Q2. Explain HTTP status codes and how clients use them. List important codes.

**Answer:** HTTP status codes communicate result: 2xx (success), 3xx (redirect), 4xx (client error), 5xx (server error). Client can handle appropriately without parsing response.

**Code Example:**
```csharp
// Important status codes
200 OK              // Request succeeded; response body included
201 Created         // Resource created; Location header has URL
204 No Content      // Request succeeded; no response body
400 Bad Request     // Client error; validation failed
401 Unauthorized    // Not authenticated; redirect to login
403 Forbidden       // Authenticated but not authorized
404 Not Found       // Resource doesn't exist
409 Conflict        // Can't complete due to conflict (duplicate email)
500 Internal Server // Server error; try again later
503 Service Unavailable // Server temporarily unavailable

// Usage
public IActionResult CreateUser(CreateUserRequest request) {
  if (!ModelState.IsValid) {
    return BadRequest(new { errors = ModelState.Values.SelectMany(v => v.Errors) }); // 400
  }
  
  try {
    var user = _service.Create(request);
    return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user); // 201
  } catch (DuplicateEmailException) {
    return Conflict(new { error = "Email already exists" }); // 409
  }
}

public IActionResult GetUser(int id) {
  var user = _service.GetById(id);
  if (user == null) return NotFound(); // 404
  return Ok(user); // 200
}
```

**Client handling:**
```typescript
const response = await fetch('/api/users', { method: 'POST', body: JSON.stringify(data) });

if (response.status === 201) {
  // Created successfully
} else if (response.status === 400) {
  // Validation error; show errors to user
} else if (response.status === 401) {
  // Redirect to login
  window.location.href = '/login';
} else if (response.status === 409) {
  // Conflict; show user-friendly error
} else if (response.status >= 500) {
  // Server error; retry or show generic error
}
```

### Q3. Why is pagination important? How do you implement cursor-based vs offset pagination?

**Answer:** Pagination: load large datasets in chunks. Without it: GET /users returns 1M users (slow, memory-heavy). With it: GET /users?page=1&limit=20 returns 20 users (fast).

**Offset pagination:** page and limit (simple, cursor changes with insertions).
**Cursor pagination:** unique identifier (stable, efficient for large offsets).

**Code Example:**
```csharp
// Offset pagination (simple)
public IActionResult GetUsers([FromQuery] int page = 1, [FromQuery] int limit = 20) {
  var offset = (page - 1) * limit;
  var users = _repository.GetUsers()
    .Skip(offset)
    .Take(limit)
    .ToList();
  
  var total = _repository.Count();
  return Ok(new {
    data = users,
    page = page,
    limit = limit,
    total = total,
    totalPages = (total + limit - 1) / limit
  });
}

// Cursor pagination (efficient for large datasets)
public IActionResult GetUsers([FromQuery] string cursor = null, [FromQuery] int limit = 20) {
  var query = _repository.GetUsers();
  
  if (!string.IsNullOrEmpty(cursor)) {
    var cursorId = int.Parse(cursor);
    query = query.Where(u => u.Id > cursorId); // Cursor is last ID from previous page
  }
  
  var users = query
    .Take(limit + 1) // Fetch one extra to know if more exist
    .ToList();
  
  var hasMore = users.Count > limit;
  var data = users.Take(limit).ToList();
  var nextCursor = hasMore ? data.Last().Id.ToString() : null;
  
  return Ok(new {
    data = data,
    nextCursor = nextCursor,
    hasMore = hasMore
  });
}

// Client usage
// GET /api/users?limit=20 → { data: [...], nextCursor: "100", hasMore: true }
// GET /api/users?cursor=100&limit=20 → { data: [...], nextCursor: "120", hasMore: false }
```

### Q4. How do you prevent APIs from exposing internal implementation details?

**Answer:** Hide internals: use slugs (not database IDs), flatten response objects, don't return technical errors. Decouples implementation; refactor safely without breaking clients.

**Code Example:**
```csharp
// ❌ Exposes internals
public class UserResponse {
  public int Id { get; set; }              // Database ID exposed
  public string Name { get; set; }
  public List<OrderResponse> Orders { get; set; } // Nested structure
  public DateTime CreatedAt { get; set; }  // Confuses clients (when was record created?)
}

// ✓ Hides internals
public class UserResponse {
  public string Id { get; set; }           // Slug (john-smith), not database ID
  public string Name { get; set; }
  public int OrderCount { get; set; }      // Flattened (client doesn't need orders)
}

// Implementation
[HttpGet("{slug}")]
public IActionResult GetUser(string slug) {
  var user = _service.GetBySlug(slug); // Lookup by slug
  if (user == null) return NotFound();
  
  return Ok(new UserResponse {
    Id = user.Slug,
    Name = user.Name,
    OrderCount = user.Orders.Count
  });
}

// Internal database ID: never exposed
// Client can't fetch /users/123 (ID not valid); must use /users/john-smith
```

### Q5. Explain API versioning strategies. How do you deprecate endpoints?

**Answer:** Versioning: maintain multiple versions; old versions coexist with new. Strategies: (1) URL versioning (/v1, /v2), (2) header versioning, (3) deprecation headers. Plan to support old versions for years.

**Code Example:**
```csharp
// URL versioning: separate controllers per version
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/users")]
public class UsersV1Controller : ControllerBase {
  [HttpPost]
  public IActionResult CreateUser(CreateUserRequestV1 request) {
    // V1 logic; phone optional
    return Ok(...);
  }
}

public class CreateUserRequestV1 {
  public string Name { get; set; }
  public string Email { get; set; }
}

// V2: breaking change (phone required)
[ApiVersion("2.0")]
[Route("api/v{version:apiVersion}/users")]
public class UsersV2Controller : ControllerBase {
  [HttpPost]
  public IActionResult CreateUser(CreateUserRequestV2 request) {
    // V2 logic; phone required
    return Ok(...);
  }
}

public class CreateUserRequestV2 {
  public string Name { get; set; }
  public string Email { get; set; }
  public string Phone { get; set; }
}

// Deprecation headers (phase out old versions)
public IActionResult GetUser(int id) {
  Response.Headers.Add("Deprecation", "true");
  Response.Headers.Add("Sunset", "Fri, 31 Dec 2024 23:59:59 GMT");
  Response.Headers.Add("Link", "</docs/migrate-v1-v2>; rel=\"deprecation\"");
  
  var user = _service.GetById(id);
  return Ok(user);
}

// Timeline
// 2024-01-01: V2.0 released; V1 marked deprecated
// 2024-06-01: V1 stops accepting new requests
// 2024-12-31: V1 completely removed
```

### Q6. Why is consistent error formatting important? Give examples.

**Answer:** Consistent error format: clients parse once, handle all errors uniformly. Includes error code (machine-readable), message (human-readable), details (validation errors).

**Code Example:**
```csharp
// Error response class
public class ErrorResponse {
  public string Code { get; set; }         // Machine-readable: VALIDATION_FAILED
  public string Message { get; set; }      // Human-readable
  public DateTime Timestamp { get; set; }
  public Dictionary<string, string[]> Errors { get; set; } // Validation errors
  public string TraceId { get; set; }      // For logging/support
}

// Middleware: catch all exceptions, format consistently
public class ErrorHandlingMiddleware {
  public async Task InvokeAsync(HttpContext context) {
    try {
      await _next(context);
    } catch (Exception ex) {
      await HandleExceptionAsync(context, ex);
    }
  }
  
  private static Task HandleExceptionAsync(HttpContext context, Exception ex) {
    var response = context.Response;
    response.ContentType = "application/json";
    
    var errorResponse = new ErrorResponse {
      Timestamp = DateTime.UtcNow,
      TraceId = context.TraceIdentifier
    };
    
    switch (ex) {
      case ValidationException ve:
        response.StatusCode = StatusCodes.Status400BadRequest;
        errorResponse.Code = "VALIDATION_FAILED";
        errorResponse.Message = "Request validation failed";
        errorResponse.Errors = ve.Errors;
        break;
      
      case DuplicateEmailException:
        response.StatusCode = StatusCodes.Status409Conflict;
        errorResponse.Code = "DUPLICATE_EMAIL";
        errorResponse.Message = "Email already exists";
        break;
      
      default:
        response.StatusCode = StatusCodes.Status500InternalServerError;
        errorResponse.Code = "INTERNAL_ERROR";
        errorResponse.Message = "An unexpected error occurred";
        break;
    }
    
    return response.WriteAsJsonAsync(errorResponse);
  }
}

// Client usage
const response = await fetch('/api/users', { method: 'POST', body: JSON.stringify(data) });
const error = await response.json();

if (error.code === 'VALIDATION_FAILED') {
  // Show validation errors to user
  Object.entries(error.errors).forEach(([field, messages]) => {
    showFieldError(field, messages[0]);
  });
} else if (error.code === 'DUPLICATE_EMAIL') {
  showError('Email already registered');
} else {
  showError(error.message);
}
```

### Q7. Explain PATCH requests. When and how do you use them?

**Answer:** PATCH: update specific fields (partial update). PUT: replace entire resource. PATCH is safer (don't lose data from forgotten fields).

**Code Example:**
```csharp
// PUT: replace entire user
[HttpPut("{id}")]
public IActionResult UpdateUser(int id, [FromBody] User request) {
  // Must provide all fields; unspecified fields become null
  _service.Replace(id, request);
  return NoContent();
}

// PUT request must include all fields
{
  "name": "Bob",
  "email": "bob@example.com",
  "phone": "555-1234"
  // If any field missing, becomes null
}

// PATCH: update only specified fields
[HttpPatch("{id}")]
public IActionResult PartialUpdateUser(int id, [FromBody] JsonPatchDocument<User> patch) {
  var user = _service.GetById(id);
  if (user == null) return NotFound();
  
  patch.ApplyTo(user); // Apply only specified operations
  _service.Update(user);
  return Ok(user);
}

// PATCH request (JSON Patch format)
[
  { "op": "replace", "path": "/phone", "value": "555-9999" }
  // Other fields untouched
]

// Alternative: partial object (less formal but easier)
[HttpPatch("{id}")]
public IActionResult PartialUpdateUser(int id, [FromBody] UpdateUserPartial partial) {
  var user = _service.GetById(id);
  
  if (!string.IsNullOrEmpty(partial.Phone)) {
    user.Phone = partial.Phone;
  }
  if (!string.IsNullOrEmpty(partial.Name)) {
    user.Name = partial.Name;
  }
  
  _service.Update(user);
  return Ok(user);
}

public class UpdateUserPartial {
  public string Phone { get; set; }
  public string Name { get; set; }
  // Omit unchanged fields
}
```

### Q8. How do you prevent exposing sensitive data in API responses?

**Answer:** Hide sensitive data: passwords, API keys, SSNs, credit cards. Use separate response models (expose minimal data). Mask PII (last 4 digits). Audit access to sensitive data.

**Code Example:**
```csharp
// ❌ Exposes sensitive data
public class User {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Password { get; set; }       // Never expose!
  public string Ssn { get; set; }           // PII
  public string CreditCard { get; set; }    // Payment data
  public string ApiKey { get; set; }        // Secret
}

// ✓ Hides sensitive data
public class UserResponse {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Email { get; set; }
  // Password, SSN, credit card, API key NOT included
}

// Implementation
[HttpGet("{id}")]
public IActionResult GetUser(int id) {
  var user = _service.GetById(id);
  if (user == null) return NotFound();
  
  // Map to response model; exclude sensitive fields
  var response = new UserResponse {
    Id = user.Id,
    Name = user.Name,
    Email = user.Email
  };
  
  return Ok(response);
}

// Admin endpoint: return sensitive data (requires extra auth)
[HttpGet("{id}/admin")]
[Authorize(Policy = "AdminOnly")]
public IActionResult GetUserAdmin(int id) {
  var user = _service.GetById(id);
  
  var response = new UserAdminResponse {
    Id = user.Id,
    Name = user.Name,
    Email = user.Email,
    SsnLast4 = user.Ssn.Substring(user.Ssn.Length - 4), // Masked
    // Admin can see, but masked for privacy
  };
  
  _logger.LogInformation($"Admin accessed user data: {id}"); // Audit
  return Ok(response);
}
```

## Rapid-Fire Checks

**Definitions:**
- **REST:** Resource-centered, standard HTTP verbs, stateless
- **Status code:** 2xx success, 4xx client error, 5xx server error
- **Pagination:** Dividing large datasets into chunks
- **Idempotency:** Operation safe to repeat; same result
- **Slug:** Human-readable URL component (john-smith instead of 123)
- **PATCH:** Partial update; JSON Patch or merge patch
- **Versioning:** Multiple API versions coexist
- **Deprecation:** Phasing out old versions

**Trade-offs:**
- **Offset vs. cursor pagination:** Offset simpler; cursor more efficient for large datasets
- **URL versioning vs. header versioning:** URL clearer; header less URL cluttering

**Pitfalls:**
1. Exposing database IDs → can't refactor; must use slugs
2. Inconsistent error formats → clients can't handle uniformly
3. Retrying non-idempotent operations → duplicate effects (charge twice)
4. Exposing sensitive data → security breach
5. Breaking clients without versioning → angry users

## Cross-Links
- **Related chapters:** `ch05-rest-api-principles.md` (REST theory), `ch15-http-api-integration.md` (consuming APIs)
- **Related labs:** `lab-08-api-gateway/` (API gateway patterns)
