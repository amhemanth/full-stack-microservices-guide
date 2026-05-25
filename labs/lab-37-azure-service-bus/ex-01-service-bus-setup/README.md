# Exercise 37.01: Service Bus Setup

##  Goal
Create an Azure Service Bus namespace and connect to it.

##  Instructions

### 1. Create Resource (Azure CLI)
`ash
az servicebus namespace create --resource-group MyRG --name MyNamespace --location eastus
`

### 2. Get Connection String
`ash
az servicebus namespace authorization-rule keys list --resource-group MyRG --namespace-name MyNamespace --name RootManageSharedAccessKey --query primaryConnectionString
`

### 3. Install SDK
`ash
dotnet add package Azure.Messaging.ServiceBus
`

##  Verification
- Ensure you can connect using Service Bus Explorer or the Azure Portal.
