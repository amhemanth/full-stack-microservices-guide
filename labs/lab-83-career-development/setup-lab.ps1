# Setup Script for lab-83-career-development
Write-Host "Setting up lab-83-career-development (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CareerDevelopmentStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CareerDevelopmentSolution -o solution

Write-Host "lab-83-career-development Setup Complete!"
