# Exercise 19.08: Client Consumption (Strawberry Shake)

**Difficulty:** 🔴 Expert

## 🎯 Goal
Generate a strongly-typed C# client for your GraphQL API using Strawberry Shake.

## 📋 Scenario
You have a .NET Console App (or Blazor App) that needs to consume your GraphQL API. You want type safety.

## 📝 Requirements
1.  Create a Console App.
2.  Install `StrawberryShake.Server`.
3.  Install `StrawberryShake.Tools` (dotnet tool).
4.  Run `dotnet graphql init {url} -n MyClient`.
5.  Write a query in a `.graphql` file.
6.  Build to generate code.

## 🚀 Instructions
1.  Setup the client project.
2.  Define `GetBooks.graphql`.
3.  Use `IServiceCollection.AddMyClient()`.
4.  Inject `IMyClient` and call `ExecuteAsync()`.

## ✅ Verification
- The console app prints the list of books fetched from the API.

## 💡 Hints & Code Snippets
```csharp
var result = await client.GetBooks.ExecuteAsync();
foreach (var book in result.Data.Books)
{
    Console.WriteLine(book.Title);
}
```

