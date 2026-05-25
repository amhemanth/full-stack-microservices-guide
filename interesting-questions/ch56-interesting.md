# Chapter 56: Deep Dive Questions

1. **Why Microservices?**
   - *Question*: Why choose a microservices architecture for this project instead of a monolith?
   - *Answer*: To demonstrate independent scaling, technology diversity (SQL/NoSQL mix), and fault isolation, despite the added complexity.

2. **Data Consistency**
   - *Question*: How will we handle distributed transactions (e.g., Order created -> Stock reduced)?
   - *Answer*: We will use Eventual Consistency and the Saga Pattern instead of distributed 2PC transactions.

3. **API Gateway**
   - *Question*: Do we need an API Gateway?
   - *Answer*: Yes, to aggregate requests (BFF pattern) and handle cross-cutting concerns like SSL termination and rate limiting.
