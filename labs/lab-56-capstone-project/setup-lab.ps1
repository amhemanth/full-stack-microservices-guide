# Setup Script for lab-56-capstone-project
Write-Host "Setting up lab-56-capstone-project (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CapstoneProjectStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CapstoneProjectSolution -o solution

Write-Host "lab-56-capstone-project Setup Complete!"
