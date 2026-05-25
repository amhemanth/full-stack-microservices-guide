# Setup Script for lab-40-docker-fundamentals
Write-Host "Setting up lab-40-docker-fundamentals (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DockerFundamentalsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DockerFundamentalsSolution -o solution

Write-Host "lab-40-docker-fundamentals Setup Complete!"
