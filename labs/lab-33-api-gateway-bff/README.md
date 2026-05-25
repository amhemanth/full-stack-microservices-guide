# Lab 33: API Gateway (YARP)

## 🧐 Scenario
Currently, our client (Frontend or Mobile App) needs to know the exact URL of every service:
*   Catalog: `localhost:5000`
*   Basket: `localhost:5001`
*   Order: `localhost:5003`

This is bad because:
1.  **Security**: We expose internal ports.
2.  **Complexity**: The client needs to track many URLs.
3.  **Coupling**: We can't change internal architecture easily.

We will introduce an **API Gateway** using **YARP (Yet Another Reverse Proxy)**.
The client will only talk to `localhost:8080`, and the Gateway will route the traffic.

## 🎯 Goal
By the end of this lab, you will:
1.  Create a new **Gateway API** project.
2.  Configure **YARP** to route traffic.
3.  Test the **Reverse Proxy**.

## 🏗️ Architecture

```mermaid
graph LR
    Client -->|http://localhost:8080/api/products| Gateway[API Gateway]
    Client -->|http://localhost:8080/api/basket| Gateway
    
    Gateway -->|Route| Catalog[Catalog API :5000]
    Gateway -->|Route| Basket[Basket API :5001]
```

## ⏱️ Estimated Time: 30 Minutes

---

## 🚀 Step 1: Setup
1.  Copy the `solution` from Lab 32 (Resilience).
2.  Create a new **Empty Web API** project named `Gateway.API`.
3.  Add it to the solution.

## 💻 Step 2: Install YARP
Run the following command in the `Gateway.API` folder:

```bash
dotnet add package Yarp.ReverseProxy
```

## 💻 Step 3: Configure Routes (appsettings.json)
Open `Gateway.API/appsettings.json`.
We need to define **Routes** (incoming requests) and **Clusters** (destinations).

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ReverseProxy": {
    "Routes": {
      "catalog-route": {
        "ClusterId": "catalog-cluster",
        "Match": {
          "Path": "/api/products/{**catch-all}"
        }
      },
      "basket-route": {
        "ClusterId": "basket-cluster",
        "Match": {
          "Path": "/api/basket/{**catch-all}"
        }
      }
    },
    "Clusters": {
      "catalog-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "http://localhost:5000"
          }
        }
      },
      "basket-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "http://localhost:5001"
          }
        }
      }
    }
  }
}
```

## 💻 Step 4: Enable YARP (Program.cs)
Open `Gateway.API/Program.cs`.

```csharp
var builder = WebApplication.CreateBuilder(args);

// 1. Add YARP Services
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

var app = builder.Build();

// 2. Map the Reverse Proxy
app.MapReverseProxy();

app.Run();
```

## ✅ Verification
1.  Run **Catalog.API** (5000), **Basket.API** (5001), and **Gateway.API** (8080).
2.  **Test Catalog via Gateway:**
    *   `GET http://localhost:8080/api/products`
    *   Result: **200 OK** (Served by Catalog)
3.  **Test Basket via Gateway:**
    *   `POST http://localhost:8080/api/basket/user1?productId=1`
    *   Result: **200 OK** (Served by Basket)

---

## 🏁 Conclusion
You have implemented an **API Gateway**.
*   **Single Entry Point:** Clients only know about port 8080.
*   **Abstraction:** You can move Catalog to a different server/port, update the Gateway config, and the client never knows.
*   **Next:** In Lab 34, we will learn how to **Test** these microservices using Contract Testing.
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

