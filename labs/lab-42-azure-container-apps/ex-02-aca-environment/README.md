# Exercise 42.02: ACA Environment

## 🎯 Goal
Create the Azure Container Apps Environment, which acts as a secure boundary for our apps.

## 📋 Instructions

### 1. Install Extension
Ensure you have the containerapp extension.
```bash
az extension add --name containerapp --upgrade
az provider register --namespace Microsoft.App
az provider register --namespace Microsoft.OperationalInsights
```

### 2. Create Environment
This command creates the environment and a default Log Analytics workspace.
```bash
az containerapp env create \
  --name env-eshop \
  --resource-group rg-eshop-aca \
  --location eastus
```

### 3. Verify
Check if the environment is created.
```bash
az containerapp env show --name env-eshop --resource-group rg-eshop-aca --output table
```
