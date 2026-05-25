# Labs Overview

This folder contains hands-on labs for the WebApplication Developer GuideBook.

## 🚀 Getting Started with Labs

We have automated the setup process for every lab. You don't need to manually create project files.

### How to Setup a Lab
1. Open a terminal in VS Code.
2. Navigate to the specific lab folder:
   ```powershell
   cd labs/lab-16-csharp-fundamentals
   ```
3. Run the setup script:
   ```powershell
   ./setup-lab.ps1
   ```
   *   This will create the `starter` and `solution` projects for you.
   *   It will restore dependencies and prepare the environment.
   *   **Warning**: This will overwrite any existing files in that lab's starter/solution folders.

### How to Clean Up
To save disk space or reset a lab, you can use the cleanup script located in the `scripts` folder.

1. **Clean Build Artifacts** (removes `bin` and `obj` folders):
   ```powershell
   ./scripts/clean-labs.ps1
   ```

2. **Reset All Labs** (removes `starter` and `solution` folders entirely):
   ```powershell
   ./scripts/clean-labs.ps1 -Reset
   ```

---

## 📚 Available Labs

### Lab 01: Hello World Full-Stack Application
**Chapter:** 1 - Development Environment Setup  
**Time:** 45 minutes  
**Difficulty:** 🟢 Beginner

Build your first full-stack application connecting .NET Web API with Angular frontend.

**What You'll Learn:**
- Create .NET Web API with minimal APIs
- Build Angular standalone application
- Configure CORS for cross-origin requests
- Make HTTP requests from frontend to backend
- Verify your development environment

**Structure:**
```
lab-01-hello-world/
├── README.md
├── starter/ (empty - you create from scratch)
└── solution/ (complete working implementation)
```

[Start Lab 01 →](./lab-01-hello-world/README.md)

---

### Lab 02: HTTP Request Inspector
**Chapter:** 2 - Web Fundamentals  
**Time:** 90 minutes  
**Difficulty:** 🟡 Intermediate

Build a tool to visualize HTTP requests, responses, methods, and status codes.

**What You'll Learn:**
- Build a .NET API for testing HTTP status codes
- Create an Angular HTTP inspector UI
- Debug CORS and visualize request/response flows
- Implement error handling and timing

**Structure:**
```
lab-02-http-inspector/
├── README.md
├── starter/ (backend + frontend templates)
└── solution/ (complete implementation)
```

[Start Lab 02 →](./lab-02-http-inspector/README.md)

---

### Lab 03: SSL Certificates
**Chapter:** 2 - Web Fundamentals  
**Time:** 60 minutes  
**Difficulty:** 🟡 Intermediate

Learn how to generate, install, and use SSL certificates for secure communication in .NET and Angular apps.

**What You'll Learn:**
- Generate self-signed and trusted certificates
- Configure HTTPS in .NET and Angular
- Understand certificate trust and browser validation

---

### Lab 04: Kestrel Configuration
**Chapter:** 3 - Deployment Infrastructure  
**Time:** 60 minutes  
**Difficulty:** 🟡 Intermediate

Configure Kestrel (.NET web server) for HTTPS, custom ports, performance, and run as a system service.

**What You'll Learn:**
- Set up Kestrel for secure and performant hosting
- Generate and use SSL certificates
- Run Kestrel as a Linux systemd or Windows service

[Start Lab 04 →](./lab-04-kestrel-configuration/README.md)

---

### Lab 05: nginx Reverse Proxy
**Chapter:** 3 - Deployment Infrastructure  
**Time:** 60 minutes  
**Difficulty:** 🟡 Intermediate

Set up nginx to serve Angular SPA over HTTPS, proxy API requests to Kestrel, and load balance multiple backend instances.

**What You'll Learn:**
- Install and configure nginx as a reverse proxy
- Use Let's Encrypt for SSL certificates
- Load balance and secure backend APIs

[Start Lab 05 →](./lab-05-nginx-reverse-proxy/README.md)

---

### Lab 06: Full Production Deployment
**Chapter:** 3 - Deployment Infrastructure  
**Time:** 90 minutes  
**Difficulty:** 🟠 Advanced

Deploy Angular SPA and .NET API behind nginx with SSL, automate certificate renewal, and monitor production health.

**What You'll Learn:**
- Deploy full-stack app securely with Docker and nginx
- Automate SSL certificate management
- Monitor and validate production deployments

[Start Lab 06 →](./lab-06-full-production-deployment/README.md)

---

