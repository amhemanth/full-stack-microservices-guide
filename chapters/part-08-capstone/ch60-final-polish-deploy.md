# Chapter 60: Final Polish & Deployment

## 1. Deployment Strategy
We will deploy the TechGear Shop to **Azure Kubernetes Service (AKS)**.

## 2. Container Registry
1. Create an Azure Container Registry (ACR).
2. Tag and push the Docker images.
   `ash
   docker tag catalog-api myregistry.azurecr.io/catalog-api:v1
   docker push myregistry.azurecr.io/catalog-api:v1
   `

## 3. Kubernetes Manifests
Define the infrastructure as code (YAML).

`yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: catalog-api
  template:
    metadata:
      labels:
        app: catalog-api
    spec:
      containers:
      - name: catalog-api
        image: myregistry.azurecr.io/catalog-api:v1
        env:
        - name: ConnectionStrings__MongoDb
          valueFrom:
            secretKeyRef:
              name: catalog-secrets
              key: mongo-conn
`

## 4. CI/CD Pipeline
Use GitHub Actions to automate the build and deploy process.
- **Build Stage**: Compile code, run tests, build Docker images.
- **Deploy Stage**: Apply Kubernetes manifests to the AKS cluster.

## 5. Observability
Integrate **Azure Application Insights** or the **ELK Stack** to monitor logs and metrics.
- Ensure correlation IDs are propagated across services.
- Set up alerts for high error rates or latency.

## 6. Final Review
- **Security Scan**: Run OWASP ZAP against the live URL.
- **Load Test**: Run the k6 script from Chapter 54.

---

## Review & Practice

### Deep Dive Questions

1. **Secrets Management**
   - *Question*: How should we handle database connection strings in Kubernetes?
   - *Answer*: Never hardcode them in YAML. Use Kubernetes Secrets or integrate with Azure Key Vault using the CSI Driver.

2. **Ingress Controllers**
   - *Question*: What is the role of an Ingress Controller (e.g., NGINX)?
   - *Answer*: It manages external access to the services in the cluster, providing load balancing, SSL termination, and name-based virtual hosting.

### Interview Preparation

1. **Deployment Strategies**
   - *Scenario*: How do you deploy a new version without downtime?
   - *Key Points*:
     - **Rolling Update**: Gradually replace pods (Kubernetes default).
     - **Blue/Green**: Spin up a parallel environment, switch traffic.
     - **Canary**: Route a small % of traffic to the new version to test stability.

2. **Troubleshooting Production**
   - *Scenario*: Users report "500 Internal Server Error" on checkout. How do you debug?
   - *Key Points*:
     - Check Gateway logs for the specific service failing.
     - Check Application Insights/ELK for the exception stack trace.
     - Correlate logs using the Request ID.
     - Check resource usage (CPU/Memory) on the pods.



## 💻 Coding Drills
[Start Chapter 60 Coding Drills](../../coding-drills/ch60-coding-drills.md)
