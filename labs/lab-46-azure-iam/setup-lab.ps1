# Setup Script for lab-46-azure-iam
Write-Host "Setting up lab-46-azure-iam (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AzureIamStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AzureIamSolution -o solution

Write-Host "lab-46-azure-iam Setup Complete!"
