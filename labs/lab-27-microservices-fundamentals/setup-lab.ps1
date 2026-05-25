# Setup Script for lab-27-microservices-fundamentals
Write-Host "Setting up lab-27-microservices-fundamentals (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n MicroservicesFundamentalsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n MicroservicesFundamentalsSolution -o solution

Write-Host "lab-27-microservices-fundamentals Setup Complete!"
