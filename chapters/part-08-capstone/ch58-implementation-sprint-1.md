# Chapter 58: Implementation - Sprint 1

## 1. Sprint Goals
- Initialize the Git repository and Solution structure.
- Implement the **Catalog Service** (Read-heavy).
- Implement the **Basket Service** (Write-heavy).
- Enable local development with Docker Compose.

## 2. Solution Setup
We will use a standard "Clean Architecture" approach for each microservice, though simplified for this guide.

`	ext
src/
  Services/
    Catalog/
      Catalog.API/
    Basket/
      Basket.API/
  BuildingBlocks/
    EventBus/
`

## 3. Building the Catalog Service
The Catalog service manages product data. We will use MongoDB for its flexible schema.

### 3.1 Domain Entities
`csharp
public class Product
{
    public string Id { get; set; }
    public string Name { get; set; }
    public decimal Price { get; set; }
    // ...
}
`

### 3.2 Repository Pattern
Implement a ProductRepository to abstract MongoDB calls.

## 4. Building the Basket Service
The Basket service uses Redis.

### 4.1 Redis Configuration
Use StackExchange.Redis to connect to the Redis container.

`csharp
services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = Configuration.GetValue<string>("CacheSettings:ConnectionString");
});
`

## 5. Docker Compose
Create a docker-compose.yml to spin up MongoDB, Redis, and the APIs.

`yaml
services:
  catalog-db:
    image: mongo
  basket-redis:
    image: redis
  catalog-api:
    build: .
    ports:
      - "5000:80"
`
"@

 = @"
# Chapter 58: Deep Dive Questions

1. **Container Orchestration**
   - *Question*: Why use Docker Compose instead of Kubernetes for local development?
   - *Answer*: Docker Compose is simpler, faster to start, and sufficient for functional testing. Kubernetes (Minikube/Docker Desktop) adds overhead unnecessary for the inner loop.

2. **Repository Pattern**
   - *Question*: Is the Repository pattern necessary with Entity Framework Core?
   - *Answer*: It's debatable. EF Core *is* a repository/UOW implementation. However, for MongoDB or to swap data sources easily, a custom repository abstraction is valuable.

---

## Review & Practice

### Interview Preparation

1. **Redis Data Structures**
   - *Scenario*: How would you store a shopping cart in Redis?
   - *Key Points*:
     - Use Strings (JSON blob) for simplicity if the whole cart is read/written at once.
     - Use Hashes if you need to modify individual items frequently.
     - Set a TTL (Time To Live) to auto-clear abandoned carts.

2. **Microservice Communication**
   - *Question*: How does the Catalog service know about the Basket service?
   - *Answer*: Ideally, it shouldn't. They should be decoupled. If they must share data, use an Event Bus or API Gateway, never direct service-to-service HTTP calls if possible to avoid tight coupling.



## 💻 Coding Drills
[Start Chapter 58 Coding Drills](../../coding-drills/ch58-coding-drills.md)
