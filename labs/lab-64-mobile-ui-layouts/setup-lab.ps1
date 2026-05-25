# Setup Script for lab-64-mobile-ui-layouts
Write-Host "Setting up lab-64-mobile-ui-layouts (MAUI)..."

# Note: MAUI requires the MAUI workload installed.

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new maui -n MobileUiLayoutsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new maui -n MobileUiLayoutsSolution -o solution

Write-Host "lab-64-mobile-ui-layouts Setup Complete!"
