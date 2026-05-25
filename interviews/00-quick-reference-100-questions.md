# 100 Most Common Interview Questions - Quick Reference

**🎯 Purpose:** Last-minute review before interviews. One-line answers for quick recall.

---

## 🟢 Fundamentals (Questions 1-20)

### Web & HTTP
1. **What is HTTP?** - Hypertext Transfer Protocol; stateless request-response protocol
2. **Difference between HTTP and HTTPS?** - HTTPS adds SSL/TLS encryption
3. **What are HTTP status codes?** - 2xx success, 3xx redirect, 4xx client error, 5xx server error
4. **What is DNS?** - Domain Name System; translates domain names to IP addresses
5. **What is a REST API?** - Representational State Transfer; stateless API using HTTP verbs
6. **GET vs POST?** - GET retrieves, POST creates; GET idempotent, POST not
7. **What is CORS?** - Cross-Origin Resource Sharing; browser security for API calls
8. **What is a cookie?** - Small data stored in browser; sent with every request
9. **What is JWT?** - JSON Web Token; stateless authentication token
10. **What is SSL/TLS?** - Secure Sockets Layer/Transport Layer Security; encrypts traffic

### Git & DevOps
11. **Git vs GitHub?** - Git is version control; GitHub is hosting platform
12. **What is a merge conflict?** - When two branches modify same code differently
13. **Git rebase vs merge?** - Rebase rewrites history linearly; merge preserves branches
14. **What is CI/CD?** - Continuous Integration/Deployment; automated build and deploy
15. **What is Docker?** - Container platform; packages app with dependencies
16. **Container vs VM?** - Container shares OS kernel; VM has full OS

### Web Servers
17. **What is Kestrel?** - Built-in .NET web server; cross-platform
18. **What is nginx?** - High-performance reverse proxy and web server
19. **What is a reverse proxy?** - Server that forwards requests to backend servers
20. **Why use reverse proxy?** - SSL termination, load balancing, caching, security

---

## 🎨 Frontend - Angular (Questions 21-40)

### Core Concepts
21. **What is Angular?** - TypeScript-based SPA framework by Google
22. **Component vs Service?** - Component is UI; Service is business logic
23. **What is a module?** - Container for components, services, pipes
24. **Lifecycle hooks?** - ngOnInit, ngOnDestroy, ngOnChanges, etc.
25. **Data binding types?** - Interpolation, property, event, two-way [(ngModel)]
26. **What is dependency injection?** - Design pattern for providing dependencies
27. **What is a directive?** - Class that adds behavior to DOM elements
28. **Structural vs attribute directives?** - Structural changes DOM (*ngIf); attribute changes appearance
29. **What is a pipe?** - Transforms data in templates (date, currency, etc.)
30. **What is RxJS?** - Reactive Extensions for JavaScript; observable streams

### Routing & State
31. **What is Angular Router?** - Navigation between views/components
32. **What is lazy loading?** - Load modules on-demand to reduce initial bundle
33. **Route guards?** - CanActivate, CanDeactivate protect routes
34. **What is a resolver?** - Pre-fetches data before route activation
35. **What is NgRx?** - State management library using Redux pattern
36. **Observable vs Promise?** - Observable is lazy, multi-value stream; Promise is eager, single value
37. **What is HttpClient?** - Angular service for HTTP requests
38. **What is an interceptor?** - Middleware for HTTP requests/responses
39. **Change detection strategies?** - Default (checks all) vs OnPush (checks on input change)
40. **What is ViewChild?** - Access child component/element from parent

---

## 🔷 Backend - .NET & C# (Questions 41-60)

### C# Basics
41. **Class vs struct?** - Class is reference type; struct is value type
42. **Interface vs abstract class?** - Interface no implementation; abstract can have partial
43. **What is LINQ?** - Language Integrated Query; query collections in C#
44. **async/await?** - Asynchronous programming; doesn't block threads
45. **Task vs Thread?** - Task is higher-level abstraction; Thread is OS-level
46. **What is garbage collection?** - Automatic memory management in .NET
47. **Value type vs reference type?** - Value on stack; reference on heap
48. **What is boxing/unboxing?** - Converting value type to object and back
49. **What is IDisposable?** - Interface for releasing unmanaged resources
50. **What is delegate?** - Type-safe function pointer

### ASP.NET Core
51. **What is middleware?** - Component in request pipeline; processes requests
52. **Dependency injection lifetimes?** - Singleton, Scoped, Transient
53. **What is IConfiguration?** - Interface for app settings and configuration
54. **What is ILogger?** - Interface for structured logging
55. **Minimal API vs Controller?** - Minimal is lightweight; Controller is full-featured
56. **What is model binding?** - Maps HTTP request data to method parameters
57. **What is action filter?** - Executes code before/after action method
58. **What is middleware pipeline?** - Ordered chain of middleware components
59. **What is appsettings.json?** - Configuration file for app settings
60. **What is Startup/Program.cs?** - App entry point; configures services and middleware

