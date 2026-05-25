# Exercise 28.08: Contract Testing (Pact)

##  Goal
Microservices break easily when one team changes an API and forgets to tell the other. **Contract Testing** (Consumer-Driven Contracts) prevents this. We will use **Pact**.

##  Instructions

### 1. Create Test Project
Create ShopSmart.Basket.Tests. Add PactNet.

### 2. Define the Consumer Test
`csharp
[Fact]
public async Task GetProduct_WhenExists_ReturnsProduct()
{
    var pact = Pact.V3("BasketAPI", "CatalogAPI", new PactConfig());
    
    await pact.UsingNativePactBuilder()
        .Given("Product 1 exists")
        .UponReceiving("A GET request for product 1")
        .WithRequest(HttpMethod.Get, "/api/catalog/1")
        .WillRespond()
        .WithStatus(HttpStatusCode.OK)
        .WithJsonBody(new { id = 1, name = "Laptop", price = 999.99 })
        .VerifyAsync(async ctx =>
        {
            var client = new HttpClient { BaseAddress = ctx.MockServerUri };
            var service = new CatalogService(client);
            var result = await service.GetProductAsync(1);
            Assert.Equal("Laptop", result.Name);
        });
}
`

### 3. Verify the Provider (Catalog)
This generates a pact.json file. You would then run a test in the Catalog project that reads this file and replays the requests against the *real* Catalog API to ensure it complies.

##  Verification
- Run the test. It passes if the *Consumer* code matches the *Contract*.
- The second half (Provider Verification) ensures the *Provider* matches the *Contract*.
