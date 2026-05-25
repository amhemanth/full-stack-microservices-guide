# Chapter 44: Infrastructure as Code with Bicep

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 39 (Azure App Service)
**Labs:** Lab 44

---

## Chapter Overview

Clicking around in the Azure Portal is fine for experimentation, but it's error-prone and unrepeatable for production. **Infrastructure as Code (IaC)** allows you to define your infrastructure in code, version control it, and deploy it consistently.

In this chapter, we will use **Azure Bicep**, a domain-specific language (DSL) that simplifies authoring Azure Resource Manager (ARM) templates, to provision our entire environment.

---

## 🔬 Lab 44: Infrastructure as Code with Bicep

In this lab, you will write Bicep templates to provision the e-commerce infrastructure.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Bicep Basics** | Create a simple Bicep file to deploy a Storage Account. | 15 min |
| **2** | **Modules** | Create reusable modules for App Service, SQL, and Redis. | 25 min |
| **3** | **Main Template** | Orchestrate the deployment using a `main.bicep` file. | 20 min |
| **4** | **Parameters** | Use parameter files for different environments (dev, prod). | 15 min |
| **5** | **Deployment** | Deploy the infrastructure using Azure CLI. | 15 min |

> **[Open Lab 44 Instructions](../../labs/lab-44-iac-bicep/README.md)**

---

## 📚 Core Concepts

### 1. What is Bicep?
Bicep is a transparent abstraction over ARM templates. It compiles down to standard ARM JSON but is much cleaner and easier to read.

**ARM JSON vs. Bicep:**
*   **ARM:** Verbose, complex syntax, hard to read.
*   **Bicep:** Concise, type-safe, supports modules and string interpolation.

### 2. Bicep Syntax

```bicep
param location string = resourceGroup().location
param appName string = 'ecommerce-app'

resource appServicePlan 'Microsoft.Web/serverfarms@2022-03-01' = {
  name: '${appName}-plan'
  location: location
  sku: {
    name: 'B1'
    tier: 'Basic'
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

output appUrl string = webApp.properties.defaultHostName
```

### 3. Modules
Modules allow you to break down your infrastructure into smaller, reusable components.

```bicep
// main.bicep
module database 'modules/database.bicep' = {
  name: 'databaseDeploy'
  params: {
    location: location
    sqlServerName: 'sql-${appName}'
  }
}
```

---

## ➡️ Next Steps

Now that we can provision our infrastructure automatically, we need to ensure our network is secure.

In **Chapter 45: Azure Networking Fundamentals**, we will explore Virtual Networks, Private Endpoints, and how to isolate our resources.

---

## Key Takeaways
- **IaC** ensures consistency and repeatability.
- **Bicep** is the recommended language for Azure-native IaC.
- **Modules** promote code reuse and organization.
- **Parameters** allow you to deploy the same template to multiple environments.
  app_service_plan_id = azurerm_app_service_plan.main.id

  app_settings = {
    WEBSITE_RUN_FROM_PACKAGE = "1"
  }
}

# outputs.tf - Output values
output "app_service_url" {
  value = azurerm_app_service.main.default_site_hostname
}
```

### Terraform Workflow

```bash
# Initialize working directory
terraform init

# Plan changes (preview)
terraform plan -out=tfplan

# Apply changes
terraform apply tfplan

# View current state
terraform show

# Destroy resources
terraform destroy
```

---

## Terraform Modules

Reusable infrastructure packages:

```hcl
# modules/app_service/main.tf
variable "app_name" {}
variable "location" {}
variable "resource_group_name" {}

resource "azurerm_app_service_plan" "main" {
  name                = "${var.app_name}-asp"
  location            = var.location
  resource_group_name = var.resource_group_name
  sku {
    tier = "Standard"
    size = "S1"
  }
}

resource "azurerm_app_service" "main" {
  name                = var.app_name
  location            = var.location
  resource_group_name = var.resource_group_name
  app_service_plan_id = azurerm_app_service_plan.main.id
}

output "app_url" {
  value = azurerm_app_service.main.default_site_hostname
}

# main.tf - Use module
module "api_app" {
  source = "./modules/app_service"

  app_name            = "myapi"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
}

module "web_app" {
  source = "./modules/app_service"

