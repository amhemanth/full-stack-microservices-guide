# Part 3: Backend with .NET - Navigation Guide

**Total Chapters:** 8 (Chapters 17-24)  
**Total Content:** 28,000+ lines  
**Total Labs:** 8 (Labs 24-31)  
**Estimated Time:** 50-60 hours reading + 40-48 hours labs = 90-108 hours total

---

## Quick Navigation

| Chapter | Topic | Time | Difficulty | Labs | Focus |
|---------|-------|------|------------|------|-------|
| Ch 17 | C# Essentials | 4-5h | 🟡 | Lab 24 | Language features, async/await, LINQ |
| Ch 18 | .NET Core Fundamentals | 4-5h | 🟡 | Lab 25 | DI, configuration, logging, middleware |
| Ch 19 | Web APIs and REST | 4-5h | 🟡 | Lab 26 | Routing, validation, status codes |
| Ch 20 | Entity Framework | 4-5h | 🟡 | Lab 27 | ORM, migrations, relationships |
| Ch 21 | Clean Architecture | 4-5h | 🔴 | Lab 28 | Layering, domain models, use cases |
| Ch 22 | Authentication | 4-5h | 🔴 | Lab 29 | JWT, OAuth, authorization |
| Ch 23 | API Documentation | 3-4h | 🟡 | Lab 30 | Swagger/OpenAPI, XML comments |
| Ch 24 | Backend Testing | 4-5h | 🔴 | Lab 31 | Unit, integration, E2E tests |

---

## Learning Paths

### Path 1: Complete Sequential (Recommended)
**For:** Developers new to .NET or backend development  
**Duration:** 90-108 hours  
**Approach:**
1. Ch 17: Learn C# language
2. Ch 18: Understand .NET ecosystem
3. Ch 19: Build REST APIs
4. Ch 20: Persist data
5. Ch 21: Architect cleanly
6. Ch 22: Secure properly
7. Ch 23: Document APIs
8. Ch 24: Test thoroughly

---

### Path 2: Experienced Backend Dev Accelerated
**For:** Developers with 2+ years backend experience  
**Duration:** 40-50 hours  
**Approach:**
- Skim Ch 17 (1-2 hours) - familiar with OOP concepts
- Skip Ch 18 DI basics, focus on configuration patterns
- Ch 19: Deep dive into status codes and REST conventions
- Ch 20: Focus on relationships and N+1 problems
- Ch 21: Compare to your architecture (hexagonal, vertical slice, etc)
- Ch 22: Learn .NET-specific auth (claims, policies)
- Ch 23: Swagger patterns
- Ch 24: Testing strategies

---

