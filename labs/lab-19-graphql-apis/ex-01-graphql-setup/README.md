# Exercise 19.01: GraphQL Setup

**Difficulty:** 🟢 Basic

## 🎯 Goal
Set up a GraphQL server using HotChocolate in ASP.NET Core.

## 📋 Scenario
You are building a new API for a library. You chose GraphQL to allow clients to ask for exactly what they need.

## 📝 Requirements
1.  Create a new Web API project.
2.  Install `HotChocolate.AspNetCore`.
3.  Create a `Query` class with a method `Hello() => "World"`.
4.  Configure services: `builder.Services.AddGraphQLServer().AddQueryType<Query>();`.
5.  Map endpoint: `app.MapGraphQL();`.

## 🚀 Instructions
1.  Run `dotnet add package HotChocolate.AspNetCore`.
2.  Modify `Program.cs`.
3.  Run the app and go to `/graphql` (Banana Cake Pop).

## ✅ Verification
- Execute query: `{ hello }`.
- Result: `{ "data": { "hello": "World" } }`.

## 💡 Hints & Code Snippets
```csharp
public class Query
{
    public string Hello() => "World";
}
```

