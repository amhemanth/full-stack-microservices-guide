# Interesting Questions – Chapter 39: Azure App Service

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
