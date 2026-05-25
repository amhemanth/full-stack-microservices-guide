# Lab 02: HTTP Request Inspector

**⏱️ Estimated Time:** 90 minutes  
**🎯 Difficulty:** Intermediate  
**📚 Chapter:** 2 - Web Fundamentals

---

## 🎯 Learning Objectives

By completing this lab, you will:

1. ✅ Build a .NET API that returns different HTTP status codes for testing
2. ✅ Create an Angular HTTP inspector to visualize requests/responses
3. ✅ Understand HTTP methods, status codes, and headers in practice
4. ✅ Debug CORS issues in real-time
5. ✅ Measure request/response timing
6. ✅ Implement proper error handling in full-stack applications

---

## 📁 Lab Structure

```
lab-02-http-inspector/
├── README.md (this file)
├── starter/
│   ├── TODO.md                 ← Complete task list
│   ├── StatusCodeAPI/          ← Backend template
│   │   └── Program.cs          ← TODO implementation
│   └── HttpInspector/          ← Frontend template
│       └── src/app/
│           ├── http-request.model.ts
│           ├── http-inspector.service.ts
│           └── app.component.ts
└── solution/
    ├── StatusCodeAPI/          ← Complete backend
    │   └── Program.cs
    └── HttpInspector/          ← Complete frontend
        └── src/app/
            ├── http-request.model.ts
            ├── http-inspector.service.ts
            └── app.component.ts
```

---

## 🛠️ Prerequisites

### Required Software
- ✅ .NET SDK 8.0 or later
- ✅ Node.js 18+ and npm
- ✅ Angular CLI 18+ (`npm install -g @angular/cli`)
- ✅ Visual Studio Code
- ✅ Git (for version control)

### Verify Installations

```cmd
# Check .NET version
dotnet --version
# Expected: 8.0.x or higher

# Check Node.js version
node --version
# Expected: v18.x or higher

# Check npm version
npm --version
# Expected: 9.x or higher

# Check Angular CLI
ng version
# Expected: Angular CLI 18.x or higher
```

---

## 🚀 Setup Instructions

### Step 1: Create Backend API Project

```cmd
# Navigate to lab starter folder
cd labs/lab-02-http-inspector/starter

# Create new .NET Web API project
dotnet new webapi -n StatusCodeAPI
cd StatusCodeAPI

# Remove unnecessary template files
del WeatherForecast.cs

# Open in VS Code
code .
```

---

### Step 2: Create Frontend Angular Project

**Open a new terminal** (keep API terminal open):

```cmd
# Navigate back to starter folder
cd ..

# Create new Angular application
ng new HttpInspector --routing=false --style=css --standalone

# When prompted:
# ? Would you like to add Angular routing? No
# ? Which stylesheet format would you like to use? CSS

# Navigate into the project
cd HttpInspector

# Open in VS Code
code .
```

---

### Step 3: Verify Projects Are Created

You should now have:

```
starter/
├── StatusCodeAPI/
│   ├── Program.cs
│   ├── appsettings.json
│   └── StatusCodeAPI.csproj
└── HttpInspector/
    ├── src/
    │   ├── app/
    │   ├── index.html
    │   └── main.ts
    ├── angular.json
    └── package.json
```

---

### Step 4: Run Both Projects

**Terminal 1 (Backend):**
```cmd
cd StatusCodeAPI
dotnet run

# Expected output:
# info: Microsoft.Hosting.Lifetime[14]
#       Now listening on: http://localhost:5000
#       Now listening on: https://localhost:5001
```

**Terminal 2 (Frontend):**
```cmd
cd HttpInspector
ng serve

# Expected output:
# ** Angular Live Development Server is listening on localhost:4200 **
```

**Verify:**
- ✅ Backend API: http://localhost:5000/swagger
- ✅ Frontend App: http://localhost:4200

---

## ✅ Implementation Guide

Refer to `starter/TODO.md` for detailed implementation tasks.

### Part 1: Backend API (30 minutes)

**Step 2: Create the .NET project**
```bash
dotnet new webapi -n StatusCodeAPI
cd StatusCodeAPI
```

**Step 3: Review TODO.md and implement the endpoints**

Your tasks:
- [ ] Configure CORS to allow Angular app (port 4200)
- [ ] Create endpoint: `GET /api/status/ok` → Returns 200 OK
- [ ] Create endpoint: `POST /api/status/created` → Returns 201 Created
- [ ] Create endpoint: `DELETE /api/status/no-content` → Returns 204 No Content
- [ ] Create endpoint: `GET /api/status/bad-request` → Returns 400 Bad Request
- [ ] Create endpoint: `GET /api/status/unauthorized` → Returns 401 Unauthorized
- [ ] Create endpoint: `GET /api/status/forbidden` → Returns 403 Forbidden
- [ ] Create endpoint: `GET /api/status/not-found` → Returns 404 Not Found
- [ ] Create endpoint: `GET /api/status/server-error` → Returns 500 Internal Server Error
- [ ] Create endpoint: `GET /api/status/slow` → Delays 5 seconds, returns 200 OK

