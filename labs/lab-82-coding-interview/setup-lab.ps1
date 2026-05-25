# Setup Script for lab-82-coding-interview
Write-Host "Setting up lab-82-coding-interview (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CodingInterviewStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CodingInterviewSolution -o solution

Write-Host "lab-82-coding-interview Setup Complete!"
