# Setup Script for lab-35-advanced-sql
Write-Host "Setting up lab-35-advanced-sql (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AdvancedSqlStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AdvancedSqlSolution -o solution

Write-Host "lab-35-advanced-sql Setup Complete!"