  app_name            = "myweb"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
}
```

---

## State Management

Terraform state tracks resource metadata:

```bash
# Local state (development)
# State file: terraform.tfstate

# Remote state (production) - Azure Storage
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-terraform"
    storage_account_name = "tfstate"
    container_name       = "tfstate"
    key                  = "prod.tfstate"
  }
}
```

### State File Security

```bash
# Encrypt state file at rest
# Store in remote backend (not in git)
# Use managed identity for access
# Audit access via Azure Monitor
```

---

## ARM Templates

Azure-native IaC format (JSON):

```json
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "location": {
      "type": "string",
      "defaultValue": "eastus"
    }
  },
  "variables": {
    "appServicePlanName": "[concat('asp-', uniqueString(resourceGroup().id))]"
  },
  "resources": [
    {
      "type": "Microsoft.Web/serverfarms",
      "apiVersion": "2021-02-01",
      "name": "[variables('appServicePlanName')]",
      "location": "[parameters('location')]",
      "sku": {
        "name": "S1",
        "capacity": 1
      }
    }
  ],
  "outputs": {
    "appServicePlanId": {
      "type": "string",
      "value": "[resourceId('Microsoft.Web/serverfarms', variables('appServicePlanName'))]"
    }
  }
}
```

---

## Secrets in IaC

### Don't Hardcode Secrets

```hcl
# BAD: Secret in code
variable "db_password" {
  default = "MyPassword123!"
}
```

### Use Key Vault

```hcl
# GOOD: Retrieve from Key Vault
data "azurerm_key_vault" "main" {
  name                = "myvault"
  resource_group_name = azurerm_resource_group.main.name
}

data "azurerm_key_vault_secret" "db_password" {
  name            = "db-password"
  key_vault_id    = data.azurerm_key_vault.main.id
}

resource "azurerm_mssql_database" "main" {
  name      = "mydb"
  server_id = azurerm_mssql_server.main.id
  # Password from Key Vault
}
```

---

## Infrastructure Validation

### Terraform Validate

```bash
# Syntax check
terraform validate

# Format check
terraform fmt -check

# Security scan (third-party)
tfsec .
```

### Policy as Code (Sentinel)

```
# Enforce naming conventions
policy "azure_naming" {
  enforcement_level = "mandatory"
  
  main = rule {
    resource.azurerm_resource_group.main.name matches "^rg-[a-z0-9-]{1,60}$"
  }
}
```

---

## C# Infrastructure Pattern

```csharp
// Infrastructure via Pulumi (C# DSL)
var resourceGroup = new ResourceGroup("main", new ResourceGroupArgs {
    Location = "eastus"
});

var appServicePlan = new AppServicePlan("asp", new AppServicePlanArgs {
    ResourceGroupName = resourceGroup.Name,
    Location = resourceGroup.Location,
    Kind = "Linux",
    Reserved = true,
    Sku = new AppServicePlanSkuArgs {
        Tier = "Standard",
        Size = "S1"
    }
});

var appService = new AppService("app", new AppServiceArgs {
    ResourceGroupName = resourceGroup.Name,
    AppServicePlanId = appServicePlan.Id,
    AppSettings = {
        { "WEBSITES_RUN_FROM_PACKAGE", "1" }
    }
});

return new Dictionary<string, object> {
    { "appServiceUrl", appService.DefaultSiteHostname }
};
```

---

## Interview Q&A

**Q: Why use Infrastructure as Code instead of manual deployments?**

A: Version control, repeatability, disaster recovery, documentation, automation, reduced manual errors.

**Q: What's the difference between Terraform and ARM Templates?**

A: Terraform is multi-cloud with HCL (easier syntax). ARM is Azure-native with JSON (tighter integration).

**Q: How do you manage secrets in Terraform?**

A: Never hardcode. Use Azure Key Vault, environment variables, or input prompts at runtime.

**Q: What happens if Terraform state is lost?**

A: Terraform can't track resources. Import them back: `terraform import azurerm_resource_group.main /subscriptions/...`.

---

## Common Pitfalls

### ❌ Storing Secrets in State

```hcl
# BAD: Secret in state file
variable "db_password" {
  default = "MyPassword123!"
}
```

**✅ Fix:** Use Key Vault

```hcl
# GOOD: Retrieve from vault
data "azurerm_key_vault_secret" "password" {
  name         = "db-password"
  key_vault_id = data.azurerm_key_vault.main.id
}
```

### ❌ Local State in Shared Team

```bash
# BAD: Local state file
terraform apply  # Creates terraform.tfstate

