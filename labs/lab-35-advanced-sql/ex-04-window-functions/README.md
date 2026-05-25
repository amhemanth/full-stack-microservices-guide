# Exercise 35.04: Window Functions

##  Goal
Perform advanced analytics directly in SQL (Running Totals, Rankings).

##  Instructions

### 1. Rank Customers
Rank customers by total spending.
`sql
SELECT 
    Name, 
    TotalSpent,
    RANK() OVER (ORDER BY TotalSpent DESC) as Rank
FROM CustomerStats
`

### 2. Running Total
Calculate cumulative sales day by day.
`sql
SELECT 
    OrderDate, 
    TotalAmount,
    SUM(TotalAmount) OVER (ORDER BY OrderDate) as RunningTotal
FROM Orders
`

### 3. Partitioning
Calculate average order value *per customer* alongside individual orders.
`sql
SELECT 
    OrderId, 
    CustomerId, 
    Total,
    AVG(Total) OVER (PARTITION BY CustomerId) as AvgCustomerOrder
FROM Orders
`

##  Verification
- Run the queries and verify the math manually for a few rows.
