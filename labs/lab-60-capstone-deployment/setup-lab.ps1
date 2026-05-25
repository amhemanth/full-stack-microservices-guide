# Setup Script for lab-60-capstone-deployment
Write-Host "Setting up lab-60-capstone-deployment (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CapstoneDeploymentStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CapstoneDeploymentSolution -o solution

Write-Host "lab-60-capstone-deployment Setup Complete!"
