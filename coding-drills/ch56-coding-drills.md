# Chapter 56: Capstone Architecture - Coding Drills

## 🏋️ Drill 1: Clean Architecture Layers

**Task:** Identify which layer the following components belong to in a Clean Architecture solution: `TechGear.Domain`, `TechGear.Application`, `TechGear.Infrastructure`, `TechGear.API`.

1.  `Product` Entity
2.  `IProductRepository` Interface
3.  `ProductRepository` Implementation (EF Core)
4.  `CreateProductCommand` (MediatR)
5.  `ProductsController`



**Solution:**


1.  **Domain** (`Product` Entity) - The core business logic, no dependencies.
2.  **Domain** or **Application** (`IProductRepository`) - Defined in the core, implemented in Infrastructure.
3.  **Infrastructure** (`ProductRepository`) - Depends on EF Core and the Domain/Application interfaces.
4.  **Application** (`CreateProductCommand`) - Orchestrates the use case.
5.  **API** (`ProductsController`) - The entry point/presentation layer.


## 🏋️ Drill 2: Dependency Injection Registration

**Task:** Write the `Program.cs` code to register a repository and a service in the DI container. The repository should be scoped, and the service should be transient.

```csharp
var builder = WebApplication.CreateBuilder(args);

// Register IProductRepository -> ProductRepository (Scoped)
// Register IEmailService -> EmailService (Transient)

var app = builder.Build();
```



**Solution:**


```csharp
var builder = WebApplication.CreateBuilder(args);

// Register IProductRepository -> ProductRepository (Scoped)
builder.Services.AddScoped<IProductRepository, ProductRepository>();

// Register IEmailService -> EmailService (Transient)
builder.Services.AddTransient<IEmailService, EmailService>();

var app = builder.Build();
```

