# Exercise 43.03: Deploy Workloads

## 🎯 Goal
Apply the manifests to the cluster and verify the pods are running.

## 📋 Instructions

### 1. Apply Manifests
Navigate to the root of your solution (where the `k8s` folder is).
```bash
kubectl apply -f k8s/
```

### 2. Watch Pods
Wait for the pods to reach `Running` status.
```bash
kubectl get pods --watch
```
Press `Ctrl+C` to stop watching.

### 3. Check Services
```bash
kubectl get services
```
You should see `catalog-api` and `webapp` with `ClusterIP`. This means they are only accessible inside the cluster.

### 4. Port Forward (Debug)
To verify the API is working without setting up Ingress yet, use port-forwarding.
```bash
kubectl port-forward service/catalog-api 8080:80
```
Open `http://localhost:8080/weatherforecast` in your browser.
Press `Ctrl+C` to stop.
