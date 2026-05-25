# Setup Script for lab-72-vector-search
Write-Host "Setting up lab-72-vector-search (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n VectorSearchStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n VectorSearchSolution -o solution

Write-Host "lab-72-vector-search Setup Complete!"
