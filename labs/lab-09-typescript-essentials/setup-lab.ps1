# Setup Script for lab-09-typescript-essentials
Write-Host "Setting up lab-09-typescript-essentials (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n TypescriptEssentialsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n TypescriptEssentialsSolution -o solution

Write-Host "lab-09-typescript-essentials Setup Complete!"
