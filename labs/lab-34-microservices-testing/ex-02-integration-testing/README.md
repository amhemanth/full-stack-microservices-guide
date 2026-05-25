# Exercise 34.02: Integration Testing with Testcontainers

##  Goal
Test with REAL dependencies (Postgres, RabbitMQ) spun up in Docker containers.

##  Instructions

### 1. Install
`ash
dotnet add package Testcontainers.PostgreSql
dotnet add package Testcontainers.RabbitMq
`

### 2. Setup Fixture
`csharp
public class IntegrationTestFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _dbContainer = new PostgreSqlBuilder().Build();

    public async Task InitializeAsync()
    {
        await _dbContainer.StartAsync();
        // Update connection string in app config
    }
}
`

### 3. Test
Run the actual EF Core command against the containerized DB.

##  Verification
- Run tests.
- Docker containers should spin up and down automatically.