### Path 3: Frontend Dev Learning Backend
**For:** Part 2 graduates wanting backend skills  
**Duration:** 70-80 hours  
**Approach:**
1. Ch 17: Focus on async/await and LINQ (already know OOP from Part 2 Angular)
2. Ch 18: Study DI (Angular has same concept)
3. Ch 19: REST conventions
4. Ch 20: Database patterns (opposite of Angular's HTTP consumption)
5. Ch 21: Opposite thinking from controllers
6. Ch 22: Same auth concepts, different implementation
7. Ch 23: API contracts (created from backend perspective)
8. Ch 24: Server-side testing patterns

---

## Key Concepts by Chapter

### Ch 17: C# Essentials
**Master:**
- Properties and auto-properties
- Events and delegates
- LINQ query syntax and operators
- Async/await and Task patterns
- Nullable reference types
- Records and pattern matching

**Use For:**
- Writing expressive C# code
- Async service methods
- Data transformation queries
- Event-driven architecture

---

### Ch 18: .NET Core Fundamentals
**Master:**
- Dependency injection lifetimes
- Configuration management
- Structured logging
- Middleware pipeline
- Background services
- Caching patterns

**Use For:**
- Setting up projects
- Managing dependencies
- Cross-cutting concerns
- Production observability

---

### Ch 19: Web APIs and REST
**Master:**
- HTTP methods and semantics
- Status codes (200, 201, 400, 401, 403, 404, 409, 500)
- Routing conventions
- Model validation
- Error handling
- Request/response handling

**Use For:**
- Every endpoint you write
- Client communication
- Error response design

---

### Ch 20: Entity Framework
**Master:**
- DbContext and entity configuration
- LINQ queries
- Migrations
- Relationships (1-to-many, many-to-many)
- Eager loading and N+1 prevention
- Performance optimization

**Use For:**
- Database persistence
- Complex queries
- Data relationship modeling
- Migration management

---

### Ch 21: Clean Architecture
**Master:**
- Onion architecture layers
- Domain models with business logic
- Use cases (application services)
- Repository pattern
- Dependency inversion
- Aggregate design

**Use For:**
- Code organization
- Business logic protection
- Testability
- Long-term maintainability

---

### Ch 22: Authentication and Authorization
**Master:**
- Password hashing (Bcrypt)
- JWT token creation and validation
- Refresh token flows
- Role-based access control
- Claim-based authorization
- OAuth 2.0 integration

**Use For:**
- Securing endpoints
- User identity verification
- Permission checking
- Third-party login

---

### Ch 23: API Documentation
**Master:**
- Swagger/OpenAPI setup
- XML comments for documentation
- Response type attributes
- Authentication documentation
- API versioning in docs

**Use For:**
- Client developer experience
- Contract documentation
- Integration testing
- Reducing support questions

---

### Ch 24: Backend Testing
**Master:**
- Unit testing with xUnit and Moq
- Integration testing with real database
- API endpoint testing
- Test fixtures and fixtures
- Mocking strategies
- Testing pyramid

**Use For:**
- Verifying correctness
- Preventing regressions
- Documentation through tests
- Confidence in deployments

---

## Skills Progression

### Beginner → Intermediate
**Focus:** Ch 17-20  
**Goal:** Build working CRUD APIs with database

**Checkpoint:**
- Write async methods correctly
- Use LINQ to query collections
- Configure DI container
- Build REST endpoints following conventions
- Create database models and migrations
- Avoid N+1 queries

---

### Intermediate → Advanced
**Focus:** Ch 21-22  
**Goal:** Design clean, secure systems

**Checkpoint:**
- Organize code into layers
- Encapsulate business logic in domain models
- Implement authentication/authorization
- Use claims for fine-grained permissions
- Design testable systems

---

### Advanced → Expert
**Focus:** Ch 23-24 + Part 4  
**Goal:** Ship production-grade systems

**Checkpoint:**
- Document APIs for external consumers
- Achieve 70%+ test coverage
- Test critical paths end-to-end
- Handle edge cases and failures
- Design scalable architectures

---

## Common Questions

### Q: Should I read Part 1 before Part 3?
**A:** Yes. Part 1 covers foundations (version control, SQL, HTTP, databases) required for Part 3. Skip if you have professional backend experience.

### Q: Can I skip chapters I know?
**A:** Yes. Each chapter is self-contained with prerequisites listed. Use Labs to verify knowledge.

### Q: What's the hardest chapter?
**A:** Ch 21 (Clean Architecture). It requires thinking beyond procedural code. Takes longer to understand. Worth it.

### Q: How much time for labs?
**A:** 40-48 hours. Each lab is 4-8 hours. Do them - reading + labs = mastery.

### Q: Can I use different ORM (Dapper, NHibernate)?
**A:** Yes. Concepts transfer. EF Core is recommended for learning because it integrates with all .NET tools.

### Q: What about SQL Server vs PostgreSQL?
**A:** Both work. Examples use SQL Server (Windows). PostgreSQL identical for this curriculum.

---

## Progression to Part 4

**Part 3 teaches:** Monolithic backend with clean architecture  
**Part 4 teaches:** Splitting monolith into independent microservices

**Prerequisites for Part 4:**
- ✅ Build REST APIs (Ch 19)
- ✅ Understand clean architecture (Ch 21)
- ✅ Know async patterns (Ch 17-18)
- ✅ Test code (Ch 24)
- ✅ Secure systems (Ch 22)

**What Part 4 adds:**
- Service-to-service communication
- Distributed transactions
- Async messaging (RabbitMQ, Azure Service Bus)
- Event sourcing and CQRS
- Container orchestration (Kubernetes)

---

## Labs Checklist

Track your progress:

- [ ] Lab 24: C# Essentials
- [ ] Lab 25: .NET Core Fundamentals
- [ ] Lab 26: Web APIs and REST
- [ ] Lab 27: Entity Framework
- [ ] Lab 28: Clean Architecture
- [ ] Lab 29: Authentication and Authorization
- [ ] Lab 30: API Documentation
- [ ] Lab 31: Backend Testing

**Completion Target:** All 8 labs  
**Estimated Time:** 40-48 hours  
**Success Criterion:** Each lab runs, tests pass, deliverables submitted

---

## Interview Preparation

**Common Backend Interview Questions (by chapter):**

- Ch 17: LINQ performance, async/await deadlocks, value vs reference types
- Ch 18: DI lifetimes, configuration management, logging strategies
- Ch 19: REST design, status codes, pagination
- Ch 20: N+1 queries, relationships, migrations
- Ch 21: Architecture patterns, domain models, repository pattern
- Ch 22: JWT design, password hashing, OAuth flow
- Ch 23: API versioning, documentation, OpenAPI
- Ch 24: Testing pyramid, mocking, test coverage

**See:** `interviews/` folder for detailed question banks

---

## Next Steps After Part 3

1. **Build something real:** Combine chapters into a complete system
2. **Deploy it:** Use Part 6 (Cloud & Azure) to ship to production
3. **Scale it:** Use Part 4 (Microservices) if growth demands it
4. **Monitor it:** Use Part 7 (Operations) for observability
5. **Capstone:** Part 8 ties everything together

---

## Resources

**Documentation:**
- Microsoft Docs: https://docs.microsoft.com/en-us/dotnet/
- Entity Framework: https://docs.microsoft.com/en-us/ef/
- ASP.NET Core: https://docs.microsoft.com/en-us/aspnet/core/

**Tools:**
- Visual Studio Community (free) or VS Code
- SQL Server Express (free) or PostgreSQL
- Postman for API testing
- Git for version control

**Practice:**
- LeetCode: SQL problems (Ch 20 prep)
- HackerRank: .NET problems
- GitHub: Find open-source .NET projects

---

## Time Estimates by Activity

| Activity | Time | Notes |
|----------|------|-------|
| Reading chapter | 3-5h | Includes code examples, theory |
| Doing associated lab | 4-8h | Hands-on practice |
| Interview prep | 1-2h | Study solutions, practice answers |
| Building something | 10-20h | Real project using chapter concepts |

---

## Troubleshooting

**"Code doesn't compile"**
- Check .NET version matches lab requirements
- Update NuGet packages: `dotnet restore`
- See Ch 18 for DI setup requirements

**"Tests fail"**
- Read error message carefully
- Check test isolation (database cleanup)
- Verify mocks configured correctly
- See Ch 24 for debugging tips

**"Can't understand Clean Architecture"**
- It's normal - hardest chapter
- Re-read the "Anemic Domain Models" pitfall section
- Study Ch 21 lab carefully
- Compare to your current code structure

**"SQL too slow"**
- Likely N+1 query problem
- Use Include() for relationships
- See Ch 20 performance section
- Profile with SQL Server Management Studio

---

## Summary

**Part 3: Backend with .NET** teaches production-grade backend development:

- 8 comprehensive chapters
- 28,000+ lines of content
- 100+ code examples
- 40+ interview questions with STAR answers
- 8 hands-on labs (40-48 hours)
- Complete progression from basics to advanced

**After Part 3, you can:**
✅ Build REST APIs with validation and error handling  
✅ Persist data using Entity Framework and migrations  
✅ Organize code with clean architecture  
✅ Secure APIs with JWT and authorization  
✅ Document APIs for external consumers  
✅ Test code with unit, integration, and E2E tests  
✅ Operate production .NET applications  

**Total curriculum progress:** 24 chapters complete (45%)

---

**Ready for Part 4: Microservices?**  
You've mastered monolithic backend design. Part 4 teaches scaling through service decomposition.

---

**Created:** December 2, 2025  
**Part 3 Complete:** ✅ All 8 chapters finished

