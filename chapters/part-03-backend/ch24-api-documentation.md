# Chapter 24: API Documentation

[← Chapter 23: Concurrency & Scalability](ch23-concurrency-and-scalability.md) · [Chapter 25: Backend Testing →](ch25-backend-testing.md)

**Time Estimate:** 3-4 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 23 (Concurrency & Scalability)

---

## Chapter Overview

Good API documentation is as important as good code. OpenAPI/Swagger is the industry standard for documenting REST APIs. This chapter covers using Swashbuckle to generate interactive API documentation automatically from your code.

---

## Learning Objectives

1. **Design** clear, discoverable API endpoints using XML comments
2. **Implement** OpenAPI/Swagger documentation with Swashbuckle
3. **Apply** authentication and authorization documentation
4. **Explain** API versioning in documentation
5. **Troubleshoot** documentation generation issues
6. **Optimize** documentation for API consumers

---

## Fun Conceptual Questions

### Q1: Why is API documentation as important as the API itself?

**The Scenario:**
Perfect API, no documentation. Developer must read code to understand endpoints. Takes 3 hours vs 5 minutes with docs.

**The Answer:**
API documentation is the contract between server and client. Good docs = easy to use, fewer bugs:

```csharp
// Without docs: What status codes possible? What fields required? What validation?
POST /api/users

// With docs: Clear what's needed
POST /api/users
Required: name (string, 2-100 chars), email (valid email)
Response: 201 (success) or 400 (validation error) or 409 (email exists)
```

**Why This Matters:**
Documentation reduces support questions. Clients can integrate faster. Less time debugging integration issues.

---

### Q2: How does auto-generated documentation stay up-to-date with code?

**The Scenario:**
Manual documentation always out of sync with code. API returns different fields than docs say.

**The Answer:**
Auto-generated docs from code = always in sync. Change code → documentation updates automatically:

```csharp
// Code
[HttpPost]
[ProduceResponseType(StatusCodes.Status201Created, Type = typeof(UserDto))]
[ProduceResponseType(StatusCodes.Status400BadRequest)]
[ProduceResponseType(StatusCodes.Status409Conflict)]
public async Task<ActionResult<UserDto>> CreateUser(
    [FromBody] CreateUserDto dto) {  // Swagger knows this from code
    // ...
}

// Swagger reads attributes, generates docs automatically
// Change response type in code → Swagger docs update immediately
// Add new parameter → Swagger docs include it
// No manual doc updates needed
```

**Why This Matters:**
Documentation never out of sync. Clients see exactly what code does. No stale docs confusion.

---

## Core Topics

### 1. Adding Swagger to Project

**Install and Configure:**

```bash
dotnet add package Swashbuckle.AspNetCore
```

**Program.cs Configuration:**

```csharp
builder.Services.AddSwaggerGen(options => {
    options.SwaggerDoc("v1", new OpenApiInfo {
        Title = "My API",
        Version = "v1",
        Description = "Order management API",
        Contact = new OpenApiContact {
            Name = "Support",
            Email = "support@example.com"
        },
        License = new OpenApiLicense {
            Name = "MIT"
        }
    });
    
    // Include XML comments from code
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    options.IncludeXmlComments(xmlPath);
    
    // Add security scheme for JWT
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme {
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        Description = "JWT Authorization header using Bearer scheme"
    });
    
    options.AddSecurityRequirement(new OpenApiSecurityRequirement {
        {
            new OpenApiSecurityScheme {
                Reference = new OpenApiReference {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] { }
        }
    });
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI(options => {
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "My API V1");
    options.RoutePrefix = string.Empty;  // Swagger at root
});

app.MapControllers();
app.Run();
```

**Project File (Enable XML Comments):**

```xml
<PropertyGroup>
    <GenerateDocumentationFile>true</GenerateDocumentationFile>
</PropertyGroup>
```

---

### 2. XML Comments for Documentation

**Documenting Controllers:**

