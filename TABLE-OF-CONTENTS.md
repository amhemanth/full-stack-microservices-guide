# Table of Contents — Microservices and Full-Stack Development

**From Zero to Production: Build, Deploy, and Scale Modern Web Applications**

This comprehensive guide takes you from fundamental concepts through advanced microservices architecture, cloud deployment, and production operations. You'll build a complete e-commerce platform using **.NET 8**, **Angular 18+**, and **Azure**, with hands-on labs, interview preparation, and real-world patterns.

---

## 📚 Book Structure

| Part | Chapters | Focus | Time Investment | Outcome |
|------|----------|-------|-----------------|---------|
| **Part 1: Foundations** | 1–8 | Environment, Web, REST, SQL, Git, Debugging | 4 weeks | Solid foundation in web development essentials |
| **Part 2: Frontend Mastery** | 9–15 | TypeScript, Angular, State, Testing | 4 weeks | Production-ready Angular skills |
| **Part 3: Backend with .NET** | 16–26 | C#, .NET Core, APIs, GraphQL, SignalR, Clean Arch | 6 weeks | Enterprise .NET development capabilities |
| **Part 4: Microservices Architecture** | 27–34 | Patterns, Communication, Resilience, Testing | 5 weeks | Distributed systems expertise |
| **Part 5: Data & Messaging** | 35–38 | Advanced SQL, Caching, Kafka, Patterns | 2 weeks | Data architecture mastery |
| **Part 6: Cloud & Azure** | 39–47 | Docker, AKS, Serverless, IaC, IAM | 4 weeks | Cloud deployment proficiency |
| **Part 7: Operations** | 48–55 | Observability, CI/CD, Security | 3 weeks | Production operations readiness |
| **Part 8: Capstone & Interview** | 56–60 | Complete Project, Interview Prep | 4 weeks | Portfolio project + interview confidence |
| **Part 9: Mobile & Cross-Platform** *(Optional)* | 61–66 | Mobile, React Native, Angular PWA/Capacitor, MAUI | 3 weeks | Mobile-ready full-stack skills |
| **Part 10: ML & AI for Web** *(Optional)* | 67–70 | ML foundations, recommendations, MLOps, LLMs | 3 weeks | Practical ML/AI in web systems |

**Total: 70 Chapters • ~650 Hours • 8 Months (Part-Time)**

---

## 📖 Complete Chapter List

### 🎯 Part 1: Foundations (Chapters 1–8)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 1 | [Development Environment Setup](chapters/part-01-foundations/ch01-environment-setup.md) | VS Code, Git, Docker, .NET SDK, Node.js | Hello World full-stack app | "Walk me through your dev environment" |
| 2 | [Web Fundamentals](chapters/part-01-foundations/ch02-web-fundamentals.md) | HTTP/HTTPS, DNS, Request lifecycle, Status codes | Build HTTP request inspector | "Explain the HTTP request/response cycle" |
| 3 | [Deployment Infrastructure](chapters/part-01-foundations/ch03-deployment-infrastructure.md) | Web servers (Kestrel, IIS, nginx, Apache), reverse proxies, load balancing, SSL termination, frontend/backend serving | Kestrel/nginx setup, full-stack deployment, SSL labs | "How do you choose and configure servers for frontend and backend?" |
| 4 | [REST API Design](chapters/part-01-foundations/ch04-rest-api-design.md) | Resources, URI design, Verbs, Idempotency, Versioning | Design Product Catalog API | "How do you design a RESTful API?" |
| 5 | [SQL Foundations](chapters/part-01-foundations/ch05-sql-foundations.md) | Relational model, Joins, Indexes, Transactions | Build e-commerce schema | "Explain ACID properties" |
| 6 | [Git & Version Control](chapters/part-01-foundations/ch06-git-version-control.md) | Branching strategies, Trunk-based development, PRs, Conventional Commits | Git workflow simulation | "Explain your branching strategy" |
| 7 | [Debugging Fundamentals](chapters/part-01-foundations/ch07-debugging-fundamentals.md) | Scientific method, Reproducing bugs, Memory dumps, Profiling | Debugging challenge | "How do you debug a production issue?" |
| 8 | [Algorithms & Data Structures for Web Developers](chapters/part-01-foundations/ch08-algorithms-and-data-structures-for-web-devs.md) | Arrays/lists, Maps/dictionaries, Queues, Trees/indexes, Graphs, Big-O intuition | Practice programs (lookup vs dictionary, job queue, index demo) | "How do DS/algorithms show up in web apps?" |

