# Lab 01: Hello World Full-Stack Application

**⏱️ Estimated Time:** 45 minutes  
**🎯 Difficulty:** Beginner  
**📚 Chapter:** 1 - Development Environment Setup

---

## 🎯 Learning Objectives

By completing this lab, you will:

1. ✅ Create your first .NET Web API project
2. ✅ Create your first Angular application
3. ✅ Make the frontend communicate with the backend
4. ✅ Understand the full-stack development workflow
5. ✅ Verify your development environment is working correctly

---

## 📂 Lab Structure

```
lab-01-hello-world/
├── README.md (this file)
├── starter/
│   ├── HelloWorldAPI/
│   │   ├── HelloWorldAPI.csproj
│   │   └── Program.cs
│   └── frontend/
│       └── index.html
└── solution/
    ├── HelloWorldAPI/
    │   ├── HelloWorldAPI.csproj
    │   └── Program.cs
    └── frontend/
        └── index.html
```

---

## 🛠️ Prerequisites

Before starting, ensure you have installed:
- ✅ Visual Studio Code
- ✅ Git
- ✅ .NET SDK 8.0+
- ✅ Node.js 18+ and npm
- ✅ Angular CLI (`npm install -g @angular/cli`)

**Verify installations:**
```bash
dotnet --version    # Should show 8.0.x
node --version      # Should show v18.x or higher
npm --version       # Should show 9.x or higher
ng version          # Should show Angular CLI 18.x
```

---

## 📝 What You'll Build

A simple full-stack application with:

**Backend (.NET Web API):**
- GET `/api/greeting` - Returns a welcome message
- GET `/api/greeting/{name}` - Returns personalized greeting
- GET `/health` - Health check endpoint

**Frontend (Angular):**
- Input field to enter your name
- Button to fetch greeting from API
- Display greeting message
- Show API response time

**Architecture:**
```
Browser (localhost:4200)
    ↓ HTTP GET /api/greeting/John
Angular App ←──────────────────→ .NET API (localhost:5000)
    ↓ Response: {"message": "Hello, John!"}
Display: "Hello, John!"
```

---

## 🚀 Setup Instructions

### Step 1: Backend API (starter provided)

```cmd
cd labs/lab-01-hello-world/starter/HelloWorldAPI
dotnet run
```

Expected output:
```
info: Microsoft.Hosting.Lifetime[14]
    Now listening on: http://localhost:5000
```

### Step 2: Frontend (starter provided)

Open a second terminal (keep API running) and run a simple static page:

```cmd
cd labs/lab-01-hello-world/starter/frontend
start index.html
```

This page calls the API at `http://localhost:5000/api/greeting` and displays the result.

Now you should have:
- ✅ API running at http://localhost:5000
- ✅ Angular app running at http://localhost:4200

---

## ✅ Implementation Tasks

### Part 1: Backend API (20 minutes)

**File: `starter/HelloWorldAPI/Program.cs`**

Implement these endpoints:

```csharp
// TODO 1: Add CORS to allow Angular app
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// TODO 2: Add app.UseCors() in the middleware pipeline

// TODO 3: Implement GET /api/greeting
app.MapGet("/api/greeting", () => 
    Results.Ok(new 
    { 
        message = "Hello, World! 👋",
        timestamp = DateTime.UtcNow,
        version = "1.0.0"
    }));

// TODO 4: Implement GET /api/greeting/{name}
app.MapGet("/api/greeting/{name}", (string name) => 
    Results.Ok(new 
    { 
        message = $"Hello, {name}! 👋",
        timestamp = DateTime.UtcNow,
        personalized = true
    }));

// TODO 5: Implement health check
app.MapGet("/health", () => 
    Results.Ok(new { status = "Healthy", timestamp = DateTime.UtcNow }));
```

**Test your API:**
```cmd
start http://localhost:5000/api/greeting
start http://localhost:5000/api/greeting/John
start http://localhost:5000/health

curl http://localhost:5000/api/greeting
```

---

### Part 2: Frontend App (25 minutes)

#### Task 1: Create Greeting Service

**File: `src/app/greeting.service.ts`**

```bash
# Generate service
ng generate service greeting
```

```typescript
// TODO 1: Import HttpClient and inject it
// TODO 2: Create method to fetch greeting
// TODO 3: Create method to fetch personalized greeting
```

#### Task 2: Update App Component

**File: `src/app/app.component.ts`**

```typescript
// TODO 1: Inject GreetingService
// TODO 2: Create properties: name, greeting, loading
// TODO 3: Create getGreeting() method
// TODO 4: Create getPersonalizedGreeting() method
```

**File: `src/app/app.component.html`**

```html
<!-- TODO 1: Create header with app title -->
<!-- TODO 2: Create input field for name -->
<!-- TODO 3: Create buttons to fetch greetings -->
<!-- TODO 4: Display greeting message -->
<!-- TODO 5: Show loading indicator -->
```

**File: `src/app/app.component.css`**

