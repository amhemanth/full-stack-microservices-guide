# Interviews – Chapter 46: Identity & Access Management

## Questions & Answers

### Q1. How do you secure a connection string in Azure?
**Answer:**
The best way is **not to have one** (use Managed Identity).
If you *must* use one (e.g., for a legacy service):
1.  Store it in **Azure Key Vault**.
2.  Grant the App Service's Managed Identity access to the Key Vault.
3.  Use a Key Vault Reference in App Settings (@Microsoft.KeyVault(...)).

### Q2. Explain the difference between Authentication (AuthN) and Authorization (AuthZ).
**Answer:**
*   **Authentication:** Verifying *who* you are (Login, MFA, Certificates).
*   **Authorization:** Verifying *what* you can do (Permissions, RBAC, Scopes).
*   *Analogy:* AuthN is the ID badge to enter the building. AuthZ is the key card that opens specific doors.

### Q3. What is Role-Based Access Control (RBAC)?
**Answer:**
A system that provides fine-grained access management of Azure resources.
*   **Security Principal:** User, Group, or Service Principal.
*   **Role Definition:** A collection of permissions (Reader, Contributor, Owner).
*   **Scope:** The level at which access applies (Management Group, Subscription, Resource Group, Resource).

### Q4. How does Azure AD (Entra ID) integration with SQL Database work?
**Answer:**
It allows you to log in to SQL using an Azure AD identity (User or Managed Identity) instead of a SQL Login (username/password).
*   **Benefit:** Centralized identity management, MFA support, no secrets in connection strings.
*   **Mechanism:** The app requests an access token from AAD for the SQL resource and passes it during the connection handshake.
