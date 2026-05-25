# Setup Script for lab-42-azure-container-apps
Write-Host "Setting up lab-42-azure-container-apps (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AzureContainerAppsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AzureContainerAppsSolution -o solution

Write-Host "lab-42-azure-container-apps Setup Complete!"