```csharp
/// <summary>
/// Gets a user by ID.
/// </summary>
/// <param name="id">The user ID.</param>
/// <returns>The user details.</returns>
/// <response code="200">User found.</response>
/// <response code="404">User not found.</response>
[HttpGet("{id}")]
public async Task<ActionResult<UserDto>> GetUser(int id) {
    var user = await _userService.GetAsync(id);
    
    if (user == null) {
        return NotFound();
    }
    
    return Ok(user);
}

/// <summary>
/// Creates a new user.
/// </summary>
/// <remarks>
/// Sample request:
///
///     POST /api/users
///     {
///       "name": "John Doe",
///       "email": "john@example.com"
///     }
///
/// </remarks>
/// <param name="dto">User creation request.</param>
/// <returns>Created user details.</returns>
/// <response code="201">User created successfully.</response>
/// <response code="400">Invalid input data.</response>
/// <response code="409">Email already exists.</response>
[HttpPost]
[ProduceResponseType(StatusCodes.Status201Created)]
[ProduceResponseType(StatusCodes.Status400BadRequest)]
[ProduceResponseType(StatusCodes.Status409Conflict)]
public async Task<ActionResult<UserDto>> CreateUser([FromBody] CreateUserDto dto) {
    if (!ModelState.IsValid) {
        return BadRequest(ModelState);
    }
    
    var user = await _userService.CreateAsync(dto);
    return CreatedAtAction(nameof(GetUser), new { id = user.Id }, user);
}
```

**Documenting Models:**

```csharp
/// <summary>
/// Represents a user in the system.
/// </summary>
public class UserDto {
    /// <summary>
    /// Gets the unique user identifier.
    /// </summary>
    public int Id { get; set; }
    
    /// <summary>
    /// Gets the user's display name.
    /// </summary>
    /// <remarks>
    /// Must be between 2 and 100 characters.
    /// </remarks>
    public string Name { get; set; }
    
    /// <summary>
    /// Gets the user's email address.
    /// </summary>
    /// <remarks>
    /// Must be a valid email format and unique.
    /// </remarks>
    public string Email { get; set; }
}

/// <summary>
/// Request to create a new user.
/// </summary>
public class CreateUserDto {
    /// <summary>
    /// Gets or sets the user's name.
    /// </summary>
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; }
    
    /// <summary>
    /// Gets or sets the user's email.
    /// </summary>
    [Required]
    [EmailAddress]
    public string Email { get; set; }
}
```

---

### 3. Response Types and Content Types

**Explicit Response Types:**

```csharp
[HttpGet("{id}")]
[ProduceResponseType(StatusCodes.Status200OK, Type = typeof(UserDto))]
[ProduceResponseType(StatusCodes.Status404NotFound)]
[ProduceResponseType(StatusCodes.Status401Unauthorized)]
public async Task<ActionResult<UserDto>> GetUser(int id) {
    // ...
}

// Swagger knows exactly what each response type contains
// Clients see response schema in documentation
```

**Multiple Content Types:**

```csharp
[HttpGet("{id}")]
[Produces("application/json", "application/xml")]
public async Task<ActionResult<UserDto>> GetUser(int id) {
    // Swagger shows both content types available
}
```

---

### 4. Authentication Documentation

**JWT Bearer Token:**

```csharp
[ApiController]
[Route("api/users")]
public class UsersController : ControllerBase {
    /// <summary>
    /// Gets all users.
    /// </summary>
    /// <remarks>
    /// Requires authentication with valid JWT bearer token.
    /// </remarks>
    /// <response code="200">List of users.</response>
    /// <response code="401">Unauthorized (missing or invalid token).</response>
    [Authorize]
    [HttpGet]
    [ProduceResponseType(StatusCodes.Status200OK)]
    [ProduceResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<List<UserDto>>> GetAll() {
        // ...
    }
}

// Swagger shows "Authorize" button
// Users paste JWT token, sent with all requests
```

---

### 5. API Versioning Documentation

**Multiple API Versions:**

```csharp
[ApiVersion("1.0")]
[ApiVersion("2.0")]
[ApiController]
[Route("api/v{version:apiVersion}/[controller]")]
public class UsersController : ControllerBase {
    /// <summary>
    /// Gets a user by ID.
    /// </summary>
    [MapToApiVersion("1.0")]
    [HttpGet("{id}")]
    public async Task<ActionResult<UserDtoV1>> GetUserV1(int id) {
        // Old version
    }
    
    /// <summary>
    /// Gets a user by ID (extended info).
    /// </summary>
    [MapToApiVersion("2.0")]
    [HttpGet("{id}")]
    public async Task<ActionResult<UserDtoV2>> GetUserV2(int id) {
        // New version with additional fields
    }
}

// Swagger shows dropdown to select API version
// Clients see differences between versions
```

