# Exercise 47.01: SQL Provisioning

## 🎯 Goal
Provision an Azure SQL Server and a single Database.

## 📋 Instructions

### 1. Create Resource Group
```bash
az group create --name rg-eshop-data --location eastus
```

### 2. Create SQL Server
Replace `eshop-sql-server-123` with a unique name.
```bash
SERVER_NAME=eshop-sql-server-123
ADMIN_USER=saadmin
ADMIN_PASS=YourStrongPassword123!

az sql server create \
  --resource-group rg-eshop-data \
  --name $SERVER_NAME \
  --location eastus \
  --admin-user $ADMIN_USER \
  --admin-password $ADMIN_PASS
```

### 3. Create Database
We will use the Basic tier (DTU model) for cost efficiency in this lab.
```bash
az sql db create \
  --resource-group rg-eshop-data \
  --server $SERVER_NAME \
  --name CatalogDB \
  --service-objective Basic
```

### 4. Verify
```bash
az sql db list --resource-group rg-eshop-data --server $SERVER_NAME --output table
```
