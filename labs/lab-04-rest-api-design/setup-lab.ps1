# Setup Script for lab-04-rest-api-design
Write-Host "Setting up lab-04-rest-api-design (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n RestApiDesignStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n RestApiDesignSolution -o solution

Write-Host "lab-04-rest-api-design Setup Complete!"
