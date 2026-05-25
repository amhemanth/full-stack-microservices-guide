# Exercise 1.05: Scaffold the Monolith

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Set up the folder structure for a professional .NET solution.

## 📋 Scenario
You are starting a new project. You need `src`, `tests`, `docs`, and a `.sln` file.

## 📝 Requirements
1.  Create folders: `src`, `tests`.
2.  Create Solution: `MyProject.sln`.
3.  Create API Project in `src`.
4.  Create XUnit Project in `tests`.
5.  Add projects to solution.

## 🚀 Instructions
1.  `mkdir MyProject && cd MyProject`.
2.  `dotnet new sln`.
3.  `dotnet new webapi -o src/MyApi`.
4.  `dotnet new xunit -o tests/MyApi.Tests`.
5.  `dotnet sln add src/MyApi/MyApi.csproj`.
6.  `dotnet sln add tests/MyApi.Tests/MyApi.Tests.csproj`.

## ✅ Verification
- `dotnet build` builds both projects.
- Folder structure is clean and organized.
