# Chapter 38: Azure Container Apps

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 36 (Docker), Chapter 37 (Azure Fundamentals)  
**Labs:** Lab 38

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Deploy** containerized applications to Azure Container Apps without Kubernetes
2. **Manage** revisions and traffic splitting for canary deployments
3. **Configure** scaling rules based on CPU, memory, and custom metrics
4. **Implement** service-to-service communication using Dapr (Distributed Application Runtime)
5. **Monitor** container performance with logs and metrics
6. **Optimize** costs by using consumption-based pricing model

---

## What is Azure Container Apps?

Serverless container hosting that abstracts Kubernetes complexity. Pay only for what you use. Perfect for microservices, event-driven applications, and long-running services.

### Container Apps vs Other Azure Compute

| Service | Best For | Scaling | Cost Model |
|---------|----------|---------|-----------|
| **Container Apps** | Microservices, serverless containers | Automatic | Per-CPU-second |
| **Container Instances** | Batch jobs, quick tasks | Manual | Per-second |
| **AKS** | Complex orchestration, full control | Manual/custom | Per-VM |
| **App Service** | Web apps, long-running | Automatic | Per-plan |

---

## Architecture

```mermaid
graph TB
    A["Container Registry<br/>(Docker images)"] -->|Pull| B["Azure Container Apps<br/>Environment"]
    
    B --> C1["Container App 1<br/>api-service"]
    B --> C2["Container App 2<br/>worker-service"]
    B --> C3["Container App 3<br/>notification-service"]
    
    C1 -.->|Service-to-Service<br/>(Dapr)| C2
    C2 -.->|Async Messages| C3
    
    D["Azure Service Bus"] -->|Events| B
    E["Azure Queue Storage"] -->|Jobs| B
    
    F["Users"] -->|HTTP/gRPC| C1
    
    style A fill:#2496ED
    style B fill:#FFA500
    style C1 fill:#28A745
    style C2 fill:#28A745
    style C3 fill:#28A745
```

---

## Deploying Container Apps

### Create Container Apps Environment

```bash
# Create resource group
az group create \
  --name mygroup \
  --location eastus

# Create Container Apps Environment
az containerapp env create \
  --name myenv \
  --resource-group mygroup \
  --location eastus

# Deploy container app
az containerapp create \
  --name myapp \
  --resource-group mygroup \
  --environment myenv \
  --image myregistry.azurecr.io/myapp:1.0 \
  --target-port 5000 \
  --ingress external \
  --min-replicas 1 \
  --max-replicas 3
```

### YAML Configuration

```yaml
# containerapp.yaml
apiVersion: apps/v1
kind: ContainerApp
metadata:
  name: myapp
spec:
  environment: myenv
  configuration:
    ingress:
      external: true
      targetPort: 5000
      traffic:
        - latest: 100%  # 100% to latest revision
      allowInsecure: false
      transport: http2
    dapr:
      enabled: true
      appId: myapp
  template:
    containers:
      - name: myapp
        image: myregistry.azurecr.io/myapp:1.0
        resources:
          cpu: 0.5
          memory: 1Gi
        env:
          - name: ConnectionString
            secretRef: db-connection
    scale:
      minReplicas: 1
      maxReplicas: 3
      rules:
        - name: cpu-rule
          custom:
            metric: cpu
            metadata:
              type: Utilization
              value: "75"
```

---

## Revisions and Traffic Splitting

### Canary Deployment

```bash
# Deploy new revision
az containerapp update \
  --name myapp \
  --resource-group mygroup \
  --image myregistry.azurecr.io/myapp:2.0

# View revisions
az containerapp revision list \
  --name myapp \
  --resource-group mygroup

# Split traffic: 90% stable, 10% new
az containerapp ingress traffic set \
  --name myapp \
  --resource-group mygroup \
  --traffic-weight latest=10 previous=90
```

---

## Dapr Integration

Dapr (Distributed Application Runtime) handles service-to-service communication, pub/sub, and state management.

### Service-to-Service Communication

```csharp
// Service A: Call Service B via Dapr
var httpClient = new HttpClient();
httpClient.DefaultRequestHeaders.Add("dapr-app-id", "service-b");

var response = await httpClient.GetAsync(
    "http://localhost:3500/v1.0/invoke/service-b/method/users"
);

var users = await response.Content.ReadAsStringAsync();
```

### Pub/Sub Messaging

```csharp
// Publisher
var httpClient = new HttpClient();
await httpClient.PostAsync(
    "http://localhost:3500/v1.0/publish/pubsub/orders-topic",
    new StringContent(
        JsonSerializer.Serialize(new { orderId = "123", amount = 99.99 }),
        Encoding.UTF8,
        "application/json"
    )
);

// Subscriber
app.MapPost("/orders", async (Order order) => {
    await _orderService.ProcessAsync(order);
    return Results.Ok();
});
```

---

## Scaling Rules

### CPU-Based Scaling

```yaml
scale:
  minReplicas: 1
  maxReplicas: 5
  rules:
    - name: cpu-scaling
      custom:
        metric: cpu
        metadata:
          type: Utilization
          value: "75"  # Scale up if > 75% CPU
```

### HTTP Requests Scaling

```yaml
scale:
  minReplicas: 1
  maxReplicas: 10
  rules:
    - name: http-requests
      http:
        metadata:
          concurrentRequests: "100"
```

---

## Monitoring

```bash
# View logs
az containerapp logs show \
  --name myapp \
  --resource-group mygroup \
  --follow

# View metrics
az monitor metrics list \
  --resource /subscriptions/{subscription}/resourceGroups/mygroup/providers/Microsoft.App/containerApps/myapp \
  --metric CpuUsage
```

---

## Interview Q&A

**Q: When would you use Container Apps instead of AKS?**

A: Container Apps for microservices with less ops overhead. AKS for complex orchestration and full Kubernetes control.

**Q: What is Dapr and why use it?**

A: Dapr abstracts service discovery, pub/sub, and state management. Eliminates writing this in every service.

**Q: How does Container Apps pricing work?**

A: Pay per vCPU-second allocated per replica. Minimum replicas define baseline cost.

---

## Key Takeaways

- Container Apps provides serverless container hosting without Kubernetes complexity
- Dapr handles service-to-service communication and pub/sub
- Traffic splitting enables canary deployments
- Automatic scaling based on metrics reduces manual operations
- Consumption-based pricing reduces costs vs reserved capacity
- Health checks critical for reliability

---

**Ready for Chapter 39: Kubernetes & AKS!**
