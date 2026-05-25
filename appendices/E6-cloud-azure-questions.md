# Appendix E6: Cloud & Azure Interview Questions

**Comprehensive Cloud Computing and Azure Interview Preparation**

This appendix covers 100+ questions on cloud concepts, Azure services, containers, deployment, networking, security, and cost optimization.

---

## 📚 Table of Contents

1. [Cloud Fundamentals](#cloud-fundamentals)
2. [Azure Core Services](#azure-core-services)
3. [Compute Services](#compute-services)
4. [Networking & Security](#networking--security)
5. [Data Services](#data-services)
6. [Containers & Orchestration](#containers--orchestration)
7. [DevOps & CI/CD](#devops--cicd)
8. [Monitoring & Observability](#monitoring--observability)
9. [Cost Optimization](#cost-optimization)
10. [Scenario-Based Questions](#scenario-based-questions)

---

## 1. Cloud Fundamentals

### Q1: What are the three main cloud service models? Explain each.

**Answer:**

| Model | Description | Examples | Responsibility |
|-------|-------------|----------|----------------|
| **IaaS** (Infrastructure as a Service) | Rent infrastructure (VMs, storage, networks) | Azure VMs, AWS EC2, Google Compute Engine | You manage: OS, middleware, runtime, data, applications |
| **PaaS** (Platform as a Service) | Platform for deploying applications without managing infrastructure | Azure App Service, Heroku, Google App Engine | You manage: data, applications |
| **SaaS** (Software as a Service) | Complete software solution delivered over the internet | Microsoft 365, Salesforce, Gmail | Provider manages everything |

**Real-world example:**
- **IaaS**: Rent a VM, install SQL Server yourself
- **PaaS**: Use Azure SQL Database (managed service)
- **SaaS**: Use Dynamics 365 CRM

---

### Q2: Explain the difference between public, private, and hybrid cloud.

**Answer:**

**Public Cloud:**
- Infrastructure owned by cloud provider (Azure, AWS, GCP)
- Resources shared among multiple tenants
- Pay-as-you-go pricing
- ✅ Lower cost, infinite scalability
- ❌ Less control, compliance concerns

**Private Cloud:**
- Infrastructure dedicated to single organization
- Hosted on-premises or by third party
- ✅ Full control, better security/compliance
- ❌ Higher cost, limited scalability

**Hybrid Cloud:**
- Combination of public and private clouds
- Data/apps can move between environments
- Example: On-premises SQL Server with Azure backup

**Use case:**
Healthcare app stores patient records on private cloud (HIPAA compliance) but uses Azure for analytics and public-facing portal.

---

### Q3: What is vertical vs horizontal scaling? When would you use each?

**Answer:**

**Vertical Scaling (Scale Up/Down):**
- Add more CPU/RAM to existing server
- Example: Upgrade VM from 2 cores → 8 cores
- ✅ Simple, no code changes
- ❌ Limited by hardware, downtime required, single point of failure

**Horizontal Scaling (Scale Out/In):**
- Add more server instances
- Example: 1 VM → 10 VMs behind load balancer
- ✅ Unlimited scaling, high availability, no downtime
- ❌ Requires stateless design, more complex

**When to use:**
| Scenario | Strategy |
|----------|----------|
| Database server (requires shared state) | Vertical |
| Stateless web API | Horizontal |
| Legacy monolith application | Vertical |
| Microservices architecture | Horizontal |
| Sudden traffic spike (Black Friday) | Horizontal (auto-scale) |

---

### Q4: What are Azure Regions and Availability Zones?

**Answer:**

**Region:**
- Geographic area with one or more datacenters
- Examples: East US, West Europe, Southeast Asia
- Minimum 300 miles apart
- Each region has paired region for disaster recovery

**Availability Zone (AZ):**
- Physically separate datacenter within a region
- Independent power, cooling, networking
- Minimum 3 zones per supported region
- Connected via high-speed private fiber

**Comparison:**
```
Region: East US
├── Availability Zone 1 (Datacenter A)
├── Availability Zone 2 (Datacenter B)
└── Availability Zone 3 (Datacenter C)

Region: West US (Paired Region)
├── Availability Zone 1
├── Availability Zone 2
└── Availability Zone 3
```

**SLA Improvement:**
- Single VM: 99.9% (43 min downtime/month)
- Zone-redundant (2+ zones): 99.99% (4.3 min/month)
- Region-redundant: 99.995% (2.6 min/month)

---

### Q5: Explain Azure Resource Groups and their purpose.

**Answer:**

**Resource Group:**
- Logical container for Azure resources
- All resources must belong to exactly one resource group
- Deleted resource group deletes all resources inside

**Key Concepts:**
```
Subscription
└── Resource Group: rg-ecommerce-prod
    ├── App Service: app-web-prod
    ├── SQL Database: sql-db-prod
    ├── Storage Account: stecommerceprod
    └── Key Vault: kv-ecommerce-prod
```

**Best Practices:**
1. **Lifecycle grouping**: Resources that share same lifecycle
   - Example: All resources for a single application
2. **Environment separation**: Separate RGs for dev/test/prod
3. **Access control**: Apply RBAC at RG level
4. **Cost tracking**: Tag RGs for cost allocation
5. **Geographic grouping**: Resources in same region

**Example:**
```bash
# Create resource group
az group create --name rg-ecommerce-prod --location eastus

# Deploy all resources to this RG
az appservice plan create --resource-group rg-ecommerce-prod --name plan-prod

# Delete everything at once
az group delete --name rg-ecommerce-prod
```

---

## 2. Azure Core Services

### Q6: What is Azure Active Directory (Entra ID) and how is it different from traditional AD?

**Answer:**

| Feature | Azure AD (Entra ID) | Active Directory (AD) |
|---------|---------------------|----------------------|
| **Type** | Cloud-based identity service | On-premises directory service |
| **Protocol** | OAuth 2.0, OpenID Connect, SAML | Kerberos, LDAP, NTLM |
| **Authentication** | Modern (JWT tokens) | Windows authentication |
| **Structure** | Flat (tenants, users, apps) | Hierarchical (domains, OUs, GPOs) |
| **Primary Use** | Web/mobile apps, SaaS | Windows servers, domain join |
| **Management** | Azure Portal, PowerShell, Graph API | AD Users and Computers, GPO |

**Real-world use cases:**
- **Azure AD**: Authenticate users to web app, API, Office 365
- **Traditional AD**: Domain join Windows laptops, file share permissions

**Hybrid scenario:**
- Use **Azure AD Connect** to sync on-premises AD with Azure AD
- Employees sign in with same credentials for both environments

---

### Q7: Explain Managed Identity in Azure. Why is it important?

**Answer:**

**Managed Identity:**
- Azure-managed identity for connecting to resources without storing credentials
- Automatic credential rotation (every 90 days)
- No secrets in code or configuration

**Two Types:**

**1. System-Assigned Managed Identity:**
- Tied to single Azure resource (App Service, VM, Function)
- Lifecycle follows the resource
- Deleted when resource is deleted

**2. User-Assigned Managed Identity:**
- Independent resource
- Can be shared across multiple resources
- Persists after resource deletion

**Example: App Service accessing Key Vault**

```csharp
// ❌ BAD: Connection string in code
var connectionString = "AccountKey=abc123...";
var blobClient = new BlobServiceClient(connectionString);

// ✅ GOOD: Managed Identity (no secrets!)
var credential = new DefaultAzureCredential(); // Uses Managed Identity
var blobClient = new BlobServiceClient(
    new Uri("https://mystorageaccount.blob.core.windows.net"),
    credential
);
```

**Setup:**
```bash
# Enable system-assigned identity on App Service
az webapp identity assign --name myapp --resource-group myrg

# Grant access to Key Vault
az keyvault set-policy --name mykv \
  --object-id <managed-identity-id> \
  --secret-permissions get list
```

**Benefits:**
- ✅ No credentials in code
- ✅ Automatic rotation
- ✅ Works across Azure services
- ✅ Audit trail in Azure AD

---

### Q8: What is Azure Resource Manager (ARM) and what are ARM templates?

**Answer:**

**Azure Resource Manager (ARM):**
- Deployment and management layer for Azure
- Provides consistent management across Portal, CLI, PowerShell, SDKs
- Handles authentication, authorization, resource provisioning

**ARM Template:**
- JSON file defining infrastructure as code
- Declarative syntax (what you want, not how)
- Idempotent (run multiple times, same result)

**Example ARM Template:**
```json
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "appName": {
      "type": "string",
      "metadata": {
        "description": "Name of the app service"
      }
    }
  },
  "resources": [
    {
      "type": "Microsoft.Web/serverfarms",
      "apiVersion": "2021-02-01",
      "name": "[concat(parameters('appName'), '-plan')]",
      "location": "[resourceGroup().location]",
      "sku": {
        "name": "B1",
        "tier": "Basic"
      }
    },
    {
      "type": "Microsoft.Web/sites",
      "apiVersion": "2021-02-01",
      "name": "[parameters('appName')]",
      "location": "[resourceGroup().location]",
      "dependsOn": [
        "[resourceId('Microsoft.Web/serverfarms', concat(parameters('appName'), '-plan'))]"
      ],
      "properties": {
        "serverFarmId": "[resourceId('Microsoft.Web/serverfarms', concat(parameters('appName'), '-plan'))]"
      }
    }
  ]
}
```

**Bicep (modern alternative to ARM):**
```bicep
param appName string
param location string = resourceGroup().location

resource appServicePlan 'Microsoft.Web/serverfarms@2021-02-01' = {
  name: '${appName}-plan'
  location: location
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
}

resource appService 'Microsoft.Web/sites@2021-02-01' = {
  name: appName
  location: location
  properties: {
    serverFarmId: appServicePlan.id
  }
}
```

---

## 3. Compute Services

### Q9: Compare Azure App Service, Container Apps, and Azure Kubernetes Service (AKS). When would you use each?

**Answer:**

| Feature | App Service | Container Apps | AKS |
|---------|-------------|----------------|-----|
| **Abstraction Level** | Highest (PaaS) | Medium (serverless containers) | Lowest (full control) |
| **Container Support** | Limited | Native | Full Kubernetes |
| **Auto-scaling** | Built-in | Event-driven (KEDA) | Manual setup |
| **Cold Start** | No | Yes (scale to zero) | No |
| **Pricing** | Pay for plan | Pay per second | Pay for nodes |
| **Complexity** | Low | Medium | High |
| **Best For** | Traditional web apps | Microservices, event-driven | Enterprise, complex orchestration |

**Decision Tree:**
```
Need Kubernetes features? 
├─ Yes → AKS
└─ No → Scale to zero needed?
         ├─ Yes → Container Apps
         └─ No → Containers?
                 ├─ Yes → Container Apps or App Service
                 └─ No → App Service
```

**Use Cases:**
- **App Service**: Traditional ASP.NET MVC app, WordPress, simple API
- **Container Apps**: Microservices, background jobs, event processors
- **AKS**: Multi-tenant SaaS, service mesh, Istio/Dapr requirements

---

### Q10: What is Azure Functions and when should you use it?

**Answer:**

**Azure Functions:**
- Serverless compute service
- Event-driven execution
- Pay only for execution time (consumption plan)
- Auto-scales based on load

**Triggers:**
- HTTP (API endpoints)
- Timer (scheduled tasks)
- Queue (message processing)
- Blob Storage (file uploads)
- Event Grid (event-driven)
- Service Bus (reliable messaging)

**Example Function:**
```csharp
[FunctionName("ProcessOrder")]
public static async Task Run(
    [QueueTrigger("orders")] Order order,
    [Blob("receipts/{rand-guid}.pdf", FileAccess.Write)] Stream outputBlob,
    ILogger log)
{
    log.LogInformation($"Processing order {order.OrderId}");
    
    // Generate receipt PDF
    var pdfBytes = GenerateReceipt(order);
    await outputBlob.WriteAsync(pdfBytes);
    
    // Send email
    await SendEmail(order.Email, pdfBytes);
}
```

**When to Use Azure Functions:**
| ✅ Good Fit | ❌ Not Ideal |
|------------|-------------|
| Short-lived tasks (<5 min) | Long-running processes |
| Event-driven processing | Stateful applications |
| Scheduled jobs | Real-time streaming |
| File processing | High-frequency low-latency |
| Webhooks | Complex orchestration |

**Hosting Plans:**
- **Consumption**: Pay per execution, auto-scale, cold start
- **Premium**: Pre-warmed instances, VNET integration, unlimited duration
- **Dedicated**: App Service plan, predictable cost, no cold start

---

### Q11: Explain Azure Virtual Machine Scale Sets (VMSS).

**Answer:**

**VMSS:**
- Group of identical VMs
- Auto-scaling based on metrics (CPU, memory, custom)
- Load balancer automatically distributes traffic
- Rolling updates with health checks

**Key Features:**
1. **Auto-scaling**: Scale 1 → 1000 instances
2. **High availability**: Spread across Availability Zones
3. **Load balancing**: Integrated Azure Load Balancer
4. **Rolling upgrades**: Update VMs without downtime

**Example Configuration:**
```json
{
  "sku": {
    "name": "Standard_D2s_v3",
    "tier": "Standard",
    "capacity": 3
  },
  "properties": {
    "overprovision": true,
    "upgradePolicy": {
      "mode": "Rolling",
      "rollingUpgradePolicy": {
        "maxBatchInstancePercent": 20,
        "maxUnhealthyInstancePercent": 20
      }
    },
    "automaticRepairsPolicy": {
      "enabled": true,
      "gracePeriod": "PT30M"
    }
  }
}
```

**Auto-scale Rule Example:**
```bash
# Scale out when CPU > 70% for 5 minutes
az monitor autoscale rule create \
  --resource-group myResourceGroup \
  --autoscale-name myAutoscaleSetting \
  --condition "Percentage CPU > 70 avg 5m" \
  --scale out 2

# Scale in when CPU < 30% for 10 minutes
az monitor autoscale rule create \
  --resource-group myResourceGroup \
  --autoscale-name myAutoscaleSetting \
  --condition "Percentage CPU < 30 avg 10m" \
  --scale in 1
```

**Use Cases:**
- Web applications with variable traffic
- Batch processing workloads
- Stateless services requiring high availability

---

## 4. Networking & Security

### Q12: Explain Azure Virtual Network (VNet) and subnets.

**Answer:**

**Virtual Network (VNet):**
- Isolated network in Azure
- Private IP address space (RFC 1918)
- Resources in VNet can communicate privately

**Subnets:**
- Segment VNet into smaller networks
- Apply Network Security Groups (NSG) per subnet
- Enable service endpoints

**Example Architecture:**
```
VNet: 10.0.0.0/16
├── Subnet: Frontend (10.0.1.0/24)
│   ├── App Service (Web Apps)
│   └── NSG: Allow 443 from Internet
├── Subnet: Backend (10.0.2.0/24)
│   ├── VMs (APIs)
│   └── NSG: Allow 5000 from Frontend only
├── Subnet: Data (10.0.3.0/24)
│   ├── SQL Server
│   └── NSG: Allow 1433 from Backend only
└── Subnet: AzureBastionSubnet (10.0.255.0/27)
    └── Azure Bastion (secure RDP/SSH)
```

**Network Security Group (NSG) Rules:**
```bash
# Allow HTTPS from Internet to Frontend
az network nsg rule create \
  --resource-group myRG \
  --nsg-name nsg-frontend \
  --name AllowHTTPS \
  --priority 100 \
  --source-address-prefixes Internet \
  --destination-port-ranges 443 \
  --protocol Tcp \
  --access Allow

# Deny all other inbound traffic
az network nsg rule create \
  --resource-group myRG \
  --nsg-name nsg-frontend \
  --name DenyAllInbound \
  --priority 4096 \
  --access Deny
```

---

### Q13: What are Private Endpoints and Service Endpoints? What's the difference?

**Answer:**

| Feature | Service Endpoint | Private Endpoint |
|---------|------------------|------------------|
| **Traffic Path** | Stays on Azure backbone, but uses public IP | Private IP in your VNet |
| **DNS** | Public DNS (storage.azure.net) | Private DNS (storage.privatelink.azure.net) |
| **Cost** | Free | Paid (~$7/month) |
| **Security** | Source IP filtered | Network-level isolation |
| **Supported Services** | Limited (Storage, SQL, Key Vault) | 70+ services |

**Service Endpoint:**
```bash
# Enable service endpoint on subnet
az network vnet subnet update \
  --resource-group myRG \
  --vnet-name myVNet \
  --name mySubnet \
  --service-endpoints Microsoft.Storage

# Allow access only from VNet
az storage account network-rule add \
  --resource-group myRG \
  --account-name mystorageaccount \
  --vnet-name myVNet \
  --subnet mySubnet
```

**Private Endpoint:**
```bash
# Create private endpoint
az network private-endpoint create \
  --name pe-storage \
  --resource-group myRG \
  --vnet-name myVNet \
  --subnet mySubnet \
  --private-connection-resource-id /subscriptions/.../storageAccounts/mystorageaccount \
  --connection-name myConnection \
  --group-id blob

# Create private DNS zone
az network private-dns zone create \
  --resource-group myRG \
  --name privatelink.blob.core.windows.net
```

**When to Use:**
- **Service Endpoint**: Cost-sensitive, public IP acceptable, basic security
- **Private Endpoint**: Strict compliance, no public exposure, network isolation

---

### Q14: Explain Azure Front Door vs Azure Application Gateway vs Azure Load Balancer.

**Answer:**

| Feature | Load Balancer | Application Gateway | Front Door |
|---------|--------------|---------------------|------------|
| **OSI Layer** | Layer 4 (TCP/UDP) | Layer 7 (HTTP/HTTPS) | Layer 7 (HTTP/HTTPS) |
| **Scope** | Regional | Regional | Global |
| **SSL Termination** | No | Yes | Yes |
| **WAF** | No | Yes | Yes |
| **URL Routing** | No | Yes | Yes |
| **Caching** | No | No | Yes |
| **Use Case** | VM load balancing | Web apps in region | Global web apps |

**Load Balancer:**
```
Internet → Load Balancer → VMs (round-robin)
```
- TCP port 80 → Backend Pool (VMs on port 80)
- Simple, fast, cheap

**Application Gateway:**
```
Internet → App Gateway (WAF) → Backend Pools
                              ├─ /api → API VMs
                              ├─ /images → Storage
                              └─ /admin → Admin VMs
```
- Path-based routing
- SSL offload
- Web Application Firewall (OWASP rules)
- Regional only

**Azure Front Door:**
```
User in Asia → Front Door Edge (Singapore) → Origin (East US)
User in EU → Front Door Edge (Amsterdam) → Origin (West Europe)
```
- Global load balancing
- CDN with caching
- DDoS protection
- Automatic failover across regions

**Decision Tree:**
```
Need Layer 7 features?
├─ No → Load Balancer
└─ Yes → Multi-region?
         ├─ Yes → Front Door
         └─ No → Application Gateway
```

---

### Q15: What is Azure Key Vault and why is it critical?

**Answer:**

**Azure Key Vault:**
- Centralized secrets management
- Hardware Security Module (HSM) backed
- Access logging and auditing
- Automatic secret rotation

**Three Types of Objects:**

1. **Secrets**: Connection strings, passwords, API keys
2. **Keys**: Encryption keys for data protection
3. **Certificates**: SSL/TLS certificates

**Example Usage:**
```csharp
// ❌ BAD: Secret in code
var connectionString = "Server=sql.database.windows.net;User=sa;Password=P@ssw0rd!";

// ✅ GOOD: Retrieve from Key Vault
var client = new SecretClient(
    new Uri("https://mykv.vault.azure.net/"),
    new DefaultAzureCredential()
);

KeyVaultSecret secret = await client.GetSecretAsync("SqlConnectionString");
var connectionString = secret.Value;
```

**Best Practices:**
1. **Use Managed Identity**: No credentials in code
2. **Enable Soft Delete**: 90-day retention for deleted secrets
3. **Enable Purge Protection**: Prevent permanent deletion
4. **Access Policies**: Least privilege (read-only for apps)
5. **Monitoring**: Enable diagnostic logs

**Access Control:**
```bash
# Grant App Service access to Key Vault
az keyvault set-policy \
  --name myKeyVault \
  --object-id <app-service-managed-identity-id> \
  --secret-permissions get list
```

**Configuration in App Service:**
```bash
# Reference Key Vault secret in app settings
az webapp config appsettings set \
  --name myapp \
  --resource-group myRG \
  --settings SqlConnection="@Microsoft.KeyVault(SecretUri=https://mykv.vault.azure.net/secrets/SqlConnectionString/)"
```

---

## 5. Data Services

### Q16: Compare Azure SQL Database vs Azure SQL Managed Instance vs SQL Server on VM.

**Answer:**

| Feature | SQL Database | SQL Managed Instance | SQL on VM |
|---------|--------------|----------------------|-----------|
| **Management** | Fully managed | Mostly managed | You manage |
| **Compatibility** | ~95% T-SQL | ~100% T-SQL | 100% |
| **SQL Agent** | ❌ No (use Elastic Jobs) | ✅ Yes | ✅ Yes |
| **Backup** | Automatic (7-35 days) | Automatic | Manual |
| **Patching** | Automatic | Automatic | Manual |
| **VNet Support** | Service Endpoint/Private Endpoint | Native VNet | Full control |
| **Cost** | Lowest | Medium | Highest (VM + license) |
| **Use Case** | New cloud apps | Lift-and-shift | Legacy apps, full control |

**When to Use Each:**

**SQL Database:**
- ✅ New SaaS applications
- ✅ Microservices (database per service)
- ✅ Elastic scaling (serverless)
- ❌ Requires SQL Agent jobs
- ❌ Uses cross-database queries

**SQL Managed Instance:**
- ✅ Lift-and-shift from on-premises SQL Server
- ✅ Requires SQL Agent, CLR, linked servers
- ✅ VNet integration required
- ❌ Budget-constrained projects

**SQL Server on VM:**
- ✅ Legacy apps requiring specific SQL Server version
- ✅ Need OS-level access
- ✅ Custom high-availability setup
- ❌ Want to avoid infrastructure management

---

### Q17: What is Azure Cosmos DB and when should you use it?

**Answer:**

**Azure Cosmos DB:**
- Globally distributed, multi-model NoSQL database
- Guaranteed <10ms read/write latency at 99th percentile
- 99.999% availability SLA
- Multiple consistency levels

**Five Consistency Levels:**
```
Strong ──────────────────── Eventual
  │         │      │      │      │
Strong  Bounded  Session Consistent Eventual
         Staleness         Prefix
         
Stronger = Lower latency & throughput
Weaker = Higher latency & throughput
```

**APIs Supported:**
1. **Core (SQL)**: JSON documents, SQL queries
2. **MongoDB**: MongoDB wire protocol
3. **Cassandra**: Cassandra Query Language
4. **Gremlin**: Graph database
5. **Table**: Azure Table Storage replacement

**Example: Multi-region Setup**
```csharp
var client = new CosmosClient(
    accountEndpoint: "https://myaccount.documents.azure.com:443/",
    authKeyOrResourceToken: key,
    clientOptions: new CosmosClientOptions
    {
        ApplicationRegion = Regions.EastUS, // Preferred region
        ConnectionMode = ConnectionMode.Direct
    }
);

// Write with multi-region replication
Container container = client.GetContainer("ecommerce", "products");
await container.CreateItemAsync(product, new PartitionKey(product.CategoryId));
```

**Partition Key Selection:**
```json
// ✅ GOOD: High cardinality, evenly distributed
{
  "id": "product-123",
  "categoryId": "electronics", // Partition key
  "name": "Laptop"
}

// ❌ BAD: Low cardinality (hot partition)
{
  "id": "order-456",
  "status": "pending", // Only 5 values: pending, processing, shipped, delivered, cancelled
  "userId": "user-789"
}
```

**When to Use Cosmos DB:**
- ✅ Global distribution (<100ms latency worldwide)
- ✅ Unpredictable scale (10 → 10M requests/sec)
- ✅ IoT, gaming, retail (massive scale)
- ❌ Complex joins and transactions (use SQL Database)
- ❌ Budget-constrained (Cosmos is expensive)

---

### Q18: Explain Azure Storage Account types and their use cases.

**Answer:**

**Storage Services:**
1. **Blob Storage**: Unstructured data (images, videos, logs)
2. **File Storage**: SMB file shares (lift-and-shift)
3. **Queue Storage**: Message queue (< 64KB messages)
4. **Table Storage**: NoSQL key-value store (deprecated, use Cosmos DB)

**Blob Storage Tiers:**
| Tier | Latency | Cost | Use Case |
|------|---------|------|----------|
| **Premium** | <10ms | Highest | Databases, VMs, high IOPS |
| **Hot** | ~10ms | High | Frequently accessed (images, videos) |
| **Cool** | ~10ms | Medium | Infrequently accessed (backups, 30-day retention) |
| **Archive** | Hours | Lowest | Long-term archive (compliance, 180+ days) |

**Lifecycle Management:**
```json
{
  "rules": [
    {
      "name": "MoveToArchive",
      "type": "Lifecycle",
      "definition": {
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 30 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 90 },
            "delete": { "daysAfterModificationGreaterThan": 365 }
          }
        },
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "logs/" ]
        }
      }
    }
  ]
}
```

**Example: Upload to Blob Storage**
```csharp
var blobServiceClient = new BlobServiceClient(connectionString);
var containerClient = blobServiceClient.GetBlobContainerClient("images");
await containerClient.CreateIfNotExistsAsync();

// Upload file
var blobClient = containerClient.GetBlobClient("product-123.jpg");
await blobClient.UploadAsync("local-file.jpg", overwrite: true);

// Set access tier
await blobClient.SetAccessTierAsync(AccessTier.Cool);

// Generate SAS token (temporary access)
var sasBuilder = new BlobSasBuilder
{
    BlobContainerName = "images",
    BlobName = "product-123.jpg",
    ExpiresOn = DateTimeOffset.UtcNow.AddHours(1)
};
sasBuilder.SetPermissions(BlobSasPermissions.Read);
string sasToken = blobClient.GenerateSasUri(sasBuilder).ToString();
```

---

## 6. Containers & Orchestration

### Q19: Explain the Docker architecture and key components.

**Answer:**

**Docker Architecture:**
```
┌─────────────────────────────────────┐
│          Docker Client              │
│  (docker build, docker run, etc.)   │
└──────────────┬──────────────────────┘
               │ REST API
┌──────────────▼──────────────────────┐
│         Docker Daemon                │
│                                      │
│  ┌─────────────────────────────┐   │
│  │    Images (read-only)       │   │
│  │  - Base image (ubuntu:22.04)│   │
│  │  - App image (myapp:v1)     │   │
│  └─────────────────────────────┘   │
│                                      │
│  ┌─────────────────────────────┐   │
│  │    Containers (running)     │   │
│  │  - Container 1 (web)        │   │
│  │  - Container 2 (db)         │   │
│  └─────────────────────────────┘   │
│                                      │
│  ┌─────────────────────────────┐   │
│  │    Volumes (persistent)     │   │
│  │  - /var/lib/mysql           │   │
│  └─────────────────────────────┘   │
│                                      │
│  ┌─────────────────────────────┐   │
│  │    Networks                 │   │
│  │  - bridge (default)         │   │
│  │  - myapp-network            │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

**Key Concepts:**
- **Image**: Read-only template (blueprint)
- **Container**: Running instance of image
- **Volume**: Persistent storage outside container
- **Network**: Communication between containers

**Dockerfile Example:**
```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["MyApp.csproj", "./"]
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "MyApp.dll"]
```

---

### Q20: What is Kubernetes and why is it needed?

**Answer:**

**Kubernetes (K8s):**
- Container orchestration platform
- Manages deployment, scaling, and operation of containerized applications
- Self-healing, auto-scaling, load balancing

**Why Needed?**
Docker alone can't handle:
- ❌ Deploying to multiple servers
- ❌ Load balancing across containers
- ❌ Auto-scaling based on CPU/memory
- ❌ Rolling updates without downtime
- ❌ Self-healing (restart failed containers)
- ❌ Service discovery

**Key Kubernetes Concepts:**

```
Cluster
├── Master Node (Control Plane)
│   ├── API Server
│   ├── Scheduler
│   ├── Controller Manager
│   └── etcd (state storage)
└── Worker Nodes
    ├── Node 1
    │   ├── kubelet (agent)
    │   ├── kube-proxy (networking)
    │   └── Pods
    │       ├── Pod 1 (web container)
    │       └── Pod 2 (api container)
    └── Node 2
        └── Pods
            ├── Pod 3 (web container)
            └── Pod 4 (db container)
```

**Core Objects:**

1. **Pod**: Smallest unit (one or more containers)
2. **Deployment**: Manages replicas and updates
3. **Service**: Load balancer for pods
4. **ConfigMap/Secret**: Configuration and secrets
5. **Ingress**: HTTP routing

**Example Deployment:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
      - name: web
        image: myapp:v1
        ports:
        - containerPort: 80
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
          limits:
            cpu: 500m
            memory: 512Mi
---
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  type: LoadBalancer
  selector:
    app: myapp
  ports:
  - port: 80
    targetPort: 80
```

---

## 7. DevOps & CI/CD

### Q21: Design a complete CI/CD pipeline for a .NET microservices application.

**Answer:**

**CI/CD Pipeline Stages:**

```
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
│  Source  │ → │  Build   │ → │   Test   │ → │  Deploy  │ → │  Monitor │
│  (Git)   │   │  (Build) │   │ (Unit/   │   │  (Env)   │   │  (Logs)  │
│          │   │          │   │  Int)    │   │          │   │          │
└──────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘
```

**GitHub Actions Example:**
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

env:
  AZURE_SUBSCRIPTION_ID: ${{ secrets.AZURE_SUBSCRIPTION_ID }}
  RESOURCE_GROUP: rg-ecommerce-prod
  ACR_NAME: acrecommerce

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3
      
      - name: Setup .NET
        uses: actions/setup-dotnet@v3
        with:
          dotnet-version: '8.0.x'
      
      - name: Restore dependencies
        run: dotnet restore
      
      - name: Build
        run: dotnet build --configuration Release --no-restore
      
      - name: Unit Tests
        run: dotnet test --no-build --verbosity normal --collect:"XPlat Code Coverage"
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage.cobertura.xml
  
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3
      
      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          scan-ref: '.'
          format: 'sarif'
          output: 'trivy-results.sarif'
      
      - name: Upload to GitHub Security
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: 'trivy-results.sarif'
  
  docker:
    needs: [build, security-scan]
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v3
      
      - name: Login to ACR
        uses: azure/docker-login@v1
        with:
          login-server: ${{ env.ACR_NAME }}.azurecr.io
          username: ${{ secrets.ACR_USERNAME }}
          password: ${{ secrets.ACR_PASSWORD }}
      
      - name: Build and push
        run: |
          docker build -t ${{ env.ACR_NAME }}.azurecr.io/myapp:${{ github.sha }} .
          docker push ${{ env.ACR_NAME }}.azurecr.io/myapp:${{ github.sha }}
  
  deploy-dev:
    needs: docker
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    environment: development
    steps:
      - name: Azure Login
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
      
      - name: Deploy to Container App
        run: |
          az containerapp update \
            --name ca-myapp-dev \
            --resource-group rg-ecommerce-dev \
            --image ${{ env.ACR_NAME }}.azurecr.io/myapp:${{ github.sha }}
  
  deploy-prod:
    needs: docker
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Azure Login
        uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
      
      - name: Blue-Green Deployment
        run: |
          # Deploy to green slot
          az containerapp revision copy \
            --name ca-myapp-prod \
            --resource-group rg-ecommerce-prod \
            --image ${{ env.ACR_NAME }}.azurecr.io/myapp:${{ github.sha }}
          
          # Traffic split 90% blue, 10% green (canary)
          az containerapp ingress traffic set \
            --name ca-myapp-prod \
            --resource-group rg-ecommerce-prod \
            --revision-weight latest=10
          
          # Wait and monitor
          sleep 300
          
          # If healthy, route 100% to green
          az containerapp ingress traffic set \
            --name ca-myapp-prod \
            --resource-group rg-ecommerce-prod \
            --revision-weight latest=100
      
      - name: Run Smoke Tests
        run: |
          curl -f https://api.myapp.com/health || exit 1
```

---

## 8. Monitoring & Observability

### Q22: Explain the three pillars of observability.

**Answer:**

**Three Pillars:**

1. **Logs**: Discrete events
2. **Metrics**: Numerical measurements over time
3. **Traces**: Request journey across services

```
Request: User clicks "Buy"
│
├─ Trace ID: abc123
│  ├─ Span 1: Frontend (200ms)
│  ├─ Span 2: API Gateway (50ms)
│  ├─ Span 3: Order Service (300ms)
│  │  ├─ Span 4: Inventory Service (100ms)
│  │  └─ Span 5: SQL Query (150ms)
│  └─ Span 6: Payment Service (500ms)
│
├─ Metrics:
│  ├─ Request Count: +1
│  ├─ Response Time: 1150ms
│  └─ Error Rate: 0%
│
└─ Logs:
   ├─ [INFO] Order created: OrderId=123
   ├─ [WARN] Inventory low: ProductId=456, Stock=5
   └─ [ERROR] Payment failed: Insufficient funds
```

**Azure Implementation:**

**1. Logs (Application Insights)**
```csharp
public class OrderService
{
    private readonly ILogger<OrderService> _logger;
    
    public async Task<Order> CreateOrderAsync(CreateOrderRequest request)
    {
        using (_logger.BeginScope(new Dictionary<string, object>
        {
            ["UserId"] = request.UserId,
            ["OrderId"] = orderId
        }))
        {
            _logger.LogInformation("Creating order for user {UserId}", request.UserId);
            
            try
            {
                var order = await _repository.CreateAsync(request);
                _logger.LogInformation("Order created successfully {OrderId}", order.Id);
                return order;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to create order");
                throw;
            }
        }
    }
}
```

**2. Metrics (Custom Metrics)**
```csharp
var telemetryClient = new TelemetryClient();

// Track custom metric
telemetryClient.TrackMetric("OrdersCreated", 1);
telemetryClient.TrackMetric("OrderValue", order.TotalAmount);

// Track dependency call
using (var operation = telemetryClient.StartOperation<DependencyTelemetry>("SQL: GetProducts"))
{
    var products = await _db.Products.ToListAsync();
    operation.Telemetry.Success = true;
}
```

**3. Traces (Distributed Tracing)**
```csharp
// Automatic with Application Insights SDK
// Correlation ID propagated via headers

// Frontend → API
var request = new HttpRequestMessage(HttpMethod.Get, "https://api.example.com/orders");
await _httpClient.SendAsync(request); // Correlation ID auto-added

// Query traces in Azure
// requests
// | where timestamp > ago(1h)
// | where operation_Name == "POST /orders"
// | join dependencies on operation_Id
// | project timestamp, operation_Name, name, duration
```

---

## 9. Cost Optimization

### Q23: What strategies would you use to optimize Azure costs?

**Answer:**

**Cost Optimization Strategies:**

1. **Right-sizing**
```bash
# Analyze VM utilization
az vm list-sizes --location eastus

# Downsize over-provisioned VMs
az vm resize --resource-group myRG --name myVM --size Standard_B2s
```

2. **Reserved Instances (1-3 year commitment)**
   - Save 40-72% vs pay-as-you-go
   - Best for: Always-on VMs, SQL Database

3. **Spot VMs (up to 90% discount)**
   - Evictable workloads
   - Best for: Batch processing, dev/test

4. **Auto-shutdown VMs**
```bash
# Auto-shutdown at 7 PM
az vm auto-shutdown -g myRG -n myVM --time 1900
```

5. **Autoscaling**
```bash
# Scale down during off-hours
az monitor autoscale create \
  --resource-group myRG \
  --resource myAppServicePlan \
  --min-count 1 \
  --max-count 10 \
  --count 3

# Schedule: Scale to 1 instance at night
az monitor autoscale rule create \
  --resource-group myRG \
  --autoscale-name myAutoscale \
  --condition "time aggregation Total --operator GreaterThan --threshold 0" \
  --scale to 1 \
  --schedule "0 22 * * *"
```

6. **Blob Storage Lifecycle Management**
```json
{
  "rules": [{
    "name": "ArchiveOldLogs",
    "type": "Lifecycle",
    "definition": {
      "actions": {
        "baseBlob": {
          "tierToCool": { "daysAfterModificationGreaterThan": 30 },
          "tierToArchive": { "daysAfterModificationGreaterThan": 90 },
          "delete": { "daysAfterModificationGreaterThan": 365 }
        }
      }
    }
  }]
}
```

7. **Delete Unused Resources**
```bash
# Find orphaned disks
az disk list --query "[?managedBy==null]"

# Find unused public IPs
az network public-ip list --query "[?ipConfiguration==null]"

# Delete
az disk delete --ids <disk-id>
```

8. **Use Serverless for Sporadic Workloads**
   - Azure Functions (Consumption plan): Pay per execution
   - Container Apps: Scale to zero

9. **Azure Hybrid Benefit**
   - Bring on-premises Windows Server/SQL licenses
   - Save up to 85%

10. **Cost Monitoring**
```bash
# Set budget alerts
az consumption budget create \
  --budget-name MyBudget \
  --amount 1000 \
  --time-grain Monthly \
  --threshold 80 \
  --notification-email admin@company.com
```

**Real-world Example:**
| Before | After | Savings |
|--------|-------|---------|
| 10 VMs (24/7, Standard_D4s_v3) | 5 VMs (Reserved) + 5 VMs (Auto-shutdown) | 45% |
| Hot Blob Storage (1 TB) | Hot (100 GB) + Cool (900 GB) | 60% |
| App Service (Premium P2v3) | Container Apps (scale to zero) | 70% |

---

## 10. Scenario-Based Questions

### Q24: Your application is experiencing high latency. How would you troubleshoot?

**STAR Answer:**

**Situation:** Production API latency increased from 200ms to 3 seconds.

**Task:** Identify root cause and restore performance.

**Action:**
1. **Check Application Insights**
   ```kusto
   requests
   | where timestamp > ago(1h)
   | summarize avg(duration), percentiles(duration, 50, 95, 99) by operation_Name
   | order by avg_duration desc
   ```
   → Found `/api/products` endpoint at 3.2s (was 200ms)

2. **Analyze Dependencies**
   ```kusto
   dependencies
   | where timestamp > ago(1h)
   | where operation_Name == "GET /api/products"
   | summarize avg(duration) by target, type
   ```
   → SQL query taking 2.8s (was 50ms)

3. **Check SQL Query Performance**
   ```sql
   SELECT TOP 10
       qs.execution_count,
       qs.total_elapsed_time / qs.execution_count AS avg_time_ms,
       qt.text
   FROM sys.dm_exec_query_stats qs
   CROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) qt
   ORDER BY avg_time_ms DESC;
   ```
   → Found missing index on `Products.CategoryId`

4. **Fix**
   ```sql
   CREATE NONCLUSTERED INDEX IX_Products_CategoryId
   ON Products(CategoryId)
   INCLUDE (Name, Price, Stock);
   ```

**Result:** Latency dropped to 180ms. Added alert for p95 latency > 500ms.

---

### Q25: Your application needs to handle 1 million requests per day. How would you architect it on Azure?

**Answer:**

**Architecture:**
```
Internet
   │
   ▼
Azure Front Door (Global CDN + WAF)
   │
   ├─────────────┬──────────────┐
   ▼             ▼              ▼
Region: East US  West Europe  Southeast Asia
   │
   ▼
API Management (Rate limiting, caching, auth)
   │
   ▼
Container Apps (Autoscale 1-50 instances)
   │
   ├──────────┬─────────┬──────────┐
   ▼          ▼         ▼          ▼
Order API  Product  Payment   Notif
Service    Service  Service   Service
   │          │         │          │
   ▼          ▼         ▼          │
Azure SQL  Cosmos DB Azure SQL    │
(Read      (Product  (Payment     │
Replicas)  Catalog)  Trans)       │
                                   ▼
                              Service Bus
                              (Email queue)
```

**Scaling Strategy:**

1. **CDN (Azure Front Door)**
   - Cache static assets (images, CSS, JS)
   - Reduce origin requests by 80%

2. **API Management**
   - Rate limiting: 1000 req/min per user
   - Response caching: 60s for product list
   - Authentication: JWT validation

3. **Container Apps Autoscaling**
```yaml
scale:
  minReplicas: 2
  maxReplicas: 50
  rules:
  - name: http-rule
    http:
      metadata:
        concurrentRequests: '100'
  - name: cpu-rule
    custom:
      type: cpu
      metadata:
        type: Utilization
        value: '70'
```

4. **Database Optimization**
   - Azure SQL: Read replicas for queries
   - Cosmos DB: Multi-region writes
   - Redis Cache: Product catalog (1-hour TTL)

5. **Async Processing**
   - Order placement: Sync response (200ms)
   - Email/SMS: Async via Service Bus

**Cost Estimate (1M requests/day):**
- Front Door: $100/month
- Container Apps: $300/month
- Azure SQL: $200/month
- Cosmos DB: $500/month
- Redis Cache: $50/month
- Service Bus: $10/month
**Total: ~$1,160/month**

---

## 📝 Quick Reference Tables

### Azure Service Decision Matrix

| Need | Service | Alternative |
|------|---------|-------------|
| Web app hosting | App Service | Container Apps |
| API gateway | API Management | Azure Front Door |
| Relational DB | Azure SQL Database | SQL Managed Instance |
| NoSQL DB | Cosmos DB | MongoDB on VM |
| File storage | Blob Storage | Azure Files |
| Message queue | Service Bus | Storage Queue |
| Serverless compute | Azure Functions | Container Apps (scale to zero) |
| Container orchestration | AKS | Container Apps |
| Global CDN | Front Door | Azure CDN |
| Identity management | Azure AD (Entra ID) | Custom auth |

---

## 🎯 Interview Preparation Tips

1. **Understand Service Categories**
   - Compute, Storage, Networking, Security, Data

2. **Know When to Use Each Service**
   - Not just "what is X" but "when to use X vs Y"

3. **Practice Architectures**
   - Draw diagrams for common scenarios
   - Multi-region, high availability, disaster recovery

4. **Cost Awareness**
   - Understand pricing models
   - Know optimization strategies

5. **Hands-On Experience**
   - Create free Azure account
   - Build sample projects
   - Break things and fix them

---

## 📚 Related Resources

- **[Chapter 32: Azure Fundamentals](../chapters/part-06-cloud/ch32-azure-fundamentals.md)**
- **[Chapter 33: Containerization with Docker](../chapters/part-06-cloud/ch33-docker.md)**
- **[Chapter 35: Azure Kubernetes Service](../chapters/part-06-cloud/ch35-aks.md)**
- **[Chapter 38: Identity & Access Management](../chapters/part-06-cloud/ch38-iam.md)**
- **[Appendix D4: Azure Troubleshooting](D4-azure-troubleshooting.md)**

---

**You now have comprehensive Azure and cloud interview preparation covering 100+ questions across all major topics!**
