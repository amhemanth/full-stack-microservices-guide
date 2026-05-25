# Azure Container Apps - Deployment Script

# Variables
 = "rg-ecommerce-aca"
 = "eastus"
 = "env-ecommerce-aca"
 = "app-ecommerce-api"

# 1. Create Resource Group
Write-Host "Creating Resource Group..."
az group create --name  --location 

# 2. Create Container Apps Environment
# This requires the 'containerapp' extension: az extension add --name containerapp --upgrade
Write-Host "Creating ACA Environment (this may take a few minutes)..."
az containerapp env create 
  --name  
  --resource-group  
  --location 

# 3. Deploy Container App
# We are using a public sample image. In a real scenario, you would use your ACR image.
Write-Host "Deploying Container App..."
az containerapp create 
  --name  
  --resource-group  
  --environment  
  --image mcr.microsoft.com/azuredocs/aci-helloworld 
  --target-port 80 
  --ingress 'external' 
  --query properties.configuration.ingress.fqdn

Write-Host "Deployment Complete!"
Write-Host "Use the FQDN output above to access your app."

# Cleanup
# az group delete --name  --yes --no-wait
