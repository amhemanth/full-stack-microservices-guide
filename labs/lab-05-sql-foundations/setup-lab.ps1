# Setup Script for lab-05-sql-foundations
Write-Host "Setting up lab-05-sql-foundations (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n SqlFoundationsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n SqlFoundationsSolution -o solution

Write-Host "lab-05-sql-foundations Setup Complete!"
