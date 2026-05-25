# Interview Questions: Environment Setup & Dev Tools

**Chapter Reference:** [Chapter 1 - Environment Setup](../chapters/part-01-foundations/ch01-environment-setup.md)  
**Labs:** Lab 01 (Hello World Full Stack)

---

## 📚 Topics Covered
- .NET 8 SDK and runtime
- Node.js and npm
- Git and version control
- Visual Studio Code and extensions
- Project structure and conventions
- Package management (NuGet, npm)
- Development workflows

---

## 🟢 Junior Level Questions

### Q1: Explain the difference between .NET SDK and .NET Runtime.

**Difficulty:** 🟢 Junior

**Answer:**

**.NET SDK (Software Development Kit):**
- Contains everything needed to **build, test, and publish** applications
- Includes .NET CLI (`dotnet` command)
- Includes .NET Runtime
- Includes compilers (C#, F#, VB.NET)
- Includes NuGet package manager
- Size: ~200-400MB

**.NET Runtime:**
- Contains only what's needed to **run** applications
- No development tools
- Includes CLR (Common Language Runtime)
- Includes base class libraries
- Size: ~50-100MB

**Analogy:**
```
SDK = Complete Workshop (tools + materials)
Runtime = Just the materials (no tools)
```

**When to Use Each:**

| Environment | Install | Why |
|-------------|---------|-----|
| **Development** | SDK | Need to build, test, debug |
| **CI/CD Build Server** | SDK | Need to compile code |
| **Production Server** | Runtime | Only need to run app |
| **Docker Container** | Runtime | Minimize image size |

**Check Installed Versions:**
```bash
# Check SDK
dotnet --list-sdks
# Output: 8.0.100 [C:\Program Files\dotnet\sdk]

# Check Runtime
dotnet --list-runtimes
# Output:
# Microsoft.NETCore.App 8.0.0 [C:\Program Files\dotnet\shared\Microsoft.NETCore.App]
# Microsoft.AspNetCore.App 8.0.0 [C:\Program Files\dotnet\shared\Microsoft.AspNetCore.App]
```

**Docker Example:**

```dockerfile
# Build stage (needs SDK)
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app

# Runtime stage (only needs runtime)
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["dotnet", "MyApp.dll"]
```

**Common Mistake:**
- ❌ Installing full SDK in production → Wastes 300MB per container
- ✅ Use runtime-only image → Saves space and reduces attack surface

---

### Q2: What is the purpose of package.json and what are devDependencies vs dependencies?

**Difficulty:** 🟢 Junior

**Answer:**

**package.json** is the npm configuration file that defines:
- Project metadata (name, version, author)
- Dependencies (libraries needed)
- Scripts (commands to run)
- Configuration for tools

**Structure:**
```json
{
  "name": "ecommerce-frontend",
  "version": "1.0.0",
  "scripts": {
    "start": "ng serve",
    "build": "ng build --prod",
    "test": "ng test"
  },
  "dependencies": {
    "@angular/core": "^18.0.0",
    "@angular/common": "^18.0.0",
    "rxjs": "^7.8.0"
  },
  "devDependencies": {
    "@angular/cli": "^18.0.0",
    "typescript": "^5.4.0",
    "karma": "^6.4.0"
  }
}
```

**dependencies vs devDependencies:**

| Type | Purpose | When Needed | Included in Production |
|------|---------|-------------|----------------------|
| **dependencies** | Run the app | Runtime | ✅ Yes |
| **devDependencies** | Build/test tools | Development only | ❌ No |

**Examples:**

**dependencies** (needed at runtime):
```json
{
  "dependencies": {
    "@angular/core": "^18.0.0",      // Angular framework
    "@angular/router": "^18.0.0",    // Routing
    "rxjs": "^7.8.0",                // Reactive programming
    "bootstrap": "^5.3.0"            // UI framework
  }
}
```

**devDependencies** (only for development):
```json
{
  "devDependencies": {
    "@angular/cli": "^18.0.0",       // Build tool
    "typescript": "^5.4.0",          // Compiler
    "karma": "^6.4.0",               // Test runner
    "@types/node": "^20.0.0",        // TypeScript definitions
    "eslint": "^8.0.0"               // Linter
  }
}
```

**Version Syntax:**

```json
{
  "dependencies": {
    "package-a": "1.2.3",      // Exact version
    "package-b": "^1.2.3",     // Compatible (1.2.3 to <2.0.0)
    "package-c": "~1.2.3",     // Approximately (1.2.3 to <1.3.0)
    "package-d": "*",          // Latest (dangerous!)
    "package-e": ">=1.2.3"     // Greater than or equal
  }
}
```

**Install Commands:**

```bash
# Install all dependencies
npm install

# Install as dependency
npm install lodash

# Install as devDependency
npm install --save-dev eslint

# Install globally
npm install -g @angular/cli

# Production install (skip devDependencies)
npm install --production
```

**STAR Example:**
> **Situation:** Production build failing on CI/CD pipeline.
> 
> **Task:** Identify why build works locally but fails in pipeline.
> 
> **Action:** Discovered TypeScript was in `dependencies` instead of `devDependencies`. Production build was running `npm install --production`, skipping TypeScript compiler.
> 
> **Result:** Moved TypeScript to `devDependencies`; added separate `npm install` step before build; CI/CD now works correctly.

---

### Q3: Explain Git branching strategies. Which would you use for a team project?

**Difficulty:** 🟢 Junior

**Answer:**

**Common Branching Strategies:**

**1. Git Flow (Traditional)**
```
main (production)
  ├── develop (integration)
  │    ├── feature/user-auth
  │    ├── feature/product-catalog
  │    └── feature/checkout
  ├── release/v1.2.0
  └── hotfix/security-patch
```

**Branches:**
- `main` - Production code (always stable)
- `develop` - Integration branch
- `feature/*` - New features
- `release/*` - Preparing release
- `hotfix/*` - Emergency fixes

**Workflow:**
1. Create `feature/my-feature` from `develop`
2. Work and commit
3. Merge back to `develop`
4. Create `release/v1.0` from `develop`
5. Test, fix bugs, merge to `main` and `develop`

**2. GitHub Flow (Simpler)**
```
main (production)
  ├── feature/add-login
  ├── feature/fix-bug
  └── feature/update-ui
```

**Workflow:**
1. Create branch from `main`
2. Make changes
3. Open pull request
4. Review and merge to `main`
5. Deploy `main`

**3. Trunk-Based Development (Fastest)**
```
main (always deployable)
  ├── short-lived branch (1-2 days max)
  └── feature flags for incomplete features
```

**Comparison:**

| Strategy | Branches | Release Cycle | Team Size | Complexity |
|----------|----------|---------------|-----------|------------|
| **Git Flow** | 5 types | Planned releases | Large (10+) | High |
| **GitHub Flow** | 2 types | Continuous | Medium (3-10) | Low |
| **Trunk-Based** | 1 main | Continuous | Any | Very Low |

**My Recommendation: GitHub Flow**

**Why:**
- Simple to learn and follow
- Fast feedback through PRs
- Works with CI/CD
- Good for modern web apps
- Less overhead than Git Flow

**Example Workflow:**

```bash
# 1. Start new feature
git checkout main
git pull origin main
git checkout -b feature/add-product-search

# 2. Make changes
git add .
git commit -m "feat: Add product search API"
git push origin feature/add-product-search

# 3. Open pull request on GitHub
# 4. Code review and discussion
# 5. CI/CD runs tests automatically

# 6. After approval, merge to main
git checkout main
git pull origin main
git branch -d feature/add-product-search

# 7. Main is automatically deployed
```

**Branch Naming Conventions:**

```
feature/description    # New features
bugfix/description     # Bug fixes
hotfix/description     # Critical production fixes
refactor/description   # Code improvements
docs/description       # Documentation
test/description       # Test additions
```

**Common Mistakes:**
- ❌ Long-lived feature branches (merge conflicts!)
- ❌ Committing directly to `main`
- ❌ Not pulling latest before creating branch
- ❌ Unclear branch names (`temp`, `test`, `fixes`)

---

### Q4: What is .gitignore and what should be ignored in a .NET + Angular project?

**Difficulty:** 🟢 Junior

**Answer:**

**.gitignore** tells Git which files to ignore (not track). You should ignore:
- Build outputs
- Dependencies
- User-specific settings
- Sensitive data (secrets, passwords)

**.NET + Angular .gitignore:**

```gitignore
##################################
# .NET
##################################
# Build outputs
[Bb]in/
[Oo]bj/
[Dd]ebug/
[Rr]elease/

# User-specific files
*.user
*.suo
*.userprefs
.vs/

# NuGet packages
*.nupkg
packages/
!packages/build/

# Test results
TestResults/
*.trx
coverage/

##################################
# Angular
##################################
# Dependencies
node_modules/
npm-debug.log

# Build outputs
dist/
.angular/

# Environment files (with secrets)
src/environments/environment.prod.ts

# IDE
.vscode/
.idea/

##################################
# General
##################################
# OS files
.DS_Store
Thumbs.db

# Logs
*.log
logs/

# Environment variables
.env
.env.local
```

**Why Ignore These?**

| Files | Why Ignore |
|-------|-----------|
| `bin/`, `obj/` | Build outputs (regenerated) |
| `node_modules/` | Dependencies (huge, 200MB+) |
| `.vs/`, `.vscode/` | IDE settings (user-specific) |
| `*.user` | Personal preferences |
| `.env` | Contains secrets |
| `dist/` | Built Angular app |

**What to NEVER Commit:**

```gitignore
# ❌ NEVER commit these!
appsettings.Production.json  # Production secrets
*.pfx                        # SSL certificates
*.key                        # Private keys
connection-strings.json      # Database passwords
.env                         # API keys
```

**Safe Way to Handle Secrets:**

```csharp
// ❌ Bad: Hardcoded
var connectionString = "Server=prod-db;Password=secret123;";

// ✅ Good: Environment variables
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
```

```json
// appsettings.json (committed)
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=Dev;"
  }
}

// appsettings.Production.json (NOT committed, in .gitignore)
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=prod-db;Password=${DB_PASSWORD};"
  }
}
```

**Check What's Ignored:**

```bash
# Test if file would be ignored
git check-ignore -v node_modules/

# See ignored files
git status --ignored

# Force add ignored file (rare!)
git add -f important-file.txt
```

**STAR Example:**
> **Situation:** Junior developer accidentally committed `node_modules/` (300MB) to Git. Repository became huge.
> 
> **Task:** Remove `node_modules/` from history and prevent future commits.
> 
> **Action:**
> 1. Added `node_modules/` to `.gitignore`
> 2. Removed from Git tracking: `git rm -r --cached node_modules/`
> 3. Committed: `git commit -m "Remove node_modules from tracking"`
> 4. Created team guide for `.gitignore` best practices
> 
> **Result:** Repo size reduced from 350MB to 5MB; team now understands what to ignore.

---

## 🟡 Mid-Level Questions

### Q5: Explain the purpose of launchSettings.json. How is it different from appsettings.json?

**Difficulty:** 🟡 Mid-Level

**Answer:**

**launchSettings.json** vs **appsettings.json:**

| Aspect | launchSettings.json | appsettings.json |
|--------|-------------------|------------------|
| **Purpose** | Development environment only | All environments |
| **Contains** | How to launch app locally | App configuration |
| **Used By** | Visual Studio, VS Code, dotnet run | Application at runtime |
| **Committed?** | ✅ Yes (team settings) | ✅ Yes (but not secrets) |
| **Examples** | Ports, URLs, env variables | Logging, connection strings |

**launchSettings.json:**

```json
{
  "profiles": {
    "Development": {
      "commandName": "Project",
      "dotnetRunMessages": true,
      "launchBrowser": true,
      "applicationUrl": "https://localhost:5001;http://localhost:5000",
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    },
    "Staging": {
      "commandName": "Project",
      "launchBrowser": false,
      "applicationUrl": "https://localhost:5003",
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Staging"
      }
    },
    "IIS Express": {
      "commandName": "IISExpress",
      "launchBrowser": true,
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    }
  }
}
```

**appsettings.json:**

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=ECommerce;Trusted_Connection=True;"
  },
  "JwtSettings": {
    "SecretKey": "your-secret-key-here",
    "ExpiryMinutes": 60
  }
}
```

**How They Work Together:**

```
dotnet run --launch-profile Development
    ↓
