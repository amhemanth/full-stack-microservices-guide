# Exercise 1.06: Shell Scripting Automation

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Automate repetitive tasks using PowerShell or Bash.

## 📋 Scenario
Every morning you run `git pull`, `dotnet restore`, `docker compose up`. Automate it.

## 📝 Requirements
1.  Create `init.ps1` (or `.sh`).
2.  Check if Docker is running.
3.  Pull latest code.
4.  Build the project.

## 🚀 Instructions
1.  Create file `init.ps1`.
2.  Add:
    ```powershell
    Write-Host "Starting Setup..."
    git pull
    dotnet restore
    if (!(docker ps -q)) { Write-Host "Docker not running!" }
    Write-Host "Ready!"
    ```
3.  Run `./init.ps1`.

## ✅ Verification
- Script runs without errors.
- Saves you typing 3 commands.