# Multiple people edit same state
# Merge conflicts, state corruption
```

**✅ Fix:** Remote state

```hcl
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-terraform"
    storage_account_name = "tfstate"
    container_name       = "tfstate"
    key                  = "prod.tfstate"
  }
}
```

---

## Key Takeaways

- Infrastructure as Code enables version control, repeatability, disaster recovery
- Terraform supports multiple providers (Azure, AWS, GCP, Kubernetes)
- Modules enable infrastructure reusability across projects
- Remote state prevents conflicts in team environments
- Never hardcode secrets; use Key Vault or secure input
- Validate infrastructure code syntax before applying
- Immutable infrastructure from code ensures consistency
- IaC enables disaster recovery and environment parity

---

**Ready for Chapter 41: Azure Networking!**


---

## 🧠 Interesting Questions
[Read Chapter 44 Interesting Questions](../../interesting-questions/ch44-interesting.md)

## 🎤 Interview Prep
[Read Chapter 44 Interview Questions](../../interviews/ch44-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Infrastructure as Code (IaC) treats infrastructure provisioning like software development. Bicep is Azure's domain-specific language for deploying Azure resources declaratively.

## Questions & Answers

### Q1. Why use Bicep over ARM Templates (JSON)?
Bicep is a transparent abstraction over ARM JSON. It offers a much cleaner syntax, better type safety, modularity, and tooling support (VS Code extension). It compiles down to standard ARM JSON for deployment.

### Q2. What is the difference between Imperative and Declarative IaC?
*   **Imperative (Azure CLI/PowerShell):** You say *how* to do it ("Create VM", "Start VM"). Order matters. Hard to manage state.
*   **Declarative (Bicep/Terraform):** You say *what* you want ("I want a VM with these specs"). The engine figures out how to make it happen (create, update, or do nothing).

### Q3. What is a Bicep Module?
A Bicep file that is consumed by another Bicep file. Modules allow you to encapsulate complex logic (e.g., "Create a secure SQL Server") and reuse it across multiple deployments.

### Q4. How do you handle secrets in Bicep?
Never hardcode secrets. Pass them as parameters with the @secure() decorator. Ideally, fetch them from Key Vault during deployment or pass them from the CI/CD pipeline variables.

### Q5. How do you manage permissions (RBAC) in Bicep?
You deploy a Microsoft.Authorization/roleAssignments resource. This resource links a **Principal** (User/App Identity) to a **Role Definition** (e.g., "Key Vault Secrets User") at a specific **Scope** (Resource Group or specific Resource). This ensures permissions are version-controlled along with the infrastructure.

### Interview Preparation

## Questions & Answers

### Q1. Compare Bicep and Terraform.
**Answer:**
*   **Bicep:** Azure-native. Day 0 support for new Azure features. No state file to manage (state is Azure itself). simpler syntax for Azure.
*   **Terraform:** Multi-cloud (AWS, Azure, GCP). Uses a state file (	erraform.tfstate) which must be managed/locked. Larger ecosystem.
*   *Choice:* If 100% Azure, Bicep is often easier. If multi-cloud, Terraform is standard.

### Q2. What is the 	argetScope in Bicep?
**Answer:**
Defines where the resources are deployed.
*   esourceGroup (default): Deploys to a specific RG.
*   subscription: Deploys resources like Resource Groups or Policy Definitions.
*   managementGroup: Deploys Policy, RBAC.
*   	enant: Deploys AD resources.

### Q3. How do you reference an existing resource in Bicep?
**Answer:**
Using the existing keyword.
`icep
resource stg 'Microsoft.Storage/storageAccounts@2021-04-01' existing = {
  name: 'existingStorageAccount'
}
`
This allows you to read properties (like connection strings) of a resource created outside the current template.

### Q4. What is the what-if operation?
**Answer:**
It predicts the changes that will happen if you deploy the template. It shows resources to be created, modified, or deleted. Crucial for validating changes before applying them to production.



## 💻 Coding Drills
[Start Chapter 44 Coding Drills](../../coding-drills/ch44-coding-drills.md)
