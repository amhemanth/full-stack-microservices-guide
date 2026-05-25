# Interesting Questions – Chapter 46: Identity & Access Management

## Guidance
Security in the cloud shifts from perimeter-based (firewalls) to identity-based (Zero Trust). Managed Identities and RBAC are the cornerstones of secure Azure applications.

## Questions & Answers

### Q1. What is a Managed Identity?
An identity in Azure AD (Entra ID) that is automatically managed by Azure. It eliminates the need for developers to manage credentials (passwords/keys). The application uses this identity to authenticate to other services (SQL, Key Vault, Storage).

### Q2. System-Assigned vs. User-Assigned Managed Identity?
*   **System-Assigned:** Created directly on a resource (e.g., App Service). Lifecycle is tied to that resource. If you delete the App, the identity is deleted.
*   **User-Assigned:** Created as a standalone Azure resource. Can be assigned to multiple resources. Independent lifecycle.

### Q3. What is the Principle of Least Privilege?
Granting only the minimum permissions required to perform a task. Instead of giving an app "Contributor" access to the whole subscription, give it "Storage Blob Data Reader" on a specific Storage Account.

### Q4. What is DefaultAzureCredential?
A class in the Azure SDK that simplifies authentication. It tries multiple authentication methods in order: Environment Variables -> Managed Identity -> Visual Studio/CLI credentials. This allows the same code to work locally (using your dev creds) and in Azure (using Managed Identity).
