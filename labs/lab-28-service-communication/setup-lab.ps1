# Setup Script for lab-28-service-communication
Write-Host "Setting up lab-28-service-communication (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n ServiceCommunicationStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n ServiceCommunicationSolution -o solution

Write-Host "lab-28-service-communication Setup Complete!"
