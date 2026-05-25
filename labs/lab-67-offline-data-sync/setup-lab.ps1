# Setup Script for lab-67-offline-data-sync
Write-Host "Setting up lab-67-offline-data-sync (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n OfflineDataSyncStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n OfflineDataSyncSolution -o solution

Write-Host "lab-67-offline-data-sync Setup Complete!"