### Lab 07: Serving Angular via nginx/Apache
**Chapter:** 3 - Deployment Infrastructure  
**Time:** 60 minutes  
**Difficulty:** 🟡 Intermediate

Learn to serve Angular SPA production builds with nginx and Apache, including client-side routing fallback and caching strategies.

**What You'll Learn:**
- Build Angular for production with optimization
- Configure nginx to serve Angular SPA with fallback routing
- Set up Apache alternative with mod_rewrite
- Implement proper caching headers (1 year for assets, no-cache for index.html)
- Enable gzip compression for performance

[Start Lab 07 →](./lab-07-angular-nginx/README.md)

---

### Lab 08: API Gateway/BFF Setup (YARP)
**Chapter:** 4 - Communication & Data Mastery  
**Time:** 90 minutes  
**Difficulty:** 🟠 Advanced

Build an API Gateway using YARP (Yet Another Reverse Proxy) to route requests, implement authentication, rate limiting, and health checks.

**What You'll Learn:**
- Set up YARP for .NET API Gateway
- Configure route transformation and load balancing (RoundRobin)
- Implement JWT authentication and authorization
- Add rate limiting (100 requests/min fixed window)
- Configure health checks for backend services
- Enable response caching

[Start Lab 08 →](./lab-08-api-gateway/README.md)

---

### Lab 09: End-to-End Monitoring (Application Insights/Seq)
**Chapter:** 7 - Operations & Observability  
**Time:** 90 minutes  
**Difficulty:** 🟠 Advanced

Implement comprehensive monitoring using Serilog, Seq (local), and Application Insights (Azure) with structured logging, distributed tracing, and custom metrics.

**What You'll Learn:**
- Configure Serilog for structured logging
- Set up Seq for local log aggregation
- Add Application Insights for Azure monitoring
- Implement correlation IDs for distributed tracing
- Create custom metrics and counters
- Set up alerts and dashboards

[Start Lab 09 →](./lab-09-monitoring/README.md)

---

### Lab 17: Angular Component Patterns
**Chapter:** 11 - Angular Foundations  
**Time:** 75 minutes  
**Difficulty:** 🟡 Intermediate

Build a standalone Angular 17 mini-storefront that reinforces component communication, dependency injection, directives, pipes, and OnPush change detection. You'll complete the missing logic inside the starter project and rely on the provided Jasmine/Karma specs to validate your work.

**What You'll Learn:**
- Compose standalone components with `@Input`/`@Output`
- Share state across the component tree with signals + services
- Author attribute directives and custom pipes for reusable UI patterns
- Optimize rendering with `ChangeDetectionStrategy.OnPush` and `trackBy`
- Troubleshoot template binding and change detection issues via tests

**Structure:**
```
lab-17-angular-components/
├── README.md
├── TROUBLESHOOTING.md
├── starter/ (Angular CLI project with TODOs + specs)
└── solution/ (complete implementation + passing tests)
```

[Start Lab 17 →](./lab-17-angular-components/README.md)

---

### Lab 18: Angular Routing & Navigation
**Chapter:** 12 - Angular Routing  
**Time:** 90 minutes  
**Difficulty:** 🟡 Intermediate

Construct a multi-page Angular storefront that uses standalone components, nested routes, lazy-loaded admin areas, guards, resolvers, and preloading. The starter ships with Router specs that fail until you finish the TODOs.

**What You'll Learn:**
- Configure top-level, child, and parameterized routes
- Protect lazy modules with `canMatch` guards
- Pre-fetch data with route resolvers and handle redirects on failure
- Enable `PreloadAllModules` so bundles stream in after bootstrap
- Validate navigation flows with Jasmine/Karma router tests

**Structure:**
```
lab-18-angular-routing/
├── README.md
├── TROUBLESHOOTING.md
├── starter/ (Angular CLI project with routing TODOs + specs)
└── solution/ (complete implementation with passing tests)
```

[Start Lab 18 →](./lab-18-angular-routing/README.md)

---

### Lab 19: Angular Forms Battle (Blueprint)
**Chapter:** 13 - Forms & Validation  
**Time:** 3-4 hours  
**Difficulty:** 🟡 Intermediate  
**Status:** 📝 Instructions only (scaffold it yourself)

Compare template-driven and reactive approaches by building two forms in one Angular app. The repository contains only README files explaining how to generate the starter/solution projects, what components/services to create, and which validators/tests to add. Follow the guide to spin up your own workspaces before coding.

[Read the Lab 19 blueprint →](./lab-19-angular-forms/README.md)

