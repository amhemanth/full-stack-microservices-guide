# Setup Script for lab-68-mobile-auth-security
Write-Host "Setting up lab-68-mobile-auth-security (MAUI)..."

# Note: MAUI requires the MAUI workload installed.

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new maui -n MobileAuthSecurityStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new maui -n MobileAuthSecuritySolution -o solution

Write-Host "lab-68-mobile-auth-security Setup Complete!"
