# Lab 04: REST API Design

## 🧐 Scenario
Designing robust APIs involves more than just returning JSON. This lab suite covers verbs, versioning, hypermedia, and advanced patterns like idempotency.

## 🎯 Exercises

### 🟢 Basic
*   **[Exercise 04.01: Designing Resources](./ex-01-designing-resources/README.md)** - Define URIs and Verbs for a Bookstore API.
*   **[Exercise 04.02: Status Codes](./ex-02-status-codes/README.md)** - Implement correct HTTP responses for success and error scenarios.

### 🟡 Intermediate
*   **[Exercise 04.03: Content Negotiation](./ex-03-content-negotiation/README.md)** - Configure the API to support both `application/json` and `application/xml`.
*   **[Exercise 04.04: Pagination & Filtering](./ex-04-pagination-filtering/README.md)** - Implement efficient data retrieval for large collections.

### 🟠 Advanced
*   **[Exercise 04.05: HATEOAS](./ex-05-hateoas/README.md)** - Enrich responses with hypermedia links for discoverability.
*   **[Exercise 04.06: Versioning Strategy](./ex-06-versioning-strategy/README.md)** - Implement and compare URL-based vs. Header-based versioning.

### 🔴 Expert
*   **[Exercise 04.07: Idempotency Implementation](./ex-07-idempotency-implementation/README.md)** - Implement an `Idempotency-Key` header handling middleware.
*   **[Exercise 04.08: Rate Limiting](./ex-08-rate-limiting/README.md)** - Protect your API using a Token Bucket algorithm or fixed window counter.

---

## 🛠️ Prerequisites
*   .NET 8 SDK
*   VS Code
*   Postman or curl
