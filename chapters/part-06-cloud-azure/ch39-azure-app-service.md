# Chapter 39: Azure App Service

> **"Focus on your code, not the plumbing."**

Azure App Service is a fully managed Platform as a Service (PaaS) for building, deploying, and scaling web apps. It abstracts away the underlying infrastructure (VMs, OS patching, load balancing), allowing you to focus on your code.

---

## 📖 Chapter Overview

| Section | Description |
| :--- | :--- |
| **39.1 App Service Plans** | Understanding Tiers (Free, Basic, Standard, Premium). |
| **39.2 Deployment Slots** | Zero-downtime deployments (Blue/Green). |
| **39.3 Configuration** | Managing secrets and environment variables. |
| **39.4 Scaling** | Vertical (Scale Up) vs. Horizontal (Scale Out). |
| **39.5 Security & Networking** | Managed Identities, VNET Integration, Private Endpoints. |
| **39.6 Troubleshooting** | Kudu Console, Log Stream, and App Insights. |
| **39.7 Best Practices** | Production-ready recommendations. |

---

## 39.1 App Service Plans (ASP)

An **App Service Plan (ASP)** represents the compute resources (VMs) that run your apps.
Think of it as a "Server Farm".

### 🏗️ Architecture Visualization

```mermaid
graph TD
    subgraph "App Service Plan (Server Farm)"
        subgraph "Instance 1 (VM)"
            App1[Web App A]
            App2[Web App B]
        end
        subgraph "Instance 2 (VM)"
            App1_Replica[Web App A]
            App2_Replica[Web App B]
        end
    end
    LB[Azure Load Balancer] --> Instance1
    LB --> Instance2
    User[User Request] --> LB
    
    style App1 fill:#59b4d9,stroke:#333,stroke-width:2px
    style App2 fill:#59b4d9,stroke:#333,stroke-width:2px
```

### Tiers Breakdown
| Tier | Features | Use Case |
| :--- | :--- | :--- |
| **Free (F1) / Shared (D1)** | Shared CPU, No SLA, No Custom Domain. | Dev/Test, Hobby. |
| **Basic (B1)** | Dedicated VM, Custom Domain, SSL. | Low traffic apps. |
| **Standard (S1)** | Auto-scale, Staging Slots, Daily Backups. | Production workloads. |
| **Premium (P1v2/v3)** | Faster CPUs, VNET Integration, Private Endpoints. | Enterprise, High Performance. |
| **Isolated (I1)** | Dedicated Environment (ASE), VNET Injection. | High Security/Compliance. |

**Key Concept:** You pay for the *Plan*, not the *App*. You can pack multiple apps into one plan to save money (density), but they share the same CPU/RAM.

---

## 39.2 Deployment Slots & Blue/Green Deployment

**Deployment Slots** are live apps with their own hostnames.
*   **Production:** `myapp.azurewebsites.net`
*   **Staging:** `myapp-staging.azurewebsites.net`

### 🔄 Blue/Green Deployment Workflow
1.  Deploy new version to **Staging** slot.
2.  Warm up the app (run smoke tests).
3.  **Swap** Staging and Production.
    *   Azure swaps the IP addresses internally.
    *   **Zero Downtime:** Users are seamlessly redirected.
    *   **Auto-Swap:** Can be configured to swap automatically after warmup.

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant GitHub as GitHub Actions
    participant Staging as Staging Slot
    participant Prod as Production Slot
    participant User as End User

    User->>Prod: Access v1.0
    Dev->>GitHub: Push v2.0
    GitHub->>Staging: Deploy v2.0
    GitHub->>Staging: Run Smoke Tests
    GitHub->>Prod: Trigger Swap
    Prod->>Staging: Swap Virtual IPs
    User->>Prod: Access v2.0 (Seamless)
