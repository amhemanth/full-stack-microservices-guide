# Setup Script for lab-74-mlops
Write-Host "Setting up lab-74-mlops (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n MlopsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n MlopsSolution -o solution

Write-Host "lab-74-mlops Setup Complete!"
