# Setup Script for lab-62-maui-fundamentals
Write-Host "Setting up lab-62-maui-fundamentals (MAUI)..."

# Note: MAUI requires the MAUI workload installed.

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new maui -n MauiFundamentalsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new maui -n MauiFundamentalsSolution -o solution

Write-Host "lab-62-maui-fundamentals Setup Complete!"