### 🎨 Part 2: Frontend Mastery with Angular (Chapters 9–15)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 9 | [TypeScript Deep Dive](chapters/part-02-frontend/ch09-typescript.md) | Types, Interfaces, Generics, Decorators | Type-safe product service | "Benefits of TypeScript over JavaScript?" |
| 10 | [Angular Foundations](chapters/part-02-frontend/ch10-angular-foundations.md) | Components, Templates, Data binding, Directives | Product catalog UI | "Explain Angular component lifecycle" |
| 11 | [Angular Routing & Navigation](chapters/part-02-frontend/ch11-angular-routing.md) | Router, Guards, Lazy loading, Route resolvers | Multi-page storefront | "How does lazy loading improve performance?" |
| 12 | [Forms & Validation](chapters/part-02-frontend/ch12-angular-forms.md) | Template-driven vs Reactive, Validators, Error handling | Checkout form with validation | "Reactive forms vs Template-driven?" |
| 13 | [State Management](chapters/part-02-frontend/ch13-state-management.md) | Services, RxJS, NgRx basics, State patterns | Shopping cart with state | "When do you need NgRx?" |
| 14 | [HTTP & Observables](chapters/part-02-frontend/ch14-http-observables.md) | HttpClient, Interceptors, Error handling, Retry logic | API integration layer | "Explain RxJS operators: map, switchMap, catchError" |
| 15 | [Frontend Testing](chapters/part-02-frontend/ch15-frontend-testing.md) | Jasmine, Karma, Component tests, E2E with Cypress | Test product catalog | "How do you test async code in Angular?" |

### ⚙️ Part 3: Backend with .NET (Chapters 16–26)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 16 | [C# Fundamentals](chapters/part-03-backend/ch16-csharp-fundamentals.md) | Types, LINQ, Async/await, Records | Product domain models | "Explain async/await vs Task.Run" |
| 17 | [.NET Core Basics](chapters/part-03-backend/ch17-dotnet-core-basics.md) | Dependency injection, Configuration, Logging, Hosting | Minimal API starter | "What is dependency injection?" |
| 18 | [Building Web APIs](chapters/part-03-backend/ch18-building-web-apis.md) | Controllers, Model binding, Content negotiation, Filters | Product CRUD API | "Difference between [FromBody] and [FromQuery]?" |
| 19 | [Building GraphQL APIs](chapters/part-03-backend/ch19-graphql-apis.md) | GraphQL vs REST, HotChocolate, Resolvers, Projections | E-Commerce Graph API | "REST vs GraphQL?" |
| 20 | [Entity Framework Core](chapters/part-03-backend/ch20-entity-framework-core.md) | DbContext, Migrations, Relationships, Queries | Product + Inventory database | "EF Core tracking vs no-tracking queries?" |
| 21 | [Clean Architecture in .NET](chapters/part-03-backend/ch21-clean-architecture.md) | Layers, CQRS, MediatR, Domain events | Refactor to clean architecture | "Explain the Dependency Inversion Principle" |
| 22 | [Authentication & Authorization](chapters/part-03-backend/ch22-auth-dotnet.md) | JWT, Claims, Policies, Identity, OAuth2 | Secure API with JWT | "How do JWTs work?" |
| 23 | [Concurrency & Scalability](chapters/part-03-backend/ch23-concurrency-and-scalability.md) | Optimistic locking, Transactions, Race conditions, Connection pooling | Handle concurrent orders | "How do you prevent overselling inventory?" |
| 24 | [API Documentation](chapters/part-03-backend/ch24-api-documentation.md) | Swagger/OpenAPI, XML comments, NSwag | Generate TypeScript clients | "Why use OpenAPI specification?" |
| 25 | [Backend Testing](chapters/part-03-backend/ch25-backend-testing.md) | XUnit, Mocking, Integration tests, TestServer | Test Product API | "Unit test vs Integration test?" |
| 26 | [Real-Time Web with SignalR](chapters/part-03-backend/ch26-real-time-signalr.md) | WebSockets, Hubs, Azure SignalR Service, Real-time patterns | Live Order Dashboard | "Polling vs WebSockets?" |

