# Chapter 03: Deployment Infrastructure - Coding Drills

## 🏋️ Drill 1: IaaS vs PaaS

**Task:** Classify the following as IaaS or PaaS: Azure VM, Azure App Service, Azure SQL Database, Azure Kubernetes Service (Nodes).



**Solution:**


- Azure VM: IaaS
- Azure App Service: PaaS
- Azure SQL Database: PaaS
- AKS Nodes: IaaS (managed)


## 🏋️ Drill 2: Deployment Script

**Task:** Write a simple PowerShell command to zip a folder named 'publish' into 'app.zip'.



**Solution:**


```powershell
Compress-Archive -Path ./publish/* -DestinationPath ./app.zip
```

