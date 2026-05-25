using Dapper;
using Microsoft.Data.Sqlite;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Setup Database
using (var connection = new SqliteConnection("Data Source=reporting.db"))
{
    connection.Open();
    connection.Execute("CREATE TABLE IF NOT EXISTS Sales (Id INTEGER PRIMARY KEY, ProductId INT, Amount DECIMAL, Date TEXT)");
    // Seed data
    if (connection.ExecuteScalar<int>("SELECT COUNT(*) FROM Sales") == 0)
    {
        connection.Execute("INSERT INTO Sales (ProductId, Amount, Date) VALUES (1, 100, '2023-01-01')");
        connection.Execute("INSERT INTO Sales (ProductId, Amount, Date) VALUES (1, 150, '2023-01-02')");
        connection.Execute("INSERT INTO Sales (ProductId, Amount, Date) VALUES (2, 200, '2023-01-01')");
    }
}

// Endpoint: Get Sales Report using Dapper (Raw SQL)
app.MapGet("/api/reports/sales", async () =>
{
    using var connection = new SqliteConnection("Data Source=reporting.db");
    
    // Complex Query: Total Sales per Product
    var sql = @"
        SELECT 
            ProductId, 
            SUM(Amount) as TotalSales, 
            COUNT(*) as TransactionCount 
        FROM Sales 
        GROUP BY ProductId
        ORDER BY TotalSales DESC";
        
    var report = await connection.QueryAsync(sql);
    return Results.Ok(report);
});

app.Run();
