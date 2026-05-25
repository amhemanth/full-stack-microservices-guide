# Setup Script for lab-06-git-version-control
Write-Host "Setting up lab-06-git-version-control (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n GitVersionControlStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n GitVersionControlSolution -o solution

Write-Host "lab-06-git-version-control Setup Complete!"
