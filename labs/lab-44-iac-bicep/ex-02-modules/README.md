# Exercise 44.02: Modules

## 🎯 Goal
Create reusable Bicep modules for App Service, SQL Database, and Redis.

## 📋 Instructions

### 1. Create Modules Directory
Create `infra/modules`.

### 2. App Service Module
Create `infra/modules/webapp.bicep`.

```bicep
param location string
param appName string
param planSku string = 'B1'

resource appServicePlan 'Microsoft.Web/serverfarms@2022-03-01' = {
  name: '${appName}-plan'
  location: location
  sku: {
    name: planSku
  }
}

resource webApp 'Microsoft.Web/sites@2022-03-01' = {
  name: appName
  location: location
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
  }
}

output hostName string = webApp.properties.defaultHostName
```

### 3. SQL Database Module
Create `infra/modules/sql.bicep`.

```bicep
param location string
param serverName string
param dbName string
param adminLogin string
@secure()
param adminPassword string

resource sqlServer 'Microsoft.Sql/servers@2022-05-01-preview' = {
  name: serverName
  location: location
  properties: {
    administratorLogin: adminLogin
    administratorLoginPassword: adminPassword
  }
}

resource sqlDb 'Microsoft.Sql/servers/databases@2022-05-01-preview' = {
  parent: sqlServer
  name: dbName
  location: location
  sku: {
    name: 'Basic'
    tier: 'Basic'
  }
}

output serverFqdn string = sqlServer.properties.fullyQualifiedDomainName
```

### 4. Redis Module
Create `infra/modules/redis.bicep`.

```bicep
param location string
param redisName string

resource redis 'Microsoft.Cache/Redis@2023-04-01' = {
  name: redisName
  location: location
  properties: {
    sku: {
      name: 'Basic'
      family: 'C'
      capacity: 0
    }
  }
}

output hostName string = redis.properties.hostName
```
