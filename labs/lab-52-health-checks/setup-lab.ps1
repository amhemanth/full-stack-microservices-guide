# Setup Script for lab-52-health-checks
Write-Host "Setting up lab-52-health-checks (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n HealthChecksStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n HealthChecksSolution -o solution

Write-Host "lab-52-health-checks Setup Complete!"
