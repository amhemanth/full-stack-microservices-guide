# Setup Script for lab-17-dotnet-core-basics
Write-Host "Setting up lab-17-dotnet-core-basics (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DotnetCoreBasicsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DotnetCoreBasicsSolution -o solution

Write-Host "lab-17-dotnet-core-basics Setup Complete!"
