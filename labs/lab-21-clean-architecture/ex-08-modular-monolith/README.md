# Exercise 21.08: Modular Monolith

**Difficulty:** 🔴 Expert

## 🎯 Goal
Structure the application as a Modular Monolith, where each module (Sales, Inventory) is self-contained.

## 📋 Scenario
Your app is growing. You want to split "Sales" and "Inventory" so they can evolve independently, but you don't want the complexity of Microservices yet.

## 📝 Requirements
1.  Create folders `Modules/Sales` and `Modules/Inventory`.
2.  Each module has its own `Domain`, `Application`, `Infrastructure`.
3.  **Rule**: Modules cannot reference each other directly. They communicate via Public APIs or Events.
4.  Register services per module.

## 🚀 Instructions
1.  Move existing code into `Modules/Catalog`.
2.  Create a new module `Modules/Ordering`.
3.  Ensure `Program.cs` calls `AddCatalogModule()` and `AddOrderingModule()`.

## ✅ Verification
- Code in `Ordering` cannot see internal classes of `Catalog`.

## 💡 Hints & Code Snippets
```csharp
public static IServiceCollection AddCatalogModule(this IServiceCollection services)
{
    // Register Catalog services
    return services;
}
```

