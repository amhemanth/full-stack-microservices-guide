# Chapter 35: Advanced Sql - Coding Drills

## 🏋️ Drill 1: Advanced SQL

**Task:** Write a SQL command to create a Non-Clustered Index on the `Email` column of the `Users` table.



**Solution:**


```sql
CREATE NONCLUSTERED INDEX IX_Users_Email ON Users(Email);
```


## 🏋️ Drill 2: CTE

**Task:** Write a Common Table Expression (CTE) to select numbers 1 to 10.



**Solution:**


```sql
WITH Numbers AS (
  SELECT 1 AS N
  UNION ALL
  SELECT N + 1 FROM Numbers WHERE N < 10
)
SELECT * FROM Numbers;
```