Reads launchSettings.json
    ↓
Sets ASPNETCORE_ENVIRONMENT=Development
    ↓
App reads appsettings.json + appsettings.Development.json
    ↓
App starts on https://localhost:5001
```

**Environment-Specific Settings:**

```
appsettings.json                    ← Base settings (all environments)
appsettings.Development.json        ← Override for Development
appsettings.Staging.json            ← Override for Staging
appsettings.Production.json         ← Override for Production (NOT committed if has secrets)
```

**Priority (last wins):**
```
1. appsettings.json
2. appsettings.{Environment}.json
3. Environment variables
4. Command-line arguments
```

**Example:**

```csharp
// Program.cs
var builder = WebApplication.CreateBuilder(args);

// Reads appsettings.json, then appsettings.Development.json
var dbConnection = builder.Configuration.GetConnectionString("DefaultConnection");
var environment = builder.Environment.EnvironmentName; // "Development"
```

**Common Mistake:**
- ❌ Putting connection strings in `launchSettings.json` → Not available in production
- ✅ Put them in `appsettings.json` or environment variables

---

### Q6: How would you set up a monorepo for a .NET backend and Angular frontend?

**Difficulty:** 🟡 Mid-Level

**Answer:**

**Monorepo Structure:**

```
ecommerce/
├── .git/
├── .gitignore
├── README.md
├── docker-compose.yml
├── backend/
│   ├── ECommerce.sln
│   ├── src/
│   │   ├── ECommerce.API/
│   │   │   ├── ECommerce.API.csproj
│   │   │   ├── Program.cs
│   │   │   ├── Controllers/
│   │   │   └── appsettings.json
│   │   ├── ECommerce.Core/
│   │   │   ├── ECommerce.Core.csproj
│   │   │   ├── Entities/
│   │   │   └── Interfaces/
│   │   └── ECommerce.Infrastructure/
│   │       ├── ECommerce.Infrastructure.csproj
│   │       ├── Data/
│   │       └── Repositories/
│   └── tests/
│       └── ECommerce.API.Tests/
├── frontend/
│   ├── package.json
│   ├── angular.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── models/
│   │   ├── assets/
│   │   └── environments/
│   └── e2e/
└── scripts/
    ├── build-all.sh
    ├── test-all.sh
    └── deploy.sh
