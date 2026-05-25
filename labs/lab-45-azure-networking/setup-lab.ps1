# Setup Script for lab-45-azure-networking
Write-Host "Setting up lab-45-azure-networking (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AzureNetworkingStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AzureNetworkingSolution -o solution

Write-Host "lab-45-azure-networking Setup Complete!"
