# Exercise 18.01: Product Controller

**Difficulty:** 🟢 Basic

## 🎯 Goal
Create a RESTful Controller with CRUD actions for Products.

## 📋 Scenario
You are building the catalog service for an e-commerce site. You need endpoints to Get, Create, Update, and Delete products.

## 📝 Requirements
1.  Create `ProductsController` inheriting from `ControllerBase`.
2.  Add `[ApiController]` and `[Route("api/[controller]")]`.
3.  Implement `Get` (List), `GetById`, `Post` (Create), `Put` (Update), `Delete`.
4.  Use In-Memory list for storage.

## 🚀 Instructions
1.  `dotnet new webapi`.
2.  Create the controller.
3.  Use `ActionResult<T>` for return types.

## ✅ Verification
- POST a product -> Returns 201 Created with Location header.
- GET the product -> Returns 200 OK with data.

## 💡 Hints & Code Snippets
```csharp
[HttpPost]
public ActionResult<Product> Create(Product product)
{
    product.Id = _nextId++;
    _products.Add(product);
    return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
}
```

