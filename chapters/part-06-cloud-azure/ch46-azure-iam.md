# Chapter 46: Identity & Access Management

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 45 (Azure Networking)
**Labs:** Lab 46

---

## Chapter Overview

Storing connection strings with passwords in configuration files (even if encrypted) is a security risk. **Managed Identity** allows Azure resources to authenticate with each other without storing credentials in your code.

In this chapter, we will eliminate passwords from our application by using Managed Identities to connect to SQL Database, Redis, and Key Vault.

---

## 🔬 Lab 46: Identity & Access Management

In this lab, you will implement passwordless authentication.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Enable Managed Identity** | Turn on System-Assigned Managed Identity for the App Service. | 10 min |
| **2** | **SQL Authentication** | Configure SQL Database to accept Azure AD authentication. | 20 min |
| **3** | **Key Vault Access** | Grant the App Service access to Key Vault secrets. | 15 min |
| **4** | **Update Code** | Refactor the .NET application to use `DefaultAzureCredential`. | 20 min |
| **5** | **Verify** | Deploy and confirm the app works without connection strings in app settings. | 15 min |

> **[Open Lab 46 Instructions](../../labs/lab-46-azure-iam/README.md)**

---

## 📚 Core Concepts

### 1. Managed Identity
An identity in Azure Active Directory (Entra ID) that is automatically managed by Azure.
*   **System-Assigned:** Tied to the lifecycle of the resource (e.g., App Service). If you delete the app, the identity is deleted.
*   **User-Assigned:** Created as a standalone Azure resource. Can be assigned to multiple resources.

### 2. Role-Based Access Control (RBAC)
Instead of sharing a connection string (which usually has full admin rights), we grant specific roles to the Managed Identity.
*   **Key Vault Secrets User:** Can read secrets.
*   **Storage Blob Data Contributor:** Can read/write blobs.
*   **SQL Server Contributor:** (Not exactly RBAC, but similar concept in SQL).

### 3. DefaultAzureCredential
The `Azure.Identity` library provides the `DefaultAzureCredential` class. It attempts to authenticate using multiple methods in a specific order:
1.  Environment Variables
2.  Managed Identity (when running in Azure)
3.  Visual Studio / VS Code / Azure CLI (when running locally)

This means the **same code** works locally (using your developer identity) and in Azure (using Managed Identity).

```csharp
// Connect to Blob Storage using Managed Identity
var client = new BlobServiceClient(
    new Uri("https://myaccount.blob.core.windows.net"),
    new DefaultAzureCredential());
```

---

## ➡️ Next Steps

We have a secure, scalable, and automated infrastructure. Now let's look at the data services themselves in more detail.

In **Chapter 47: Provisioning Azure Data Services**, we will dive deeper into configuring SQL and Cosmos DB.

---

## Key Takeaways
- **Managed Identity** eliminates the need for secrets in code.
- **RBAC** provides fine-grained access control.
- **DefaultAzureCredential** simplifies authentication across environments.
- **Zero Trust:** Never trust the network; always authenticate.
# Grant Contributor role to user for resource group
az role assignment create \
  --assignee john@company.onmicrosoft.com \
  --role Contributor \
  --scope /subscriptions/{subscription}/resourceGroups/mygroup

# Grant Reader role to group for subscription
az role assignment create \
  --assignee Developers \
  --role Reader \
  --scope /subscriptions/{subscription}

# View role assignments
az role assignment list \
  --scope /subscriptions/{subscription}/resourceGroups/mygroup
```

---

## Service Principals

Application identity for authentication (like user for apps):

```bash
# Create service principal
az ad sp create-for-rbac \
  --name myapp \
  --role Contributor \
  --scopes /subscriptions/{subscription}/resourceGroups/mygroup

# Output:
# {
#   "appId": "abc123...",
#   "displayName": "myapp",
#   "password": "xyz789...",
#   "tenant": "tenant-id..."
# }
```

### Service Principal Authentication

```csharp
// Authenticate using service principal credentials
var credential = new ClientSecretCredential(
    tenantId: "tenant-id",
    clientId: "client-id",
    clientSecret: "client-secret"
);

var client = new BlobContainerClient(
    new Uri("https://mystg.blob.core.windows.net/mycontainer"),
    credential
);

await client.UploadBlobAsync("file.txt", stream);
```

---

## Managed Identities

Application identity without managing credentials:

```bash
# Enable managed identity on App Service
az webapp identity assign \
  --name myapp \
  --resource-group mygroup

# Retrieve object ID
az webapp identity show \
  --name myapp \
  --resource-group mygroup
