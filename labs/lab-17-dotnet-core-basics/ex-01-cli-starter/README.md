# Exercise 17.01: .NET CLI Starter

**Difficulty:** 🟢 Basic

## 🎯 Goal
Master the .NET CLI commands to create, build, and run projects without Visual Studio.

## 📋 Scenario
You are on a Linux server with no GUI. You need to create a new Web API and run it.

## 📝 Requirements
1.  Check installed SDKs: `dotnet --list-sdks`.
2.  Create a solution: `dotnet new sln`.
3.  Create a Web API: `dotnet new webapi -n MyApi`.
4.  Add project to solution: `dotnet sln add MyApi`.
5.  Run the project: `dotnet run --project MyApi`.

## 🚀 Instructions
1.  Open a terminal.
2.  Run the commands in sequence.
3.  Access the running API (usually `http://localhost:5000/weatherforecast`).

## ✅ Verification
- Browser shows JSON output.
- Terminal shows application logs.

## 💡 Hints & Code Snippets
```bash
dotnet new sln -n MySolution
dotnet new webapi -n MyApi
dotnet sln add MyApi/MyApi.csproj
dotnet run --project MyApi
```

