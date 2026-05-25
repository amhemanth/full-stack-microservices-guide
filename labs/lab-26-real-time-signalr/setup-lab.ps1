# Setup Script for lab-26-real-time-signalr
Write-Host "Setting up lab-26-real-time-signalr (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n RealTimeSignalrStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n RealTimeSignalrSolution -o solution

Write-Host "lab-26-real-time-signalr Setup Complete!"
