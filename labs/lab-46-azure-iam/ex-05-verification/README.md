# Exercise 46.05: Verification

## 🎯 Goal
Deploy the updated code and verify that the application works without explicit credentials.

## 📋 Instructions

### 1. Rebuild & Push Image
```bash
docker build -t $ACR_SERVER/eshop-api:v2 .
docker push $ACR_SERVER/eshop-api:v2
```

### 2. Update App Service
Update the App Service to use the new image and set the Key Vault URL.
```bash
az webapp config appsettings set \
  --resource-group rg-eshop-bicep \
  --name $APP_NAME \
  --settings KeyVault__Url=https://$KV_NAME.vault.azure.net/

az webapp config container set \
  --resource-group rg-eshop-bicep \
  --name $APP_NAME \
  --docker-custom-image-name $ACR_SERVER/eshop-api:v2
```

### 3. Remove Old Secrets
Delete the `ConnectionStrings__DefaultConnection` and `ConnectionStrings__Redis` from the App Service configuration if they were there.
```bash
az webapp config appsettings delete \
  --resource-group rg-eshop-bicep \
  --name $APP_NAME \
  --setting-names ConnectionStrings__DefaultConnection ConnectionStrings__Redis
```

### 4. Verify
Navigate to the API URL.
*   It should fetch the Redis connection string from Key Vault.
*   It should connect to SQL using Managed Identity.
*   If it works, you have successfully implemented passwordless authentication!

### 5. Clean Up
Delete the resource group.
```bash
az group delete --name rg-eshop-bicep --yes --no-wait
```
