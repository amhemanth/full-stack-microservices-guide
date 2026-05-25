# Setup Script for lab-76-applied-llms
Write-Host "Setting up lab-76-applied-llms (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n AppliedLlmsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n AppliedLlmsSolution -o solution

Write-Host "lab-76-applied-llms Setup Complete!"
