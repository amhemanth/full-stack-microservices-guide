# Interviews – Chapter 24: API Documentation and OpenAPI (Swagger)

## How to Use This File
- 8 detailed questions on documentation patterns and practices
- OpenAPI/Swagger and executable documentation examples
- Rapid-fire reference section for quick preparation

## Questions & Answers

### Q1. Why is API documentation critical for developer experience?

**Answer:** API documentation: contract between API and client. Without: clients can't use API correctly. With: developers understand endpoints, parameters, responses, errors, examples. Benefit: faster integration, fewer bugs, happy developers.

**Code Example:**
```csharp
// Without documentation: confusing
[HttpGet("users/{id}")]
public IActionResult GetUser(int id) {
  var user = _userRepo.GetById(id);
  return Ok(user);
}

// Questions arise:
// - What's the response format?
// - What if user not found? 404 or 200 with null?
// - What fields are included? (password exposed?)
// - Authentication required?
// - Rate limits?

// With documentation:
/// <summary>
/// Retrieves a user by ID
/// </summary>
/// <param name="id">User ID</param>
/// <returns>User object with Id, Name, Email (no password)</returns>
/// <response code="200">User found</response>
/// <response code="404">User not found</response>
/// <response code="401">Unauthorized</response>
[HttpGet("users/{id}")]
[ProduceResponseType(StatusCodes.Status200OK, Type = typeof(UserDto))]
[ProduceResponseType(StatusCodes.Status404NotFound)]
[ProduceResponseType(StatusCodes.Status401Unauthorized)]
public IActionResult GetUser(int id) {
  var user = _userRepo.GetById(id);
  if (user == null) return NotFound();
  return Ok(new UserDto { Id = user.Id, Name = user.Name, Email = user.Email });
}

// Generated automatically; developers see:
// GET /users/{id}
// Parameters: id (int, required, path)
// Response: { id, name, email }
// Status codes: 200, 404, 401
```

### Q2. Explain OpenAPI/Swagger and its benefits.

**Answer:** OpenAPI (Swagger): machine-readable API specification (JSON/YAML). Tools generate documentation, client SDKs, test cases. Benefit: single source of truth; documentation always in sync with code.

**Code Example:**
```csharp
// Register Swagger
builder.Services.AddSwaggerGen(c => {
  c.SwaggerDoc("v1", new OpenApiInfo {
    Title = "User API",
    Version = "1.0",
    Description = "API for user management",
    Contact = new OpenApiContact {
      Name = "Support",
      Url = new Uri("https://support.myapp.com")
    }
  });
});

// Enable Swagger UI
app.UseSwagger();
app.UseSwaggerUI(c => {
  c.SwaggerEndpoint("/swagger/v1/swagger.json", "User API v1");
});

// Generated OpenAPI spec (GET /swagger/v1/swagger.json):
{
  "openapi": "3.0.1",
  "info": {
    "title": "User API",
    "version": "1.0",
    "description": "API for user management"
  },
  "servers": [{ "url": "https://api.myapp.com" }],
  "paths": {
    "/users/{id}": {
      "get": {
        "summary": "Get user by ID",
        "parameters": [{
          "name": "id",
          "in": "path",
          "required": true,
          "schema": { "type": "integer" }
        }],
        "responses": {
          "200": {
            "description": "User found",
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/UserDto" }
              }
            }
          },
          "404": { "description": "User not found" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "UserDto": {
        "type": "object",
        "properties": {
          "id": { "type": "integer" },
          "name": { "type": "string" },
          "email": { "type": "string" }
        }
      }
    }
  }
}

// Benefits:
// - Documentation always in sync with code
// - Swagger UI: interactive testing
// - Client SDK generation: JavaScript, Python, Java, etc.
// - Contract testing: clients validate against spec
```

### Q3. What is executable documentation and why does it matter?

**Answer:** Executable documentation: examples that actually run (not static). Swagger UI: test endpoints directly in browser. OpenAPI schema: validates requests/responses match spec. Benefit: ensures examples are correct; developers confident in integration.

**Code Example:**
```csharp
// Static documentation (outdated easily)
// POST /users
// Body: { "name": "Alice", "email": "alice@example.com" }
// Response: { "id": 1, "name": "Alice", "email": "alice@example.com" }

// Later: API changes to require "dateOfBirth"
// Documentation not updated
// Developer integrates: missing field → error

// Executable documentation (Swagger UI)
// User goes to Swagger UI
// Clicks "Try it out"
// Fills in body: { "name": "Alice", "email": "alice@example.com" }
// Clicks Execute
// Real request sent; response shown
// Missing field error caught immediately

// OpenAPI schema enforces validation
builder.Services.AddSwaggerGen(c => {
  c.SchemaFilter<RequiredFieldsFilter>();
});

public class UserCreateRequest {
  [Required]
  public string Name { get; set; }
  
  [Required]
  [EmailAddress]
  public string Email { get; set; }
  
  [Required]
  public DateOnly DateOfBirth { get; set; }
}

// Swagger generates:
// UserCreateRequest:
//   type: object
//   required:
//     - name
//     - email
//     - dateOfBirth
//   properties:
//     name: { type: string }
//     email: { type: string, format: email }
//     dateOfBirth: { type: string, format: date }

// Swagger UI enforces required fields in UI
// Developer can't forget required field
```

