# Exercise 44.03: Main Template

## 🎯 Goal
Orchestrate the deployment of all modules using a `main.bicep` file.

## 📋 Instructions

### 1. Create Main File
Create `infra/main.bicep`.

```bicep
param location string = resourceGroup().location
param appNamePrefix string = 'eshop'
param environment string = 'dev'
@secure()
param sqlPassword string

var uniqueSuffix = uniqueString(resourceGroup().id)
var apiName = '${appNamePrefix}-api-${environment}-${uniqueSuffix}'
var webName = '${appNamePrefix}-web-${environment}-${uniqueSuffix}'
var sqlServerName = '${appNamePrefix}-sql-${environment}-${uniqueSuffix}'
var redisName = '${appNamePrefix}-redis-${environment}-${uniqueSuffix}'

module sql 'modules/sql.bicep' = {
  name: 'sqlDeploy'
  params: {
    location: location
    serverName: sqlServerName
    dbName: 'CatalogDB'
    adminLogin: 'saadmin'
    adminPassword: sqlPassword
  }
}

module redis 'modules/redis.bicep' = {
  name: 'redisDeploy'
  params: {
    location: location
    redisName: redisName
  }
}

module api 'modules/webapp.bicep' = {
  name: 'apiDeploy'
  params: {
    location: location
    appName: apiName
  }
}

module web 'modules/webapp.bicep' = {
  name: 'webDeploy'
  params: {
    location: location
    appName: webName
  }
}

output apiUrl string = api.outputs.hostName
output webUrl string = web.outputs.hostName
```

### 2. Review
Notice how `main.bicep` calls the modules we created in the previous exercise. It generates unique names and passes parameters down.
