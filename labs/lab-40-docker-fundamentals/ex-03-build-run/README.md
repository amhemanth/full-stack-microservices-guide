# Exercise 40.03: Build & Run

## 🎯 Goal
Build the images and run the containers.

## 📋 Instructions

### 1. Build API Image
Navigate to `Catalog.API`.
```bash
docker build -t eshop-api:v1 .
```

### 2. Build Frontend Image
Navigate to `ClientApp`.
```bash
docker build -t eshop-web:v1 .
```

### 3. Run Containers
```bash
# Run API
docker run -d -p 5000:8080 --name api eshop-api:v1

# Run Frontend
docker run -d -p 4200:80 --name web eshop-web:v1
```

### 4. Verify
*   API: `http://localhost:5000/weatherforecast`
*   Web: `http://localhost:4200`
