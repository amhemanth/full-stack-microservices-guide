# Setup Script for lab-54-performance-testing
Write-Host "Setting up lab-54-performance-testing (xunit)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new xunit -n PerformanceTestingStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new xunit -n PerformanceTestingSolution -o solution

Write-Host "lab-54-performance-testing Setup Complete!"
