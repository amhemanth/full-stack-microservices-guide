# Azure Kubernetes Service - Creation Script

# Variables
 = "rg-ecommerce-aks"
 = "eastus"
 = "aks-ecommerce-lab"

# 1. Create Resource Group
Write-Host "Creating Resource Group..."
az group create --name  --location 

# 2. Create AKS Cluster
# This will take 5-10 minutes
Write-Host "Creating AKS Cluster (this takes time)..."
az aks create 
  --resource-group  
  --name  
  --node-count 1 
  --enable-addons monitoring 
  --generate-ssh-keys

# 3. Get Credentials (configure kubectl)
Write-Host "Getting Credentials..."
az aks get-credentials --resource-group  --name  --overwrite-existing

Write-Host "Cluster Created and kubectl configured!"
Write-Host "Run 'kubectl get nodes' to verify."

# Cleanup
# az group delete --name  --yes --no-wait
