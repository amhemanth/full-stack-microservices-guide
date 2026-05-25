# Setup Script for lab-21-clean-architecture
Write-Host "Setting up lab-21-clean-architecture (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CleanArchitectureStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CleanArchitectureSolution -o solution

Write-Host "lab-21-clean-architecture Setup Complete!"
