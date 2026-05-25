-- 1. Window Function: Rank products by price within category
SELECT 
    Name, 
    Category, 
    Price,
    RANK() OVER (PARTITION BY Category ORDER BY Price DESC) as PriceRank
FROM Products;

-- 2. CTE (Common Table Expression): High value orders
WITH HighValueOrders AS (
    SELECT Id, TotalAmount 
    FROM Orders 
    WHERE TotalAmount > 1000
)
SELECT * FROM HighValueOrders;

-- 3. JSON Query (SQL Server specific, but concept applies)
SELECT 
    Id, 
    JSON_VALUE(Data, '$.CustomerName') as Customer
FROM AuditLogs;
