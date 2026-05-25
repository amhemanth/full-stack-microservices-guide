# Exercise 03: Secrets Management

## Goal
Stop storing secrets in source control. Use User Secrets for Dev and Key Vault for Prod.

## Steps
1.  **Dev:** Initialize User Secrets:
    `ash
    dotnet user-secrets init
    dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=...;Password=Secret123;"
    `
    *Verify ppsettings.json does NOT contain the password.*

2.  **Prod:** (Conceptual)
    *   Create an Azure Key Vault.
    *   Add a secret ConnectionStrings--DefaultConnection.
    *   Grant the App Service Managed Identity Key Vault Secrets User role.
    *   The app will automatically fetch it at runtime.