---

## Interview Questions

### Q1: Why is good API documentation important and what makes it good?

**STAR Answer:**

**Situation:** API without documentation. Developers reading source code to understand endpoints. Support questions doubled.

**Task:** Create discoverable API documentation.

**Action:**
- Auto-generated from code using Swagger
- Clear examples with sample requests/responses
- Status codes documented (200, 400, 401, 404, etc)
- Authentication requirements clear
- Field validation explained

**Result:** Onboarding time reduced 50%. Support questions dropped 60%. Fewer integration bugs.

---

### Q2: How do you document authentication requirements?

**STAR Answer:**

**Situation:** Some endpoints require JWT, others don't. Documentation unclear which ones.

**Task:** Document authentication clearly.

**Action:**
- [Authorize] attribute on protected endpoints
- Swagger shows lock icon on secured endpoints
- "Authorize" button in Swagger UI for JWT
- Users paste token, sent with requests
- Documentation shows which endpoints require auth

**Result:** Clear which endpoints need authentication. Clients authenticate correctly.

---

### Q3: Explain how auto-generated documentation stays in sync with code.

**STAR Answer:**

**Situation:** Manual documentation out of sync with code. Clients see wrong response fields.

**Task:** Make docs auto-update with code.

**Action:**
- Use Swagger/OpenAPI to read code annotations
- Response type attributes become schema
- XML comments become descriptions
- Change code → Swagger reads changes → Docs update

**Result:** Documentation always matches code. No manual updates needed.

---

### Q4: How would you version an API and document versions in Swagger?

**STAR Answer:**

**Situation:** Need to add field to endpoint. Existing clients break.

**Task:** Support multiple API versions.

**Action:**
- V1: GET /api/v1/users/{id}
- V2: GET /api/v2/users/{id} (new field)
- Swagger shows both versions
- Clients can choose which version to use

**Result:** Backward compatibility maintained. New clients get improved API.

---

### Q5: What are the key sections of API documentation?

**STAR Answer:**

**Situation:** API documentation incomplete. Clients confused about error codes and authentication.

**Task:** Document comprehensively.

**Action:**
- Base URL and version
- Authentication method (JWT, OAuth)
- Endpoints with HTTP methods
- Request body schema
- Response schema for each status code
- Example requests and responses
- Error codes and meanings
- Rate limits and quotas

**Result:** Complete reference. Clients integrate without guessing.

---

### Q6: How do you document error responses?

**STAR Answer:**

**Situation:** Clients unsure what errors possible. Don't know how to handle 400 vs 409 vs 422.

**Task:** Document all error scenarios.

**Action:**
```csharp
/// <response code="400">Validation error (invalid email format).</response>
/// <response code="409">Email already exists (duplicate).</response>
/// <response code="422">Data validation failed (age must be 18+).</response>
[ProduceResponseType(StatusCodes.Status400BadRequest)]
[ProduceResponseType(StatusCodes.Status409Conflict)]
[ProduceResponseType(StatusCodes.Status422UnprocessableEntity)]
```

**Result:** Clients know what each error means. Can handle gracefully.

---

## Common Pitfalls

### ❌ Pitfall 1: No XML Comments

```csharp
// ❌ Bad: No documentation
[HttpGet("{id}")]
public async Task<ActionResult<UserDto>> GetUser(int id) { }

// ✅ Good: XML comments
/// <summary>
/// Gets a user by ID.
/// </summary>
/// <param name="id">The user ID.</param>
/// <returns>The user details.</returns>
/// <response code="200">User found.</response>
/// <response code="404">User not found.</response>
[HttpGet("{id}")]
public async Task<ActionResult<UserDto>> GetUser(int id) { }
```

**Prevention:** Add XML comments to all public methods and classes.

---

### ❌ Pitfall 2: No Response Type Documentation

