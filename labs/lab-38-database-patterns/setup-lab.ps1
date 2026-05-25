# Setup Script for lab-38-database-patterns
Write-Host "Setting up lab-38-database-patterns (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DatabasePatternsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DatabasePatternsSolution -o solution

Write-Host "lab-38-database-patterns Setup Complete!"
