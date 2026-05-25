# Exercise 43.04: Ingress

## 🎯 Goal
Configure an NGINX Ingress Controller to expose the application to the internet.

## 📋 Instructions

### 1. Install Ingress Controller
We will use Helm (or a simple manifest) to install the NGINX Ingress Controller.
For this lab, we'll use the "Application Routing" add-on if available, or a standard installation.

**Option A: Application Routing (Easiest)**
```bash
az aks approuting enable --resource-group rg-eshop-aks --name eshop-cluster
```

**Option B: Standard NGINX (Universal)**
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/cloud/deploy.yaml
```
Wait for the ingress controller pod to be running.

### 2. Create Ingress Resource
Create `k8s/ingress.yaml`.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: eshop-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx # or webapprouting
  rules:
  - http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: catalog-api
            port:
              number: 80
      - path: /
        pathType: Prefix
        backend:
          service:
            name: webapp
            port:
              number: 80
```

### 3. Apply Ingress
```bash
kubectl apply -f k8s/ingress.yaml
```

### 4. Get Public IP
```bash
kubectl get ingress
```
Wait for the `ADDRESS` field to be populated with a public IP.

### 5. Verify
Open the IP address in your browser.
*   `http://<IP>/` -> Frontend
*   `http://<IP>/api/weatherforecast` -> API
