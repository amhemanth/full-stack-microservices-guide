# Exercise 39.04: Configuration

##  Goal
Connect the Frontend to the API, and the API to the Database using App Settings.

##  Instructions

### 1. Configure API Database Connection
Instead of hardcoding connection strings, we set them in Azure.
`ash
az webapp config appsettings set \
  --resource-group rg-eshop-dev \
  --name app-eshop-api-dev-YOURNAME \
  --settings "ConnectionStrings:CatalogDb=Server=tcp:myserver.database.windows.net;..."
`

### 2. Configure Frontend API URL
The Angular app needs to know where the API is.
*Note: Since Angular is client-side, environment variables are usually baked in at build time. However, we can use a 'config.json' loaded at runtime.*

**Alternative:** If using a Node.js backend-for-frontend (BFF), set the variable there.
`ash
az webapp config appsettings set \
  --resource-group rg-eshop-dev \
  --name app-eshop-web-dev-YOURNAME \
  --settings "ApiUrl=https://app-eshop-api-dev-YOURNAME.azurewebsites.net"
`

### 3. Enable CORS on API
Allow the frontend to call the API.
`ash
az webapp cors add \
  --resource-group rg-eshop-dev \
  --name app-eshop-api-dev-YOURNAME \
  --allowed-origins "https://app-eshop-web-dev-YOURNAME.azurewebsites.net"
`

##  Verification
Refresh the frontend. It should now successfully fetch data from the API.
