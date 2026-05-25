# Interesting Questions – Chapter 18: Web APIs and REST

## Guidance
This chapter covers REST API design principles: how to structure endpoints, use HTTP methods correctly, handle pagination, version APIs, and design responses. Good APIs are intuitive (developers understand without docs), scalable (handle large data sets), and secure (don't expose internals). These principles apply across languages and frameworks.

## Questions & Answers

### 1. What RESTful principles ensure your API is intuitive and scalable?

REST (Representational State Transfer): resources (entities), verbs (HTTP methods), representations (JSON). Principles: (1) resource-centered (GET /users, POST /users); (2) standard verbs (GET read, POST create, PUT update, DELETE remove); (3) stateless (each request self-contained); (4) idempotent where possible (retry-safe). Result: intuitive (developers guess endpoints correctly), scalable (stateless enables load balancing).

**Why it matters:** Non-REST APIs are confusing (POST /getUserById, GET /saveUser?). REST is predictable; developers can use API without exhaustive documentation.

**Example:**
```
REST (intuitive):
GET    /users           # List all users
POST   /users           # Create user
GET    /users/{id}      # Get user
PUT    /users/{id}      # Update user
DELETE /users/{id}      # Delete user

Non-REST (confusing):
GET    /getUserList
POST   /createUser
GET    /getUser?id=1
POST   /updateUser
POST   /deleteUser
```

### 2. How do status codes communicate success and failure clearly?

HTTP status codes: 2xx (success), 3xx (redirect), 4xx (client error), 5xx (server error). Use correctly: 200 (success), 201 (created), 204 (no content), 400 (bad request), 401 (unauthorized), 403 (forbidden), 404 (not found), 409 (conflict), 500 (server error). Client can handle appropriately: 401 → redirect to login, 400 → show validation errors, 500 → retry or show generic error.

**Why it matters:** Status codes communicate intent. Client can handle errors systematically without parsing response body. Example: auto-retry on 500, don't retry on 400.

**Example:**
```csharp
public IActionResult CreateUser(CreateUserRequest request) {
  if (!ModelState.IsValid) return BadRequest(ModelState); // 400
  
  var user = _service.Create(request);
  return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user); // 201
}

public IActionResult GetUser(int id) {
  var user = _service.GetById(id);
  if (user == null) return NotFound(); // 404
  return Ok(user); // 200
}
```

### 3. Why is pagination important for large result sets?

Without pagination: GET /users returns 1 million users (megabytes of data, slow transfer, client memory issues). With pagination: GET /users?page=1&limit=20 returns 20 users (kilobytes, fast). Enables scanning large datasets: page through 1000s of records in chunks.

**Why it matters:** Scalability. APIs must handle large data; pagination makes it practical. Users expect responsiveness (pages load quickly, not seconds).

**Example:**
```csharp
public IActionResult ListUsers([FromQuery] int page = 1, [FromQuery] int limit = 20) {
  var offset = (page - 1) * limit;
  var users = _repository.GetUsers()
    .Skip(offset)
    .Take(limit)
    .ToList();
  
  return Ok(new {
    data = users,
    page = page,
    limit = limit,
    total = _repository.Count()
  });
}

// Request: GET /users?page=2&limit=20
// Response: 20 users (items 21-40 of total)
```

### 4. How do you design APIs that don't expose internal implementation details?

Don't expose: database IDs (use slugs: /users/john-smith instead of /users/123), internal object structures (return only relevant fields), system implementation (database-specific error messages). Example: internal data model has nested objects; API flattens/exposes only needed fields. Decouples internal changes from API; refactor internals without breaking clients.

**Why it matters:** Flexibility. Change internal database schema; API contract remains stable. Clients not impacted by your refactoring.

**Example:**
```csharp
// Internal: full database model
public class User {
  public int Id { get; set; }
  public string Name { get; set; }
  public List<Order> Orders { get; set; }
  public List<Address> Addresses { get; set; }
}

// API: simplified, relevant fields only
public class UserResponse {
  public string Id { get; set; } // Slug, not database ID
  public string Name { get; set; }
  public string Email { get; set; }
}

public IActionResult GetUser(string userId) {
  // Lookup user by slug, not ID
  var user = _repository.GetBySlug(userId);
  return Ok(new UserResponse {
    Id = user.Slug,
    Name = user.Name,
    Email = user.Email
  });
}
```

### 5. What makes API versioning strategies critical for backward compatibility?

Without versioning: add required field to request; old clients break. With versioning: new version requires field; old version works without. Strategies: (1) URL versioning (/v1/users, /v2/users), (2) header versioning (Accept: application/vnd.api+json;version=2), (3) deprecation (respond with warning, phase out old version). Must deprecate slowly; some clients slow to update.

**Why it matters:** Can't break existing clients. Versioning enables safe evolution. Plan to support old versions for years.

**Example:**
```csharp
// V1: Phone optional
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/users")]
public class UsersV1Controller {
  public IActionResult CreateUser(CreateUserRequestV1 request) {
    return Ok(...);
  }
}

public class CreateUserRequestV1 {
  public string Name { get; set; }
  public string Email { get; set; }
}

// V2: Phone required (breaking change)
[ApiVersion("2.0")]
[Route("api/v{version:apiVersion}/users")]
public class UsersV2Controller {
  public IActionResult CreateUser(CreateUserRequestV2 request) {
    return Ok(...);
  }
}

public class CreateUserRequestV2 {
  public string Name { get; set; }
  public string Email { get; set; }
  public string Phone { get; set; }
}

// Old clients use /api/v1/users; new clients use /api/v2/users
```

### 6. Why is consistent error response formatting important for clients?

Inconsistent: some errors return `{ error: "..." }`, others `{ message: "..." }`, others just status code. Client must handle 3 formats. Consistent: always `{ error: { code: "USER_NOT_FOUND", message: "..." }, timestamp: "..." }`. Client parses once, handles all errors uniformly.

**Why it matters:** Client code simpler, more reliable. Clients can build generic error handling; don't need special cases per endpoint.

**Example:**
```csharp
// Consistent error response
public class ErrorResponse {
  public string Code { get; set; }
  public string Message { get; set; }
  public DateTime Timestamp { get; set; }
  public Dictionary<string, string>? ValidationErrors { get; set; }
}

public IActionResult CreateUser(CreateUserRequest request) {
  if (!ModelState.IsValid) {
    return BadRequest(new ErrorResponse {
      Code = "VALIDATION_FAILED",
      Message = "Request validation failed",
      Timestamp = DateTime.UtcNow,
      ValidationErrors = ModelState.Values
        .SelectMany(v => v.Errors)
        .ToDictionary(e => e.Key, e => e.ErrorMessage)
    });
  }
  
  try {
    var user = _service.Create(request);
    return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);
  } catch (DuplicateEmailException ex) {
    return Conflict(new ErrorResponse {
      Code = "DUPLICATE_EMAIL",
      Message = "Email already exists",
      Timestamp = DateTime.UtcNow
    });
  }
}
```

### 7. How do you handle partial updates (PATCH) safely?

PUT: replace entire resource (must provide all fields). PATCH: update only specified fields. PATCH is safer (don't lose data by forgetting a field). Example: PATCH /users/1 with `{ phone: "555-1234" }` updates only phone; other fields untouched. Implementation: merge patch (JSON Merge Patch RFC 7386) or JSON Patch (RFC 6902).

**Why it matters:** Partial updates are common; PATCH is semantically correct. Prevents accidental data loss from incomplete requests.

**Example:**
```csharp
[HttpPatch("{id}")]
public IActionResult UpdateUser(int id, [FromBody] JsonPatchDocument<User> patch) {
  var user = _repository.GetById(id);
  if (user == null) return NotFound();
  
  patch.ApplyTo(user);
  _repository.Update(user);
  return Ok(user);
}

// Request: PATCH /users/1
// Body: [{ "op": "replace", "path": "/phone", "value": "555-1234" }]
// Result: Only phone updated; other fields unchanged
```

### 8. What patterns prevent exposing sensitive data in responses?

Don't return: passwords, API keys, internal IDs, full SSNs/credit cards. Mask sensitive fields: return last 4 digits (****-****-****-1234). Example: User response includes email but not password hash. Audit logs show that PII is accessed; return minimal PII. Consider separate "admin" endpoint for sensitive data (requires extra auth).

**Why it matters:** Security. Even if request intercepted (HTTPS breach), sensitive data not exposed. GDPR, PCI-DSS require minimal PII exposure.

**Example:**
```csharp
public class UserResponse {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Email { get; set; }
  // Don't include: password, passwordHash, apiKeys, ssn
}

public class UserAdminResponse {
  public int Id { get; set; }
  public string Name { get; set; }
  public string Email { get; set; }
  public string SsnLast4 => user.Ssn.Substring(user.Ssn.Length - 4); // Masked
  // For admin only; requires extra auth
}
```

## Key Points

- **REST principles:** Resource-centered, standard verbs, stateless, idempotent = intuitive API
- **Status codes:** 2xx success, 4xx client error, 5xx server error; client handles appropriately
- **Pagination:** Essential for large datasets; enables scalability
- **Don't expose internals:** Use slugs, flatten structures, hide database IDs
- **Versioning:** Plan for backward compatibility; support old versions for years
- **Consistent errors:** Standardize error response format; client handles uniformly
- **PATCH:** Safe partial updates; don't lose data from incomplete requests
- **Security:** Don't expose sensitive data; mask PII; separate admin endpoints

## References
- REST API Best Practices: https://restfulapi.net/
- HTTP Status Codes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status
- JSON Merge Patch (RFC 7386): https://tools.ietf.org/html/rfc7386
- JSON Patch (RFC 6902): https://tools.ietf.org/html/rfc6902
