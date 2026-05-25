# Exercise 45.05: Verify Access

## 🎯 Goal
Confirm that the application works correctly and that the database is truly private.

## 📋 Instructions

### 1. Test Public Access (Should Fail)
Try to connect to the SQL Server from your local machine (using SSMS or Azure Data Studio).
It should fail with a firewall error because we disabled public access.

### 2. Test App Service (Should Work)
Navigate to the API URL (e.g., `https://eshop-api-dev-xyz.azurewebsites.net/weatherforecast`).
It should work!
*   The App Service resolves the SQL DNS name.
*   The Private DNS Zone returns the private IP (`10.0.2.x`).
*   Traffic flows through the VNet Integration tunnel to the Private Endpoint.

### 3. Troubleshooting
If it fails:
*   Check **VNet Integration**: Is the subnet delegated?
*   Check **Private DNS**: Is the A record correct? Is the VNet linked?
*   Check **NSG**: Are there any rules blocking traffic?

### 4. Clean Up
Delete the resource group.
```bash
az group delete --name rg-eshop-bicep --yes --no-wait
```
