# Interviews – Chapter 4: REST API Principles – Contracts, Idempotency, and Governance
# Chapter 5: REST API Principles - Interview Questions and Answers

---
## RESTful Resource URI Structure Diagram
```mermaid
flowchart LR
	A["/Client/"] --> B["/API Gateway/"]
	B --> C["/users/"]
	C --> D["/users/{id}/orders/"]
```
---
## HTTP Request/Response Lifecycle Flowchart
```mermaid
flowchart TD
	A[Client Request] --> B[API Endpoint]
	B --> C[Authentication]
	C --> D[Business Logic]
	D --> E[Database]
	E --> F[Response]
```

### 1. What is REST and what are its core principles?
**Answer:**
REST (Representational State Transfer) is an architectural style for designing networked applications using stateless communication and standard HTTP methods.
**Explanation:**
Core principles: statelessness, client-server separation, cacheability, uniform interface, layered system, and resource-based URIs.

### 2. Explain the difference between REST and SOAP.
**Answer:**
REST uses HTTP and is lightweight, stateless, and resource-oriented. SOAP is a protocol using XML, with strict standards and built-in error handling.
**Explanation:**
REST is simpler and better for web APIs; SOAP is more complex, suited for enterprise scenarios needing strict contracts and security.

### 3. What are HTTP methods and how are they used in REST APIs?
**Answer:**
HTTP methods (GET, POST, PUT, PATCH, DELETE) define actions on resources.
**Explanation:**
GET retrieves data, POST creates, PUT updates/replaces, PATCH partially updates, DELETE removes resources.

### 4. What is statelessness in REST?
**Answer:**
Each request from client to server must contain all information needed to process it; server does not store client context.
**Explanation:**
Statelessness improves scalability and reliability, as each request is independent.

### 5. How do you handle authentication and authorization in REST APIs?
**Answer:**
Use tokens (JWT, OAuth), API keys, or HTTP basic auth for authentication; enforce authorization with roles and permissions.
**Explanation:**
Authentication verifies identity; authorization controls access to resources. Use HTTPS to secure credentials.

### 6. What is the purpose of status codes in HTTP responses?
**Answer:**
Status codes indicate the result of an HTTP request (e.g., 200 OK, 404 Not Found, 500 Internal Server Error).
**Explanation:**
They help clients understand success, failure, or errors and take appropriate action.

### 7. How do you design a resource URI in a RESTful API?
**Answer:**
Use nouns for resources, avoid verbs, and follow hierarchical structure (e.g., `/users/123/orders`).
**Explanation:**
URIs should be predictable, readable, and reflect resource relationships.

### 8. What is HATEOAS and why is it important?
**Answer:**
HATEOAS (Hypermedia as the Engine of Application State) means responses include links to related actions/resources.
**Explanation:**
It enables dynamic navigation and discoverability, making APIs more flexible and self-describing.

### 9. How do you version a REST API?
**Answer:**
Use URI versioning (`/v1/resource`), request headers, or query parameters.
**Explanation:**
Versioning allows changes without breaking existing clients. URI versioning is most common.

### 10. What are common security concerns for REST APIs?
**Answer:**
Authentication, authorization, input validation, rate limiting, and HTTPS.
**Explanation:**
Prevent injection attacks, enforce access controls, use secure transport, and monitor for abuse.
