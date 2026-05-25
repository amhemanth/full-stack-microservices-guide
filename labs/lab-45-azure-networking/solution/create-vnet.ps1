# Azure Networking - VNet Creation Script

# Variables
 = "rg-ecommerce-net"
 = "eastus"
 = "vnet-ecommerce"

# 1. Create Resource Group
Write-Host "Creating Resource Group..."
az group create --name  --location 

# 2. Create Virtual Network
Write-Host "Creating VNet: ..."
az network vnet create 
  --name  
  --resource-group  
  --address-prefixes 10.0.0.0/16 
  --subnet-name snet-default 
  --subnet-prefix 10.0.1.0/24

# 3. Create Additional Subnets
Write-Host "Creating Database Subnet..."
az network vnet subnet create 
  --name snet-database 
  --resource-group  
  --vnet-name  
  --address-prefixes 10.0.2.0/24

Write-Host "Creating Web Integration Subnet..."
az network vnet subnet create 
  --name snet-web-integration 
  --resource-group  
  --vnet-name  
  --address-prefixes 10.0.3.0/24 
  --delegations Microsoft.Web/serverFarms

Write-Host "Networking Infrastructure Created!"
Write-Host "VNet:  (10.0.0.0/16)"
Write-Host " - snet-default (10.0.1.0/24)"
Write-Host " - snet-database (10.0.2.0/24)"
Write-Host " - snet-web-integration (10.0.3.0/24) [Delegated to App Service]"

# Cleanup
# az group delete --name  --yes --no-wait
