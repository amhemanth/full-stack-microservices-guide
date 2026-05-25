# Chapter 39: Kubernetes & Azure Kubernetes Service (AKS)

**Time to Read:** 4-5 hours  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 36 (Docker), Chapter 38 (Container Apps)  
**Labs:** Lab 39

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Deploy** applications to Azure Kubernetes Service (AKS)
2. **Configure** namespaces, RBAC, and network policies
3. **Manage** StatefulSets, DaemonSets, and Jobs for different workload types
4. **Implement** service discovery and ingress controllers
5. **Scale** clusters and configure autoscaling policies
6. **Monitor** cluster health with Prometheus and Azure Monitor

---

## What is Kubernetes?

Open-source orchestration platform for deploying, scaling, and managing containerized applications across a cluster of machines.

### Kubernetes Architecture

```mermaid
graph TB
    A["Kubernetes Cluster"] --> B["Control Plane<br/>(Master)"]
    A --> C["Worker Nodes"]
    
    B --> B1["API Server"]
    B --> B2["etcd<br/>(State Store)"]
    B --> B3["Scheduler"]
    B --> B4["Controller Manager"]
    
    C --> C1["Node 1<br/>(Kubelet, Container Runtime)"]
    C --> C2["Node 2<br/>(Kubelet, Container Runtime)"]
    C --> C3["Node 3<br/>(Kubelet, Container Runtime)"]
    
    C1 --> P1["Pod 1"]
    C1 --> P2["Pod 2"]
    C2 --> P3["Pod 3"]
    
    style B fill:#2496ED
    style C fill:#FFA500
    style P1 fill:#28A745
```

---

## Azure Kubernetes Service (AKS)

Managed Kubernetes on Azure (Microsoft manages control plane).

### Create AKS Cluster

```bash
# Create resource group
az group create \
  --name mygroup \
  --location eastus

# Create AKS cluster
az aks create \
  --resource-group mygroup \
  --name myakscluster \
  --node-count 3 \
  --vm-set-type VirtualMachineScaleSets \
  --load-balancer-sku standard \
  --enable-managed-identity \
  --network-plugin azure

# Get credentials
az aks get-credentials \
  --resource-group mygroup \
  --name myakscluster

# Verify connection
kubectl cluster-info
kubectl get nodes
```

---

## Kubernetes Objects

### Pods

Smallest Kubernetes object. Typically one container per pod.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: myapp
spec:
  containers:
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