---

### Lab 20: Angular State Management (Blueprint)
**Chapter:** 14 - State Management  
**Time:** 4-5 hours  
**Difficulty:** 🟠 Advanced  
**Status:** 📝 Instructions only

Create side-by-side implementations of a task board backed by Angular signals and RxJS stores. The README explains how to scaffold the starter, where to place TODO comments, and which selectors/effects to verify.

[Read the Lab 20 blueprint →](./lab-20-angular-state/README.md)

---

### Lab 21: HTTP & API Integration (Blueprint)
**Chapter:** 15 - HTTP API Integration  
**Time:** 3-4 hours  
**Difficulty:** 🟠 Advanced  
**Status:** 📝 Instructions only

Build an HttpClient playground with interceptors, caching, optimistic UI, and mock backend flows. Follow the README to scaffold both Angular and mock-server workspaces, then fill in the TODOs for services, interceptors, and tests.

[Read the Lab 21 blueprint →](./lab-21-angular-http/README.md)

---

### Lab 22: Frontend Testing Gauntlet (Blueprint)
**Chapter:** 16 - Frontend Testing  
**Time:** 4-5 hours  
**Difficulty:** 🟠 Advanced  
**Status:** 📝 Instructions only

Design a comprehensive testing suite covering unit, component, directive, service, and E2E scenarios. The README outlines how to scaffold the project, add Jest/Cypress (optional), and document the expected coverage goals.

[Read the Lab 22 blueprint →](./lab-22-angular-testing/README.md)

---

### Lab 24: C# Async & LINQ Drills (Blueprint)
**Chapter:** 17 - C# Essentials  
**Time:** 3-4 hours  
**Difficulty:** 🟡 Intermediate  
**Status:** 📝 Instructions only

Practice records, pattern matching, async streams, and advanced LINQ by scaffolding your own .NET solution with xUnit specs. The README walks you through `dotnet new`, project layout, and TODOs to add.

[Read the Lab 24 blueprint →](./lab-24-csharp-async-linq/README.md)

---

## 🎯 Lab Progression Path

```
Lab 01: Hello World
    ↓
    Learn: Basic full-stack setup, CORS, HTTP communication
    ↓
Lab 02: HTTP Inspector
    ↓
    Learn: HTTP methods, status codes, headers, error handling
    ↓
Lab 03: SSL/TLS Certificates
    ↓
    Learn: HTTPS, certificates, encryption, security
    ↓
Lab 04: Kestrel Configuration
    ↓
    Learn: .NET web server setup, HTTPS, system services
    ↓
Lab 05: nginx Reverse Proxy
    ↓
    Learn: Reverse proxy, SSL termination, load balancing
    ↓
Lab 06: Full Production Deployment
    ↓
    Learn: Docker, containerization, production setup
    ↓
Lab 07: Angular Serving (nginx/Apache)
    ↓
    Learn: SPA hosting, client-side routing, caching
    ↓
Lab 08: API Gateway (YARP)
    ↓
    Learn: Gateway patterns, authentication, rate limiting
    ↓
Lab 09: End-to-End Monitoring
    ↓
    Learn: Logging, metrics, tracing, observability
```

---

## 🛠️ Prerequisites for All Labs

### Required Software
- ✅ **.NET SDK 8.0+** - Backend framework
- ✅ **Node.js 18+** - JavaScript runtime
- ✅ **npm 9+** - Package manager
- ✅ **Angular CLI 18+** - Frontend framework
- ✅ **Visual Studio Code** - Code editor
- ✅ **Git** - Version control
- ✅ **OpenSSL** (Lab 03 only) - Certificate generation

### Verify Installations

```bash
# Check all versions
dotnet --version    # Should be 8.0.x+
node --version      # Should be v18.x+
npm --version       # Should be 9.x+
ng version          # Should be 18.x+
git --version       # Any recent version
openssl version     # Lab 03 only
```

### Recommended VS Code Extensions
- C# Dev Kit
- Angular Language Service
- REST Client
- Thunder Client (API testing)
- GitLens

---

## 📂 Lab Structure Convention

All labs follow this consistent structure:

```
lab-XX-name/
├── README.md              ← Lab guide with objectives & setup
├── starter/               ← Starting point for students
│   ├── README.md         ← Fast-start brief describing goals & run steps
│   ├── SETUP.md          ← Detailed setup instructions (if complex)
│   ├── TODO.md           ← Task checklist (if applicable)
│   └── [project folders] ← Templates with TODO comments
└── solution/              ← Complete working implementation
    ├── README.md         ← Recap of what was built + validation checklist
    └── [project folders] ← Reference solution
```

