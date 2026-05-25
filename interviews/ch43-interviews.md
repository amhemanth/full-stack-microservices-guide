# Interviews – Chapter 43: Azure Kubernetes Service (AKS)

## Questions & Answers

### Q1. Explain the difference between Deployment, StatefulSet, and DaemonSet.
**Answer:**
*   **Deployment:** For stateless apps. Pods are interchangeable. Updates are rolling.
*   **StatefulSet:** For stateful apps (DBs). Pods have sticky identities (web-0, web-1) and stable storage.
*   **DaemonSet:** Runs one copy of a Pod on *every* node (e.g., log collectors, monitoring agents).

### Q2. How does Horizontal Pod Autoscaler (HPA) work?
**Answer:**
HPA automatically scales the number of Pods in a deployment based on observed CPU utilization (or custom metrics).
1.  Metrics Server collects metrics.
2.  HPA queries metrics.
3.  HPA calculates desired replica count: TargetNum = ceil(CurrentReplicas * (CurrentMetric / DesiredMetric)).
4.  HPA updates the Deployment scale.

### Q3. What are Taints and Tolerations?
**Answer:**
*   **Taint:** Applied to a Node. "Repels" pods that don't tolerate the taint. (e.g., "GPU-only node").
*   **Toleration:** Applied to a Pod. Allows the pod to be scheduled on a tainted node.
*   **Use Case:** Dedicated nodes for specific workloads.

### Q4. How do you perform a zero-downtime update in Kubernetes?
**Answer:**
Using a **Rolling Update** strategy (default in Deployments).
1.  K8s starts a new Pod with the new version.
2.  Waits for it to be Ready (Readiness Probe).
3.  Terminates an old Pod.
4.  Repeats until all Pods are replaced.
*   maxSurge: How many extra pods can be created.
*   maxUnavailable: How many pods can be down during update.
