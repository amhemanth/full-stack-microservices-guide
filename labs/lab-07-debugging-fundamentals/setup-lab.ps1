# Setup Script for lab-07-debugging-fundamentals
Write-Host "Setting up lab-07-debugging-fundamentals (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DebuggingFundamentalsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DebuggingFundamentalsSolution -o solution

Write-Host "lab-07-debugging-fundamentals Setup Complete!"