```

**Root .gitignore:**

```gitignore
# .NET
backend/bin/
backend/obj/
backend/.vs/
*.user

# Angular
frontend/node_modules/
frontend/dist/
frontend/.angular/

# Environment
.env
*.log
```

**Root README.md:**

```markdown
# E-Commerce Application

## Prerequisites
- .NET 8 SDK
- Node.js 20+
- Docker (optional)

## Quick Start

### Backend
```bash
cd backend
dotnet restore
dotnet run --project src/ECommerce.API
# Runs on https://localhost:5001
```

### Frontend
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:4200
```

### Both (with Docker)
```bash
docker-compose up
```
```

**docker-compose.yml (runs both):**

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:8080"
    environment:
      - ASPNETCORE_ENVIRONMENT=Development
    depends_on:
      - db

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "4200:80"
    depends_on:
      - backend

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrong!Password
    ports:
      - "1433:1433"
```

**Build Scripts:**

**scripts/build-all.sh:**
```bash
#!/bin/bash

echo "Building backend..."
cd backend
dotnet build --configuration Release

echo "Building frontend..."
cd ../frontend
npm run build --prod

echo "Build complete!"
```

**scripts/test-all.sh:**
```bash
#!/bin/bash

echo "Testing backend..."
cd backend
dotnet test

