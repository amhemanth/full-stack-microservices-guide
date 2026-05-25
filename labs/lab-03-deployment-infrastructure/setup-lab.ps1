# Setup Script for lab-03-deployment-infrastructure
Write-Host "Setting up lab-03-deployment-infrastructure (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DeploymentInfrastructureStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DeploymentInfrastructureSolution -o solution

Write-Host "lab-03-deployment-infrastructure Setup Complete!"
