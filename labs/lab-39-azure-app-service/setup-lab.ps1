# Setup Script for lab-39-azure-app-service
Write-Host "Setting up lab-39-azure-app-service (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n AzureAppServiceStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n AzureAppServiceSolution -o solution

Write-Host "lab-39-azure-app-service Setup Complete!"
