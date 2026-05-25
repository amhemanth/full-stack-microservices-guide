# Exercise 31.07: Performance Tuning

##  Goal
Optimize the Query side. Since it's separate, we can use raw SQL (Dapper) instead of EF Core.

##  Instructions

### 1. Install Dapper
`ash
dotnet add package Dapper
`

### 2. Implement Query Handler
`csharp
public async Task<ProductDto> Handle(GetProductByIdQuery request, ...)
{
    using var conn = new SqlConnection(_connectionString);
    return await conn.QuerySingleAsync<ProductDto>(
        "SELECT Id, Name FROM Products WHERE Id = @Id", 
        new { request.Id });
}
`

##  Verification
- Compare performance. Dapper is usually faster than EF Core for read-only queries.