```css
/* TODO: Add styling for a polished UI */
/* - Container with centered content
   - Gradient header
   - Styled input and buttons
   - Card for greeting display
*/
```

---

## 🧪 Verification Checklist

After completing the lab, verify:

- [ ] ✅ API runs without errors at http://localhost:5000
- [ ] ✅ Angular app runs at http://localhost:4200
- [ ] ✅ Swagger UI accessible at http://localhost:5000/swagger (if enabled)
- [ ] ✅ Can fetch general greeting
- [ ] ✅ Can fetch personalized greeting with your name
- [ ] ✅ Health check endpoint works
- [ ] ✅ No CORS errors in browser console
- [ ] ✅ Greeting displays in Angular UI
- [ ] ✅ Can enter different names and get different greetings

---

## 🐛 Common Issues & Fixes

### Issue 1: CORS Error

**Error:**
```
Access to fetch at 'http://localhost:5000/api/greeting' from origin 
'http://localhost:4200' has been blocked by CORS policy
```

**Fix:**
```csharp
// In Program.cs, add CORS before app.Build()
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Add after app.Build() and before endpoints
app.UseCors();
```

---

### Issue 2: Port Already in Use

**Error:**
```
Failed to bind to address http://localhost:5000: address already in use
```

**Fix (Windows PowerShell):**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or change port in launchSettings.json
```

---

### Issue 3: API Not Responding

**Fix:**
```bash
# Check if API is running
curl http://localhost:5000/health

# Check firewall settings (Windows)
# Make sure .NET is allowed through firewall

# Verify HTTPS certificate
dotnet dev-certs https --trust
```

---

## 🎓 Learning Extensions (Optional Challenges)

After completing the basic lab, try these challenges:

### Challenge 1: Add a Joke Endpoint
Create a new endpoint that returns random programming jokes.

```csharp
app.MapGet("/api/joke", () => 
{
    var jokes = new[]
    {
        "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
        "How many programmers does it take to change a light bulb? None, it's a hardware problem! 💡",
        "Why do Java developers wear glasses? Because they don't C#! 👓"
    };
    return Results.Ok(new 
    { 
        joke = jokes[Random.Shared.Next(jokes.Length)],
        timestamp = DateTime.UtcNow
    });
});
```

Update Angular to display random jokes.

---

### Challenge 2: Add Request Timing
Measure and display how long the API request takes.

```typescript
// In service
getGreeting(): Observable<any> {
    const startTime = Date.now();
    return this.http.get(`${this.apiUrl}/greeting`).pipe(
        tap(() => {
            const duration = Date.now() - startTime;
            console.log(`Request took ${duration}ms`);
        })
    );
}
```

---

### Challenge 3: Add Error Handling
Simulate API errors and handle them gracefully.

```csharp
// Add error endpoint
app.MapGet("/api/error", () => 
    Results.Problem("Simulated server error", statusCode: 500));
```

```typescript
// In component
getGreeting() {
    this.loading = true;
    this.service.getGreeting().subscribe({
        next: (data) => {
            this.greeting = data.message;
            this.loading = false;
        },
        error: (error) => {
            this.greeting = '❌ Error fetching greeting';
            this.loading = false;
            console.error('API Error:', error);
        }
    });
}
```

---

### Challenge 4: Add Multiple Languages
Support greetings in different languages.

```csharp
app.MapGet("/api/greeting/{name}/{lang}", (string name, string lang) =>
{
    var greetings = new Dictionary<string, string>
    {
        ["en"] = $"Hello, {name}! 👋",
        ["es"] = $"¡Hola, {name}! 👋",
        ["fr"] = $"Bonjour, {name}! 👋",
        ["de"] = $"Hallo, {name}! 👋",
        ["ja"] = $"こんにちは, {name}! 👋"
    };
    
    return Results.Ok(new 
    { 
        message = greetings.GetValueOrDefault(lang, greetings["en"]),
        language = lang,
        timestamp = DateTime.UtcNow
    });
});
```

---

## 📚 Additional Resources

- [.NET Web API Tutorial](https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-web-api)
- [Angular HttpClient Guide](https://angular.io/guide/http)
- [Understanding CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [REST API Best Practices](https://restfulapi.net/)

---

## 🎉 What You Learned

Congratulations! You've successfully:

✅ Created your first full-stack application  
✅ Connected frontend and backend  
✅ Handled CORS configuration  
✅ Made HTTP requests from Angular  
✅ Verified your development environment  

**Next Steps:**
- Complete Lab 02 to explore HTTP methods and status codes
- Learn about authentication and authorization
- Build more complex APIs with databases

---

## 💡 Key Takeaways

1. **CORS is required** when frontend and backend run on different ports
2. **.NET Web API** uses minimal APIs for simple, fast endpoints
3. **Angular HttpClient** handles HTTP communication with type safety
4. **Development workflow** involves running multiple processes (API + frontend)
5. **Health checks** are essential for monitoring application status

Ready for the next lab? Head to **Lab 02: HTTP Request Inspector**! 🚀