### Q4. How do you handle API evolution and versioning in documentation?

**Answer:** API evolves: add fields, change responses, deprecate endpoints. Versioning: maintain multiple versions (v1, v2). Documentation: show all versions; highlight deprecated endpoints; migration guide.

**Code Example:**
```csharp
// Multiple API versions in code
[ApiController]
[Route("api/v{version:apiVersion}/users")]
[ApiVersion("1.0")]
[ApiVersion("2.0")]
public class UsersController : ControllerBase {
  
  // V1 and V2: same endpoint
  [HttpGet("{id}")]
  public IActionResult GetUser(int id) {
    var user = _userRepo.GetById(id);
    return Ok(new UserDtoV1 { Id = user.Id, Name = user.Name });
  }
  
  // V2 only: new field
  [HttpGet("{id}"), MapToApiVersion("2.0")]
  public IActionResult GetUserV2(int id) {
    var user = _userRepo.GetById(id);
    return Ok(new UserDtoV2 { Id = user.Id, Name = user.Name, Email = user.Email });
  }
}

// Swagger generates separate specs
// /swagger/v1/swagger.json
// /swagger/v2/swagger.json

// Documentation shows versions
// - v1.0: GET /users/{id} → { id, name }
// - v2.0: GET /users/{id} → { id, name, email }
// - v1.0 (deprecated): migration guide in changelog

// Migration guide
// v1 to v2 migration:
// 1. Start using v2 endpoint
// 2. Add email field handling to client code
// 3. Test thoroughly
// 4. Roll out gradually
// v1 deprecated in 6 months; removed in 12 months

// Client sees migration path clearly
```

### Q5. Why are accurate examples critical?

**Answer:** Examples: first thing developers read. Incorrect examples: developers waste hours debugging. Correct examples: fast integration, fewer support tickets. Solution: examples generated from real tests or responses; reviewed regularly.

**Code Example:**
```csharp
// ❌ Incorrect example (bug)
// GET /users/1
// Response: { id: 1, name: "Alice", email: "alice@example.com", password: "secret123" }
// Problem: API doesn't return password; developer expects it

// ✓ Correct example (from actual response)
// GET /users/1
// Response: { id: 1, name: "Alice", email: "alice@example.com" }

// Ensure examples are correct:
// 1. Generate from real test responses
public class UserApiTests {
  [Test]
  public void GetUser_Returns200WithUserData() {
    var response = _client.GetAsync("/users/1").Result;
    Assert.That(response.StatusCode, Is.EqualTo(200));
    var body = response.Content.ReadAsAsync<UserDto>().Result;
    
    // Response example
    var example = new {
      id = 1,
      name = "Alice",
      email = "alice@example.com"
    };
  }
}

// 2. Include in Swagger
[ProduceResponseType(StatusCodes.Status200OK)]
public IActionResult GetUser(int id) {
  // Response example
  var example = new UserDto { Id = 1, Name = "Alice", Email = "alice@example.com" };
  // Swagger includes in documentation
}

// 3. Regular reviews
// Quarterly: compare examples with actual responses
// If mismatch: update examples immediately
```

### Q6. How do you document API versioning and deprecation?

**Answer:** Deprecation: endpoint no longer recommended; will be removed. Document: "Use v2 instead", timeline, migration guide. Example: v1 deprecated Jan 2024, removed Jun 2024. Developers migrate gradually; no surprise breaking changes.

**Code Example:**
```csharp
// Deprecate endpoint
[Obsolete("Use GET /api/v2/users/{id} instead. Removed: Jun 2024.")]
[HttpGet("{id}")]
[MapToApiVersion("1.0")]
public IActionResult GetUserV1(int id) {
  // ... still works; warns client
}

// Swagger shows deprecation
// Deprecated endpoints in red; "Use v2 instead"

// Changelog documents deprecation
// API v1.5 (Jan 2024)
// - DEPRECATED: GET /api/v1/users/{id}
//   Use GET /api/v2/users/{id} instead
//   Migration: v2 response includes email field
//   Timeline: Removed Jun 2024

// Headers warn client
// Deprecation: true
// Sunset: Sun, 02 Jun 2024 23:59:59 GMT

// Client library shows warning
// Warning: This endpoint is deprecated. Use GetUserV2 instead. (Removed Jun 2024)

[HttpGet("{id}")]
[MapToApiVersion("1.0")]
public IActionResult GetUserV1(int id) {
  Response.Headers.Add("Deprecation", "true");
  Response.Headers.Add("Sunset", "Sun, 02 Jun 2024 23:59:59 GMT");
  Response.Headers.Add("Link", $"</api/v2/users/{id}>; rel=\"successor-version\"");
  
  var user = _userRepo.GetById(id);
  return Ok(new UserDtoV1 { Id = user.Id, Name = user.Name });
}
```

### Q7. How do you document error responses?

