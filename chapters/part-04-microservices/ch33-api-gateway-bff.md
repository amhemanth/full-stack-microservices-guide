# Chapter 33: API Gateway & BFF

> **"A gateway is the front door to your microservices architecture."**

In this chapter, we explore how to expose your microservices to the outside world securely and efficiently using API Gateways and the Backend for Frontend (BFF) pattern. We will dive deep into YARP (Yet Another Reverse Proxy), the standard for .NET microservices.

---

##  Chapter Overview

| Section | Description |
| :--- | :--- |
| **33.1 The Need for Gateways** | Why direct client-to-service communication is problematic. |
| **33.2 API Gateway Pattern** | Centralized entry point for all clients. |
| **33.3 BFF Pattern** | Tailoring APIs for specific client types (Web, Mobile). |
| **33.4 YARP Deep Dive** | Configuration, Transforms, and Custom Middleware. |
| **33.5 Cross-Cutting Concerns** | Authentication, Rate Limiting, Caching, and CORS. |

---

## 33.1 The Need for Gateways

### The Problem: Direct Client-to-Microservice Communication
Imagine a mobile app that needs to display a product page. It needs data from:
1.  **Catalog Service** (Product details)
2.  **Pricing Service** (Current price and discounts)
3.  **Inventory Service** (Stock status)
4.  **Review Service** (User ratings)

If the client calls these directly:
- **Complexity:** The client must know 4 different URLs.
- **Security:** All 4 services must handle public authentication and SSL.
- **Latency:** The mobile device makes 4 separate network requests (Chattiness).
- **Coupling:** If you merge Pricing into Catalog, the mobile app breaks.

### The Solution: An Intermediary
An API Gateway acts as a reverse proxy, routing requests from clients to services. The client makes ONE call to the Gateway, which handles the rest.

---

## 33.2 API Gateway Pattern

### Core Responsibilities
1.  **Routing:** Directing GET /products to the Catalog Service.
2.  **Aggregation:** Combining data from multiple services into one response (reducing chattiness).
3.  **Offloading:** Handling SSL termination, authentication, logging, and caching centrally.
4.  **Protocol Translation:** Converting HTTP/JSON (Public) to gRPC (Internal).

### Architecture Diagram
`mermaid
graph LR
    Client[Mobile/Web Client] -->|HTTPS| Gateway[API Gateway]
    Gateway -->|HTTP| Auth[Identity Service]
    Gateway -->|gRPC| Catalog[Catalog Service]
    Gateway -->|gRPC| Order[Order Service]
    Gateway -->|gRPC| Inventory[Inventory Service]
`

---

## 33.3 Backend for Frontend (BFF) Pattern

### Concept
A single "One Size Fits All" Gateway can become a bottleneck and a monolith. The Mobile team needs small payloads; the Web team needs rich data.
**BFF** suggests creating specific gateways for different client types.

- **Web BFF:** Optimized for browser capabilities, cookie-based auth.
- **Mobile BFF:** Optimized for bandwidth, token-based auth, smaller payloads.
- **Public API BFF:** Strict rate limiting, versioning, and documentation.

### Benefits
- **Decoupling:** Changes in mobile UI don't affect the web client.
- **Optimization:** Fetch only what is needed for that specific UI.
- **Autonomy:** The Mobile team can own the Mobile BFF.

---

## 33.4 YARP (Yet Another Reverse Proxy)

YARP is a high-performance reverse proxy library for .NET, built by Microsoft. It's highly customizable and integrates perfectly with ASP.NET Core.

### Basic Configuration
YARP uses Routes (incoming requests) and Clusters (destinations).

`json
"ReverseProxy": {
  "Routes": {
    "catalog-route": {
      "ClusterId": "catalog-cluster",
      "Match": {
        "Path": "/api/catalog/{**catch-all}"
      },
      "Transforms": [
        { "PathRemovePrefix": "/api/catalog" } 
      ]
    }
  },
  "Clusters": {
    "catalog-cluster": {
      "Destinations": {
        "destination1": {
          "Address": "http://catalog-service:8080/"
        }
      }
    }
  }
}
`

