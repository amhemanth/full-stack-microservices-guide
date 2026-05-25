# Exercise 39.01: Create Resources

##  Goal
Provision the necessary Azure resources using the Azure CLI.

##  Instructions

### 1. Login and Set Subscription
`ash
az login
az account set --subscription "YOUR_SUBSCRIPTION_ID"
`

### 2. Create Resource Group
`ash
az group create --name rg-eshop-dev --location eastus
`

### 3. Create App Service Plan
We will use the **B1** (Basic) tier for cost savings, but **S1** (Standard) is recommended for production (supports auto-scale).
`ash
az appservice plan create \
  --name plan-eshop-dev \
  --resource-group rg-eshop-dev \
  --sku B1 \
  --is-linux
`

### 4. Create Web Apps
We need two apps: one for the API, one for the Frontend.
*Note: App names must be globally unique. Append your initials or a random number.*

`ash
# Create API App
az webapp create \
  --name app-eshop-api-dev-YOURNAME \
  --resource-group rg-eshop-dev \
  --plan plan-eshop-dev \
  --runtime "DOTNETCORE:8.0"

# Create Frontend App
az webapp create \
  --name app-eshop-web-dev-YOURNAME \
  --resource-group rg-eshop-dev \
  --plan plan-eshop-dev \
  --runtime "NODE:18-lts"
`

##  Verification
Go to the [Azure Portal](https://portal.azure.com) and verify the resources exist in g-eshop-dev.
