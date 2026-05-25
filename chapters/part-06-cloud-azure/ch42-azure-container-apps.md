# Chapter 42: Deploying to Azure Container Apps

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 41 (Docker Compose)
**Labs:** Lab 42

---

## Chapter Overview

Azure Container Apps (ACA) is a serverless container service that enables you to run microservices and containerized applications without managing complex infrastructure. It is built on Kubernetes but abstracts away the complexity, giving you features like auto-scaling (including scale-to-zero), traffic splitting, and Dapr integration out of the box.

In this chapter, we will deploy our containerized e-commerce application to Azure Container Apps.

---

## 🔬 Lab 42: Deploying to Azure Container Apps

In this lab, you will deploy the API and Frontend containers to ACA.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Azure Container Registry (ACR)** | Create an ACR and push your Docker images. | 20 min |
| **2** | **ACA Environment** | Create a Container Apps Environment. | 15 min |
| **3** | **Deploy API** | Deploy the API container with ingress enabled. | 20 min |
| **4** | **Deploy Frontend** | Deploy the Frontend container and connect it to the API. | 20 min |
| **5** | **Revisions & Traffic** | Deploy a new version and split traffic (Blue/Green). | 15 min |

> **[Open Lab 42 Instructions](../../labs/lab-42-azure-container-apps/README.md)**

---

## 📚 Core Concepts

### 1. Container Apps Environment
A secure boundary around a group of container apps. Apps in the same environment share a virtual network and write logs to the same Log Analytics workspace.

### 2. Revisions
A revision is an immutable snapshot of a container app version. When you update your app (e.g., new image tag), a new revision is created.
*   **Single Revision Mode:** Only one revision is active (standard deployment).
*   **Multiple Revision Mode:** Multiple revisions can be active simultaneously (A/B testing, Blue/Green).

### 3. Scaling (KEDA)
ACA uses KEDA (Kubernetes Event-Driven Autoscaling) to scale your apps.
*   **HTTP:** Scale based on concurrent requests.
*   **Event:** Scale based on queue length (Service Bus, RabbitMQ).
*   **CPU/Memory:** Scale based on resource usage.
*   **Scale to Zero:** If no requests/events, scale down to 0 replicas (cost saving).

### 4. Dapr (Distributed Application Runtime)
ACA has built-in support for Dapr, which simplifies microservice connectivity. You can enable Dapr sidecars to handle service discovery, pub/sub, and state management without changing your code significantly.

---

## ➡️ Next Steps

Azure Container Apps is fantastic for serverless containers. However, for full control over the orchestration, networking, and advanced scenarios, Kubernetes is the industry standard.

In **Chapter 43: Azure Kubernetes Service (AKS)**, we will take full control of the cluster.

---

## Key Takeaways
- **Serverless Containers:** Run containers without managing VMs or clusters.
- **KEDA Scaling:** Powerful event-driven autoscaling.
- **Revisions:** Built-in support for versioning and traffic splitting.
- **ACR Integration:** Seamlessly pull images from Azure Container Registry.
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


---

## 🧠 Interesting Questions
[Read Chapter 42 Interesting Questions](../../interesting-questions/ch42-interesting.md)

## 🎤 Interview Prep
[Read Chapter 42 Interview Questions](../../interviews/ch42-interviews.md)


---

## Review & Practice

### Deep Dive Questions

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

### Interview Preparation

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



## 💻 Coding Drills
[Start Chapter 42 Coding Drills](../../coding-drills/ch42-coding-drills.md)
