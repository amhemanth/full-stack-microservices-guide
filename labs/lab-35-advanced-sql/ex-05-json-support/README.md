# Exercise 35.05: JSON Support

##  Goal
Store and query semi-structured data in SQL Server.

##  Instructions

### 1. Store JSON
Create a table with a generic Attributes column (NVARCHAR MAX).
Insert JSON data: {'Color': 'Red', 'Size': 'L'}.

### 2. Query JSON
Use JSON_VALUE to filter.
`sql
SELECT * FROM Products
WHERE JSON_VALUE(Attributes, '$.Color') = 'Red'
`

### 3. Index JSON
You cannot index the JSON text directly efficiently.
Create a computed column and index that.
`sql
ALTER TABLE Products 
ADD Color AS JSON_VALUE(Attributes, '$.Color');

CREATE INDEX IX_Products_Color ON Products(Color);
`

##  Verification
- Check the execution plan. It should use the index on the computed column instead of scanning the JSON blob.
