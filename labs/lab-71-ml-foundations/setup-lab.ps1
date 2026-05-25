# Setup Script for lab-71-ml-foundations
Write-Host "Setting up lab-71-ml-foundations (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n MlFoundationsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n MlFoundationsSolution -o solution

Write-Host "lab-71-ml-foundations Setup Complete!"
