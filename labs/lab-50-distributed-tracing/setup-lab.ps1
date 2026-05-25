# Setup Script for lab-50-distributed-tracing
Write-Host "Setting up lab-50-distributed-tracing (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DistributedTracingStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DistributedTracingSolution -o solution

Write-Host "lab-50-distributed-tracing Setup Complete!"
