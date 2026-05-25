# Lab 24 Starter Instructions

## 1. Generate the Solution
```cmd
cd labs\lab-24-csharp-async-linq\starter
 dotnet new sln -n Lab24.CSharpAsyncLinq
 dotnet new classlib -n Lab24.Core
 dotnet new xunit -n Lab24.Tests
 dotnet sln add Lab24.Core/Lab24.Core.csproj
 dotnet sln add Lab24.Tests/Lab24.Tests.csproj
 dotnet add Lab24.Tests/Lab24.Tests.csproj reference Lab24.Core/Lab24.Core.csproj
 dotnet add Lab24.Tests package FluentAssertions
```

## 2. Seed TODO Files
Create the following files with placeholder methods + `// TODO(lab24)` comments:
- `Lab24.Core/Records/PersonRecord.cs`
- `Lab24.Core/PatternMatching/OrderClassifier.cs`
- `Lab24.Core/AsyncStreams/WeatherService.cs`
- `Lab24.Core/LinqExtensions/LinqExtensions.cs`
- Matching test files under `Lab24.Tests/`

## 3. Document Commands
Update this README once the starter is scaffolded so contributors know how to run:
```cmd
 dotnet restore
 dotnet test
```

Use .NET 8 SDK for consistency with the rest of the guidebook.
