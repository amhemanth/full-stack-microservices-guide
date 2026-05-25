# Setup Script for lab-43-aks
Write-Host "Setting up lab-43-aks (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AksStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AksSolution -o solution

Write-Host "lab-43-aks Setup Complete!"
