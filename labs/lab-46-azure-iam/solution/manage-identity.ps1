# Azure IAM - Managed Identity Script

# Variables
 = "rg-ecommerce-iam"
 = "eastus"
 = "id-ecommerce-app"

# 1. Create Resource Group
Write-Host "Creating Resource Group..."
az group create --name  --location 

# 2. Create User Assigned Managed Identity
Write-Host "Creating Managed Identity: ..."
 = az identity create --name  --resource-group  --location  | ConvertFrom-Json

Write-Host "Identity Created!"
Write-Host "Principal ID: "
Write-Host "Client ID: "

# 3. Assign Role (RBAC)
# We will give this identity 'Reader' access to the Resource Group
# In a real scenario, you might give 'Key Vault Secrets User' or 'SQL Server Contributor'
Write-Host "Assigning 'Reader' role to the identity on the Resource Group..."

 = az account show --query id --output tsv
 = "/subscriptions//resourceGroups/"

az role assignment create 
  --assignee  
  --role "Reader" 
  --scope 

Write-Host "Role Assignment Complete!"
Write-Host "This identity can now read resources in , but cannot modify them."

# Cleanup
# az group delete --name  --yes --no-wait