**Step 4: Run and test**
```cmd
dotnet run
```

Visit `https://localhost:5000/swagger` to test endpoints.

---

### Part 2: Frontend Inspector (HttpInspector)

**Step 1: Navigate to starter folder**
```cmd
cd starter/HttpInspector
```

**Step 2: Create the Angular project**
```cmd
ng new HttpInspector --standalone --routing=false --style=css
cd HttpInspector
```

**Step 3: Review TODO.md and implement the inspector**

Your tasks:
- [ ] Create `HttpRequestLog` model with properties: id, timestamp, method, url, status, duration, headers, body
- [ ] Create `HttpInspectorService` that:
  - Makes HTTP requests (GET, POST, PUT, PATCH, DELETE)
  - Logs request/response details
  - Calculates request duration
  - Stores logs in BehaviorSubject
- [ ] Create UI in `AppComponent` with:
  - Form to enter method, URL, and body
  - Quick test buttons for each status code
  - Log display showing all requests with color coding
  - Expandable sections for headers and body

**Step 4: Run and test**
```cmd
ng serve
```

Visit `http://localhost:4200` and test different endpoints.

---

## 🔗 Chapter Cross-Link

This lab supports the concepts in Chapter 2. See:
- `book/chapters/part-01-foundations/ch02-web-fundamentals.md` – HTTP methods, status codes, headers, CORS.
- `book/interesting-questions/ch02-interesting.md` – deeper questions on idempotency, 401 vs 403, redirects.

---

## ✅ Verification Checklist

Once you complete the lab, verify:

- [ ] Backend API runs on `https://localhost:5000`
- [ ] Swagger UI shows all endpoints
- [ ] CORS is configured (no browser errors)
- [ ] Angular app runs on `http://localhost:4200`
- [ ] Can make GET requests and see 200 OK
- [ ] Can test 400, 401, 403, 404, 500 status codes
- [ ] Request duration is displayed (in milliseconds)
- [ ] Headers are visible (request and response)
- [ ] Request/response body is formatted (JSON)
- [ ] Logs are color-coded (green for 2xx, yellow for 4xx, red for 5xx)
- [ ] Slow endpoint takes ~5 seconds

---

## 🐛 Common Issues

### Issue 1: CORS Error
**Symptom:** `Access to XMLHttpRequest ... has been blocked by CORS policy`

**Fix:** Add CORS configuration in `Program.cs`:
```csharp
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

app.UseCors();
```

### Issue 2: SSL Certificate Error
**Symptom:** `NET::ERR_CERT_AUTHORITY_INVALID`

**Fix:** Trust .NET development certificate:
```bash
dotnet dev-certs https --trust
```

### Issue 3: Port Already in Use
**Symptom:** `Address already in use`

**Fix for Backend:**
```bash
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process (Windows)
taskkill /PID <process_id> /F

# Or change port in launchSettings.json
```

**Fix for Frontend:**
```bash
# Run on different port
ng serve --port 4201
```

---

## 🎓 Learning Extensions

Once you complete the basic lab, try these challenges:

### Challenge 1: Add Request Timeout
Modify the service to timeout requests after 10 seconds.

**Hint:**
```typescript
import { timeout, catchError } from 'rxjs/operators';

request$.pipe(
  timeout(10000),
  catchError(error => {
    // Handle timeout
  })
);
```

### Challenge 2: Add Request Retry
Automatically retry failed requests (except 4xx errors).

**Hint:**
```typescript
import { retry } from 'rxjs/operators';

request$.pipe(
  retry({ count: 3, delay: 1000 })
);
```

### Challenge 3: Export Logs to JSON
Add a button to export all logs as JSON file.

**Hint:**
```typescript
exportLogs() {
  const logs = this.logs$.value;
  const json = JSON.stringify(logs, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `http-logs-${Date.now()}.json`;
  a.click();
}
```

### Challenge 4: Add Request Statistics
Show summary statistics: total requests, average duration, success rate.

### Challenge 5: Implement HAR Export
Export logs in HTTP Archive (HAR) format for use with Chrome DevTools.

---

## 📚 Additional Resources

- [HTTP Status Codes (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [CORS (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [RxJS Operators](https://rxjs.dev/guide/operators)
- [Angular HttpClient](https://angular.io/api/common/http/HttpClient)
- [.NET Minimal APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/minimal-apis)

---

## 🎉 Completion

When you finish:
1. Compare your solution with `solution/` folder
2. Commit your code to Git
3. Move on to Chapter 3: REST API Design

**Congratulations!** You've built a powerful HTTP debugging tool! 🚀
