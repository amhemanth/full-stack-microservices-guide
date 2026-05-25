# Exercise 46.02: SQL Authentication

## 🎯 Goal
Configure Azure SQL Database to allow the App Service to log in using its Managed Identity.

## 📋 Instructions

### 1. Set AD Admin
First, you need to set yourself (or an admin group) as the Azure AD Admin for the SQL Server to be able to run the commands.
```bash
USER_ID=$(az ad signed-in-user show --query id -o tsv)
USER_NAME=$(az ad signed-in-user show --query userPrincipalName -o tsv)
SQL_SERVER_NAME=$(az sql server list -g rg-eshop-bicep --query "[0].name" -o tsv)

az sql server ad-admin create \
  --resource-group rg-eshop-bicep \
  --server-name $SQL_SERVER_NAME \
  --display-name $USER_NAME \
  --object-id $USER_ID
```

### 2. Create User in Database
You need to log in to the database and run SQL commands. You can use `sqlcmd` or Azure Data Studio.
Since the database is private (from Lab 45), you might need to run this from a VM in the VNet or temporarily enable public access (not recommended but easier for lab).

**Option A: Temporary Public Access**
1.  Enable public access on SQL Server.
2.  Add your client IP to firewall.
3.  Connect using SSMS/ADS with Azure AD Authentication.
4.  Run the SQL below.
5.  Disable public access.

**SQL Command:**
```sql
CREATE USER [eshop-api-dev-xyz] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [eshop-api-dev-xyz];
ALTER ROLE db_datawriter ADD MEMBER [eshop-api-dev-xyz];
```
*Replace `[eshop-api-dev-xyz]` with the actual name of your App Service.*

### 3. Verify
The user should exist in the database users list.
