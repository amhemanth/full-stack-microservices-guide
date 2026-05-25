# Exercise 44.04: Parameters

## 🎯 Goal
Use a `.bicepparam` file to supply values for our parameters.

## 📋 Instructions

### 1. Create Parameter File
Create `infra/main.bicepparam`.

```bicep
using 'main.bicep'

param location = 'eastus'
param appNamePrefix = 'eshop'
param environment = 'dev'
param sqlPassword = 'YourStrongPassword123!'
```

### 2. Best Practice
In a real scenario, you would NOT commit passwords to git. You would use Key Vault references or pass them via CI/CD pipeline secrets.

For this lab, ensure you add `*.bicepparam` to `.gitignore` if you are using git, or just be careful.
