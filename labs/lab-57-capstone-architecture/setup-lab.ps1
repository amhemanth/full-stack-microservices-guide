# Setup Script for lab-57-capstone-architecture
Write-Host "Setting up lab-57-capstone-architecture (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CapstoneArchitectureStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CapstoneArchitectureSolution -o solution

Write-Host "lab-57-capstone-architecture Setup Complete!"
