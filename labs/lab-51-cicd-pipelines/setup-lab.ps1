# Setup Script for lab-51-cicd-pipelines
Write-Host "Setting up lab-51-cicd-pipelines (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CicdPipelinesStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CicdPipelinesSolution -o solution

Write-Host "lab-51-cicd-pipelines Setup Complete!"
