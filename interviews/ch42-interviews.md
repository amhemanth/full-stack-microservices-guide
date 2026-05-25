# Interviews – Chapter 42: Azure Container Apps

## Questions & Answers

### Q1. Explain the KEDA scaling model in Azure Container Apps.
**Answer:**
KEDA (Kubernetes Event-Driven Autoscaling) allows scaling based on external events, not just CPU/Memory.
*   **Scalers:** Azure Queue, Service Bus, Kafka, HTTP, etc.
*   **Mechanism:** KEDA monitors the event source (e.g., queue length). It tells the Horizontal Pod Autoscaler (HPA) how many replicas are needed.
*   **Zero:** It can scale from 0 to 1, and then HPA takes over from 1 to N.

### Q2. How does Dapr integration help in ACA?
**Answer:**
Dapr (Distributed Application Runtime) provides sidecars that abstract common distributed system challenges.
*   **Service Invocation:** Call other services by name (mTLS handled automatically).
*   **State Management:** Save state to Redis/CosmosDB using a standard HTTP API.
*   **Pub/Sub:** Publish events without knowing the broker (Service Bus/RabbitMQ).
*   **Benefit:** Decouples code from infrastructure.

### Q3. How do you handle secrets in Azure Container Apps?
**Answer:**
1.  Define secrets in the Container App configuration (backed by Key Vault or internal storage).
2.  Reference these secrets in the container as Environment Variables.
3.  Or, use Dapr secret stores to fetch them at runtime.

### Q4. What are the ingress options in ACA?
**Answer:**
*   **External:** Publicly accessible from the internet.
*   **Internal:** Only accessible from within the Container Apps Environment (or VNet).
*   **Target Port:** The port the container listens on.
*   **Traffic Splitting:** Built-in support for splitting traffic between revisions.
