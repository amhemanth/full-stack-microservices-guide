# Setup Script for lab-34-microservices-testing
Write-Host "Setting up lab-34-microservices-testing (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n MicroservicesTestingStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n MicroservicesTestingSolution -o solution

Write-Host "lab-34-microservices-testing Setup Complete!"
