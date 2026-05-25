# Exercise 43.02: Manifests

## 🎯 Goal
Create Kubernetes YAML manifests for the API and Frontend.

## 📋 Instructions

### 1. Create Directory
Create a folder named `k8s` in the root of your solution.

### 2. API Deployment & Service
Create `k8s/api.yaml`. Replace `eshopregistry123` with your ACR name.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalog-api
spec:
  replicas: 1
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
        image: eshopregistry123.azurecr.io/eshop-api:v1
        ports:
        - containerPort: 8080
        env:
        - name: ConnectionStrings__DefaultConnection
          value: "Server=sql-db;..." # Simplified for lab, ideally use Secrets
---
apiVersion: v1
kind: Service
metadata:
  name: catalog-api
spec:
  selector:
    app: catalog-api
  ports:
  - port: 80
    targetPort: 8080
  type: ClusterIP
```

### 3. Frontend Deployment & Service
Create `k8s/web.yaml`.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: webapp
spec:
  replicas: 1
  selector:
    matchLabels:
      app: webapp
  template:
    metadata:
      labels:
        app: webapp
    spec:
      containers:
      - name: webapp
        image: eshopregistry123.azurecr.io/eshop-web:v1
        ports:
        - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: webapp
spec:
  selector:
    app: webapp
  ports:
  - port: 80
    targetPort: 80
  type: ClusterIP
```
