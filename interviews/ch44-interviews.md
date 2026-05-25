# Interviews – Chapter 44: Infrastructure as Code (Bicep)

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
