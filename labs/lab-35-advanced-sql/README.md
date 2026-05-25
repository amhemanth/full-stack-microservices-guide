# Lab 35: Advanced SQL & Dapper

## 🧐 Scenario
Entity Framework Core is great for CRUD (Create, Read, Update, Delete) and domain logic.
However, for **Complex Reporting** or **High-Performance Reads**, EF Core can generate inefficient SQL or load too much data into memory.
Sometimes, you just need to write raw SQL.
We will create a `Reporting.API` that uses **Dapper** (a micro-ORM) to execute raw SQL queries for analytics.

## 🎯 Goal
By the end of this lab, you will:
1.  Create a **Reporting Service**.
2.  Install **Dapper**.
3.  Write **Raw SQL** queries (Aggregations, Group By).
4.  Execute them efficiently.

## 🏗️ Architecture

```mermaid
graph LR
    Client -->|GET /reports| Reporting[Reporting API]
    Reporting -->|Raw SQL| DB[(Database)]
    
    subgraph "Why Dapper?"
    EF[EF Core] -->|Overhead| DB
    Dapper -->|Direct/Fast| DB
    end
```

## ⏱️ Estimated Time: 45 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 34.
2.  Create a new **Web API** project named `Reporting.API`.
3.  Add it to the solution.

## 💻 Step 2: Install Dapper
Run the following command in the `Reporting.API` folder:

```bash
dotnet add package Dapper
dotnet add package Microsoft.Data.Sqlite
```

## 💻 Step 3: Setup Database (Program.cs)
For this lab, we will use SQLite and seed some data on startup.
Open `Reporting.API/Program.cs`:

```csharp
using Dapper;
using Microsoft.Data.Sqlite;

// ... builder setup ...

// Initialize DB
using (var connection = new SqliteConnection("Data Source=reporting.db"))
{
    connection.Open();
    connection.Execute("CREATE TABLE IF NOT EXISTS Sales (Id INTEGER PRIMARY KEY, ProductId INT, Amount DECIMAL, Date TEXT)");
    
    // Seed if empty
    var count = connection.ExecuteScalar<int>("SELECT COUNT(*) FROM Sales");
    if (count == 0)
    {
        connection.Execute("INSERT INTO Sales (ProductId, Amount, Date) VALUES (1, 100, '2023-01-01')");
        connection.Execute("INSERT INTO Sales (ProductId, Amount, Date) VALUES (1, 150, '2023-01-02')");
        connection.Execute("INSERT INTO Sales (ProductId, Amount, Date) VALUES (2, 200, '2023-01-01')");
    }
}
```

## 💻 Step 4: Write the Report Query
We want a report of **Total Sales per Product**.
Add this endpoint:

```csharp
app.MapGet("/api/reports/sales", async () =>
{
    using var connection = new SqliteConnection("Data Source=reporting.db");
    
    var sql = @"
        SELECT 
            ProductId, 
            SUM(Amount) as TotalSales, 
            COUNT(*) as TransactionCount 
        FROM Sales 
        GROUP BY ProductId
        ORDER BY TotalSales DESC";
        
    // Dapper maps the result to dynamic objects (or you can create a DTO class)
    var report = await connection.QueryAsync(sql);
    
    return Results.Ok(report);
});
```

## 💻 Step 5: Advanced SQL Concepts (Reference)
Review the file `SQL/advanced-queries.sql` in the solution folder.
It contains examples of:
1.  **Window Functions**: `RANK() OVER (PARTITION BY ...)` - Great for "Top N items per category".
2.  **CTEs**: `WITH HighValueOrders AS ...` - Great for readable complex queries.

## ✅ Verification
1.  Run `Reporting.API` (Port 5005).
2.  Call the endpoint:
    *   `GET http://localhost:5005/api/reports/sales`
3.  Result:
    ```json
    [
      { "productId": 1, "totalSales": 250, "transactionCount": 2 },
      { "productId": 2, "totalSales": 200, "transactionCount": 1 }
    ]
    ```

---

## 🏁 Conclusion
You have used **Dapper** for high-performance reads.
*   **Use EF Core** for: Command/Write models, Domain Logic, Complex Object Graphs.
*   **Use Dapper** for: Read models, Reports, Dashboards, Complex SQL.
*   **Next:** In Lab 36, we will speed up our reads even more using **Redis Caching**.
3.  **Step 3:** Use `solution/` if you get stuck.

## Validation
- CLI commands to verify endpoints or behavior
- Expected outputs and status codes

## Troubleshooting
- Common issues and quick fixes
- Links to deeper references if needed

## Related Labs
- lab-YY – related topic
- lab-ZZ – prerequisite or follow-up

