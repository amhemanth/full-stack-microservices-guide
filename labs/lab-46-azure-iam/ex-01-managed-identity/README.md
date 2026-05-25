# Exercise 46.01: Managed Identity

## 🎯 Goal
Enable System-Assigned Managed Identity for the App Service.

## 📋 Instructions

### 1. Enable Identity
```bash
APP_NAME=$(az webapp list -g rg-eshop-bicep --query "[?starts_with(name, 'eshop-api')].name" -o tsv)

az webapp identity assign \
  --resource-group rg-eshop-bicep \
  --name $APP_NAME
```

### 2. Get Principal ID
We need the Object ID (Principal ID) of the identity to grant permissions later.
```bash
PRINCIPAL_ID=$(az webapp identity show --resource-group rg-eshop-bicep --name $APP_NAME --query principalId -o tsv)
echo "Principal ID: $PRINCIPAL_ID"
```

### 3. Verify
Go to the Azure Portal > App Service > Settings > Identity. You should see "Status: On".
