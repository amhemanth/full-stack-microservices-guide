# Setup Script for lab-32-resilience-patterns
Write-Host "Setting up lab-32-resilience-patterns (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n ResiliencePatternsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n ResiliencePatternsSolution -o solution

Write-Host "lab-32-resilience-patterns Setup Complete!"
