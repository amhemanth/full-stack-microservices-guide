# Exercise 21.01: Layered Structure

**Difficulty:** 🟢 Basic

## 🎯 Goal
Set up the 4-layer Clean Architecture solution structure.

## 📋 Scenario
You are starting a new enterprise project. You need to enforce separation of concerns from Day 1.

## 📝 Requirements
1.  Create a blank solution.
2.  Add 4 projects:
    - `Domain` (Class Library) - No dependencies.
    - `Application` (Class Library) - Depends on Domain.
    - `Infrastructure` (Class Library) - Depends on Application.
    - `API` (Web API) - Depends on Application and Infrastructure.

## 🚀 Instructions
1.  `dotnet new sln`.
2.  `dotnet new classlib -n Domain`.
3.  `dotnet new classlib -n Application`.
4.  `dotnet new classlib -n Infrastructure`.
5.  `dotnet new webapi -n API`.
6.  `dotnet add reference ...` (Set up dependencies).

## ✅ Verification
- Check `.csproj` files to verify references.
- `Domain` should NOT reference anything.

## 💡 Hints & Code Snippets
```bash
dotnet add Application reference Domain
dotnet add Infrastructure reference Application
dotnet add API reference Application
dotnet add API reference Infrastructure
```

