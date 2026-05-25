# Exercise 45.01: VNet Setup

## 🎯 Goal
Create a Virtual Network (VNet) with dedicated subnets for the App Service (Integration) and Data services (Private Endpoints).

## 📋 Instructions

### 1. Create VNet
```bash
az network vnet create \
  --resource-group rg-eshop-bicep \
  --name vnet-eshop \
  --address-prefixes 10.0.0.0/16 \
  --subnet-name snet-app \
  --subnet-prefix 10.0.1.0/24
```

### 2. Create Data Subnet
This subnet will host the Private Endpoints.
```bash
az network vnet subnet create \
  --resource-group rg-eshop-bicep \
  --vnet-name vnet-eshop \
  --name snet-data \
  --address-prefixes 10.0.2.0/24 \
  --disable-private-endpoint-network-policies true
```

### 3. Delegate App Subnet
App Service VNet Integration requires the subnet to be delegated to `Microsoft.Web/serverFarms`.
```bash
az network vnet subnet update \
  --resource-group rg-eshop-bicep \
  --vnet-name vnet-eshop \
  --name snet-app \
  --delegations Microsoft.Web/serverFarms
```

### 4. Verify
```bash
az network vnet subnet list --resource-group rg-eshop-bicep --vnet-name vnet-eshop --output table
```
