# Exercise 28.01: Typed HTTP Clients

##  Goal
In Lab 27, we used IHttpClientFactory directly. This is okay, but **Typed Clients** are better. They encapsulate the logic and make testing easier.

##  Instructions

### 1. Create the Typed Client
In ShopSmart.Basket.API/Services/CatalogService.cs (refactor existing or create new):

`csharp
public class CatalogService
{
    private readonly HttpClient _client;

    // The HttpClient is injected directly, pre-configured!
    public CatalogService(HttpClient client)
    {
        _client = client;
    }

    public async Task<ProductDto?> GetProductAsync(int id)
    {
        return await _client.GetFromJsonAsync<ProductDto>($"/api/catalog/{id}");
    }
}
`

### 2. Register Typed Client
In Program.cs:

`csharp
builder.Services.AddHttpClient<CatalogService>(client =>
{
    client.BaseAddress = new Uri(builder.Configuration["Services:CatalogUrl"]);
    client.Timeout = TimeSpan.FromSeconds(5); // Good practice
});
`

### 3. Use it
In BasketController.cs, nothing changes! You still inject CatalogService. But now the wiring is cleaner.

##  Verification
- Run the app. It should behave exactly as before, but the code is cleaner.
