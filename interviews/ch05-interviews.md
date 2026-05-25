# Interviews – Chapter 5: SQL Foundations – Query Performance & Transaction Safety
# Chapter 6: SQL Foundations - Interview Questions and Answers

---
## SQL JOIN Types (Venn Diagram)
```mermaid
flowchart LR
	A[Table A] ---|INNER JOIN| B[Table B]
	A -.->|LEFT JOIN| B
	B -.->|RIGHT JOIN| A
	A ---|FULL OUTER JOIN| B
```
---
## SQL Transaction Lifecycle Flowchart
```mermaid
flowchart TD
	A[Begin Transaction] --> B[Execute SQL Statements]
	B --> C{Success?}
	C -- Yes --> D[Commit]
	C -- No --> E[Rollback]
```

### 1. What is SQL and what are its main uses?
**Answer:**  
SQL (Structured Query Language) is a standard language for managing and manipulating relational databases.  
**Explanation:**  
SQL is used to create, read, update, and delete data (CRUD operations) in databases. It allows users to define database schemas, query data, update records, and manage access permissions.

### 2. Explain the difference between DDL and DML statements.
**Answer:**  
DDL (Data Definition Language) statements define and modify database structure (e.g., CREATE, ALTER, DROP).  
DML (Data Manipulation Language) statements manage data within tables (e.g., SELECT, INSERT, UPDATE, DELETE).  
**Explanation:**  
DDL changes the schema, while DML changes the data. For example, `CREATE TABLE` is DDL, while `INSERT INTO` is DML.

### 3. How do you write a SELECT query to fetch specific columns?
**Answer:**  
`SELECT column1, column2 FROM table_name;`  
**Explanation:**  
Specify the columns you want after `SELECT` and the table after `FROM`. Example: `SELECT name, age FROM users;`

### 4. What is a JOIN and what types of JOINs are available in SQL?
**Answer:**  
A JOIN combines rows from two or more tables based on a related column.  
**Types:** INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL OUTER JOIN, CROSS JOIN.  
**Explanation:**  
- INNER JOIN: Returns matching rows from both tables.  
- LEFT JOIN: All rows from the left table, matched rows from the right.  
- RIGHT JOIN: All rows from the right table, matched rows from the left.  
- FULL OUTER JOIN: All rows from both tables, matched where possible.  
- CROSS JOIN: Cartesian product of both tables.

### 5. How do you use GROUP BY and HAVING clauses?
**Answer:**  
`GROUP BY` groups rows sharing a value; `HAVING` filters groups.  
**Explanation:**  
Example:  
```sql
SELECT department, COUNT(*) FROM employees GROUP BY department HAVING COUNT(*) > 5;
```
This counts employees per department, showing only departments with more than 5 employees.

### 6. What is a subquery and when would you use one?
**Answer:**  
A subquery is a query nested inside another query.  
**Explanation:**  
Used to filter results, calculate values, or check existence. Example:  
```sql
SELECT name FROM users WHERE id IN (SELECT user_id FROM orders WHERE amount > 100);
```
Finds users who placed orders over $100.

### 7. How do you create and use indexes in SQL?
**Answer:**  
Create: `CREATE INDEX idx_name ON table(column);`  
Use: Indexes speed up queries on indexed columns.  
**Explanation:**  
Indexes are data structures that improve search performance. They are used automatically by the database when querying indexed columns.

### 8. What is a stored procedure?
**Answer:**  
A stored procedure is a set of SQL statements stored in the database, executed as a unit.  
**Explanation:**  
Stored procedures encapsulate logic, can accept parameters, and improve security and performance by reducing network traffic.

### 9. How do you handle transactions in SQL?
**Answer:**  
Use `BEGIN`, `COMMIT`, and `ROLLBACK` statements.  
**Explanation:**  
Transactions group multiple operations into a single unit. If all succeed, `COMMIT` saves changes; if any fail, `ROLLBACK` undoes them, ensuring data integrity.

### 10. What are common SQL optimization techniques?
**Answer:**  
- Use indexes on frequently queried columns  
- Avoid SELECT * (fetch only needed columns)  
- Write efficient JOINs  
- Use proper data types  
- Analyze and optimize queries with EXPLAIN plans  
**Explanation:**  
Optimization reduces query time and resource usage. Indexes, query rewriting, and analyzing execution plans are key strategies.
