# Setup Script for lab-37-azure-service-bus
Write-Host "Setting up lab-37-azure-service-bus (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n AzureServiceBusStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n AzureServiceBusSolution -o solution

Write-Host "lab-37-azure-service-bus Setup Complete!"
