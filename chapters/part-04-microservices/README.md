# Part 4: Microservices Architecture - Complete Guide

**Total Reading Time:** 30-35 hours  
**Total Lab Time:** 45-55 hours  
**Total Time Investment:** 75-90 hours

---

## Quick Navigation

| Chapter | Topic | Time | Difficulty | Labs |
|---------|-------|------|-----------|------|
| 27 | Microservices Fundamentals | 3-4h |  Intermediate | Lab 27 |
| 28 | Service Communication (Sync/Async) | 4-5h |  Advanced | Lab 28 |
| 29 | Distributed Transactions (Saga) | 5-6h |  Advanced | Lab 29 |
| 30 | Event-Driven Architecture | 5-6h |  Advanced | Lab 30 |
| 31 | CQRS Implementation | 4-5h |  Advanced | Lab 31 |
| 32 | Resilience Patterns (Polly) | 3-4h |  Advanced | Lab 32 |
| 33 | API Gateway & BFF (YARP) | 3-4h |  Advanced | Lab 33 |
| 34 | Microservices Testing | 4-5h |  Advanced | Lab 34 |

---

## Learning Paths

### Path 1: Sequential (Recommended for beginners)
1. **Ch 27**: Understand the core concepts and decomposition strategies.
2. **Ch 28**: Learn how services talk (HTTP vs gRPC vs Messaging).
3. **Ch 29**: Master the hardest part - distributed transactions (Sagas).
4. **Ch 30**: Dive deep into Event-Driven Architecture and Event Sourcing.
5. **Ch 31**: Optimize reads and writes with CQRS.
6. **Ch 32**: Make it bulletproof with Resilience patterns.
7. **Ch 33**: Expose it correctly via API Gateway.
8. **Ch 34**: Test it thoroughly (Contract, E2E, Chaos).

### Path 2: Pattern-Focused (Specific Problems)
- **Need to fix "Distributed Monolith"?**  Start with **Ch 28** (Communication) and **Ch 33** (Gateway).
- **Data Consistency Issues?**  Jump to **Ch 29** (Saga) and **Ch 30** (EDA).
- **Performance Issues?**  **Ch 31** (CQRS) and **Ch 33** (Caching).
- **System Instability?**  **Ch 32** (Resilience) and **Ch 34** (Testing).

---

## Lab Overview

### [Lab 27: Microservices Fundamentals](../../labs/lab-27-microservices-fundamentals/)
- **Goal**: Decompose a monolith into services.
- **Tech**: Docker, .NET 8, Tye/Aspire.

### [Lab 28: Service Communication Patterns](../../labs/lab-28-service-communication/)
- **Goal**: Connect services using HTTP and gRPC.
- **Tech**: HttpClient, gRPC, Protobuf.

### [Lab 29: Saga Pattern](../../labs/lab-29-saga-pattern/)
- **Goal**: Manage long-running processes across services.
- **Tech**: MassTransit, RabbitMQ, State Machines.

### [Lab 30: Event-Driven Architecture](../../labs/lab-30-event-driven-architecture/)
- **Goal**: Decouple services using events.
- **Tech**: RabbitMQ, Marten (Event Sourcing).

### [Lab 31: CQRS Implementation](../../labs/lab-31-cqrs-implementation/)
- **Goal**: Separate Read and Write models.
- **Tech**: MediatR, Dapper, Materialized Views.

### [Lab 32: Resilience Patterns](../../labs/lab-32-resilience-patterns/)
- **Goal**: Handle failures gracefully.
- **Tech**: Polly, Simmy (Chaos).

### [Lab 33: API Gateway](../../labs/lab-33-api-gateway/)
- **Goal**: Unified entry point.
- **Tech**: YARP, Rate Limiting, Auth.

### [Lab 34: Microservices Testing](../../labs/lab-34-microservices-testing/)
- **Goal**: Verify the distributed system.
- **Tech**: xUnit, Testcontainers, Pact, k6.
