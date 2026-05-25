# Setup Script for lab-20-entity-framework-core
Write-Host "Setting up lab-20-entity-framework-core (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n EntityFrameworkCoreStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n EntityFrameworkCoreSolution -o solution

Write-Host "lab-20-entity-framework-core Setup Complete!"