### 🏗️ Part 4: Microservices Architecture (Chapters 27–34)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 27 | [Distributed Systems & Microservices](chapters/part-04-microservices/ch27-microservices-fundamentals.md) | CAP, PACELC, 8 Fallacies, Bounded contexts, DDD | Design service boundaries | "Monolith vs Microservices trade-offs?" |
| 28 | [Service Communication](chapters/part-04-microservices/ch28-service-communication.md) | Sync vs Async, gRPC, REST, Service mesh | Order→Payment communication | "When to use sync vs async?" |
| 29 | [Saga Pattern](chapters/part-04-microservices/ch29-saga-pattern.md) | Orchestration vs Choreography, Compensation, State machines | Checkout saga | "How do you handle distributed transactions?" |
| 30 | [Event-Driven Architecture](chapters/part-04-microservices/ch30-event-driven-architecture.md) | Domain events, Event sourcing, CQRS, Outbox pattern | Event-driven inventory | "Explain eventual consistency" |
| 31 | [CQRS Implementation](chapters/part-04-microservices/ch31-cqrs-implementation.md) | Command/Query separation, Read models, Projections | Product with CQRS | "When should you use CQRS?" |
| 32 | [Resilience Patterns](chapters/part-04-microservices/ch32-resilience-patterns.md) | Retry, Circuit breaker, Bulkhead, Timeout, Polly | Resilient payment service | "Explain the circuit breaker pattern" |
| 33 | [API Gateway & BFF](chapters/part-04-microservices/ch33-api-gateway-bff.md) | Gateway patterns, BFF, YARP, Rate limiting | YARP gateway configuration | "Why use Backend-for-Frontend?" |
| 34 | [Microservices Testing](chapters/part-04-microservices/ch34-microservices-testing.md) | Contract testing (Pact), Consumer-driven contracts, Integration testing | Contract tests for Order/Payment | "How do you test microservices without spinning up everything?" |

### 💾 Part 5: Data & Messaging (Chapters 35–38)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 35 | [Advanced SQL](chapters/part-05-data-messaging/ch35-advanced-sql.md) | Window functions, CTEs, Performance tuning, Execution plans | Analytics queries | "How do you optimize a slow query?" |
| 36 | [Caching with Redis](chapters/part-05-data-messaging/ch36-caching-redis.md) | Cache-aside, Write-through, Eviction policies, Distributed cache | Product catalog cache | "When do you invalidate cache?" |
| 37 | [Event Streaming & Messaging (Kafka vs Service Bus)](chapters/part-05-data-messaging/ch37-event-streaming-messaging.md) | Kafka vs Queues, Event Streams, CDC, Topics, Partitions | Order processing queue | "Queue vs Topic vs Stream?" |
| 38 | [Database Patterns](chapters/part-05-data-messaging/ch38-database-patterns.md) | Database per service, Shared database, Polyglot persistence | Multi-database architecture | "How do you handle cross-service queries?" |

### ☁️ Part 6: Cloud & Azure (Chapters 39–47)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 39 | [Containerization with Docker](chapters/part-06-cloud-azure/ch39-docker.md) | Dockerfile, Multi-stage builds, Docker Compose, Volumes | Containerize all services | "Explain Docker layers and caching" |
| 40 | [Azure Fundamentals](chapters/part-06-cloud-azure/ch40-azure-fundamentals.md) | Resource groups, Subscriptions, Regions, ARM templates | Azure resource setup | "Azure Resource Manager vs Management Groups?" |
| 41 | [Serverless with Azure Functions](chapters/part-06-cloud-azure/ch41-serverless-functions.md) | Triggers, Bindings, Consumption Plan, Durable Functions | Background Image Resizer | "When to use Serverless?" |
| 42 | [Azure Container Apps](chapters/part-06-cloud-azure/ch42-azure-container-apps.md) | Container Apps environment, Revisions, Scale rules | Deploy Product API | "Container Apps vs App Service?" |
| 43 | [Azure Kubernetes Service (AKS)](chapters/part-06-cloud-azure/ch43-aks.md) | Pods, Deployments, Services, Ingress, Helm | Deploy to AKS cluster | "Explain Kubernetes pod lifecycle" |
| 44 | [Infrastructure as Code](chapters/part-06-cloud-azure/ch44-iac-bicep.md) | Bicep, Modules, Parameters, ARM deployment | Bicep templates for all resources | "Why use IaC?" |
| 45 | [Azure Networking](chapters/part-06-cloud-azure/ch45-azure-networking.md) | VNet, NSG, Private Link, Application Gateway, DNS | Secure network architecture | "Explain Azure VNet peering" |
| 46 | [Identity & Access Management](chapters/part-06-cloud-azure/ch46-azure-iam.md) | Entra ID, Managed Identity, RBAC, Key Vault | Passwordless authentication | "Managed Identity vs Service Principal?" |
| 47 | [Azure Data Services](chapters/part-06-cloud-azure/ch47-azure-data-services.md) | Azure SQL, Cosmos DB, Storage Accounts, Backup | Provision data tier | "When to use Cosmos DB vs SQL?" |