```

### System-Assigned vs User-Assigned

```
System-Assigned:
  - One per resource
  - Deleted with resource
  - Simpler

User-Assigned:
  - Shared across resources
  - Managed independently
  - More flexible
```

### C# Code

```csharp
// Using Managed Identity (no credentials in code)
var credential = new DefaultAzureCredential();

// Works in:
// - App Service
// - Azure Functions
// - Container Apps
// - AKS
// - VMs (with MSI extension)

var kvUri = "https://myvault.vault.azure.net";
var client = new SecretClient(new Uri(kvUri), credential);
var secret = await client.GetSecretAsync("ConnectionString");
```

---

## OAuth 2.0 & OpenID Connect

### OAuth 2.0 Flow

Authorization flow for delegated access:

```mermaid
graph TB
    A["User<br/>(Resource Owner)"] -->|1. Click 'Login with Azure'| B["Web App<br/>(Client)"]
    B -->|2. Redirect to Azure AD| C["Azure AD<br/>(Authorization Server)"]
    C -->|3. User authenticates| A
    A -->|4. Grant permission| C
    C -->|5. Return auth code| B
    B -->|6. Exchange code for token| C
    C -->|7. Return access token| B
    B -->|8. Call API with token| D["Resource Server<br/>(API)"]
    D -->|9. Return data| B
    
    style A fill:#28A745
    style B fill:#2496ED
    style C fill:#FFA500
    style D fill:#17A2B8
```

### OpenID Connect

OAuth 2.0 + ID tokens + user info endpoint

```csharp
// Secure web application with Azure AD
builder.Services.AddAuthentication(OpenIdConnectDefaults.AuthenticationScheme)
    .AddMicrosoftIdentityWebApp(builder.Configuration.GetSection("AzureAd"));

builder.Services.AddAuthorization();

var app = builder.Build();

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/profile", () => "Authenticated user only")
    .RequireAuthorization();

app.Run();
```

### appsettings.json Configuration

```json
{
  "AzureAd": {
    "Instance": "https://login.microsoftonline.com/",
    "TenantId": "tenant-id",
    "ClientId": "client-id",
    "ClientSecret": "client-secret",
    "CallbackPath": "/signin-oidc",
    "SignedOutCallbackPath": "/signout-callback-oidc"
  }
}
```

---

## Conditional Access

Multi-factor authentication and risk-based policies:

```bash
# Require MFA for all users
az ad conditional-access policy create \
  --display-name "Require MFA" \
  --conditions users="all" \
  --grant-controls mfa \
  --state enabled
```

### Policy Examples

- Require MFA for high-risk sign-ins
- Block access from untrusted locations
- Require compliant devices
- Require password change if compromised

---

## API Permissions

Control what scopes (permissions) apps can access:

```csharp
// Request specific permissions (scopes)
var scopes = new[] { "https://graph.microsoft.com/.default" };

var credential = new InteractiveBrowserCredential();

var client = new GraphServiceClient(credential);

// List all users
var users = await client.Users.GetAsync();
```

### Consent Flow

**Admin Consent (for enterprise):**
```
App requests permission → Admin reviews → Users don't see consent screen
```

**User Consent (for consumer):**
```
App requests permission → User reviews → User grants/denies
```

---

## Auditing & Monitoring

```bash
# View sign-in logs
az ad user get-member-groups \
  --id john@company.onmicrosoft.com

# Track role assignments
az role assignment list \
  --scope /subscriptions/{subscription}

# View audit logs in Portal
# Azure AD → Audit logs → Filter by activity, date, user
```

---

## Interview Q&A

**Q: What's the difference between Managed Identity and Service Principal?**

A: Managed Identity: credentials managed by Azure, no secret rotation. Service Principal: you manage credentials, rotated manually.

**Q: When would you use System-Assigned vs User-Assigned Managed Identity?**

A: System-Assigned: simple, one service per resource. User-Assigned: shared identity across services, centralized management.

**Q: What does the OAuth 2.0 refresh token do?**

A: Allows getting new access tokens without user re-authenticating. Access token expires (hours), refresh token lasts longer (days).

**Q: How does Conditional Access improve security?**

A: Risk-based authentication. Compromised users detected, unusual locations flagged, MFA enforced for risky sign-ins.

---

## Common Pitfalls

### ❌ Hardcoding Service Principal Secret

```csharp
// BAD: Secret in code
var credential = new ClientSecretCredential(
    tenantId: "tenant-id",
    clientId: "client-id",
    clientSecret: "hardcoded-secret"  // ⚠️ Exposed!
);
```

**✅ Fix:** Use Managed Identity or Key Vault

```csharp
// GOOD: No secret in code
var credential = new DefaultAzureCredential();
// Or read from Key Vault
```

### ❌ Overly Permissive Roles

```bash
# BAD: Owner role to everyone
az role assignment create \
  --assignee user@company.com \
  --role Owner \
  --scope /subscriptions/{subscription}
