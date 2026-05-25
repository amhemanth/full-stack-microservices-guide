# Exercise 1.07: Dotfiles & DevContainers

**Difficulty:** 🔴 Expert

## 🎯 Goal
Define your development environment as code.

## 📋 Scenario
A new developer joins. It takes them 3 days to set up their machine. With DevContainers, it takes 5 minutes.

## 📝 Requirements
1.  Create `.devcontainer/devcontainer.json`.
2.  Define the image (e.g., `mcr.microsoft.com/devcontainers/dotnet:8.0`).
3.  Install extensions automatically.

## 🚀 Instructions
1.  Install "Dev Containers" extension in VS Code.
2.  Run "Dev Containers: Add Dev Container Configuration Files".
3.  Select "C#".
4.  Reopen in Container.

## ✅ Verification
- VS Code opens inside the container.
- `dotnet --version` works.
- Extensions are installed automatically.
