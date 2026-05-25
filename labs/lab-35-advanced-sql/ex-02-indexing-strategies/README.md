# Exercise 35.02: Indexing Strategies

##  Goal
Optimize query performance using Clustered, Non-Clustered, and Covering Indexes.

##  Instructions

### 1. Analyze Execution Plan
Run a query filtering by a non-indexed column (e.g., Email).
Observe the **Table Scan** in the execution plan.

### 2. Create Non-Clustered Index
`sql
CREATE INDEX IX_Customers_Email ON Customers(Email);
`
Run the query again. Observe the **Index Seek**.

### 3. Create Covering Index
If you select Name and Email but filter by Email, the DB has to do a Key Lookup for Name.
Include Name in the index.
`sql
CREATE INDEX IX_Customers_Email_Include_Name 
ON Customers(Email) INCLUDE (Name);
`
Run the query. Observe that Key Lookup is gone.

##  Verification
- Compare the "Estimated Subtree Cost" of the queries before and after indexing.
