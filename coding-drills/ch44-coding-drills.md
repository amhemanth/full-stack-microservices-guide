# Chapter 44: Iac Bicep - Coding Drills

## 🏋️ Drill 1: IaC Bicep

**Task:** Write a Bicep snippet to create a Storage Account.



**Solution:**


```bicep
resource stg 'Microsoft.Storage/storageAccounts@2021-04-01' = {
  name: 'mystorage'
  location: 'eastus'
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
}
```


## 🏋️ Drill 2: Parameters

**Task:** How do you define a parameter in Bicep?



**Solution:**


```bicep
param location string = resourceGroup().location
```

