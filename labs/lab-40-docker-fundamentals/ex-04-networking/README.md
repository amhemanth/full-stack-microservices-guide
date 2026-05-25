# Exercise 40.04: Docker Networking

## 🎯 Goal
Connect the Frontend container to the API container using a Docker Network.

## 📋 Instructions

### 1. Create Network
```bash
docker network create eshop-net
```

### 2. Run on Network
Stop and remove old containers first.
```bash
docker rm -f api web

# Run API on network
docker run -d --network eshop-net --network-alias api -p 5000:8080 --name api eshop-api:v1

# Run Web on network
docker run -d --network eshop-net -p 4200:80 --name web eshop-web:v1
```

### 3. Verify Connectivity
Exec into the web container and try to reach the API by name.
```bash
docker exec -it web curl http://api:8080/weatherforecast
```
