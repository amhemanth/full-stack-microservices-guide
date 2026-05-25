# Chapter 40: Infrastructure as Code (IaC)

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 37 (Azure Fundamentals)  
**Labs:** Lab 40

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Define** infrastructure using Terraform and ARM templates
2. **Manage** state files and version control for infrastructure
3. **Implement** infrastructure modules for reusability
4. **Deploy** complete environments from code
5. **Manage** secrets and sensitive data in IaC
6. **Validate** and test infrastructure configurations

---

## What is Infrastructure as Code?

Defining infrastructure (servers, databases, networks) in version-controlled code files instead of manual UI clicks.

### Benefits

- **Repeatability:** Identical deployments every time
- **Version Control:** Track changes, revert if needed
- **Automation:** Deploy entire environments with single command
- **Documentation:** Code documents infrastructure
- **Disaster Recovery:** Recreate environment from code

---

## Infrastructure as Code Tools

| Tool | Provider | Language | State |
|------|----------|----------|-------|
| **Terraform** | Multi-cloud | HCL | External file |
| **ARM Templates** | Azure | JSON | Resource group |
| **CloudFormation** | AWS | JSON/YAML | AWS |
| **Pulumi** | Multi-cloud | Python/Go/C# | External file |

---

## Terraform

Infrastructure definition language supporting 300+ providers (Azure, AWS, GCP, Kubernetes, etc).

### Terraform Structure

```hcl
# variables.tf - Input variables
variable "location" {
  type        = string
  description = "Azure region"
  default     = "eastus"
}

variable "environment" {
  type        = string
  description = "Environment name"
}

# main.tf - Resource definitions
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "main" {
  name     = "rg-${var.environment}"
  location = var.location
}

resource "azurerm_app_service_plan" "main" {
  name                = "asp-${var.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name

  sku {
    tier = "Standard"
    size = "S1"
  }
}

resource "azurerm_app_service" "main" {
  name                = "app-${var.environment}"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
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
