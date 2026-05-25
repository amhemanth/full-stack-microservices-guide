# Exercise 38.05: Polyglot Persistence

##  Goal
Use the right tool for the job. SQL for relational data, NoSQL for documents.

##  Instructions

### 1. Architecture
- **SQL Server:** Users, Orders, Payments (Structured, ACID).
- **Cosmos DB / MongoDB:** Product Catalog (Flexible Schema, JSON).

### 2. Implementation
Inject both DbContext (SQL) and IMongoCollection (NoSQL) into your service.

### 3. Sync
When a Product is updated in NoSQL, publish an event.
The SQL service consumes it to update any relational references (like Product Name in Order History).

##  Verification
- Store a product with dynamic attributes in Mongo.
- Store an order in SQL.
