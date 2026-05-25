# Setup Script for lab-49-metrics-monitoring
Write-Host "Setting up lab-49-metrics-monitoring (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n MetricsMonitoringStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n MetricsMonitoringSolution -o solution

Write-Host "lab-49-metrics-monitoring Setup Complete!"
