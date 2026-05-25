# Lab 32: Resilience Patterns (Polly)

## 🧐 Scenario
In Lab 28, we connected `Basket.API` to `Catalog.API`.
If `Catalog.API` is down or slow, `Basket.API` fails immediately.
In a distributed system, failures are inevitable. We need to handle them gracefully using:
*   **Retries**: Try again if it's a transient error.
*   **Circuit Breaker**: Stop trying if the service is definitely down (to prevent overloading it).
*   **Timeouts**: Don't wait forever.

We will use the **Microsoft.Extensions.Http.Resilience** library (built on Polly) to add these patterns with one line of code.

## 🎯 Goal
By the end of this lab, you will:
1.  Install the **Resilience** library.
2.  Apply the **Standard Resilience Handler** to your HttpClient.
3.  Observe **Retries** in action.

## 🏗️ Architecture

```mermaid
graph LR
    Basket[Basket API] -->|HTTP Request| Resilience[Resilience Pipeline]
    Resilience -->|Attempt 1 (Fail)| Catalog[Catalog API]
    Resilience -->|Wait...| Resilience
    Resilience -->|Attempt 2 (Success)| Catalog
```

## ⏱️ Estimated Time: 30 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 28 (Service Communication).
    *   *Note: We are using the synchronous lab as a base because it's easier to see HTTP failures.*

## 💻 Step 2: Install Resilience Package
Run the following command in the `Basket.API` folder:

```bash
dotnet add package Microsoft.Extensions.Http.Resilience
```

## 💻 Step 3: Configure Resilience
Open `Basket.API/Program.cs`.
Find where you registered the HttpClient.

1.  Chain the `.AddStandardResilienceHandler()` method:

    ```csharp
    builder.Services.AddHttpClient("Catalog", client =>
    {
        client.BaseAddress = new Uri("http://localhost:5000");
    })
    .AddStandardResilienceHandler(); // <--- This adds Retry, Circuit Breaker, Timeout, etc.
    ```

    *That's it! This default configuration includes:*
    *   **Rate Limiter**
    *   **Total Request Timeout**
    *   **Retry** (3 attempts, exponential backoff)
    *   **Circuit Breaker** (breaks after too many failures)
    *   **Attempt Timeout**

## 💻 Step 4: Customizing (Optional)
If you want to tweak the settings, you can configure the options:

```csharp
.AddStandardResilienceHandler(options => 
{
    options.Retry.MaxRetryAttempts = 5;
    options.Retry.Delay = TimeSpan.FromSeconds(1);
});
```

## ✅ Verification
1.  Run **Basket.API** (Port 5001).
2.  **Stop** `Catalog.API` (if it's running).
3.  Make a request to Basket:
    *   `POST http://localhost:5001/api/basket/user1?productId=1`
4.  **Observe the Logs:**
    *   You should see warnings like `Execution attempt 1 failed... Retrying...`
    *   It will wait and try again before finally returning a 503.
5.  **Start** `Catalog.API`.
6.  Make the request again. It should succeed immediately.

---

## 🏁 Conclusion
You have made your service **Resilient**.
*   **Transient Faults:** Handled automatically by Retry.
*   **Persistent Faults:** Handled by Circuit Breaker (preventing resource exhaustion).
*   **Next:** In Lab 33, we will introduce an **API Gateway** (YARP) to sit in front of all our services.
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

