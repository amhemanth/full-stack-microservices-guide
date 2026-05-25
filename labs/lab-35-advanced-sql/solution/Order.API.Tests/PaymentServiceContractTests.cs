using System.Net;
using Newtonsoft.Json;
using PactNet;
using Xunit;

namespace Order.API.Tests;

public class PaymentServiceContractTests
{
    private readonly IPactBuilderV4 _pactBuilder;

    public PaymentServiceContractTests()
    {
        // Define the Pact between Order API (Consumer) and Payment API (Provider)
        var pact = Pact.V4("OrderAPI", "PaymentAPI", new PactConfig
        {
            PactDir = "../../../pacts"
        });

        _pactBuilder = pact.WithHttpInteractions();
    }

    [Fact]
    public async Task ProcessPayment_WhenAmountIsValid_ReturnsSuccess()
    {
        // 1. Define the expected interaction
        _pactBuilder
            .UponReceiving("A valid payment request")
                .Given("Payment service is up")
                .WithRequest(HttpMethod.Post, "/api/payment/process")
                .WithJsonBody(new { OrderId = 1, Amount = 100 })
            .WillRespond()
                .WithStatus(HttpStatusCode.OK)
                .WithJsonBody(new { Status = "Approved" });

        // 2. Verify the interaction
        await _pactBuilder.VerifyAsync(async ctx =>
        {
            // Create a client that points to the Mock Server (ctx.Uri)
            var client = new HttpClient { BaseAddress = ctx.Uri };
            
            // Make the call (this mimics what Order.API does)
            var response = await client.PostAsJsonAsync("/api/payment/process", new { OrderId = 1, Amount = 100 });
            
            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        });
    }
}
