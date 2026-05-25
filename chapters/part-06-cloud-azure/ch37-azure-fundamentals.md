# Chapter 37: Azure Fundamentals

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 3 (Deployment Infrastructure), Chapter 36 (Docker)  
**Labs:** Lab 37

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Navigate** Azure Portal and manage subscriptions, resource groups, and billing
2. **Deploy** applications to Azure App Service, Container Instances, and Web Apps
3. **Configure** Azure networking, load balancing, and traffic management
4. **Implement** Azure security with managed identities, Key Vault, and role-based access
5. **Monitor** Azure applications with Application Insights and Azure Monitor
6. **Optimize** cloud costs and resource allocation

---

## What is Azure?

Microsoft's cloud platform offering compute, storage, databases, networking, and AI services on-demand with pay-as-you-go pricing.

### Azure vs AWS vs Google Cloud

| Feature | Azure | AWS | GCP |
|---------|-------|-----|-----|
| **Strongest** | Microsoft ecosystem, hybrid | Breadth of services | AI/ML, analytics |
| **Pricing** | Fair, hybrid discounts | Complex | Transparent |
| **Learning** | Enterprise skills | Industry standard | Modern, fast |

---

## Azure Architecture

```mermaid
graph TB
    A["Application Code<br/>(C#, Node.js, Python)"] -->|Deploy| B["Azure Services"]
    
    B --> C1["Compute<br/>(App Service,<br/>Container Instances,<br/>AKS)"]
    B --> C2["Data<br/>(SQL Database,<br/>Cosmos DB,<br/>Storage)"]
    B --> C3["Integration<br/>(Service Bus,<br/>Event Grid,<br/>Logic Apps)"]
    B --> C4["Security<br/>(Key Vault,<br/>Managed Identity,<br/>Network Security)"]
    
    C1 --> D["Internet<br/>(Users)"]
    C2 --> E["Database<br/>Replication"]
    C3 --> F["Message Queue"]
    C4 --> G["Encryption<br/>& Access Control"]
    
    style A fill:#2496ED
    style B fill:#FFA500
    style C1 fill:#28A745
    style C2 fill:#17A2B8
    style C3 fill:#9932CC
    style C4 fill:#DC3545
```

---

## Core Azure Services

### Compute Services

#### Azure App Service
Managed web hosting (no infrastructure to manage):

```csharp
// Deploy ASP.NET Core app to App Service
// 1. Create in Azure Portal
// 2. Connect to Git repository
// 3. Automatic deployment on push

// Scale up/down automatically based on load
// App Service Plan defines CPU/memory/cost
```

```bash
# Deploy from command line
az webapp up --name myapp --resource-group mygroup --runtime dotnet:8.0
```

#### Azure Container Instances
Run Docker containers without managing Kubernetes:

```bash
# Deploy container image directly
az container create \
  --resource-group mygroup \
  --name myapp \
  --image myregistry.azurecr.io/myapp:1.0 \
  --cpu 1 \
  --memory 1 \
  --port 5000 \
  --environment-variables CONNECTION_STRING="..."
```

#### Azure Kubernetes Service (AKS)
Managed Kubernetes cluster for production microservices.

---

### Data Services

#### Azure SQL Database
Managed relational database (automatic backups, high availability, scaling):

```csharp
// Connect from .NET
var connectionString = "Server=myserver.database.windows.net;Database=mydb;User Id=admin@myserver;Password=...";

var options = new DbContextOptionsBuilder<MyContext>()
    .UseSqlServer(connectionString)
    .Build();
```

#### Azure Cosmos DB
Globally distributed NoSQL database:

```csharp
// Multi-region replication
var containerProperties = new ContainerProperties
{
    Id = "users",
    PartitionKeyPath = "/userId",
    // Automatic replication to regions
};
```

#### Azure Storage
Blob storage, file shares, queues, tables:

```csharp
// Upload blob
var container = new BlobContainerClient(
    new Uri("https://mystg.blob.core.windows.net/mycontainer"),
    new DefaultAzureCredential()
);

await container.UploadBlobAsync("file.txt", File.OpenRead("file.txt"));
```

---

## Azure Networking

### Virtual Networks (VNets)

