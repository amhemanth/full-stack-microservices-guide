# Exercise 47.04: Connection Strings

## 🎯 Goal
Retrieve and format the connection strings for your application.

## 📋 Instructions

### 1. SQL Connection String
```bash
echo "Server=tcp:$SERVER_NAME.database.windows.net,1433;Database=CatalogDB;User ID=$ADMIN_USER;Password=$ADMIN_PASS;Encrypt=true;Connection Timeout=30;"
```

### 2. Redis Connection String
```bash
REDIS_KEY=$(az redis list-keys -g rg-eshop-data -n $REDIS_NAME --query primaryKey -o tsv)
echo "$REDIS_NAME.redis.cache.windows.net:6380,password=$REDIS_KEY,ssl=True,abortConnect=False"
```

### 3. Save Them
Copy these strings. You will use them in your `appsettings.json` or Azure App Service Configuration.
