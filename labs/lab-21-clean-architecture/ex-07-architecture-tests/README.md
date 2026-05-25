# Exercise 21.07: Architecture Tests

**Difficulty:** 🔴 Expert

## 🎯 Goal
Enforce architectural rules automatically using unit tests.

## 📋 Scenario
You want to prevent junior developers from accidentally referencing `Infrastructure` from `Domain`.

## 📝 Requirements
1.  Install `NetArchTest.Rules`.
2.  Create a test project.
3.  Write a test: "Domain Layer should not have dependency on Infrastructure".
4.  Write a test: "Controllers should inherit from ControllerBase".

## 🚀 Instructions
1.  `Types.InAssembly(domainAssembly).ShouldNot().HaveDependencyOn("Infrastructure").GetResult()`.
2.  Run `dotnet test`.

## ✅ Verification
- Add a forbidden reference -> Test fails.
- Remove it -> Test passes.

## 💡 Hints & Code Snippets
```csharp
var result = Types.InAssembly(typeof(Entity).Assembly)
    .ShouldNot()
    .HaveDependencyOn("Infrastructure")
    .GetResult();

Assert.True(result.IsSuccessful);
```

