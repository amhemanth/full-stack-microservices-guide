# Chapter 38: Database Patterns

**Time to Read:** 4-5 hours
**Difficulty:** Advanced
**Prerequisites:** Chapter 35 (Advanced SQL)
**Labs:** Lab 38

---

##  Chapter Overview

As applications scale, a single relational database often becomes a bottleneck. We need patterns to handle scale, complexity, and diverse data types. This chapter moves beyond simple CRUD and explores architectural patterns for data persistence.

| Section | Description |
| :--- | :--- |
| **38.1 Repository & Unit of Work** | Abstraction layers for testability and transaction management. |
| **38.2 Sharding (Horizontal Partitioning)** | Splitting data across multiple database instances. |
| **38.3 Multi-Tenancy** | Strategies for serving multiple clients (SaaS). |
| **38.4 Polyglot Persistence** | Using multiple database technologies (SQL + NoSQL). |
| **38.5 CAP Theorem & Consistency** | Understanding distributed data trade-offs. |

---

## 38.1 Repository & Unit of Work

### The Repository Pattern
The Repository pattern mediates between the domain and data mapping layers using a collection-like interface for accessing domain objects.

**Benefits:**
*   **Decoupling:** Business logic doesn't depend on EF Core directly.
*   **Testability:** Easier to mock repositories than DbContext.
*   **Consistency:** Centralizes query logic (e.g., standard filters like IsDeleted == false).

**Critique:** EF Core DbSet is already a Repository. Do you need another layer?
*   **Yes:** If you want to swap ORMs or enforce strict architectural boundaries.
*   **No:** If you want rapid development and full EF Core features.

### The Unit of Work Pattern
The Unit of Work pattern maintains a list of objects affected by a business transaction and coordinates the writing out of changes.

**Benefits:**
*   **Transaction Management:** Ensures all changes across multiple repositories are committed or rolled back together.
*   **Efficiency:** Minimizes database round-trips.

---

## 38.2 Sharding (Horizontal Scaling)

### The Problem
A single database server has limits (CPU, RAM, Disk). Vertical scaling (buying a bigger server) hits a ceiling.

### The Solution
**Sharding** splits data horizontally across multiple servers.
- **Shard Key:** The attribute used to route data (e.g., CustomerId, Region, TenantId).
- **Routing Logic:** Application or Proxy determines which shard to query.

### Sharding Strategies
1.  **Range Based:** ID 0-1000 -> Shard A, ID 1001-2000 -> Shard B.
    *   *Pros:* Easy to implement.
    *   *Cons:* Hotspots (e.g., all new users on Shard B).
2.  **Hash Based:** Hash(ID) % 2 -> 0 (Shard A), 1 (Shard B).
    *   *Pros:* Even distribution.
    *   *Cons:* Resharding is painful (changing modulus moves all data).
3.  **Directory Based:** Lookup table maps ID -> Shard.
    *   *Pros:* Flexible.
    *   *Cons:* Lookup table becomes a bottleneck.

### Challenges
- **Cross-Shard Joins:** Very difficult and slow. Avoid them.
- **Rebalancing:** Moving data when a shard gets full is complex.

---

## 38.3 Multi-Tenancy

### Strategies
1.  **Database per Tenant:**
    *   *Description:* Each tenant has their own DB.
    *   *Pros:* Maximum isolation, easy backup/restore per tenant.
    *   *Cons:* High cost, maintenance nightmare (1000 DBs to patch).
2.  **Schema per Tenant:**
    *   *Description:* Shared DB, separate schemas (TenantA.Orders, TenantB.Orders).
    *   *Pros:* Medium isolation.
    *   *Cons:* "Noisy Neighbor" problem.
3.  **Shared Database (Discriminator Column):**
    *   *Description:* One table with TenantId column.
    *   *Pros:* Lowest cost, easiest management.
    *   *Cons:* Lowest isolation. Risk of data leak (forgotten WHERE clause).

### Implementation in EF Core
Use **Global Query Filters** to automatically filter by TenantId.
`csharp
modelBuilder.Entity<Order>().HasQueryFilter(o => o.TenantId == _currentTenantId);
`

---

## 38.4 Polyglot Persistence

### The Concept
Don't force everything into a Relational DB. Use the right tool for the job.

| Data Type | Technology | Example |
| :--- | :--- | :--- |
| **Transactional** | SQL (SQL Server, Postgres) | Orders, Payments |
| **Catalog / Content** | Document (Mongo, Cosmos) | Product Details, CMS |
| **Cache / Session** | Key-Value (Redis) | Shopping Cart, User Session |
| **Relationships** | Graph (Neo4j, Gremlin) | Social Network, Recommendations |
| **Time Series** | Time Series (InfluxDB) | IoT Sensor Data |
| **Search** | Search Engine (Elasticsearch) | Full-text search, Logs |

---

## 38.5 CAP Theorem

In a distributed data store, you can only guarantee 2 out of 3:
1.  **Consistency:** Every read receives the most recent write or an error.
2.  **Availability:** Every request receives a (non-error) response, without the guarantee that it contains the most recent write.
3.  **Partition Tolerance:** The system continues to operate despite an arbitrary number of messages being dropped or delayed by the network.

**Reality:** Network partitions happen. You must choose **CP** (Consistency over Availability) or **AP** (Availability over Consistency).
*   **SQL Server:** CP (mostly).
*   **Cassandra/DynamoDB:** AP (Eventual Consistency).

---

##  Hands-On Practice

### Lab 38: Database Patterns
**Location:** labs/lab-38-database-patterns/  
**Time:** 4-5 hours | **Difficulty:**  Advanced

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Repository Pattern](../../labs/lab-38-database-patterns/ex-01-repository-pattern/README.md) | Implement Generic and Specific Repositories. |
| **Ex 02** | [Unit of Work](../../labs/lab-38-database-patterns/ex-02-unit-of-work/README.md) | Coordinate transactions across repositories. |
| **Ex 03** | [Sharding](../../labs/lab-38-database-patterns/ex-03-sharding/README.md) | Simulate application-side sharding logic. |
| **Ex 04** | [Multi-Tenancy](../../labs/lab-38-database-patterns/ex-04-multi-tenancy/README.md) | Implement Global Query Filters for SaaS isolation. |
| **Ex 05** | [Polyglot Persistence](../../labs/lab-38-database-patterns/ex-05-polyglot-persistence/README.md) | Combine SQL and Redis in a single service. |

---

##  Interesting Questions
[Read Chapter 38 Interesting Questions](../../interesting-questions/ch38-interesting.md)

##  Interview Prep
[Read Chapter 38 Interview Questions](../../interviews/ch38-interviews.md)


## 💻 Coding Drills
[Start Chapter 38 Coding Drills](../../coding-drills/ch38-coding-drills.md)
