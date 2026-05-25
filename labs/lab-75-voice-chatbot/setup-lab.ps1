# Setup Script for lab-75-voice-chatbot
Write-Host "Setting up lab-75-voice-chatbot (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n VoiceChatbotStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n VoiceChatbotSolution -o solution

Write-Host "lab-75-voice-chatbot Setup Complete!"
