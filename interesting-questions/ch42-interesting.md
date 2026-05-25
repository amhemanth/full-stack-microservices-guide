# Interesting Questions – Chapter 42: Azure Container Apps

## Guidance
Azure Container Apps (ACA) is a serverless container platform built on Kubernetes. It abstracts the complexity of K8s while providing KEDA scaling, Dapr integration, and revisions.

## Questions & Answers

### Q1. What is the difference between Azure Container Apps and AKS?
*   **ACA:** Serverless, opinionated, fully managed. You don't see the cluster or nodes. Best for microservices, event-driven apps, and teams who want K8s power without K8s complexity.
*   **AKS:** Full control over the Kubernetes cluster. You manage upgrades, node pools, and networking. Best for complex custom workloads, legacy migrations, or when you need full K8s API access.

### Q2. How does "Scale to Zero" work in ACA?
ACA uses KEDA. If there are no HTTP requests or no events in the queue, KEDA scales the replicas to 0. You stop paying for compute. When a request comes in, it spins up a replica (cold start).

### Q3. What is a Revision in ACA?
A Revision is an immutable snapshot of a container app version. When you deploy a change (image, env var), a new revision is created. You can split traffic between revisions (e.g., 80% to old, 20% to new) for Blue/Green or Canary deployments.

### Q4. What is the role of the Container Apps Environment?
It acts as a secure boundary. Apps in the same environment share a Virtual Network and write logs to the same Log Analytics workspace. They can communicate easily with each other.
