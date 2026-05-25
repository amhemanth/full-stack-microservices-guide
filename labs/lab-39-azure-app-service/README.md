# Lab 39: Deploying to Azure App Service

##  Scenario
You have a working .NET API and Angular Frontend locally. Now you need to make them accessible to the world.
We will use **Azure App Service**, a fully managed PaaS offering that handles load balancing, OS patching, and scaling for us.

##  Goal
1.  Create Azure Resources (Resource Group, App Service Plan).
2.  Deploy the **Catalog API**.
3.  Deploy the **Angular Frontend**.
4.  Configure **Environment Variables** (Connection Strings).
5.  Enable **Auto-Scaling**.

##  Architecture
`mermaid
graph TD
    User -->|HTTPS| Frontend[App Service: Frontend]
    Frontend -->|HTTPS| API[App Service: API]
    API -->|TCP| SQL[Azure SQL]
`

##  Estimated Time: 45 Minutes

##  Prerequisites
*   Azure CLI installed (z login).
*   .NET 8 SDK.
*   Node.js & Angular CLI.

##  Exercises
| Exercise | Topic | Description |
| :--- | :--- | :--- |
| **Ex 01** | [Create Resources](ex-01-create-resources/README.md) | Provision infrastructure using Azure CLI. |
| **Ex 02** | [Deploy API](ex-02-deploy-api/README.md) | Publish .NET API to App Service. |
| **Ex 03** | [Deploy Frontend](ex-03-deploy-frontend/README.md) | Build and deploy Angular app. |
| **Ex 04** | [Configuration](ex-04-configuration/README.md) | Set App Settings and Connection Strings. |
| **Ex 05** | [Scaling](ex-05-scaling/README.md) | Configure Scale Out rules. |
