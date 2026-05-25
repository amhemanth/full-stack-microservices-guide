# Chapter 05: Sql Foundations - Coding Drills

## 🏋️ Drill 1: SQL Joins

**Task:** Write a SQL query to get all Orders and their Customer names, including Orders that have no Customer (Left Join).



**Solution:**


```sql
SELECT o.OrderId, c.Name 
FROM Orders o 
LEFT JOIN Customers c ON o.CustomerId = c.Id;
```


## 🏋️ Drill 2: Aggregation

**Task:** Write a query to count the number of users per Country.



**Solution:**


```sql
SELECT Country, COUNT(*) as UserCount 
FROM Users 
GROUP BY Country;
```

