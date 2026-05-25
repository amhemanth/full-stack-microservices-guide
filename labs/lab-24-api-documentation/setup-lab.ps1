# Setup Script for lab-24-api-documentation
Write-Host "Setting up lab-24-api-documentation (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n ApiDocumentationStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n ApiDocumentationSolution -o solution

Write-Host "lab-24-api-documentation Setup Complete!"
