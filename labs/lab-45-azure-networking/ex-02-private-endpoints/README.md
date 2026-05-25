# Exercise 45.02: Private Endpoints

## 🎯 Goal
Secure the SQL Database and Redis Cache by disabling public access and creating Private Endpoints.

## 📋 Instructions

### 1. Get Resource IDs
Replace names with your actual resource names from Lab 44.
```bash
SQL_SERVER_NAME=$(az sql server list -g rg-eshop-bicep --query "[0].name" -o tsv)
SQL_ID=$(az sql server show -g rg-eshop-bicep -n $SQL_SERVER_NAME --query id -o tsv)

REDIS_NAME=$(az redis list -g rg-eshop-bicep --query "[0].name" -o tsv)
REDIS_ID=$(az redis show -g rg-eshop-bicep -n $REDIS_NAME --query id -o tsv)
```

### 2. Disable Public Access (SQL)
```bash
az sql server update \
  --resource-group rg-eshop-bicep \
  --name $SQL_SERVER_NAME \
  --public-network-access Disabled
```

### 3. Create Private Endpoint (SQL)
```bash
az network private-endpoint create \
  --resource-group rg-eshop-bicep \
  --name pe-sql \
  --vnet-name vnet-eshop \
  --subnet snet-data \
  --private-connection-resource-id $SQL_ID \
  --group-id sqlServer \
  --connection-name con-sql
```

### 4. Create Private Endpoint (Redis)
*Note: Redis Basic SKU doesn't support VNet Injection, but it supports Private Endpoints (Standard/Premium recommended for prod).*
For this lab, if you used Basic, you might need to upgrade to Standard or skip Redis PE if not supported in your region/SKU. Assuming Standard or supported Basic:
```bash
az network private-endpoint create \
  --resource-group rg-eshop-bicep \
  --name pe-redis \
  --vnet-name vnet-eshop \
  --subnet snet-data \
  --private-connection-resource-id $REDIS_ID \
  --group-id redisCache \
  --connection-name con-redis
```
