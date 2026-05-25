# Setup Script for lab-65-mobile-state-management
Write-Host "Setting up lab-65-mobile-state-management (MAUI)..."

# Note: MAUI requires the MAUI workload installed.

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new maui -n MobileStateManagementStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new maui -n MobileStateManagementSolution -o solution

Write-Host "lab-65-mobile-state-management Setup Complete!"
