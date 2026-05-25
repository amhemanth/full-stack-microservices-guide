# Setup Script for lab-08-algorithms-and-data-structures
Write-Host "Setting up lab-08-algorithms-and-data-structures (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AlgorithmsAndDataStructuresStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AlgorithmsAndDataStructuresSolution -o solution

Write-Host "lab-08-algorithms-and-data-structures Setup Complete!"
