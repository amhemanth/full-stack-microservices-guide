# Setup Script for lab-70-ai-semantic-kernel
Write-Host "Setting up lab-70-ai-semantic-kernel (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AiSemanticKernelStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AiSemanticKernelSolution -o solution

Write-Host "lab-70-ai-semantic-kernel Setup Complete!"
