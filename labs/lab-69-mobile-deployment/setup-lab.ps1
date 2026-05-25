# Setup Script for lab-69-mobile-deployment
Write-Host "Setting up lab-69-mobile-deployment (MAUI)..."

# Note: MAUI requires the MAUI workload installed.

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new maui -n MobileDeploymentStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new maui -n MobileDeploymentSolution -o solution

Write-Host "lab-69-mobile-deployment Setup Complete!"