---

## 💾 Database & EF Core (Questions 61-75)

### SQL Basics
61. **Primary key vs foreign key?** - Primary uniquely identifies; foreign references other table
62. **JOIN types?** - INNER (matching), LEFT (all left + matching), RIGHT, FULL OUTER
63. **Index vs clustered index?** - Index is secondary; clustered orders physical data
64. **What is normalization?** - Organizing data to reduce redundancy (1NF, 2NF, 3NF)
65. **What is transaction?** - Unit of work; all succeed or all fail (ACID)
66. **ACID properties?** - Atomicity, Consistency, Isolation, Durability
67. **Stored procedure vs function?** - Procedure performs action; function returns value
68. **What is SQL injection?** - Attack inserting malicious SQL code

### Entity Framework Core
69. **What is EF Core?** - Object-Relational Mapper for .NET
70. **Code-first vs database-first?** - Code-first from C# classes; DB-first from existing DB
71. **What is DbContext?** - Gateway to database; manages entities
72. **What is migration?** - Versioned database schema changes
73. **Eager vs lazy loading?** - Eager loads related data upfront (.Include); lazy on-access
74. **AsNoTracking()?** - Disables change tracking for read-only queries
75. **What is N+1 problem?** - 1 query + N queries for related data; fix with .Include()

---

## 🏗️ Microservices & Architecture (Questions 76-90)

### Patterns
76. **Monolith vs microservices?** - Monolith single app; microservices distributed services
77. **What is API Gateway?** - Single entry point for all microservices
78. **What is service discovery?** - Dynamic lookup of service locations
79. **Saga pattern?** - Distributed transaction across multiple services
80. **CQRS?** - Command Query Responsibility Segregation; separate read/write models
81. **Event sourcing?** - Store events instead of current state
82. **Circuit breaker?** - Prevent cascading failures; stop calling failing service
83. **What is eventual consistency?** - Data becomes consistent over time (not immediate)
84. **Bounded context?** - DDD concept; service boundary with own model
85. **What is message queue?** - Async communication; decouples services

### Deployment
86. **What is Kubernetes?** - Container orchestration platform
87. **Pod vs Deployment?** - Pod is container instance; Deployment manages pods
88. **What is service mesh?** - Infrastructure layer for service-to-service communication
89. **Blue-green deployment?** - Two identical environments; switch traffic instantly
90. **Canary deployment?** - Gradual rollout to subset of users

---

## 🔒 Security & Performance (Questions 91-100)

### Security
91. **Authentication vs authorization?** - Authentication verifies identity; authorization checks permissions
92. **What is OAuth 2.0?** - Authorization framework for delegated access
93. **What is XSS?** - Cross-Site Scripting; inject malicious scripts
94. **What is CSRF?** - Cross-Site Request Forgery; unauthorized actions
95. **What is SQL injection prevention?** - Use parameterized queries, ORM

### Performance
96. **What is caching?** - Store frequently accessed data in fast storage
97. **What is Redis?** - In-memory data store; used for caching
98. **What is CDN?** - Content Delivery Network; serves static files globally
99. **What is load balancing?** - Distribute traffic across multiple servers
100. **What is horizontal vs vertical scaling?** - Horizontal adds servers; vertical adds resources to one server

---

## 🎯 By Difficulty Level

### 🟢 Junior (0-2 years)
Questions: 1-20, 21-30, 41-50, 61-68, 91-95

### 🟡 Mid-Level (2-5 years)
Questions: 31-40, 51-60, 69-75, 96-100

### 🔴 Senior (5+ years)
Questions: 76-90

---

## 📝 How to Use This

### **Week Before Interview**
- [ ] Read all 100 questions
- [ ] Mark ones you can't answer immediately
- [ ] Deep-dive those topics in main chapters

### **Night Before**
- [ ] Review this list 2-3 times
- [ ] Practice saying answers out loud
- [ ] Focus on your weak areas

### **Morning Of**
- [ ] Quick skim (15 minutes)
- [ ] Calm your nerves - you know this!

---

## 💡 Pro Tips

1. **Expand your answer** - Don't just give one-liner; show depth
2. **Give examples** - "For example, in my last project..."
3. **Draw diagrams** - Visual explanations impress interviewers
4. **Ask clarifying questions** - Shows you think before answering
5. **Admit when you don't know** - Then explain how you'd find out

---

## 🔗 Deep Dive Resources

- [Full Interview Guides](./README.md) - Detailed answers with STAR stories
- [Chapter 3 - Deployment](./03-deployment-infrastructure.md) - 12 detailed questions
- [System Design Questions](./20-system-design-questions.md) - End-to-end designs
- [Coding Challenges](./21-coding-challenges.md) - Practice problems

---

**You've got this! 🚀**
