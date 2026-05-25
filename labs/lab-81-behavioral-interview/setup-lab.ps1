# Setup Script for lab-81-behavioral-interview
Write-Host "Setting up lab-81-behavioral-interview (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n BehavioralInterviewStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n BehavioralInterviewSolution -o solution

Write-Host "lab-81-behavioral-interview Setup Complete!"