```

**✅ Fix:** Principle of least privilege

```bash
# GOOD: Minimal required permissions
az role assignment create \
  --assignee user@company.com \
  --role "App Service Contributor" \
  --scope /subscriptions/.../resourceGroups/mygroup
```

### ❌ Forgetting to Assign Permissions

```
Problem: Managed identity created but no role assigned
Application can't access resources
Error: Authorization failed
```

**✅ Fix:** Always assign role to identity

```bash
az role assignment create \
  --assignee-object-id <managed-identity-id> \
  --role "Key Vault Secrets User" \
  --scope /subscriptions/.../vaults/myvault
```

---

## Key Takeaways

- Azure AD manages user, application, and device identities
- RBAC controls resource access (Principal + Role + Scope)
- Managed Identities eliminate credential management for Azure services
- Service Principals for external applications and CI/CD
- OAuth 2.0 enables secure delegation of access
- OpenID Connect adds authentication to OAuth 2.0
- Always use Managed Identity over Service Principal when possible
- Principle of least privilege: grant only necessary permissions
- Conditional Access adds risk-based authentication
- Audit logs track identity and access events

---

**Ready for Chapter 43: Azure Data Services!**


---

## 🧠 Interesting Questions
[Read Chapter 46 Interesting Questions](../../interesting-questions/ch46-interesting.md)

## 🎤 Interview Prep
[Read Chapter 46 Interview Questions](../../interviews/ch46-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Security in the cloud shifts from perimeter-based (firewalls) to identity-based (Zero Trust). Managed Identities and RBAC are the cornerstones of secure Azure applications.

## Questions & Answers

### Q1. What is a Managed Identity?
An identity in Azure AD (Entra ID) that is automatically managed by Azure. It eliminates the need for developers to manage credentials (passwords/keys). The application uses this identity to authenticate to other services (SQL, Key Vault, Storage).

### Q2. System-Assigned vs. User-Assigned Managed Identity?
*   **System-Assigned:** Created directly on a resource (e.g., App Service). Lifecycle is tied to that resource. If you delete the App, the identity is deleted.
*   **User-Assigned:** Created as a standalone Azure resource. Can be assigned to multiple resources. Independent lifecycle.

### Q3. What is the Principle of Least Privilege?
Granting only the minimum permissions required to perform a task. Instead of giving an app "Contributor" access to the whole subscription, give it "Storage Blob Data Reader" on a specific Storage Account.

### Q4. What is DefaultAzureCredential?
A class in the Azure SDK that simplifies authentication. It tries multiple authentication methods in order: Environment Variables -> Managed Identity -> Visual Studio/CLI credentials. This allows the same code to work locally (using your dev creds) and in Azure (using Managed Identity).

### Interview Preparation

## Questions & Answers

### Q1. How do you secure a connection string in Azure?
**Answer:**
The best way is **not to have one** (use Managed Identity).
If you *must* use one (e.g., for a legacy service):
1.  Store it in **Azure Key Vault**.
2.  Grant the App Service's Managed Identity access to the Key Vault.
3.  Use a Key Vault Reference in App Settings (@Microsoft.KeyVault(...)).

### Q2. Explain the difference between Authentication (AuthN) and Authorization (AuthZ).
**Answer:**
*   **Authentication:** Verifying *who* you are (Login, MFA, Certificates).
*   **Authorization:** Verifying *what* you can do (Permissions, RBAC, Scopes).
*   *Analogy:* AuthN is the ID badge to enter the building. AuthZ is the key card that opens specific doors.

### Q3. What is Role-Based Access Control (RBAC)?
**Answer:**
A system that provides fine-grained access management of Azure resources.
*   **Security Principal:** User, Group, or Service Principal.
*   **Role Definition:** A collection of permissions (Reader, Contributor, Owner).
*   **Scope:** The level at which access applies (Management Group, Subscription, Resource Group, Resource).

### Q4. How does Azure AD (Entra ID) integration with SQL Database work?
**Answer:**
It allows you to log in to SQL using an Azure AD identity (User or Managed Identity) instead of a SQL Login (username/password).
*   **Benefit:** Centralized identity management, MFA support, no secrets in connection strings.
*   **Mechanism:** The app requests an access token from AAD for the SQL resource and passes it during the connection handshake.



## 💻 Coding Drills
[Start Chapter 46 Coding Drills](../../coding-drills/ch46-coding-drills.md)
