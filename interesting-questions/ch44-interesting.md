# Interesting Questions – Chapter 44: Infrastructure as Code (Bicep)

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
