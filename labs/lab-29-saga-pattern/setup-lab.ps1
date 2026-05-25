# Setup Script for lab-29-saga-pattern
Write-Host "Setting up lab-29-saga-pattern (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n SagaPatternStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n SagaPatternSolution -o solution

Write-Host "lab-29-saga-pattern Setup Complete!"
