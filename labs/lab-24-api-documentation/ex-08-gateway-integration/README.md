# Exercise 24.08: API Gateway Aggregation

**Difficulty:** 🔴 Expert

## 🎯 Goal
Simulate aggregating multiple microservice Swagger definitions into a single UI.

## 📋 Scenario
You have `OrderService` and `ProductService`. You want one "Gateway" Swagger UI that lets you switch between them or view them combined.

## 📝 Requirements
1.  Create two dummy APIs (or use existing ones).
2.  Create a Gateway API (Ocelot or YARP).
3.  Configure the Gateway's Swagger UI to point to the downstream services' `swagger.json` endpoints.

## 🚀 Instructions
1.  In Gateway `Program.cs`:
    ```csharp
    app.UseSwaggerUI(c => {
        c.SwaggerEndpoint("http://localhost:5001/swagger/v1/swagger.json", "Orders");
        c.SwaggerEndpoint("http://localhost:5002/swagger/v1/swagger.json", "Products");
    });
    ```
2.  Run all 3 projects.

## ✅ Verification
- Open Gateway Swagger.
- Dropdown allows switching between "Orders" and "Products".

## 💡 Hints & Code Snippets
This is a "Federated" documentation approach.