### 🔧 Part 7: Operations & Observability (Chapters 48–55)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 48 | [Structured Logging](chapters/part-07-operations/ch48-structured-logging.md) | Serilog, Log levels, Correlation IDs, Scopes | Centralized logging | "Why structured logging over plain text?" |
| 49 | [Metrics & Monitoring](chapters/part-07-operations/ch49-metrics-monitoring.md) | Prometheus, Grafana, Application Insights, Alerts | Dashboard creation | "What are RED metrics?" |
| 50 | [Distributed Tracing](chapters/part-07-operations/ch50-distributed-tracing.md) | OpenTelemetry, Trace context, Spans, Jaeger | End-to-end tracing | "How does distributed tracing work?" |
| 51 | [CI/CD Pipelines](chapters/part-07-operations/ch51-cicd-pipelines.md) | GitHub Actions, Azure DevOps, Build/Test/Deploy | Automated deployment pipeline | "Blue/Green vs Canary deployment?" |
| 52 | [Health Checks & Readiness](chapters/part-07-operations/ch52-health-checks.md) | Liveness, Readiness, Startup probes, Graceful shutdown | Health endpoints | "Liveness vs Readiness probe?" |
| 53 | [Security Best Practices](chapters/part-07-operations/ch53-security-best-practices.md) | OWASP Top 10, Secrets management, HTTPS, Headers | Security audit | "Explain SQL injection prevention" |
| 54 | [Performance Testing](chapters/part-07-operations/ch54-performance-testing.md) | Load testing, JMeter, k6, Bottleneck identification | Load test checkout flow | "How do you identify performance bottlenecks?" |
| 55 | [Disaster Recovery](chapters/part-07-operations/ch55-disaster-recovery.md) | Backup strategies, RTO/RPO, Failover, Geo-replication | DR plan implementation | "What is your backup strategy?" |

### 🎓 Part 8: Capstone & Interview Preparation (Chapters 56–60)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 56 | [Complete Capstone Project](chapters/part-08-capstone/ch56-capstone-project.md) | End-to-end system, All patterns integrated | Build complete e-commerce platform | "Walk me through your architecture" |
| 57 | [System Design Interview](chapters/part-08-capstone/ch57-system-design-interview.md) | CAP theorem, Scalability, Trade-offs, Diagramming | Design Twitter/Netflix/Uber | "Design a URL shortener" |
| 58 | [Behavioral Interview](chapters/part-08-capstone/ch58-behavioral-interview.md) | STAR framework, Leadership, Conflict resolution | Mock interviews | "Tell me about a technical challenge" |
| 59 | [Coding Interview](chapters/part-08-capstone/ch59-coding-interview.md) | Algorithms, Data structures, Problem-solving | LeetCode practice plan | "Reverse a linked list" |
| 60 | [Career Development](chapters/part-08-capstone/ch60-career-development.md) | Resume, Portfolio, Networking, Job search | Portfolio project showcase | N/A |

---

