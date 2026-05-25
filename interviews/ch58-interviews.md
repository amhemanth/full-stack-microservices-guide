# Chapter 58: Interview Preparation

1. **Redis Data Structures**
   - *Scenario*: How would you store a shopping cart in Redis?
   - *Key Points*:
     - Use Strings (JSON blob) for simplicity if the whole cart is read/written at once.
     - Use Hashes if you need to modify individual items frequently.
     - Set a TTL (Time To Live) to auto-clear abandoned carts.

2. **Microservice Communication**
   - *Question*: How does the Catalog service know about the Basket service?
   - *Answer*: Ideally, it shouldn't. They should be decoupled. If they must share data, use an Event Bus or API Gateway, never direct service-to-service HTTP calls if possible to avoid tight coupling.
