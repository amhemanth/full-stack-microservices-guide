# Exercise 44.01: Bicep Basics

## 🎯 Goal
Create a simple Bicep file to deploy an Azure Storage Account and understand the syntax.

## 📋 Instructions

### 1. Create Directory
Create a folder named `infra` in the root of your solution.

### 2. Create Bicep File
Create `infra/storage.bicep`.

```bicep
param location string = resourceGroup().location
param storageName string = 'steshop${uniqueString(resourceGroup().id)}'

resource storageAccount 'Microsoft.Storage/storageAccounts@2022-09-01' = {
  name: storageName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    accessTier: 'Hot'
  }
}

output storageId string = storageAccount.id
```

### 3. Create Resource Group
```bash
az group create --name rg-eshop-bicep --location eastus
```

### 4. Deploy
```bash
az deployment group create \
  --resource-group rg-eshop-bicep \
  --template-file infra/storage.bicep
```

### 5. Verify
Check the output in the terminal or Azure Portal. You should see a storage account created.
