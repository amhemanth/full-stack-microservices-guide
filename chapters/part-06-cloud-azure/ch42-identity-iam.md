# Chapter 42: Identity & Access Management (IAM)

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 37 (Azure Fundamentals)  
**Labs:** Lab 42

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Configure** Azure Active Directory (Azure AD) and tenant management
2. **Implement** Role-Based Access Control (RBAC) for resource access
3. **Create** service principals and managed identities for applications
4. **Manage** multi-tenant applications and consent flows
5. **Secure** applications with OAuth 2.0 and OpenID Connect
6. **Monitor** identity and access events with Azure AD Sign-in Logs

---

## Azure Active Directory (Azure AD)

Identity and access service for users, applications, and devices.

### Azure AD Concepts

```mermaid
graph TB
    A["Azure Tenant<br/>(Organization)"] --> B["Users<br/>(Employees)"]
    A --> C["Applications<br/>(SaaS, Custom)"]
    A --> D["Devices<br/>(Laptops, Phones)"]
    A --> E["Groups<br/>(Team, Department)"]
    
    B --> B1["User Identity<br/>(john@company.com)"]
    C --> C1["Service Principal<br/>(App Identity)"]
    D --> D1["Device Identity<br/>(BitLocker, Intune)"]
    E --> E1["Members"]
    
    style A fill:#FFA500
    style B fill:#28A745
    style C fill:#2496ED
    style D fill:#17A2B8
    style E fill:#9932CC
```

### Create User

```bash
# Create user in Azure AD
az ad user create \
  --display-name "John Smith" \
  --user-principal-name john@company.onmicrosoft.com \
  --password "TempPassword123!" \
  --force-change-password-next-sign-in
```

### Create Group

```bash
# Create group
az ad group create \
  --display-name "Developers" \
  --mail-nickname developers

# Add user to group
az ad group member add \
  --group "Developers" \
  --member-id "john@company.onmicrosoft.com"
```

---

## Role-Based Access Control (RBAC)

Three-part permission model: Principal + Role + Scope

```mermaid
graph TB
    A["Principal<br/>(User, Group,<br/>Service Principal)"] -->|Has Role| B["Role<br/>(Contributor,<br/>Reader, etc)"]
    B -->|At Scope| C["Scope<br/>(Subscription,<br/>Resource Group,<br/>Resource)"]
    
    style A fill:#28A745
    style B fill:#2496ED
    style C fill:#FFA500
```

### Built-in Roles

| Role | Permissions |
|------|------------|
| **Owner** | Full access, can grant access |
| **Contributor** | Create/modify resources, can't grant access |
| **Reader** | Read-only access |
| **User Access Administrator** | Manage role assignments |

### Assign Role

```bash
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
