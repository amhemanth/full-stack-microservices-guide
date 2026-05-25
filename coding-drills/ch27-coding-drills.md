# Chapter 27: Microservices Fundamentals - Coding Drills

## 🏋️ Drill 1: Identifying Boundaries

**Task:** In an E-Commerce system, you have the following functionalities: `Login`, `Register`, `ViewProduct`, `AddToCart`, `Checkout`, `ShipOrder`. Group them into 3 logical microservices.



**Solution:**


1.  **Identity Service**: `Login`, `Register`
2.  **Catalog Service**: `ViewProduct`
3.  **Ordering Service**: `AddToCart`, `Checkout`, `ShipOrder` (Note: `AddToCart` could also be in a separate Basket Service).


## 🏋️ Drill 2: API Gateway Routing

**Task:** You are using YARP (Yet Another Reverse Proxy). Write the configuration to route `/api/products` to the Catalog Service at `http://catalog-service:8080`.



**Solution:**


```json
"Routes": {
  "product-route": {
    "ClusterId": "catalog-cluster",
    "Match": {
      "Path": "/api/products/{**catch-all}"
    }
  }
},
"Clusters": {
  "catalog-cluster": {
    "Destinations": {
      "destination1": {
        "Address": "http://catalog-service:8080"
      }
    }
  }
}
```

