# Exercise 43.05: Scaling

## 🎯 Goal
Configure Horizontal Pod Autoscaler (HPA) to automatically scale the API based on CPU usage.

## 📋 Instructions

### 1. Enable Metrics Server
HPA needs metrics (CPU/Memory) to make decisions.
```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

### 2. Set Resource Limits
HPA requires resource requests/limits to be defined in the Deployment.
Update `k8s/api.yaml`:

```yaml
    spec:
      containers:
      - name: catalog-api
        # ...
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
          limits:
            cpu: 250m
            memory: 256Mi
```
Apply the change: `kubectl apply -f k8s/api.yaml`

### 3. Create HPA
Autoscale between 1 and 5 replicas, targeting 50% CPU utilization.
```bash
kubectl autoscale deployment catalog-api --cpu-percent=50 --min=1 --max=5
```

### 4. Generate Load
Open a new terminal and run a loop to hit the API.
```bash
kubectl run -i --tty load-generator --rm --image=busybox --restart=Never -- /bin/sh -c "while sleep 0.01; do wget -q -O- http://catalog-api; done"
```

### 5. Watch Scaling
In your original terminal:
```bash
kubectl get hpa --watch
```
You should see the `TARGETS` percentage go up, and eventually `REPLICAS` will increase.

### 6. Clean Up
Stop the load generator (Ctrl+C).
Delete the resource group to save costs.
```bash
az group delete --name rg-eshop-aks --yes --no-wait
```