echo "Testing frontend..."
cd ../frontend
npm test -- --watch=false

echo "All tests passed!"
```

**Benefits of Monorepo:**

| Benefit | Description |
|---------|-------------|
| **Single Source of Truth** | One repo, one clone, one place to look |
| **Atomic Changes** | Change backend + frontend in same commit |
| **Shared CI/CD** | One pipeline for both projects |
| **Easier Refactoring** | Find all usages across projects |
| **Consistent Versioning** | Tag both projects together |

**Challenges:**

| Challenge | Solution |
|-----------|----------|
| **Large repo size** | Use Git LFS for large files |
| **Slow CI/CD** | Run only affected tests (backend OR frontend) |
| **Merge conflicts** | Clear folder structure, code ownership |

**CI/CD Pipeline (.github/workflows/ci.yml):**

```yaml
name: CI/CD

on: [push, pull_request]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup .NET
        uses: actions/setup-dotnet@v3
        with:
          dotnet-version: '8.0.x'
      - name: Build
        run: |
          cd backend
          dotnet build
      - name: Test
        run: |
          cd backend
          dotnet test

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - name: Install
        run: |
          cd frontend
          npm ci
      - name: Build
        run: |
          cd frontend
          npm run build
      - name: Test
        run: |
          cd frontend
          npm test -- --watch=false
