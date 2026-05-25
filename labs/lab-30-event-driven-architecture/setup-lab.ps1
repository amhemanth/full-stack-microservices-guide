# Setup Script for lab-30-event-driven-architecture
Write-Host "Setting up lab-30-event-driven-architecture (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n EventDrivenArchitectureStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n EventDrivenArchitectureSolution -o solution

Write-Host "lab-30-event-driven-architecture Setup Complete!"
