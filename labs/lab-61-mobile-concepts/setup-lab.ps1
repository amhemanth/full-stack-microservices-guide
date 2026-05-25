# Setup Script for lab-61-mobile-concepts
Write-Host "Setting up lab-61-mobile-concepts (MAUI)..."

# Note: MAUI requires the MAUI workload installed.

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new maui -n MobileConceptsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new maui -n MobileConceptsSolution -o solution

Write-Host "lab-61-mobile-concepts Setup Complete!"
