# Interesting Questions – Chapter 43: Azure Kubernetes Service (AKS)

## Guidance
AKS is a managed Kubernetes service. It handles the control plane (API server, etcd) for free, while you manage and pay for the worker nodes.

## Questions & Answers

### Q1. What is the difference between a Pod and a Node?
*   **Node:** A physical or virtual machine (VM) that runs workloads.
*   **Pod:** The smallest deployable unit in K8s. It wraps one or more containers. Pods run on Nodes.

### Q2. What is the role of the Kubelet?
The Kubelet is an agent running on every Node. It communicates with the Control Plane and ensures that the containers described in the PodSpecs are running and healthy.

### Q3. How does a Service differ from an Ingress?
*   **Service:** Provides stable internal networking (IP/DNS) for a set of Pods (Layer 4 - TCP/UDP).
*   **Ingress:** Manages external access to Services (Layer 7 - HTTP/HTTPS). It handles SSL termination, path-based routing, and load balancing.

### Q4. What is a Namespace?
A virtual cluster inside your physical cluster. It provides isolation for resources (names must be unique within a namespace). Used to separate environments (dev/prod) or teams.

### Q5. What is Helm?
A package manager for Kubernetes. It allows you to define, install, and upgrade complex Kubernetes applications using "Charts" (templates).

### Q6. What is the difference between Kubernetes RBAC and Azure RBAC for AKS?
*   **Kubernetes RBAC:** Native K8s method using Role and RoleBinding YAML files to control access within the cluster (e.g., "User X can read Pods in Namespace Y").
*   **Azure RBAC for Kubernetes:** Allows you to use Azure AD (Entra ID) users and groups to control access to Kubernetes resources directly, unifying identity management across the cloud and the cluster.
