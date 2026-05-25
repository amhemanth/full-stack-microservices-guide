# Setup Script for lab-47-azure-data-services
Write-Host "Setting up lab-47-azure-data-services (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n AzureDataServicesStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n AzureDataServicesSolution -o solution

Write-Host "lab-47-azure-data-services Setup Complete!"
