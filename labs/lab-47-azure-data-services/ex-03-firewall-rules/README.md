# Exercise 47.03: Firewall Rules

## 🎯 Goal
Configure firewall rules to allow your local machine to connect to the SQL Server.

## 📋 Instructions

### 1. Get Your IP
Go to [whatismyip.com](https://whatismyip.com) or run:
```bash
curl ifconfig.me
```

### 2. Add Firewall Rule
```bash
MY_IP=$(curl -s ifconfig.me)

az sql server firewall-rule create \
  --resource-group rg-eshop-data \
  --server $SERVER_NAME \
  --name AllowMyIP \
  --start-ip-address $MY_IP \
  --end-ip-address $MY_IP
```

### 3. Allow Azure Services
To allow App Service (if not using VNet) to connect, enable "Allow Azure Services".
```bash
az sql server firewall-rule create \
  --resource-group rg-eshop-data \
  --server $SERVER_NAME \
  --name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0
```
*Note: This allows ANY Azure resource to connect. VNet Integration (Lab 45) is more secure.*