```mermaid
graph TB
    A["Azure Subscription"] --> B["Virtual Network<br/>10.0.0.0/16"]
    
    B --> C["Subnet: Frontend<br/>10.0.1.0/24"]
    B --> D["Subnet: Backend<br/>10.0.2.0/24"]
    B --> E["Subnet: Database<br/>10.0.3.0/24"]
    
    C --> C1["App Service"]
    D --> D1["Container Apps"]
    E --> E1["SQL Database"]
    
    C -.->|Network Rules| D
    D -.->|Network Rules| E
    C -.-> F["Internet"]
    
    style A fill:#FFA500
    style B fill:#2496ED
    style F fill:#28A745
```

### Azure Load Balancer

```bash
# Distribute traffic across multiple instances
az network lb create \
  --resource-group mygroup \
  --name myloadbalancer \
  --public-ip-address myip \
  --frontend-ip-name myfront \
  --backend-pool-name mybackend
```

### Application Gateway

```yaml
# Layer 7 load balancing (URL-based routing)
# Route /api to backend pool
# Route /images to CDN
# SSL termination
# WAF (Web Application Firewall)
```

---

## Azure Security

### Managed Identities

Authenticate without passwords:

```csharp
// Application authenticates automatically
// No secrets in code
var credential = new DefaultAzureCredential();

// Access Key Vault, Blob Storage, SQL Database
var kvUri = "https://myvault.vault.azure.net";
var client = new SecretClient(new Uri(kvUri), credential);
var secret = await client.GetSecretAsync("ConnectionString");
```

### Azure Key Vault

Secure secret storage:

```bash
# Store secrets
az keyvault secret set \
  --vault-name myvault \
  --name ConnectionString \
  --value "Server=myserver;Database=mydb"

# Retrieve secrets in application
```

### Role-Based Access Control (RBAC)

```bash
# Grant access
az role assignment create \
  --assignee principal-id \
  --role "Contributor" \
  --scope /subscriptions/{subscription}/resourceGroups/mygroup
```

### Network Security Groups (NSGs)

```bash
# Firewall rules
az network nsg rule create \
  --resource-group mygroup \
  --nsg-name mysg \
  --name AllowHTTPS \
  --priority 100 \
  --source-address-prefixes "*" \
  --destination-port-ranges 443 \
  --access Allow \
  --protocol Tcp
```

---

## Azure DevOps & CI/CD

### Azure Pipelines

```yaml
# azure-pipelines.yml
trigger:
  - main

pool:
  vmImage: 'ubuntu-latest'

steps:
  - task: UseDotNet@2
    inputs:
      version: '8.0.x'

  - script: dotnet build
    displayName: 'Build'

  - script: dotnet test
    displayName: 'Test'

  - task: DotNetCoreCLI@2
    inputs:
      command: 'publish'
      publishWebProjects: true

  - task: AzureWebApp@1
    inputs:
      azureSubscription: 'MySubscription'
      appName: 'myapp'
      package: '$(Build.ArtifactStagingDirectory)'
```

---

## Monitoring & Logging

### Application Insights

```csharp
// Add telemetry to application
builder.Services.AddApplicationInsightsTelemetry();

var app = builder.Build();

// Log custom events
var telemetry = app.Services.GetRequiredService<TelemetryClient>();
telemetry.TrackEvent("UserLoggedIn", new Dictionary<string, string> {
    { "userId", user.Id },
    { "source", "mobile" }
});

// Track exceptions
try {
    // code
}
catch (Exception ex) {
    telemetry.TrackException(ex);
}
```

### Azure Monitor

```bash
# Query logs from multiple sources
# Create alerts for high CPU, failed requests
# Set up autoscale rules based on metrics
```

---

## Cost Optimization

### Pricing Models

- **Reserved Instances:** Pre-pay for 1-3 years, save 30-50%
- **Spot VMs:** Use spare capacity at 70-90% discount
- **Dev/Test:** Special pricing for non-production workloads
- **Azure Hybrid Benefit:** Reuse existing licenses

### Cost Management

```bash
# Monitor spending
az consumption budget create \
  --name MyBudget \
  --category Cost \
  --limit 1000

# Set alerts for overspend
```

---

## Deployment Strategies

### Blue-Green Deployment

```bash
# Current production (Blue)
az webapp deployment slot create \
  --resource-group mygroup \
  --name myapp \
  --slot staging

# Deploy new version to staging (Green)
# Test staging version
# Swap slots (instant switch, easy rollback)
az webapp deployment slot swap \
  --resource-group mygroup \
  --name myapp \
  --slot staging
```

### Canary Deployment