### Request Transforms
You can modify the request before it reaches the downstream service.
- **Add Headers:** X-Correlation-ID
- **Rewrite Path:** /api/v1/products -> /products
- **Query Parameters:** Add default filters.

### Custom Middleware
Since YARP is just middleware, you can inject your own logic *before* or *after* the proxying happens.
`csharp
app.MapReverseProxy(proxyPipeline => {
    proxyPipeline.Use(async (context, next) => {
        // Custom logic before forwarding
        await next();
    });
});
`

---

## 33.5 Cross-Cutting Concerns

### Authentication & Authorization
**Gateway Offloading:**
1.  Gateway validates the JWT Token.
2.  Gateway extracts Claims (User ID, Role).
3.  Gateway passes User ID as a Header (X-User-Id) to downstream services.
4.  Downstream services trust the Gateway (mTLS or private network).

### Rate Limiting
Protect your services from DDoS or abusive users.
`csharp
builder.Services.AddRateLimiter(options => {
    options.AddFixedWindowLimiter("fixed", opt => {
        opt.Window = TimeSpan.FromSeconds(10);
        opt.PermitLimit = 5;
    });
});
`

### Response Caching
Cache common responses (like Product Categories) at the Gateway to reduce load on the database.

---

##  Hands-On Practice

### Lab 33: API Gateway with YARP
**Location:** labs/lab-33-api-gateway-bff/  
**Time:** 4-5 hours | **Difficulty:**  Advanced

This lab focuses on implementing an API Gateway using YARP to route traffic to your microservices.

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [YARP Setup](../../labs/lab-33-api-gateway-bff/ex-01-yarp-setup/README.md) | Configure a basic YARP reverse proxy. |
| **Ex 02** | [Routing Rules](../../labs/lab-33-api-gateway-bff/ex-02-routing-rules/README.md) | Define complex routing rules and transforms. |
| **Ex 03** | [Authentication](../../labs/lab-33-api-gateway-bff/ex-03-authentication/README.md) | Implement centralized authentication at the gateway. |
| **Ex 04** | [Rate Limiting](../../labs/lab-33-api-gateway-bff/ex-04-rate-limiting/README.md) | Protect your services with rate limiting policies. |
| **Ex 05** | [BFF Implementation](../../labs/lab-33-api-gateway-bff/ex-05-bff-implementation/README.md) | Create a specific BFF for a web client. |
| **Ex 06** | [Response Aggregation](../../labs/lab-33-api-gateway-bff/ex-06-response-aggregation/README.md) | Aggregate data from multiple services. |
| **Ex 07** | [Load Balancing](../../labs/lab-33-api-gateway-bff/ex-07-load-balancing/README.md) | Configure load balancing strategies. |
| **Ex 08** | [Gateway Monitoring](../../labs/lab-33-api-gateway-bff/ex-08-gateway-monitoring/README.md) | Monitor gateway performance and health. |

**Prerequisites:**
- Lab 32 (Resilience) completed

**Learning Outcomes:**
- Proficiency with YARP
- Understanding of API Gateway patterns
- Ability to secure microservices at the edge

---

##  Next Steps

Now that your services are exposed, you need to ensure they work correctly. In **Chapter 34: Microservices Testing**, you'll learn strategies for testing distributed systems.

---

## Key Takeaways
- **Gateways** simplify client interactions and improve security.
- **BFF** optimizes for specific client needs, preventing "God Object" gateways.
- **YARP** is the preferred tool for building gateways in .NET due to its performance and extensibility.
- **Security** (Auth, Rate Limiting) should be enforced at the Gateway.

---

##  Interesting Questions
[Read Chapter 33 Interesting Questions](../../interesting-questions/ch33-interesting.md)

##  Interview Prep
[Read Chapter 33 Interview Questions](../../interviews/ch33-interviews.md)


## 💻 Coding Drills
[Start Chapter 33 Coding Drills](../../coding-drills/ch33-coding-drills.md)
