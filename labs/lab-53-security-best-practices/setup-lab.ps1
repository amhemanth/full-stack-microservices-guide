# Setup Script for lab-53-security-best-practices
Write-Host "Setting up lab-53-security-best-practices (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n SecurityBestPracticesStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n SecurityBestPracticesSolution -o solution

Write-Host "lab-53-security-best-practices Setup Complete!"
