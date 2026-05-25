
# Chapter 4: Database Fundamentals - Interview Questions and Answers

---
## Entity Relationship Diagram Example (Primary/Foreign Keys)
```mermaid
erDiagram
	CUSTOMER ||--o{ ORDER : places
	ORDER ||--|{ LINE_ITEM : contains
	CUSTOMER }|..|{ DELIVERY_ADDRESS : uses
	CUSTOMER {
		string name
		int customerId PK
	}
	ORDER {
		int orderId PK
		int customerId FK
	}
	LINE_ITEM {
		int lineItemId PK
		int orderId FK
		string productCode
		int quantity
	}
```
---
## ACID Properties Flowchart
```mermaid
flowchart TD
	A[Start Transaction] --> B[Atomicity]
	B --> C[Consistency]
	C --> D[Isolation]
	D --> E[Durability]
	E --> F[Commit or Rollback]
```

### 1. What is a relational database and how does it differ from a NoSQL database?
**Answer:**
A relational database stores data in tables with rows and columns, using structured schemas and relationships. NoSQL databases use flexible schemas and can store data as documents, key-value pairs, graphs, or wide-columns.
**Explanation:**
Relational databases (e.g., MySQL, PostgreSQL) use SQL and enforce data integrity through relationships. NoSQL databases (e.g., MongoDB, Redis) are better for unstructured or rapidly changing data and scale horizontally.

### 2. Explain the concept of normalization. Why is it important?
**Answer:**
Normalization organizes data to reduce redundancy and improve integrity by dividing tables and defining relationships.
**Explanation:**
It prevents duplicate data, ensures consistency, and makes updates easier. Normal forms (1NF, 2NF, 3NF, etc.) guide the process.

### 3. What are primary keys and foreign keys?
**Answer:**
A primary key uniquely identifies each row in a table. A foreign key links rows in one table to rows in another, enforcing referential integrity.
**Explanation:**
Primary keys must be unique and not null. Foreign keys reference primary keys in other tables, enabling relationships between tables.

### 4. Describe ACID properties in the context of databases.
**Answer:**
ACID stands for Atomicity, Consistency, Isolation, Durability—properties that guarantee reliable transactions.
**Explanation:**
Atomicity: All steps succeed or none do. Consistency: Transactions bring the database from one valid state to another. Isolation: Concurrent transactions don’t interfere. Durability: Once committed, changes persist even after failures.

### 5. How do indexes improve database performance?
**Answer:**
Indexes speed up data retrieval by allowing the database to find rows faster, similar to a book’s index.
**Explanation:**
Indexes are data structures (e.g., B-trees) that reduce the need to scan entire tables, improving query speed but adding overhead for writes.

### 6. What is a transaction and how is it managed in SQL?
**Answer:**
A transaction is a sequence of operations performed as a single logical unit. Managed using BEGIN, COMMIT, and ROLLBACK statements.
**Explanation:**
Transactions ensure data integrity. If all operations succeed, COMMIT saves changes; if any fail, ROLLBACK undoes them.

### 7. Explain the difference between INNER JOIN and OUTER JOIN.
**Answer:**
INNER JOIN returns rows with matching values in both tables. OUTER JOIN returns all rows from one table and matched rows from the other (LEFT, RIGHT, FULL).
**Explanation:**
Use INNER JOIN for strict matches, OUTER JOIN to include unmatched rows from one or both tables.

### 8. What are common database security practices?
**Answer:**
Use strong authentication, least privilege access, encryption, regular backups, and auditing.
**Explanation:**
Limit user permissions, encrypt sensitive data, keep software updated, and monitor for suspicious activity.

### 9. How do you perform a backup and restore operation in a database?
**Answer:**
Use database tools or commands to export data (backup) and import it (restore).
**Explanation:**
For example, `mysqldump` for MySQL, `pg_dump` for PostgreSQL. Restoring uses corresponding import commands or tools.

### 10. What is the role of an ORM (Object-Relational Mapper)?
**Answer:**
An ORM maps database tables to programming language objects, simplifying database access and manipulation.
**Explanation:**
ORMs (e.g., Entity Framework, Hibernate) allow developers to work with data as objects, reducing boilerplate SQL and improving productivity.