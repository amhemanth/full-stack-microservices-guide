# Exercise 45.04: Private DNS

## 🎯 Goal
Set up Private DNS Zones so the App Service can resolve `server.database.windows.net` to the private IP (e.g., `10.0.2.5`) instead of the public IP.

## 📋 Instructions

### 1. Create Private DNS Zone (SQL)
```bash
az network private-dns zone create \
  --resource-group rg-eshop-bicep \
  --name privatelink.database.windows.net
```

### 2. Link Zone to VNet
```bash
az network private-dns link vnet create \
  --resource-group rg-eshop-bicep \
  --zone-name privatelink.database.windows.net \
  --name link-to-vnet \
  --virtual-network vnet-eshop \
  --registration-enabled false
```

### 3. Create DNS Record Group
We need to map the SQL Server name to the Private Endpoint IP.
```bash
# Get Private Endpoint IP
PE_IP=$(az network private-endpoint show -g rg-eshop-bicep -n pe-sql --query "customDnsConfigs[0].ipAddresses[0]" -o tsv)

# Create Record
az network private-dns record-set a create \
  --resource-group rg-eshop-bicep \
  --zone-name privatelink.database.windows.net \
  --name $SQL_SERVER_NAME \
  --ttl 3600

az network private-dns record-set a add-record \
  --resource-group rg-eshop-bicep \
  --zone-name privatelink.database.windows.net \
  --record-set-name $SQL_SERVER_NAME \
  --ipv4-address $PE_IP
```

### 4. Repeat for Redis
Zone name: `privatelink.redis.cache.windows.net`
Follow the same steps (Create Zone -> Link VNet -> Create Record).
