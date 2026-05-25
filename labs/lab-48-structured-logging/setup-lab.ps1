# Setup Script for lab-48-structured-logging
Write-Host "Setting up lab-48-structured-logging (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n StructuredLoggingStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n StructuredLoggingSolution -o solution

Write-Host "lab-48-structured-logging Setup Complete!"
