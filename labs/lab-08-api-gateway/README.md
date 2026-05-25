# Lab 08: API Gateway/BFF Setup (YARP)

**⏱️ Estimated Time:** 90 minutes  
**🎯 Difficulty:** Advanced  
**📚 Chapter:** 4 - Communication & Data Mastery

---

## 🎯 Learning Objectives
By completing this lab, you will:

1. ✅ Understand API Gateway and BFF patterns
2. ✅ Set up YARP (Yet Another Reverse Proxy) for .NET
3. ✅ Configure routing and load balancing
4. ✅ Add JWT authentication and authorization
5. ✅ Implement rate limiting and caching
6. ✅ Test gateway with multiple backend services

---

## 📁 Lab Structure
```
lab-08-api-gateway/
├── README.md (this file)
├── starter/
│   ├── Gateway/ (.NET YARP project template)
│   ├── ProductAPI/ (backend service 1)
│   └── OrderAPI/ (backend service 2)
└── solution/
    ├── Gateway/ (complete YARP config)
    ├── appsettings.json
    └── Program.cs
```

---

## 🛠️ Prerequisites
- .NET 8 SDK installed
- Basic understanding of reverse proxies
- JWT authentication knowledge

---

## 🚀 Steps

### 1. Create YARP Gateway Project
```cmd
dotnet new web -n Gateway
cd Gateway
dotnet add package Yarp.ReverseProxy
```

### 2. Configure YARP in appsettings.json

**appsettings.json:**
```json
{
  "ReverseProxy": {
    "Routes": {
      "product-route": {
        "ClusterId": "product-cluster",
        "Match": {
          "Path": "/api/products/{**catch-all}"
        },
        "Transforms": [
          { "PathPattern": "/products/{**catch-all}" }
        ]
      },
      "order-route": {
        "ClusterId": "order-cluster",
        "Match": {
          "Path": "/api/orders/{**catch-all}"
        },
        "Transforms": [
          { "PathPattern": "/orders/{**catch-all}" }
        ]
      }
    },
    "Clusters": {
      "product-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "http://localhost:5001"
          },
          "destination2": {
            "Address": "http://localhost:5002"
          }
        },
        "LoadBalancingPolicy": "RoundRobin"
      },
      "order-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "http://localhost:5003"
          }
        }
      }
    }
  }
}
```

### 3. Configure YARP in Program.cs

**Program.cs:**
```csharp
var builder = WebApplication.CreateBuilder(args);

// Add YARP
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

// Add authentication
builder.Services.AddAuthentication("Bearer")
    .AddJwtBearer("Bearer", options =>
    {
        options.Authority = "https://your-identity-server";
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false
        };
    });

builder.Services.AddAuthorization();

// Add rate limiting
builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("fixed", opt =>
    {
        opt.PermitLimit = 100;
        opt.Window = TimeSpan.FromMinutes(1);
    });
});

// Add response caching
builder.Services.AddResponseCaching();

var app = builder.Build();

app.UseRateLimiter();
app.UseResponseCaching();
app.UseAuthentication();
app.UseAuthorization();

// Map YARP routes
app.MapReverseProxy();

app.Run();
```

### 4. Add Rate Limiting to Routes

Update **appsettings.json**:
```json
{
  "ReverseProxy": {
    "Routes": {
      "product-route": {
        "ClusterId": "product-cluster",
        "Match": {
          "Path": "/api/products/{**catch-all}"
        },
        "Metadata": {
          "RateLimitPolicy": "fixed"
        }
      }
    }
  }
}
```

### 5. Add Health Checks

**Program.cs:**
```csharp
builder.Services.AddHealthChecks()
    .AddUrlGroup(new Uri("http://localhost:5001/health"), "product-api")
    .AddUrlGroup(new Uri("http://localhost:5003/health"), "order-api");

app.MapHealthChecks("/health");
```

### 6. Test the Gateway
```cmd
# Start backend services
cd ProductAPI && dotnet run &
cd OrderAPI && dotnet run &

# Start gateway
cd Gateway && dotnet run

# Test routes
curl http://localhost:5000/api/products
curl http://localhost:5000/api/orders

# Test rate limiting (PowerShell)
for ($i=1; $i -le 110; $i++) { curl http://localhost:5000/api/products }
```

---

## 🧪 Testing Checklist
- [ ] Gateway routes requests to backend services
- [ ] Load balancing works (round-robin)
- [ ] Rate limiting returns 429 after limit exceeded
- [ ] JWT authentication is enforced
- [ ] Health checks return status

---

## 🗣️ Interview Prompts
- What's the difference between API Gateway and BFF?
- Why use YARP over nginx for .NET?
- How do you handle authentication in a gateway?

---
## 🔗 Chapter Cross-Link

This lab aligns with Chapter 4 patterns:
- `book/chapters/part-01-foundations/ch02-web-fundamentals.md` – HTTP semantics that gateways enforce.
- `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md` – routing, health checks, and SSL.

**Next:** Try Lab 09 for end-to-end monitoring setup.
