# Chapter 60: Deep Dive Questions

1. **Secrets Management**
   - *Question*: How should we handle database connection strings in Kubernetes?
   - *Answer*: Never hardcode them in YAML. Use Kubernetes Secrets or integrate with Azure Key Vault using the CSI Driver.

2. **Ingress Controllers**
   - *Question*: What is the role of an Ingress Controller (e.g., NGINX)?
   - *Answer*: It manages external access to the services in the cluster, providing load balancing, SSL termination, and name-based virtual hosting.
