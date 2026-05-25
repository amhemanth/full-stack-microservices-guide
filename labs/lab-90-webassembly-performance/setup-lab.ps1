# Setup Script for lab-90-webassembly-performance
Write-Host "Setting up lab-90-webassembly-performance (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n WebassemblyPerformanceStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n WebassemblyPerformanceSolution -o solution

Write-Host "lab-90-webassembly-performance Setup Complete!"