**Answer:** Error documentation: what can go wrong; how to handle each error. Example: 404 (user not found), 400 (validation error), 401 (unauthorized). Each error: description, cause, fix. Benefit: developers handle errors gracefully.

**Code Example:**
```csharp
// Document all error responses
[HttpGet("{id}")]
[ProduceResponseType(StatusCodes.Status200OK, Type = typeof(UserDto))]
[ProduceResponseType(StatusCodes.Status400BadRequest, Type = typeof(ErrorResponse))]
[ProduceResponseType(StatusCodes.Status401Unauthorized, Type = typeof(ErrorResponse))]
[ProduceResponseType(StatusCodes.Status404NotFound, Type = typeof(ErrorResponse))]
public IActionResult GetUser(int id) {
  if (id <= 0) {
    return BadRequest(new ErrorResponse {
      Code = "INVALID_ID",
      Message = "User ID must be greater than 0",
      Details = "Ensure id is a positive integer"
    });
  }
  
  if (!User.Identity.IsAuthenticated) {
    return Unauthorized(new ErrorResponse {
      Code = "UNAUTHORIZED",
      Message = "Authentication required",
      Details = "Include Authorization: Bearer <token> header"
    });
  }
  
  var user = _userRepo.GetById(id);
  if (user == null) {
    return NotFound(new ErrorResponse {
      Code = "USER_NOT_FOUND",
      Message = $"User {id} not found",
      Details = "Verify user ID exists"
    });
  }
  
  return Ok(user);
}

// Documentation shows all errors
// 200 OK: { id: 1, name: "Alice", ... }
// 400 Bad Request: { code: "INVALID_ID", message: "User ID must be greater than 0" }
// 401 Unauthorized: { code: "UNAUTHORIZED", message: "Authentication required" }
// 404 Not Found: { code: "USER_NOT_FOUND", message: "User 1 not found" }

// Developers know what to handle
public async Task<UserDto> GetUserAsync(int id) {
  try {
    return await _httpClient.GetAsync($"/users/{id}");
  } catch (HttpRequestException ex) when (ex.StatusCode == 404) {
    // User not found; show message
    ShowMessage("User not found");
  } catch (HttpRequestException ex) when (ex.StatusCode == 401) {
    // Unauthorized; redirect to login
    RedirectToLogin();
  }
}
```

### Q8. Why are API changelogs important and what should they include?

**Answer:** Changelog: history of API changes (new endpoints, breaking changes, bug fixes). Developers track changes; understand impact. Example: "v2.1 (Mar 2024): Added filter parameter to GET /users; deprecated v1". Benefit: clear migration path; business justification.

**Code Example:**
```markdown
# API Changelog

## v2.1 (Mar 2024)
### Added
- New filter parameter to GET /users
  - `?status=active` filters users by status
  - Example: GET /users?status=active

### Fixed
- Bug: GetUser returned internal error IDs (now returns error codes)
- Bug: CreateUser didn't validate email format

### Deprecated
- Endpoint GET /users/search (use GET /users?name=... instead)

## v2.0 (Jan 2024)
### Added
- New endpoint POST /users/{id}/verify-email
- Email field in GET /users/{id} response

### Changed
- BREAKING: Response status for "user not found" changed from 200 with empty to 404

### Removed
- Endpoint GET /users/{id}/preview (consolidate with GET /users/{id})

## v1.5 (Dec 2023)
### Added
- X-RateLimit headers in responses

### Fixed
- Bug: CreateUser accepted duplicate emails (now returns 400)

---

## Migration Guides

### v1 → v2
1. User not found: handle 404 instead of empty response
2. New email field in response: add to client code
3. Remove /preview usage; use regular GET /users/{id}
```

Documentation structure:
- **Added:** new endpoints, fields, parameters
- **Changed:** behavioral changes (not breaking if possible)
- **Removed:** deleted endpoints (with migration)
- **Deprecated:** endpoints to avoid (with timeline)
- **Fixed:** bugs; when fixed; workarounds
- **Security:** security fixes; patches
- **Migration guides:** step-by-step: how to upgrade

## Rapid-Fire Checks

**Definitions:**
- **OpenAPI:** Machine-readable API specification
- **Swagger:** Tools for OpenAPI; UI, code generation, etc.
- **Executable documentation:** Examples that actually run
- **Deprecation:** Endpoint still works; discouraged; timeline for removal
- **Changelog:** History of API changes; migration guides
- **Error response:** Error response with code, message, details

**Trade-offs:**
- **Static vs. executable docs:** Executable docs more work; catches outdated examples
- **Versioning (URL vs. header):** URL versioning explicit; header versioning clean but less visible

**Pitfalls:**
1. Outdated examples → developers waste time debugging
2. No error documentation → no error handling in clients
3. Breaking changes without deprecation period → clients crash
4. No migration guides → clients don't know how to upgrade
5. Examples exclude sensitive fields → surprises in production

## Cross-Links
- **Related chapters:** `ch19-building-web-apis.md` (REST principles), `ch07-backend-fundamentals.md` (API design)
- **Related tools:** OpenAPI Generator, Swagger Editor
