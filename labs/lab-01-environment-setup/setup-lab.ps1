# Setup Script for lab-01-environment-setup
Write-Host "Setting up lab-01-environment-setup (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n EnvironmentSetupStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n EnvironmentSetupSolution -o solution

Write-Host "lab-01-environment-setup Setup Complete!"
