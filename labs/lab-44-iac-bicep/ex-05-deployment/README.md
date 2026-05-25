# Exercise 44.05: Deployment

## 🎯 Goal
Deploy the entire infrastructure stack using Azure CLI and Bicep.

## 📋 Instructions

### 1. Deploy
Run the deployment command using the parameter file.

```bash
az deployment group create \
  --resource-group rg-eshop-bicep \
  --template-file infra/main.bicep \
  --parameters infra/main.bicepparam
```

### 2. Monitor
Watch the deployment in the terminal or go to the Azure Portal > Resource Group > Deployments. You will see the nested deployments (modules) running.

### 3. Verify Resources
Once finished, check the Resource Group. You should see:
*   2 App Services (API, Web)
*   2 App Service Plans
*   1 SQL Server & Database
*   1 Redis Cache

### 4. Clean Up
Delete the resource group to avoid costs.
```bash
az group delete --name rg-eshop-bicep --yes --no-wait
```
