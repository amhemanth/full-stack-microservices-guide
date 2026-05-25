# Exercise 43.01: Create Cluster

## 🎯 Goal
Provision an AKS cluster and configure `kubectl` to connect to it.

## 📋 Instructions

### 1. Create Resource Group
If you deleted the one from Lab 42, recreate it.
```bash
az group create --name rg-eshop-aks --location eastus
```

### 2. Create AKS Cluster
This will take about 5-10 minutes.
```bash
az aks create \
  --resource-group rg-eshop-aks \
  --name eshop-cluster \
  --node-count 2 \
  --generate-ssh-keys \
  --attach-acr eshopregistry123
```
*   `--node-count 2`: We want 2 worker nodes.
*   `--attach-acr`: Grants the cluster permission to pull images from your ACR (replace `eshopregistry123` with your actual ACR name).

### 3. Get Credentials
Configure `kubectl` to connect to the new cluster.
```bash
az aks get-credentials --resource-group rg-eshop-aks --name eshop-cluster
```

### 4. Verify Connection
```bash
kubectl get nodes
```
You should see 2 nodes with status `Ready`.
