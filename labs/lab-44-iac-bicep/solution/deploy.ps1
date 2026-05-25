# Deploy Bicep Template

 = "rg-ecommerce-bicep"
 = "eastus"

# 1. Create Resource Group
Write-Host "Creating Resource Group..."
az group create --name  --location 

# 2. Deploy Bicep
Write-Host "Deploying Bicep Template..."
az deployment group create 
  --resource-group  
  --template-file main.bicep 
  --parameters appNamePrefix='bicep-lab'

Write-Host "Deployment Complete!"
