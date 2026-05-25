# Setup Script for lab-73-recommendation-engine
Write-Host "Setting up lab-73-recommendation-engine (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n RecommendationEngineStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n RecommendationEngineSolution -o solution

Write-Host "lab-73-recommendation-engine Setup Complete!"
