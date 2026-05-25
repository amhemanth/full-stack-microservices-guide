# Setup Script for lab-66-mobile-api-integration
Write-Host "Setting up lab-66-mobile-api-integration (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n MobileApiIntegrationStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n MobileApiIntegrationSolution -o solution

Write-Host "lab-66-mobile-api-integration Setup Complete!"
