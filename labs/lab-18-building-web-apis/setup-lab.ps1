# Setup Script for lab-18-building-web-apis
Write-Host "Setting up lab-18-building-web-apis (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n BuildingWebApisStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n BuildingWebApisSolution -o solution

Write-Host "lab-18-building-web-apis Setup Complete!"