```

---

## 39.3 Configuration & Secrets

Never hardcode connection strings! Use **App Settings**.

*   **Environment Variables:** App Settings are injected as environment variables at runtime.

---

## 39.4 Networking Deep Dive

For enterprise applications, security is paramount. You don't want your database exposed to the public internet.

### VNET Integration (Outbound)
Allows your App Service to reach resources inside a Virtual Network (VNET).
*   **Use Case:** App Service needs to talk to a SQL VM or a Private Endpoint.
*   **How it works:** A subnet in your VNET is delegated to the App Service.

### Private Endpoints (Inbound)
Allows clients in your VNET (or via VPN/ExpressRoute) to reach your App Service privately.
*   **Use Case:** Internal employee dashboard, not accessible from the public internet.
*   **Effect:** Disables the public IP access to your app.

### Architecture Diagram

```mermaid
graph LR
    User[Public User] --X--> App[App Service (Private Endpoint)]
    VPN[Corporate VPN] --> VNET[Azure VNET]
    VNET --> App
    App -- VNET Integration --> SQL[Azure SQL (Private Endpoint)]
    
    style App fill:#59b4d9
    style SQL fill:#ffca28
```

---

## 39.5 Scaling Rules (Autoscale)

Don't just scale manually. Configure **Autoscale Rules** to handle traffic spikes and save money at night.

### Metric-Based Scaling
*   **CPU Percentage:** "If CPU > 70% for 5 minutes, add 1 instance."
*   **Memory Percentage:** "If RAM > 80%, add 1 instance."

### Queue-Based Scaling (Better for Async)
If your app processes background jobs, CPU might be low even if the queue is full.
*   **Rule:** "If Service Bus Queue Length > 100, add 1 instance."

### Flapping Protection
Azure waits for a "Cooldown" period (e.g., 5 mins) after a scale action to prevent "flapping" (rapidly adding/removing instances).

---

## 39.6 Troubleshooting Tools

1.  **Kudu Console (`.scm.azurewebsites.net`):**
    *   Advanced debug console.
    *   View files, environment variables, and process explorer.
    *   Download memory dumps.
2.  **App Service Logs:**
    *   Enable "Application Logging (Filesystem)" to see `Console.WriteLine` output in the Log Stream.
3.  **Diagnose and Solve Problems:**
    *   An AI-powered troubleshooter in the Azure Portal. Detects SNAT port exhaustion, high CPU, and memory leaks automatically.

---

## 39.7 Best Practices
    *   .NET: `Environment.GetEnvironmentVariable("MySetting")` or `IConfiguration`.
    *   Node.js: `process.env.MySetting`.
*   **Key Vault Reference:** Store the actual secret in Azure Key Vault and reference it in App Service.
    *   Syntax: `@Microsoft.KeyVault(SecretUri=https://myvault.vault.azure.net/secrets/mysecret/)`

---

## 39.4 Scaling Strategies

### 🔼 Vertical Scaling (Scale Up)
*   **Action:** Move from `S1` (1 Core, 1.75GB RAM) to `P1v2` (1 Core, 3.5GB RAM).
*   **Downtime:** Yes (VM restart required).
*   **Use Case:** App needs more RAM for a heavy process.

### ↔️ Horizontal Scaling (Scale Out)
*   **Action:** Increase instance count from 1 to 5.
*   **Downtime:** No.
*   **Autoscale Rules:**
    *   *Metric:* CPU Percentage > 70% (Scale Out by 1).
    *   *Metric:* CPU Percentage < 30% (Scale In by 1).
    *   *Schedule:* Scale out to 10 instances during Black Friday.

---

## 39.5 Security & Networking (Deep Dive)

### 🛡️ Managed Identity
Eliminate credential management.
1.  Enable **System Assigned Identity** on the App Service.
2.  Grant that identity access to SQL Database, Key Vault, or Storage.
3.  **Code:** Use `DefaultAzureCredential` from `Azure.Identity` SDK. It automatically picks up the managed identity.

```csharp
// C# Example: Connecting to Blob Storage using Managed Identity
using Azure.Identity;
using Azure.Storage.Blobs;

var client = new BlobServiceClient(
    new Uri("https://myaccount.blob.core.windows.net"),
    new DefaultAzureCredential() // Magic happens here!
);
```

### 🌐 Networking
*   **VNET Integration:** Allows your App Service to reach resources inside a Virtual Network (e.g., a private SQL VM).
*   **Private Endpoints:** Allows your App Service to be accessed *only* from within a VNET (blocks public internet access).

---

## 39.6 Troubleshooting Tools

| Tool | Purpose |
| :--- | :--- |
| **Log Stream** | Real-time view of `stdout`/`stderr`. Good for startup errors. |
| **Kudu (Advanced Tools)** | File explorer, process explorer, debug console. Access at `https://<app-name>.scm.azurewebsites.net`. |
| **App Insights** | Full APM (Application Performance Monitoring). Traces requests, dependencies, and exceptions. |
| **Diagnose and Solve** | AI-powered troubleshooter for common issues (e.g., "Why is my app slow?"). |

---

## 39.7 Best Practices Checklist

- [ ] **Always use Deployment Slots** for production apps.
- [ ] **Enable App Insights** immediately upon creation.
- [ ] **Use Managed Identity** instead of connection strings where possible.
- [ ] **Enable Health Checks** so the load balancer knows when to remove a bad instance.
- [ ] **Turn on "Always On"** (Basic tier and above) to prevent cold starts.
- [ ] **Use Linux Plans** for .NET 6/7/8 and Node.js (usually cheaper and more performant).

---

## 📝 Lab: Deploying to Azure App Service
Ready to get hands-on? Go to **[Lab 39: Azure App Service](../../labs/lab-39-azure-app-service/README.md)** to deploy a .NET API and an Angular frontend.
4.  If a bug is found, **Swap Back** (Rollback) instantly.

---

## 39.3 Configuration

### App Settings
Environment variables are managed in the Azure Portal (Configuration blade).
*   In .NET: Accessed via IConfiguration["MySetting"].
*   In Node: Accessed via process.env.MySetting.

### Connection Strings
Special type of setting for databases. Azure injects them with specific prefixes (e.g., SQLCONNSTR_).

### Key Vault References
Don't store secrets in plain text! Use Key Vault.
Syntax: @Microsoft.KeyVault(SecretUri=https://myvault.vault.azure.net/secrets/mysecret/)
App Service uses its **Managed Identity** to fetch the secret at runtime.

---

## 39.4 Scaling

### Scale Up (Vertical)
*   **Action:** Change the SKU (e.g., B1 -> P1v2).
*   **Effect:** More CPU/RAM per instance.
*   **Downtime:** Minimal (restart required).

### Scale Out (Horizontal)
*   **Action:** Increase the instance count (e.g., 1 -> 5 instances).
*   **Effect:** Handles more concurrent users.
*   **Auto-Scale:** Define rules based on metrics.
    *   *Rule:* "If CPU > 70% for 5 mins, Add 1 Instance."
    *   *Rule:* "If CPU < 30% for 10 mins, Remove 1 Instance."

---

## 39.5 Troubleshooting

### Kudu Console (SCM)
The "Advanced Tools" blade.
*   **File Browser:** View/Edit files on the server.
*   **Process Explorer:** See running processes and memory usage.
*   **Debug Console:** Run PowerShell/Bash commands on the VM.
*   **URL:** https://myapp.scm.azurewebsites.net

### Log Stream
View real-time application logs (Console.WriteLine) in the portal or CLI.
`ash
az webapp log tail --name myapp --resource-group myrg
`

---

##  Hands-On Practice

### Lab 39: Deploying to Azure App Service
**Location:** labs/lab-39-azure-app-service/  
**Time:** 45 Minutes | **Difficulty:**  Intermediate

| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Create Resources](../../labs/lab-39-azure-app-service/ex-01-create-resources/README.md) | Provision infrastructure using Azure CLI. |
| **Ex 02** | [Deploy API](../../labs/lab-39-azure-app-service/ex-02-deploy-api/README.md) | Publish .NET API to App Service. |
| **Ex 03** | [Deploy Frontend](../../labs/lab-39-azure-app-service/ex-03-deploy-frontend/README.md) | Build and deploy Angular app. |
| **Ex 04** | [Configuration](../../labs/lab-39-azure-app-service/ex-04-configuration/README.md) | Set App Settings and Connection Strings. |
| **Ex 05** | [Scaling](../../labs/lab-39-azure-app-service/ex-05-scaling/README.md) | Configure Scale Out rules. |

---

##  Interesting Questions
[Read Chapter 39 Interesting Questions](../../interesting-questions/ch39-interesting.md)

##  Interview Prep
[Read Chapter 39 Interview Questions](../../interviews/ch39-interviews.md)

---

## Review & Practice

### Deep Dive Questions

## Guidance
Azure App Service is a fully managed Platform as a Service (PaaS) for building, deploying, and scaling web apps. Understanding App Service Plans, deployment slots, and scaling rules is crucial for optimizing cost and performance.

## Questions & Answers

### Q1. What is the relationship between an App Service and an App Service Plan?
An App Service Plan (ASP) defines the compute resources (CPU, RAM, Region) and billing tier. An App Service is the application running *on* those resources. You can run multiple App Services on a single ASP, sharing the resources.

### Q2. How do Deployment Slots enable zero-downtime deployments?
Deployment Slots are separate instances of your app (e.g., "staging") running on the same App Service Plan. You can deploy to "staging", warm it up, and then "swap" it with "production". The swap updates the internal load balancer routing, resulting in zero downtime and instant rollback capability.

### Q3. When should you use Scale Up vs. Scale Out?
*   **Scale Up (Vertical):** Increase the power of the machine (e.g., B1 to S1). Use this to get more features (slots, backups) or handle a single heavy thread.
*   **Scale Out (Horizontal):** Increase the number of instances (e.g., 1 to 3). Use this to handle more concurrent traffic and improve high availability.

### Q4. How does App Service handle configuration and secrets?
App Settings in Azure are injected as environment variables. For secrets, it is best practice to use Key Vault references (@Microsoft.KeyVault(...)) in App Settings, rather than storing the actual secret value.

### Q5. What is the difference between a WebJob and an Azure Function?
WebJobs run in the same context as your App Service (sharing resources). They are good for background tasks tightly coupled to the web app. Azure Functions are serverless, scale independently, and are better for event-driven, decoupled workloads.

### Interview Preparation

## How to Use This File
- 5 detailed questions on Azure App Service architecture, scaling, and deployment.
- Practical examples of troubleshooting and optimization.
- Rapid-fire reference section for quick preparation.

## Questions & Answers

### Q1. Explain the difference between the Standard and Premium App Service Plans.
**Answer:**
*   **Standard (S1-S3):** Production workloads, supports auto-scale (up to 10 instances), deployment slots (5), and daily backups. Uses shared compute infrastructure but dedicated VMs.
*   **Premium (P1v2-P3v3):** High performance, faster processors (Dv2/Dv3 series), supports more instances (up to 30-100), more slots (20), and VNet integration.
*   **Key Differentiator:** Premium is required for advanced networking (Private Endpoints) and higher scale limits.

### Q2. How would you troubleshoot a "502 Bad Gateway" error in App Service?
**Answer:**
1.  **Check Logs:** Look at Log Stream or Application Insights for exceptions.
2.  **Resource Usage:** Check CPU/Memory. If high, the process might be crashing or hanging.
3.  **Application Crash:** Check "Diagnose and solve problems" -> "Application Crashes".
4.  **Startup Time:** If it happens on deployment, the app might be taking too long to start. Increase WEBSITES_CONTAINER_START_TIME_LIMIT.
5.  **Upstream:** If calling a backend, is the backend down?

### Q3. Describe a Blue/Green deployment strategy using App Service Slots.
**Answer:**
1.  Deploy the new version of the code to the "Staging" slot.
2.  Run smoke tests and warm up the application in Staging.
3.  Perform a "Swap" operation. Azure warms up the worker, swaps the VIPs (Virtual IP addresses) or internal routing.
4.  Production traffic now flows to the new code.
5.  If issues arise, swap back immediately (Rollback).

### Q4. How does Auto-Scaling work in App Service?
**Answer:**
Auto-scaling adds or removes VM instances based on rules.
*   **Metric-based:** "If CPU > 70% for 10 mins, add 1 instance."
*   **Time-based:** "At 9 AM, set instances to 5."
*   **Limits:** You define a minimum and maximum instance count to control costs.

### Q5. What is Kudu and how do you use it?
**Answer:**
Kudu is the advanced tools console (SCM) for App Service.
*   **Access:** https://<app-name>.scm.azurewebsites.net
*   **Features:** File browser, PowerShell console, Process Explorer, WebJobs dashboard, Deployment logs.
*   **Use Case:** Debugging file issues, capturing memory dumps, viewing environment variables.



## 💻 Coding Drills
[Start Chapter 39 Coding Drills](../../coding-drills/ch39-coding-drills.md)
