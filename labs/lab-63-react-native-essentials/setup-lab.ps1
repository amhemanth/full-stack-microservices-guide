# Setup Script for lab-63-react-native-essentials
Write-Host "Setting up lab-63-react-native-essentials (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n ReactNativeEssentialsStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n ReactNativeEssentialsSolution -o solution

Write-Host "lab-63-react-native-essentials Setup Complete!"