```

---

## 🔴 Senior Level Questions

### Q7: Design a development workflow for a team of 10 developers working on microservices.

**Difficulty:** 🔴 Senior

**Answer:**

**Repository Strategy: Multi-Repo (one per service)**

```
org/ecommerce-product-service
org/ecommerce-order-service
org/ecommerce-payment-service
org/ecommerce-user-service
org/ecommerce-shared-contracts  ← Shared DTOs, interfaces
org/ecommerce-infrastructure    ← Terraform, Kubernetes manifests
```

**Why Multi-Repo for Microservices:**
- Independent deployments
- Clear ownership (one team per service)
- Smaller, faster CI/CD
- Different tech stacks possible

**Branch Strategy: GitHub Flow + Trunk-Based**

```
main (always deployable)
  ├── feature/add-product-images (Developer A)
  ├── feature/fix-search-bug (Developer B)
  └── feature/update-pricing (Developer C)
```

**Rules:**
1. All changes via pull requests
2. Branches live <2 days (small changes)
3. Main always passes tests
4. Deploy main automatically to dev/staging

**Development Workflow:**

**Step 1: Local Development**

```bash
# Clone service
git clone https://github.com/org/ecommerce-product-service.git
cd ecommerce-product-service

# Start dependencies (Redis, SQL, etc.)
docker-compose -f docker-compose.dev.yml up -d

# Run service
dotnet run

# Service runs on localhost:5001
```

**docker-compose.dev.yml** (local dependencies):

```yaml
version: '3.8'

services:
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  sql:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=DevPassword123!
    ports:
      - "1433:1433"

  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"
      - "15672:15672"  # Management UI
```

**Step 2: Feature Development**

```bash
# Create feature branch
git checkout -b feature/add-product-images

# Make changes
# ... code, code, code ...

# Commit with conventional commits
git commit -m "feat: Add product image upload endpoint"
git commit -m "test: Add unit tests for image service"
git commit -m "docs: Update API documentation"

# Push
git push origin feature/add-product-images

# Open PR
gh pr create --title "Add product image upload" --body "Closes #123"
```

**Step 3: Pull Request Review**

**Automated Checks (CI):**
```yaml
# .github/workflows/pr.yml
name: PR Checks