Each lab folder must now include a concise `starter/README.md` that states **what you are about to build, key TODOs, how to run the starter, and what “done” looks like**, plus a matching `solution/README.md` that summarizes the finished experience and replay steps. This keeps contributors aligned when jumping straight into the code without scanning the full lab guide.

---

## 🚀 How to Use These Labs

### Option 1: Learn by Building (Recommended)
1. Read the lab README
2. Follow setup instructions in `starter/`
3. Complete TODO tasks
4. Test your implementation
5. Compare with `solution/` if stuck

### Option 2: Study by Reading
1. Read the lab README
2. Explore `solution/` code
3. Understand the implementation
4. Try modifying the solution

### Option 3: Quick Start
1. Copy `solution/` to your workspace
2. Run and explore the working implementation
3. Modify and experiment

---

## 🧪 Testing Your Labs

### Lab 01 Verification
```bash
# Terminal 1: Run backend
cd lab-01-hello-world/solution/HelloWorldAPI
dotnet run

# Terminal 2: Run frontend
cd lab-01-hello-world/solution/frontend
ng serve

# Test: http://localhost:4200
```

### Lab 02 Verification
```bash
# Terminal 1: Run backend
cd lab-02-http-inspector/solution/StatusCodeAPI
dotnet run

# Terminal 2: Run frontend
cd lab-02-http-inspector/solution/HttpInspector
ng serve

# Test: http://localhost:4200
# Try quick test buttons for different status codes
```

### Lab 03 Verification
```bash
# Generate certificates first (see lab README)
cd lab-03-ssl-certificates/starter/certificates
# Run OpenSSL commands...

# Run secure API
cd ../SecureAPI
dotnet run

# Test: https://localhost:5001/swagger
# Test: https://localhost:5001/api/secure/certificate-info
```

---

## 🐛 Common Issues Across All Labs

### Issue: Port Already in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### Issue: CORS Error
**Fix:** Ensure CORS is configured in backend:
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

### Issue: .NET SDK Not Found
```bash
# Download from: https://dotnet.microsoft.com/download
# After install, verify:
dotnet --version
```

### Issue: Angular CLI Not Found
```bash
# Install globally
npm install -g @angular/cli

# Verify
ng version
```

---

## 📚 Additional Resources

### Official Documentation
- [.NET Web API Tutorial](https://learn.microsoft.com/en-us/aspnet/core/tutorials/first-web-api)
- [Angular Documentation](https://angular.io/docs)
- [OpenSSL Documentation](https://www.openssl.org/docs/)
- [MDN HTTP Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP)

### Learning Paths
- [Microsoft Learn - .NET](https://learn.microsoft.com/en-us/dotnet/)
- [Angular University](https://angular-university.io/)
- [Let's Encrypt](https://letsencrypt.org/getting-started/)

---

## 🎓 Learning Objectives by Lab

| Lab | Focus Area | Key Skills |
|-----|-----------|------------|
| **Lab 01** | Environment Setup | Project creation, CORS, HTTP basics |
| **Lab 02** | HTTP Fundamentals | Status codes, methods, headers, error handling |
| **Lab 03** | Security | Certificates, HTTPS, encryption, authentication |

---

## 💡 Tips for Success

1. **Read the README first** - Understand objectives before starting
2. **Follow setup steps carefully** - One mistake can cause issues later
3. **Test incrementally** - Don't wait until the end to test
4. **Use TODO comments** - They guide you through implementation
5. **Check the console** - Errors appear in terminal and browser console
6. **Compare with solution** - If stuck for >15 minutes, check solution
7. **Experiment** - Modify code, break things, learn by doing!

---

## 🔄 Lab Updates

Labs are continuously improved based on feedback. Check back for:
- New labs (Lab 04, 05, etc.)
- Updated solutions
- Additional challenges
- Bug fixes

---

## 🆘 Need Help?

1. Check lab's **Common Issues** section
2. Review **solution/** implementation
3. Consult **Additional Resources**
4. Check book chapters for theory
5. Experiment and debug systematically

---

## 🎉 Next Steps After Completing Labs

Once you've completed all labs, you're ready to:

✅ Build full-stack microservices applications  
✅ Implement secure HTTPS APIs  
✅ Handle HTTP communication properly  
✅ Debug networking and security issues  
✅ Move on to Chapter 3: REST API Design  

**Keep building! 🚀**
