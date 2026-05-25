# Setup Script for lab-13-state-management
Write-Host "Setting up lab-13-state-management (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n StateManagementStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n StateManagementSolution -o solution

Write-Host "lab-13-state-management Setup Complete!"
