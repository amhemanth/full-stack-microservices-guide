# Setup Script for lab-19-graphql-apis
Write-Host "Setting up lab-19-graphql-apis (webapi)..."

if (Test-Path "starter") { Remove-Item "starter" -Recurse -Force }
dotnet new webapi -n GraphqlApisStarter -o starter

if (Test-Path "solution") { Remove-Item "solution" -Recurse -Force }
dotnet new webapi -n GraphqlApisSolution -o solution

Write-Host "lab-19-graphql-apis Setup Complete!"
