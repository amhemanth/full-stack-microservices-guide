# Chapter 43: Azure Kubernetes Service (AKS)

**Time to Read:** 60 minutes
**Difficulty:** 🔴 Advanced
**Prerequisites:** Chapter 42 (Azure Container Apps)
**Labs:** Lab 43

---

## Chapter Overview

While Azure Container Apps is great for serverless scenarios, **Kubernetes** is the industry standard for container orchestration when you need full control, custom networking, or complex stateful workloads. **Azure Kubernetes Service (AKS)** is Microsoft's managed Kubernetes offering.

In this chapter, we will deploy our e-commerce application to a full AKS cluster, exploring pods, services, deployments, and ingress.

---

## 🔬 Lab 43: Deploying to AKS

In this lab, you will deploy the full microservices stack to AKS.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Create Cluster** | Provision an AKS cluster using Azure CLI. | 20 min |
| **2** | **Kubernetes Manifests** | Create YAML files for Deployments and Services. | 30 min |
| **3** | **Deploy Workloads** | Apply the manifests to the cluster. | 15 min |
| **4** | **Ingress Controller** | Set up NGINX Ingress to expose the frontend. | 20 min |
| **5** | **Scaling** | Experiment with Horizontal Pod Autoscaler (HPA). | 15 min |

> **[Open Lab 43 Instructions](../../labs/lab-43-aks/README.md)**

---

## 📚 Core Concepts

### 1. Kubernetes Architecture
*   **Control Plane:** Managed by Azure (API Server, Scheduler, etcd). You don't see or pay for these VMs (usually).
*   **Nodes:** The VMs that run your containers. You pay for these.
*   **Pods:** The smallest deployable unit. Usually contains one container (e.g., your API).

### 2. Key Objects
*   **Deployment:** Manages a set of identical pods (replicas). Handles updates and rollbacks.
*   **Service:** An internal load balancer that provides a stable IP/DNS for a set of pods.
*   **Ingress:** Manages external access (HTTP/HTTPS) to services.

### 3. Manifest Example (Deployment)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
      - name: api
        image: myregistry.azurecr.io/api:latest
        ports:
        - containerPort: 8080
        env:
        - name: ConnectionStrings__DefaultConnection
          value: "Server=sql-service;..."
```

---

## ➡️ Next Steps

Manually applying YAML files (`kubectl apply -f ...`) is fine for learning, but in production, we want to automate infrastructure provisioning.

In **Chapter 44: Infrastructure as Code with Bicep**, we will automate the creation of our Azure resources.

---

## Key Takeaways
- **AKS** gives you a managed control plane but full control over worker nodes.
- **Declarative Configuration:** You describe the *desired state* in YAML, and Kubernetes makes it happen.
- **Services** provide stable networking for ephemeral pods.
- **Ingress** exposes your application to the internet.
    - name: app
      image: myregistry.azurecr.io/myapp:1.0
      ports:
        - containerPort: 5000
      env:
        - name: ASPNETCORE_URLS
          value: "http://+:5000"
```

### Deployments

ReplicaSets managed by Deployments (most common):

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
        - name: app
          image: myregistry.azurecr.io/myapp:1.0
          ports:
            - containerPort: 5000
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              cpu: 500m
              memory: 512Mi
          livenessProbe:
            httpGet:
              path: /health
              port: 5000
            initialDelaySeconds: 30
            periodSeconds: 10
```

### Services

Expose pods to network:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  type: LoadBalancer  # or ClusterIP, NodePort
  ports:
    - port: 80
      targetPort: 5000
  selector:
    app: myapp
```

### StatefulSets

For stateful applications (databases, caches):

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:15
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: postgres-storage
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: postgres-storage
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 10Gi
```

### ConfigMaps and Secrets

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  environment: production
  log_level: info

---
apiVersion: v1
kind: Secret
metadata:
  name: db-credentials
type: Opaque
stringData:
  connection_string: "Server=postgres;Database=mydb;Password=..."
```

---

## Deployments and Rolling Updates

```bash
# Deploy application
kubectl apply -f deployment.yaml

# Check rollout status
kubectl rollout status deployment/myapp

# Update image
kubectl set image deployment/myapp app=myregistry.azurecr.io/myapp:2.0

# Rollback if issues
kubectl rollout undo deployment/myapp
kubectl rollout undo deployment/myapp --to-revision=2
```

---

## Ingress Controller

Route external traffic to services:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: myapp-ingress
spec:
  rules:
    - host: myapp.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-service
                port:
                  number: 80
          - path: /web
            pathType: Prefix
            backend:
              service:
                name: web-service
                port:
                  number: 80
  tls:
    - hosts:
        - myapp.example.com
      secretName: tls-cert
```

---

## RBAC (Role-Based Access Control)

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]

---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: pod-reader-binding
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: pod-reader
subjects:
  - kind: User
    name: john@example.com
```

---

## Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
spec:
  podSelector: {}
  policyTypes:
    - Ingress

---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-frontend
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
      ports:
        - protocol: TCP
          port: 5000
```

---

## Scaling

### Manual Scaling

```bash
kubectl scale deployment myapp --replicas=5
```

### Autoscaling (HPA)

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: myapp-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: myapp
  minReplicas: 1
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

## Monitoring with Prometheus

```yaml
# ServiceMonitor for Prometheus
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: myapp-monitor
spec:
  selector:
    matchLabels:
      app: myapp
  endpoints:
    - port: metrics
      interval: 30s
```

---

## C# on AKS

```csharp
// Liveness and readiness probes
app.MapHealthChecks("/health/live");
app.MapHealthChecks("/health/ready", new HealthCheckOptions {
    Predicate = check => check.Tags.Contains("ready")
});

// Metrics endpoint for Prometheus
builder.Services.AddOpenTelemetryMetrics(meter => {
    meter.AddProcessInstrumentation();
    meter.AddRuntimeInstrumentation();
});
```

---

## Interview Q&A

**Q: What's the difference between a Deployment and StatefulSet?**

A: Deployment for stateless apps, scales up/down easily. StatefulSet for stateful apps (databases), maintains identity, ordered deployment.

**Q: What does a Liveness Probe do?**

A: Tells Kubernetes if pod is still running. If fails, pod restarted. Detects deadlocks, infinite loops.

**Q: How does Kubernetes distribute traffic across pods?**

A: Service uses selector to find pods, distributes traffic via ClusterIP (internal) or LoadBalancer (external).

---

## Key Takeaways

- Kubernetes orchestrates containerized workloads across clusters
- Deployments manage replicas and rolling updates
- Services expose pods to network traffic
- StatefulSets maintain identity for stateful applications
- RBAC and NetworkPolicies enforce security
- Horizontal Pod Autoscaler scales based on metrics
- AKS is managed Kubernetes on Azure (less ops overhead)
- Prometheus provides observability for clusters

---

**Ready for Chapter 40: Infrastructure as Code!**


---

## 🧠 Interesting Questions
[Read Chapter 43 Interesting Questions](../../interesting-questions/ch43-interesting.md)

## 🎤 Interview Prep
[Read Chapter 43 Interview Questions](../../interviews/ch43-interviews.md)


---

## Review & Practice

### Deep Dive Questions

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

### Interview Preparation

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



## 💻 Coding Drills
[Start Chapter 43 Coding Drills](../../coding-drills/ch43-coding-drills.md)
