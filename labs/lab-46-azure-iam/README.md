# Lab 46: Identity & Access Management

**Estimated Time:** 90 minutes
**Difficulty:** 🟡 Intermediate

## 🎯 Objectives
In this lab, you will implement "Passwordless" authentication using Azure Managed Identities. The App Service will authenticate to SQL Database and Key Vault without storing any secrets in the configuration.

## 📋 Exercises
| Exercise | Description |
| :--- | :--- |
| **[Exercise 01: Managed Identity](ex-01-managed-identity/README.md)** | Enable System-Assigned Managed Identity for the App Service. |
| **[Exercise 02: SQL Authentication](ex-02-sql-auth/README.md)** | Configure Azure SQL Database to accept Azure AD authentication. |
| **[Exercise 03: Key Vault Access](ex-03-keyvault-access/README.md)** | Create a Key Vault and grant the App Service access to secrets. |
| **[Exercise 04: Code Update](ex-04-code-update/README.md)** | Update the .NET application to use `DefaultAzureCredential`. |
| **[Exercise 05: Verification](ex-05-verification/README.md)** | Deploy and verify the application works without connection strings. |

## 🛠️ Prerequisites
*   Azure Subscription.
*   Azure CLI installed.
*   Completed **Lab 45** (Networking).

## 🚀 Getting Started
1.  Open your terminal.
2.  Log in to Azure: `az login`.
3.  Proceed to **[Exercise 01](ex-01-managed-identity/README.md)**.
...

### Step 2: Implementation
...

### Step 3: Verification
...

## 📝 Submission
- Commit your changes
- Push to your repository
