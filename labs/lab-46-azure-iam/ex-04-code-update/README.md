# Exercise 46.04: Code Update

## 🎯 Goal
Update the .NET application to use `DefaultAzureCredential` for SQL and Key Vault.

## 📋 Instructions

### 1. Install Packages
Navigate to `Catalog.API`.
```bash
dotnet add package Azure.Identity
dotnet add package Microsoft.Extensions.Configuration.AzureKeyVault
```

### 2. Update Program.cs (Key Vault)
Add Key Vault configuration provider.

```csharp
using Azure.Identity;

var builder = WebApplication.CreateBuilder(args);

// Add Key Vault
var keyVaultUrl = builder.Configuration["KeyVault:Url"];
if (!string.IsNullOrEmpty(keyVaultUrl))
{
    builder.Configuration.AddAzureKeyVault(
        new Uri(keyVaultUrl),
        new DefaultAzureCredential());
}
```

### 3. Update Program.cs (SQL)
Ensure EF Core uses the connection string (which might now come from Key Vault or be passwordless).
For passwordless SQL, you need to modify the connection string in `appsettings.json` to remove User ID/Password and add `Authentication=Active Directory Default;`.

**appsettings.json:**
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=tcp:eshop-sql.database.windows.net,1433;Database=CatalogDB;Authentication=Active Directory Default;TrustServerCertificate=True;"
}
```

### 4. Add Key Vault URL to Config
In `appsettings.json` (or App Service Configuration):
```json
"KeyVault": {
  "Url": "https://kv-eshop-xyz.vault.azure.net/"
}
```
