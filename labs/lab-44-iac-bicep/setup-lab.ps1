# Setup Script for lab-44-iac-bicep
Write-Host "Setting up lab-44-iac-bicep (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n IacBicepStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n IacBicepSolution -o solution

Write-Host "lab-44-iac-bicep Setup Complete!"
