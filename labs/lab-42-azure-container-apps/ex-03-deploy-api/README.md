# Exercise 42.03: Deploy API

## 🎯 Goal
Deploy the Catalog API to Azure Container Apps.

## 📋 Instructions

### 1. Get Registry Credentials
We need the password to pull images from ACR.
```bash
ACR_NAME=eshopregistry123
ACR_SERVER=$ACR_NAME.azurecr.io
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query "passwords[0].value" -o tsv)
```

### 2. Deploy API
```bash
az containerapp create \
  --name catalog-api \
  --resource-group rg-eshop-aca \
  --environment env-eshop \
  --image $ACR_SERVER/eshop-api:v1 \
  --registry-server $ACR_SERVER \
  --registry-username $ACR_NAME \
  --registry-password $ACR_PASSWORD \
  --target-port 8080 \
  --ingress external \
  --query properties.configuration.ingress.fqdn
```
*   `--ingress external`: Makes the API accessible from the internet.
*   `--target-port 8080`: The port our container listens on.

### 3. Verify
Copy the FQDN (Fully Qualified Domain Name) from the output and navigate to:
`https://<fqdn>/weatherforecast`
You should see the JSON response.
