# Exercise 47.02: Redis Provisioning

## 🎯 Goal
Provision an Azure Cache for Redis instance.

## 📋 Instructions

### 1. Create Redis Cache
This can take 15-20 minutes.
Replace `eshop-redis-123` with a unique name.
```bash
REDIS_NAME=eshop-redis-123

az redis create \
  --resource-group rg-eshop-data \
  --name $REDIS_NAME \
  --location eastus \
  --sku Basic \
  --vm-size c0
```

### 2. Verify
Check the status. It will say "Creating" for a while.
```bash
az redis show --resource-group rg-eshop-data --name $REDIS_NAME --query provisioningState
```
Wait until it says "Succeeded".
