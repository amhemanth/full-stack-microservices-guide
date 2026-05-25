# Setup Script for lab-14-http-and-observables
Write-Host "Setting up lab-14-http-and-observables (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n HttpAndObservablesStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n HttpAndObservablesSolution -o solution

Write-Host "lab-14-http-and-observables Setup Complete!"