### 📱 Part 9: Mobile Development & Cross-Platform Apps (Chapters 61–66, Optional)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 61 | [Mobile Fundamentals](chapters/part-09-mobile-development/ch61-mobile-fundamentals.md) | Mobile landscape (web, native, hybrid), UX patterns, platform constraints | — | "How would you choose between native, PWA, and hybrid?" |
| 62 | [React Native Essentials](chapters/part-09-mobile-development/ch62-react-native-essentials.md) | RN components, styling, navigation basics | Labs 60–61 | "Explain how React Native differs from React for the web" |
| 63 | [Mobile State Management & Offline-First](chapters/part-09-mobile-development/ch63-mobile-state-management.md) | State management options, offline-first, sync/conflict strategies | Lab 62 | "How do you design an offline-capable mobile experience?" |
| 64 | [Mobile API Integration & Cross-Platform Web](chapters/part-09-mobile-development/ch64-mobile-api-integration.md) | API integration, retries, auth; Angular PWA & Capacitor hybrid | Labs 69–70 | "How do you turn an Angular app into a PWA or hybrid mobile app?" |
| 65 | [Mobile Deployment, MAUI & CI/CD](chapters/part-09-mobile-development/ch65-mobile-deployment.md) | App stores, crash reporting, .NET MAUI client, mobile CI/CD | Labs 66–67, 71 | "Describe a mobile deployment pipeline" |
| 66 | [Secure Authentication for Mobile & PWAs](chapters/part-09-mobile-development/ch66-mobile-auth-and-security.md) | OAuth/OIDC with PKCE, deep links, secure token storage | Lab 63 | "How do you securely store tokens on mobile?" |

---

### 🤖 Part 10: ML & AI for Web Applications (Chapters 67–70, Optional)

| Ch | Title | Key Concepts | Lab | Interview Focus |
|----|-------|--------------|-----|-----------------|
| 67 | [ML Foundations for Web Developers](chapters/part-10-ml-web/ch67-ml-foundations-for-web-devs.md) | ML basics, data/feature concepts, training/eval, serving models | Lab 70 | "When should you use ML vs simple rules?" |
| 68 | [Recommendations & Personalization](chapters/part-10-ml-web/ch68-recommendations-and-personalization.md) | Content-based vs collaborative filtering, online/offline updates | Lab 71 | "Design a simple recommendation feature" |
| 69 | [ML Operations & Responsible AI](chapters/part-10-ml-web/ch69-ml-operations-and-ethics.md) | MLOps lifecycle, monitoring, drift, governance, responsible AI | Lab 72 | "How do you monitor and govern models in production?" |
| 70 | [Applied LLMs in Web Applications](chapters/part-10-ml-web/ch70-applied-llms-for-web-apps.md) | LLM APIs, prompt design, RAG overview, latency/cost/safety | Lab 73 | "How would you integrate an LLM into an existing web app?" |

---

## 🎯 Learning Paths

Choose the path that matches your experience level:

### 🟢 Complete Beginner (24 weeks)
All chapters in order • ~20 hours/week • Perfect for career switchers

### 🟡 Experienced Backend Developer (12 weeks)
Skip Part 1 • Focus on Parts 2, 4, 6, 7 • ~25 hours/week • Already know .NET

### 🔵 Frontend Developer Learning Backend (12 weeks)
Skip Part 2 • Focus on Parts 1, 3, 4, 5, 6 • ~25 hours/week • Already know Angular

### 🔴 Interview Prep Only (4 weeks)
Parts 4, 7, 8 • ~30 hours/week • Preparation for senior roles

---

## 📂 Quick Navigation

- **[Preface](preface.md)** — Learning philosophy, tooling setup, timeline
- **[Getting Started](chapters/part-01-foundations/ch01-environment-setup.md)** — Start here!
- **[Labs Directory](labs/README.md)** — 30+ hands-on exercises with solutions
- **[Learning Journal Template](labs/my-journal-template.md)** — Track your progress
- **[Book Structure](00-BOOK-STRUCTURE.md)** — Detailed curriculum overview
- **[Appendices](appendices/README.md)** — Quick reference guides

---

## ✅ Success Criteria

By the end of this book, you will:

- ✅ Build production-ready microservices with .NET and Angular
- ✅ Deploy applications to Azure using IaC (Bicep)
- ✅ Implement distributed patterns (saga, CQRS, event sourcing)
- ✅ Set up complete CI/CD pipelines with observability
- ✅ Have a portfolio-ready capstone project on GitHub
- ✅ Confidently answer system design and architecture interview questions

---

## 🔖 Bookmark This Page

Use this table of contents as your roadmap. Track your progress by checking off chapters as you complete them.

**Last Updated:** December 2025  
**Version:** 3.0 — Complete 70-Chapter Edition


