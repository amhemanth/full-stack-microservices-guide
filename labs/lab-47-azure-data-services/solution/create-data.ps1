# Azure Data Services - Provisioning Script

# Variables
 = "rg-ecommerce-data"
 = "eastus"
 = "ststore" + (Get-Random)
 = "sql-ecommerce-" + (Get-Random)
 = "EcommerceDB"
 = "sqladmin"
 = "P@ssword1234!" # In real life, use a secure prompt or Key Vault!

# 1. Create Resource Group
Write-Host "Creating Resource Group..."
az group create --name  --location 

# 2. Create Storage Account (Blob)
Write-Host "Creating Storage Account: ..."
az storage account create 
  --name  
  --resource-group  
  --location  
  --sku Standard_LRS 
  --kind StorageV2

# 3. Create SQL Server & Database
Write-Host "Creating SQL Server: ..."
az sql server create 
  --name  
  --resource-group  
  --location  
  --admin-user  
  --admin-password 

Write-Host "Creating SQL Database:  (Basic Tier)..."
az sql db create 
  --resource-group  
  --server  
  --name  
  --service-objective Basic

# 4. Allow Azure Services to access SQL
Write-Host "Configuring Firewall..."
az sql server firewall-rule create 
  --resource-group  
  --server  
  --name AllowAzureServices 
  --start-ip-address 0.0.0.0 
  --end-ip-address 0.0.0.0

Write-Host "Data Services Created!"
Write-Host "Storage Account: "
Write-Host "SQL Server: .database.windows.net"
Write-Host "Database: "
Write-Host "Admin User: "

# Cleanup
# az group delete --name  --yes --no-wait
