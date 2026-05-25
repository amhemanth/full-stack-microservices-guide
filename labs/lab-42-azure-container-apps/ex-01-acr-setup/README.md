# Exercise 42.01: ACR Setup

## 🎯 Goal
Create an Azure Container Registry (ACR) and push your local Docker images to it.

## 📋 Instructions

### 1. Create Resource Group
```bash
az group create --name rg-eshop-aca --location eastus
```

### 2. Create ACR
Registry name must be globally unique. Replace `eshopregistry123` with a unique name.
```bash
az acr create --resource-group rg-eshop-aca --name eshopregistry123 --sku Basic --admin-enabled true
```

### 3. Login to ACR
```bash
az acr login --name eshopregistry123
```

### 4. Tag Images
Tag your local images with the ACR login server name.
```bash
# Get Login Server
ACR_NAME=eshopregistry123
ACR_SERVER=$ACR_NAME.azurecr.io

# Tag API
docker tag eshop-api:v1 $ACR_SERVER/eshop-api:v1

# Tag Web
docker tag eshop-web:v1 $ACR_SERVER/eshop-web:v1
```

### 5. Push Images
```bash
docker push $ACR_SERVER/eshop-api:v1
docker push $ACR_SERVER/eshop-web:v1
```

### 6. Verify
Check the repositories in the portal or via CLI.
```bash
az acr repository list --name $ACR_NAME --output table
```
