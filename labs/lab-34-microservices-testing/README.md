# Lab 34: Microservices Testing (Contract Testing)

## 🧐 Scenario
In a microservices architecture, `Order.API` depends on `Payment.API`.
If the Payment team changes their API (e.g., renames `Amount` to `Total`), the Order service will break.
**Integration Tests** are slow and require running both services.
**Contract Testing** (using **Pact**) allows us to define a "Contract" (an agreement) between the Consumer (Order) and Provider (Payment).
1.  **Consumer** defines what it expects.
2.  **Pact** generates a contract file (`.json`).
3.  **Provider** verifies it meets that contract.

## 🎯 Goal
By the end of this lab, you will:
1.  Create a **Consumer Contract Test** in `Order.API`.
2.  Use **PactNet** to mock the Payment Service.
3.  Generate a **Pact File**.

## 🏗️ Architecture

```mermaid
graph LR
    Order[Order API Tests] -->|Define Expectations| Pact[Pact Mock Server]
    Pact -->|Generate| Contract[pact.json]
    Contract -.->|Verify| Payment[Payment API]
```

## ⏱️ Estimated Time: 45 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 29 (Saga Pattern).
2.  Create a new **xUnit Test Project** named `Order.API.Tests`.
3.  Add it to the solution.

## 💻 Step 2: Install PactNet
Run the following command in the `Order.API.Tests` folder:

```bash
dotnet add package PactNet
```

## 💻 Step 3: Write the Consumer Test
Create a file `PaymentServiceContractTests.cs`.
We will define that when we send a POST request to `/api/payment/process`, we expect a 200 OK.

```csharp
using System.Net;
using PactNet;
using Xunit;

namespace Order.API.Tests;

public class PaymentServiceContractTests
{
    private readonly IPactBuilderV4 _pactBuilder;

    public PaymentServiceContractTests()
    {
        // Define the Pact: Consumer (Order) -> Provider (Payment)
        var pact = Pact.V4("OrderAPI", "PaymentAPI", new PactConfig
        {
            PactDir = "../../../pacts" // Where to save the json file
        });

        _pactBuilder = pact.WithHttpInteractions();
    }

    [Fact]
    public async Task ProcessPayment_WhenAmountIsValid_ReturnsSuccess()
    {
        // 1. Define the Expectation (The Contract)
        _pactBuilder
            .UponReceiving("A valid payment request")
                .Given("Payment service is up")
                .WithRequest(HttpMethod.Post, "/api/payment/process")
                .WithJsonBody(new { OrderId = 1, Amount = 100 })
            .WillRespond()
                .WithStatus(HttpStatusCode.OK)
                .WithJsonBody(new { Status = "Approved" });

        // 2. Verify the Interaction
        await _pactBuilder.VerifyAsync(async ctx =>
        {
            // ctx.Uri is the address of the Mock Server started by Pact
            var client = new HttpClient { BaseAddress = ctx.Uri };
            
            // Make the actual call (In a real app, you'd use your actual Service Client class)
            var response = await client.PostAsJsonAsync("/api/payment/process", new { OrderId = 1, Amount = 100 });
            
            // Assert
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        });
    }
}
```

## ✅ Verification
1.  Run the test:
    ```bash
    dotnet test
    ```
2.  **Check the Output:**
    *   Navigate to `labs/lab-34-microservices-testing/solution/pacts`.
    *   You should see a file named `OrderAPI-PaymentAPI.json`.
    *   Open it. This is the **Contract**!

    ```json
    {
      "consumer": { "name": "OrderAPI" },
      "provider": { "name": "PaymentAPI" },
      "interactions": [ ... ]
    }
    ```

---

## 🏁 Conclusion
You have created a **Consumer-Driven Contract**.
*   **Independence:** You tested the Order API's logic without running the real Payment API.
*   **Safety:** If you change your code to send `Total` instead of `Amount`, this test will fail (or the contract will change, alerting the Payment team).
*   **Next:** In Part 5, we will dive into **Data & Messaging** (Advanced SQL, Redis, Kafka).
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

