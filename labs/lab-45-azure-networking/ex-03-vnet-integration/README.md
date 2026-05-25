# Exercise 45.03: VNet Integration

## 🎯 Goal
Configure the App Service to route outbound traffic into the VNet so it can reach the Private Endpoints.

## 📋 Instructions

### 1. Get App Service Name
```bash
APP_NAME=$(az webapp list -g rg-eshop-bicep --query "[?starts_with(name, 'eshop-api')].name" -o tsv)
```

### 2. Enable VNet Integration
```bash
az webapp vnet-integration add \
  --resource-group rg-eshop-bicep \
  --name $APP_NAME \
  --vnet vnet-eshop \
  --subnet snet-app
```

### 3. Verify
```bash
az webapp vnet-integration list \
  --resource-group rg-eshop-bicep \
  --name $APP_NAME
```
You should see the VNet and subnet listed.

### 4. Repeat for Frontend (Optional)
If the frontend also needs to access private resources (e.g., if it talks to Redis directly, which it shouldn't, or if you want to secure it too), repeat the steps. For now, only the API needs to talk to SQL/Redis.
