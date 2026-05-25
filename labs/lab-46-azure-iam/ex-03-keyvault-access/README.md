# Exercise 46.03: Key Vault Access

## 🎯 Goal
Create a Key Vault, store a secret (e.g., Redis connection string), and grant the App Service access.

## 📋 Instructions

### 1. Create Key Vault
```bash
KV_NAME=kv-eshop-${RANDOM}
az keyvault create --name $KV_NAME --resource-group rg-eshop-bicep --location eastus
```

### 2. Add Secret
Let's store the Redis connection string here.
```bash
REDIS_KEY=$(az redis list-keys -g rg-eshop-bicep -n $REDIS_NAME --query primaryKey -o tsv)
REDIS_CONN="$REDIS_NAME.redis.cache.windows.net:6380,password=$REDIS_KEY,ssl=True,abortConnect=False"

az keyvault secret set --vault-name $KV_NAME --name "ConnectionStrings--Redis" --value "$REDIS_CONN"
```

### 3. Grant Access
Grant the App Service's Managed Identity the "Key Vault Secrets User" role.
```bash
az role assignment create \
  --role "Key Vault Secrets User" \
  --assignee $PRINCIPAL_ID \
  --scope "/subscriptions/$(az account show --query id -o tsv)/resourceGroups/rg-eshop-bicep/providers/Microsoft.KeyVault/vaults/$KV_NAME"
```

### 4. Verify
Check Access Policies or Role Assignments in the Key Vault blade in the portal.
