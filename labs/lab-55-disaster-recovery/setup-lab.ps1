# Setup Script for lab-55-disaster-recovery
Write-Host "Setting up lab-55-disaster-recovery (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DisasterRecoveryStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DisasterRecoverySolution -o solution

Write-Host "lab-55-disaster-recovery Setup Complete!"
