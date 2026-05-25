# Setup Script for lab-31-cqrs-implementation
Write-Host "Setting up lab-31-cqrs-implementation (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CqrsImplementationStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CqrsImplementationSolution -o solution

Write-Host "lab-31-cqrs-implementation Setup Complete!"
