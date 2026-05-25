# Setup Script for lab-58-capstone-backend
Write-Host "Setting up lab-58-capstone-backend (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n CapstoneBackendStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n CapstoneBackendSolution -o solution

Write-Host "lab-58-capstone-backend Setup Complete!"
