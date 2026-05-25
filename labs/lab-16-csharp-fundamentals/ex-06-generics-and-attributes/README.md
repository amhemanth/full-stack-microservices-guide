# Exercise 16.06: Generics & Attributes

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Create a generic repository and a custom attribute for validation.

## 📋 Scenario
You need a generic `Repository<T>` that can save any entity. You also want to mark certain properties as `[Auditable]` to log changes.

## 📝 Requirements
1.  Create a generic class `Repository<T>`.
2.  Add a method `Add(T item)`.
3.  Create a custom attribute `[Auditable]`.
4.  Apply it to a `User` class property.
5.  In `Repository.Add`, use Reflection to check if `T` has any `[Auditable]` properties and print a log message if so.

## 🚀 Instructions
1.  Define `AuditableAttribute : Attribute`.
2.  Define `Repository<T>`.
3.  Use `typeof(T).GetProperties()` to find the attribute.

## ✅ Verification
- Adding a `User` (with attribute) -> Prints "Auditing User...".
- Adding a `Product` (no attribute) -> Prints nothing.

## 💡 Hints & Code Snippets
```csharp
public class Repository<T>
{
    public void Add(T item)
    {
        var props = typeof(T).GetProperties()
            .Where(p => Attribute.IsDefined(p, typeof(AuditableAttribute)));
        
        foreach (var p in props) Console.WriteLine($"Auditing {p.Name}");
    }
}
```

