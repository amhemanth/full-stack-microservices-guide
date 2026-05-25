# Setup Script for lab-02-web-fundamentals
Write-Host "Setting up lab-02-web-fundamentals (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n WebFundamentalsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n WebFundamentalsSolution -o solution

Write-Host "lab-02-web-fundamentals Setup Complete!"
