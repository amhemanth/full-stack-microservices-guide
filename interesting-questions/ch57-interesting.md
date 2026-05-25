# Chapter 57: Deep Dive Questions

1. **BFF Pattern**
   - *Question*: What is the Backend for Frontend (BFF) pattern and why use it?
   - *Answer*: It creates a specific API gateway for each client type (Web, Mobile) to optimize data delivery (e.g., smaller payloads for mobile).

2. **Polyglot Persistence**
   - *Question*: Why use Redis for the Basket service instead of SQL?
   - *Answer*: Baskets are temporary, high-write, key-value data. Redis offers superior performance and automatic expiration (TTL) which fits this use case perfectly.
