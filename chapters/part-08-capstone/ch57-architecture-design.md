# Chapter 57: Architecture Design

## 1. Architectural Vision
The **TechGear Shop** is designed as a cloud-native, microservices-based e-commerce platform. It prioritizes **scalability**, **resilience**, and **agility**.

### 1.1 The C4 Model
We visualize the system using the C4 model (Context, Containers, Components, Code).

#### System Context Diagram
`mermaid
C4Context
    title System Context Diagram for TechGear Shop
    Person(customer, "Customer", "A user of the e-commerce site.")
    System(techgear, "TechGear Shop", "Allows customers to browse and buy hardware.")
    System_Ext(payment, "Payment Gateway", "Processes credit card payments.")
    System_Ext(email, "Email System", "Sends order confirmations.")

    Rel(customer, techgear, "Uses")
    Rel(techgear, payment, "Charges")
    Rel(techgear, email, "Sends emails via")
`

#### Container Diagram
`mermaid
C4Container
    title Container Diagram - TechGear Shop

    Person(customer, "Customer", "Web/Mobile User")
    
    Container_Boundary(c1, "TechGear Cluster") {
        Container(web, "Web Client", "Blazor WASM", "Delivers the UI")
        Container(mobile, "Mobile App", "MAUI", "Native experience")
        Container(gateway, "API Gateway", "YARP", "Routes requests")
        
        Container(catalog, "Catalog Service", "ASP.NET Core", "Manages products")
        Container(basket, "Basket Service", "ASP.NET Core", "Manages shopping carts")
        Container(order, "Ordering Service", "ASP.NET Core", "Handles order processing")
        Container(identity, "Identity Service", "IdentityServer", "Auth provider")
        
        ContainerDb(mongo, "Catalog DB", "MongoDB", "Stores product data")
        ContainerDb(redis, "Basket Cache", "Redis", "Stores temporary carts")
        ContainerDb(sql, "Ordering DB", "SQL Server", "Stores orders")
        ContainerQueue(bus, "Event Bus", "RabbitMQ", "Async messaging")
    }

    Rel(customer, web, "HTTPS")
    Rel(customer, mobile, "HTTPS")
    Rel(web, gateway, "HTTPS/JSON")
    Rel(mobile, gateway, "HTTPS/JSON")
    
    Rel(gateway, catalog, "Routes")
    Rel(gateway, basket, "Routes")
    Rel(gateway, order, "Routes")
    
    Rel(catalog, mongo, "Reads/Writes")
    Rel(basket, redis, "Reads/Writes")
    Rel(order, sql, "Reads/Writes")
    
    Rel(order, bus, "Publishes OrderStarted")
    Rel(bus, catalog, "Consumes OrderStarted")
`

## 2. Microservices Patterns Applied

### 2.1 Database per Service
Each service owns its data.
- **Catalog**: Uses MongoDB (NoSQL) for flexible product schemas.
- **Ordering**: Uses SQL Server (Relational) for ACID compliance.
- **Basket**: Uses Redis (Key-Value) for high-speed access.

### 2.2 API Gateway (BFF)
We use **YARP** (Yet Another Reverse Proxy) to:
- Aggregate requests.
- Terminate SSL.
- Handle Cross-Cutting Concerns (Auth, Logging).

### 2.3 Event-Driven Architecture
Services are decoupled. When an order is placed:
1. Ordering service saves the order (Pending).
2. Ordering publishes OrderCreatedIntegrationEvent.
3. Catalog subscribes to reduce stock.
4. Basket subscribes to clear the cart.

## 3. Domain-Driven Design (DDD)
The **Ordering** service is the most complex and uses DDD patterns:
- **Aggregates**: Order is the root. OrderItem cannot exist without it.
- **Value Objects**: Address (Street, City, Zip) has no identity.
- **Domain Events**: OrderStartedDomainEvent triggers internal validation.

## 4. Security Architecture
- **Identity Provider**: Centralized login (STS).
- **Tokens**: JWT Access Tokens + Refresh Tokens.
- **Scopes**: asket.read, order.write.

---

## Review & Practice

### Deep Dive Questions
1. **Why separate the Basket DB from the Ordering DB?**
   - *Answer*: Baskets are ephemeral and high-volume. Orders are permanent and transactional. Using Redis for baskets avoids thrashing the SQL disk with temporary data.

2. **How do we handle distributed transactions?**
   - *Answer*: We don't use 2PC (Two-Phase Commit). We use the **Saga Pattern** (Choreography). If the Catalog fails to reserve stock, it publishes a StockReservationFailed event, and the Ordering service listens to cancel the order (Compensating Transaction).

### Interview Preparation
1. **System Design: Scalability**
   - *Scenario*: "Black Friday traffic is spiking. The Catalog service is slow."
   - *Response*:
     - **Short term**: Increase replica count (HPA) for Catalog API.
     - **Medium term**: Implement Read-Through Caching (Redis) for product details.
     - **Long term**: Use a CDN for static assets (images).


## 💻 Coding Drills
[Start Chapter 57 Coding Drills](../../coding-drills/ch57-coding-drills.md)
