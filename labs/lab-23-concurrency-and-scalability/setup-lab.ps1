# Setup Script for lab-23-concurrency-and-scalability
Write-Host "Setting up lab-23-concurrency-and-scalability (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n ConcurrencyAndScalabilityStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n ConcurrencyAndScalabilitySolution -o solution

Write-Host "lab-23-concurrency-and-scalability Setup Complete!"
