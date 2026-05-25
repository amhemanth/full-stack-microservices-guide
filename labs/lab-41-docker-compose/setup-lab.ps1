# Setup Script for lab-41-docker-compose
Write-Host "Setting up lab-41-docker-compose (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n DockerComposeStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n DockerComposeSolution -o solution

Write-Host "lab-41-docker-compose Setup Complete!"
