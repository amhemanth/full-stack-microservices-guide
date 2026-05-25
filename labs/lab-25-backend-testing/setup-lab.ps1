# Setup Script for lab-25-backend-testing
Write-Host "Setting up lab-25-backend-testing (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n BackendTestingStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n BackendTestingSolution -o solution

Write-Host "lab-25-backend-testing Setup Complete!"
