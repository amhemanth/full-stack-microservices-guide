# Setup Script for lab-36-caching-redis
Write-Host "Setting up lab-36-caching-redis (console)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new console -n CachingRedisStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new console -n CachingRedisSolution -o solution

Write-Host "lab-36-caching-redis Setup Complete!"
