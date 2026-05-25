# Exercise 35.01: Stored Procedures & Triggers

##  Goal
Move complex logic to the database layer for performance, and use triggers for auditing.

##  Instructions

### 1. Create Stored Procedure
Create a procedure sp_GetCustomerOrders that joins Customers and Orders and filters by date.
`sql
CREATE PROCEDURE sp_GetCustomerOrders
    @CustomerId INT,
    @MinDate DATETIME
AS
BEGIN
    SELECT o.Id, o.Total, c.Name
    FROM Orders o
    JOIN Customers c ON o.CustomerId = c.Id
    WHERE c.Id = @CustomerId AND o.OrderDate >= @MinDate
END
`

### 2. Execute from EF Core
`csharp
var orders = await _context.Orders
    .FromSqlRaw("EXEC sp_GetCustomerOrders @p0, @p1", customerId, date)
    .ToListAsync();
`

### 3. Create Audit Trigger
Create a trigger that logs changes to the Products table.
`sql
CREATE TRIGGER trg_ProductAudit
ON Products
AFTER UPDATE
AS
BEGIN
    INSERT INTO ProductAudit (ProductId, OldPrice, NewPrice, ChangeDate)
    SELECT d.Id, d.Price, i.Price, GETDATE()
    FROM deleted d
    JOIN inserted i ON d.Id = i.Id
END
`

##  Verification
- Update a product price.
- Check the ProductAudit table to see the log entry.
