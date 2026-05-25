# Exercise 27.05: Configuration Management

##  Goal
Hardcoding URLs like http://catalog.api:8080 is bad practice. We need to externalize configuration so we can change it per environment (Dev, Test, Prod) without recompiling.

##  Instructions

### 1. Add Configuration to appsettings.json
In ShopSmart.Basket.API/appsettings.json, add:

`json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "Services": {
    "CatalogUrl": "http://localhost:5000" 
  }
}
`
*Note: The default value points to localhost for local debugging.*

### 2. Update Program.cs to use Configuration
Modify the HttpClient registration in ShopSmart.Basket.API/Program.cs:

`csharp
var catalogUrl = builder.Configuration["Services:CatalogUrl"];

builder.Services.AddHttpClient("Catalog", client =>
{
    client.BaseAddress = new Uri(catalogUrl);
});
`

### 3. Override in Docker Compose
In docker-compose.yml, we can override this setting using Environment Variables. ASP.NET Core maps __ (double underscore) to JSON hierarchy.

`yaml
  basket.api:
    # ... other settings ...
    environment:
      - ASPNETCORE_ENVIRONMENT=Development
      - ASPNETCORE_HTTP_PORTS=8080
      - Services__CatalogUrl=http://catalog.api:8080
`

### 4. Verify
1.  Run docker-compose up --build.
2.  The Basket service should still work, connecting to catalog.api.
3.  Stop Docker. Run dotnet run locally for Basket. It should try to connect to localhost:5000 (which will fail unless you run Catalog locally too, but the *configuration* is correct).

##  Verification
- The application adapts to its environment (Docker vs Local) via configuration.