```csharp
// ❌ Bad: Swagger can't infer response types
[HttpPost]
public async Task<ActionResult<UserDto>> CreateUser(CreateUserDto dto) { }

// ✅ Good: Explicit response types
[HttpPost]
[ProduceResponseType(StatusCodes.Status201Created, Type = typeof(UserDto))]
[ProduceResponseType(StatusCodes.Status400BadRequest)]
[ProduceResponseType(StatusCodes.Status409Conflict)]
public async Task<ActionResult<UserDto>> CreateUser(CreateUserDto dto) { }
```

**Prevention:** Use ProduceResponseType attributes for all status codes.

---

### ❌ Pitfall 3: Swagger Exposed in Production

```csharp
// ❌ Bad: Swagger enabled in production (security risk, API visible)
app.UseSwagger();
app.UseSwaggerUI();

// ✅ Good: Swagger only in development
if (app.Environment.IsDevelopment()) {
    app.UseSwagger();
    app.UseSwaggerUI();
}
```

**Prevention:** Conditionally enable Swagger only in development.

---

## 🧪 Hands-On Practice

### Lab 24: API Documentation
**Location:** `labs/lab-24-api-documentation/`  
**Time:** 3-4 hours | **Difficulty:** 🟡 Intermediate

This lab suite focuses on making your API discoverable and easy to consume using OpenAPI (Swagger) and other documentation tools.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [XML Comments](../../labs/lab-24-api-documentation/ex-01-xml-comments/README.md) | Add XML comments to controllers and models. |
| **Ex 02** | [Swagger Setup](../../labs/lab-24-api-documentation/ex-02-swagger-setup/README.md) | Enable Swagger UI to visualize the API. |
| **Ex 03** | [NSwag](../../labs/lab-24-api-documentation/ex-03-nswag/README.md) | Use NSwag to generate a TypeScript client for the Angular app. |
| **Ex 04** | [Response Types](../../labs/lab-24-api-documentation/ex-04-response-types/README.md) | Decorate actions with `[ProducesResponseType]` for accurate documentation. |
| **Ex 05** | [Versioned Docs](../../labs/lab-24-api-documentation/ex-05-versioned-docs/README.md) | Configure Swagger to show different documents for different API versions. |
| **Ex 06** | [Redoc](../../labs/lab-24-api-documentation/ex-06-redoc/README.md) | Integrate Redoc for a more polished documentation UI. |
| **Ex 07** | [Custom UI](../../labs/lab-24-api-documentation/ex-07-custom-ui/README.md) | Customize the Swagger UI with custom CSS and JavaScript. |
| **Ex 08** | [Gateway Integration](../../labs/lab-24-api-documentation/ex-08-gateway-integration/README.md) | Aggregate Swagger definitions from multiple microservices into a single portal. |

**Prerequisites:**
- Lab 23 (Concurrency) completed

**Learning Outcomes:**
- Ability to generate comprehensive API documentation
- Proficiency with Swashbuckle and NSwag
- Understanding of OpenAPI specifications

---

## ➡️ Next Steps

With your API fully documented, the final step in Part 3 is to ensure it works correctly. In **Chapter 25: Backend Testing**, you'll learn how to write unit, integration, and functional tests for your .NET backend.

---

## Key Takeaways

1. **OpenAPI/Swagger** automatically generates documentation from code
2. **XML comments** are the source of documentation
3. **ProduceResponseType attributes** document response schemas
4. **Status codes** should be documented (200, 201, 400, 401, 404, 409, 500)
5. **Authentication** requirements should be documented
6. **Examples** with sample requests/responses help integration
7. **API versioning** documentation helps clients migrate
8. **Disable Swagger in production** for security

---

**Chapter Complete!** Clear documentation helps clients use your API. Ready for Backend Testing (Chapter 24).


---

## 🧠 Interesting Questions
[Read Chapter 24 Interesting Questions](../../interesting-questions/ch24-interesting.md)

## 🎤 Interview Prep
[Read Chapter 24 Interview Questions](../../interviews/ch24-interviews.md)



## 💻 Coding Drills
[Start Chapter 24 Coding Drills](../../coding-drills/ch24-coding-drills.md)