on: pull_request

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build
        run: dotnet build
      - name: Unit Tests
        run: dotnet test --filter Category=Unit
      - name: Integration Tests
        run: dotnet test --filter Category=Integration
      - name: Code Coverage
        run: dotnet test /p:CollectCoverage=true /p:CoverageThreshold=80

  lint:
    runs-on: ubuntu-latest
    steps:
      - name: Code Style
        run: dotnet format --verify-no-changes

  security:
    runs-on: ubuntu-latest
    steps:
      - name: Dependency Scan
        run: dotnet list package --vulnerable
```

**Manual Review:**
- ✅ Code follows team standards
- ✅ Tests cover new functionality
- ✅ API contract not breaking
- ✅ Performance acceptable
- ✅ Security reviewed

**Step 4: Merge & Deploy**

```
PR approved + CI passed
    ↓
Squash merge to main
    ↓
Automatic deploy to dev environment
    ↓
Smoke tests run
    ↓
(Optional) Auto-promote to staging
    ↓
Manual approval
    ↓
Deploy to production
```

**Service Communication During Development:**

**Local:**
```
Developer's Service (localhost:5001)
    ↓
Calls other services via Service Discovery
    ↓
Dev Environment (dev.example.com)
```

**appsettings.Development.json:**
```json
{
  "ServiceUrls": {
    "ProductService": "http://localhost:5001",
    "OrderService": "https://dev-order.example.com",   // ← Use dev
    "PaymentService": "https://dev-payment.example.com" // ← Use dev
  }
}
```

**Version Compatibility:**

**Shared Contracts (NuGet package):**
```csharp
// ECommerce.Contracts (NuGet)
public class ProductDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    
    // ✅ Add new property (non-breaking)
    public string? ImageUrl { get; set; }  // Nullable
    
    // ❌ Don't remove properties (breaking!)
    // ❌ Don't change types (breaking!)
}
```

**Versioning Strategy:**
```
v1/products → Old contract (still supported)
v2/products → New contract with images
```

**Team Ownership Matrix:**

| Service | Team | On-Call | Deploy Day |
|---------|------|---------|------------|
| Product | Team A | Alice | Monday |
| Order | Team B | Bob | Tuesday |
| Payment | Team C | Charlie | Wednesday |
| User | Team A | Alice | Monday |

**Daily Workflow:**

```
9:00  - Stand-up (15 min)
        → What did you finish?
        → What are you working on?
        → Any blockers?

9:15  - Development
        → Create branch
        → Code + tests
        → Push + open PR

12:00 - Lunch

13:00 - Code reviews
        → Review 2-3 PRs from teammates

14:00 - Development
        → Address PR feedback
        → Merge approved PRs

16:00 - Demos (Friday only)
        → Show completed work

17:00 - End of day
        → Commit work-in-progress
        → Update Jira tickets
```

**Monitoring & Debugging:**

```
Centralized Logging (Seq/ELK)
    ↓
Distributed Tracing (Application Insights / Jaeger)
    ↓
Correlation ID through all services
```

```csharp
// Add correlation ID to all requests
app.Use(async (context, next) =>
{
    var correlationId = context.Request.Headers["X-Correlation-ID"].FirstOrDefault() 
        ?? Guid.NewGuid().ToString();
    
    context.Response.Headers.Add("X-Correlation-ID", correlationId);
    
    using (_logger.BeginScope(new { CorrelationId = correlationId }))
    {
        await next();
    }
});
```

**Pro Tips:**
- Keep feature branches <2 days (avoid conflicts)
- Deploy to dev multiple times per day
- Use feature flags for incomplete features
- Write database migrations in both directions (up + down)
- Monitor error rates after every deploy

---

## 📚 Additional Resources

- [.NET CLI Documentation](https://learn.microsoft.com/en-us/dotnet/core/tools/)
- [npm Documentation](https://docs.npmjs.com/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)
- [GitHub Flow](https://docs.github.com/en/get-started/quickstart/github-flow)
- [Trunk-Based Development](https://trunkbaseddevelopment.com/)

---

**Good luck with your interviews! 🚀**
