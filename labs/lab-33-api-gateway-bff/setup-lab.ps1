# Setup Script for lab-33-api-gateway-bff
Write-Host "Setting up lab-33-api-gateway-bff (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n ApiGatewayBffStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n ApiGatewayBffSolution -o solution

Write-Host "lab-33-api-gateway-bff Setup Complete!"
