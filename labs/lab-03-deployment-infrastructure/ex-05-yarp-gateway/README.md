# Exercise 03.05: YARP Gateway

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Build a .NET-based API Gateway using YARP (Yet Another Reverse Proxy).

## 📋 Scenario
You want to route `/users` to Service A and `/orders` to Service B, but you want to write the routing logic in C#.

## 📝 Requirements
1.  Create a new Web API project.
2.  Install `Yarp.ReverseProxy`.
3.  Configure routes in `appsettings.json`.

## 🚀 Instructions
1.  `dotnet add package Yarp.ReverseProxy`.
2.  `Program.cs`: `services.AddReverseProxy().LoadFromConfig(...)`.
3.  `appsettings.json`:
    ```json
    "ReverseProxy": {
      "Routes": {
        "route1": { "ClusterId": "cluster1", "Match": { "Path": "/users/{**catch-all}" } }
      },
      "Clusters": {
        "cluster1": { "Destinations": { "d1": { "Address": "http://localhost:5001" } } }
      }
    }
    ```

## ✅ Verification
- Request to Gateway `/users/1` is forwarded to Service A.
- You can inspect/modify the request in C# middleware before forwarding.
