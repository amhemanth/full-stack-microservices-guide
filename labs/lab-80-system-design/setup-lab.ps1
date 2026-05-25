# Setup Script for lab-80-system-design
Write-Host "Setting up lab-80-system-design (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n SystemDesignStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n SystemDesignSolution -o solution

Write-Host "lab-80-system-design Setup Complete!"