```yaml
# Deploy to small % of users
traffic_split:
  stable: 95%  # Current version
  canary: 5%   # New version (test)
  
# Monitor metrics
# Gradually increase canary %
# Rollback if errors spike
```

---

## Subscriptions, Resource Groups, and Authentication

### Hierarchy

```
Azure Tenant (organization)
  └─ Subscription (billing unit, can have multiple)
    └─ Resource Group (logical container)
      └─ Resources (VMs, databases, storage)
```

### Service Principals vs Managed Identities

```csharp
// Managed Identity (PREFERRED in Azure)
var credential = new DefaultAzureCredential();
// Automatically works in App Service, AKS, Functions
// No secrets in code, automatic token rotation

// Service Principal (for CI/CD, external apps)
var credential = new ClientSecretCredential(
    tenantId: "tenant-id",
    clientId: "client-id",
    clientSecret: "client-secret"  // ⚠️ Secret in CI/CD system
);
```

---

## Interview Q&A

**Q: What's the difference between a subscription and resource group?**

A: Subscription is billing unit (can span organizations, has cost limit). Resource group is logical container (related resources, same location typically, deleted together).

**Q: Why use Azure Managed Identities instead of connection strings?**

A: No secrets in code = no risk of leaking credentials. Identities automatically rotate tokens, access is auditable, works seamlessly across Azure services.

**Q: What's the difference between Azure App Service and Container Instances?**

A: App Service is for long-running web apps (auto-scaling, managed, complex setup). Container Instances is for short-lived containers (pay-per-second, simple, no scaling).

**Q: How does Azure SQL Database scaling work?**

A: Database Transactions Units (DTUs) or vCore model. DTU: bundled compute/memory/storage. vCore: choose CPU cores separately. Scale up/down in seconds without downtime (replication handles it).

**Q: What regions should I deploy to?**

A: Choose based on: (1) Where your users are (latency), (2) Data residency laws (GDPR), (3) Azure service availability, (4) Cost differences by region.

---

## Common Pitfalls

### ❌ Hardcoding Configuration

```csharp
// BAD: Secrets in code
var connectionString = "Server=myserver;Password=MyPassword123";
```

**✅ Fix:** Use Key Vault and Managed Identity

```csharp
// GOOD: Secrets from vault, no hardcoding
var credential = new DefaultAzureCredential();
var kvUri = "https://myvault.vault.azure.net";
var client = new SecretClient(new Uri(kvUri), credential);
var secret = await client.GetSecretAsync("ConnectionString");
var connectionString = secret.Value.Value;
```

### ❌ Underestimating Costs

```
Problem: Dev team creates VMs for testing
Forgot to shut down
Monthly bill: $5,000 (not $500 expected)
Root cause: No cost alerts, no auto-shutdown
```

**✅ Fix:** Set budgets and auto-shutdown

```bash
az vm auto-shutdown -g mygroup -n myvm --time 18:00
az consumption budget create --limit 500 --name DevBudget
```

### ❌ Single Region Deployment

```
Problem: Azure data center outage in us-east-1
Application completely down in that region
Recovery: Manual failover (minutes of downtime)
```

**✅ Fix:** Multi-region deployment

```
Azure Traffic Manager → routes to nearest healthy region
App Service deployed in us-east AND eu-west
SQL Database: geo-replication (automatic failover)
Storage: geo-redundant replication
```

### ❌ Not Using Managed Identities

```
Problem: Service principal credentials leaked
Credentials rotate manually (error-prone)
Audit trail unclear
```

**✅ Fix:** Use Managed Identity in Azure services

```csharp
var credential = new DefaultAzureCredential();
// App Service, AKS, Functions automatically have identity
// No credentials to rotate or secure
```

---

## Key Takeaways

- Azure provides compute, storage, database, networking, security integrated into single platform
- Managed services (App Service, SQL Database) reduce operations burden significantly
- Subscriptions organize billing, resource groups organize resources logically
- Managed Identities eliminate secrets from code (use instead of Service Principals in Azure)
- Key Vault secures sensitive configuration centrally
- Network Security Groups provide firewall-like protection
- Application Insights provides production monitoring and diagnostics
- Cost management requires budgets, alerts, and understanding pricing models
- Multi-region deployment ensures high availability and disaster recovery
- Azure Pipelines enables CI/CD for continuous deployment

---

**Ready for Chapter 38: Azure Container Apps!**
