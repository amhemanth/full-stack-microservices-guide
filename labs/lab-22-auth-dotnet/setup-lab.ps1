# Setup Script for lab-22-auth-dotnet
Write-Host "Setting up lab-22-auth-dotnet (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AuthDotnetStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AuthDotnetSolution -o solution

Write-Host "lab-22-auth-dotnet Setup Complete!"
