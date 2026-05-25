# Exercise 41.05: Debugging & Logs

## 🎯 Goal
Run the stack, inspect logs, and troubleshoot common issues.

## 📋 Instructions

### 1. Run the Stack
Start all services in detached mode.
```bash
docker-compose up -d
```

### 2. View Logs
View logs for all services.
```bash
docker-compose logs -f
```
View logs for a specific service (e.g., API).
```bash
docker-compose logs -f catalog-api
```

### 3. Inspect Containers
Check running containers.
```bash
docker-compose ps
```

### 4. Troubleshooting
If a service fails to start (e.g., `Exit 1`), check its logs immediately.
```bash
docker-compose logs catalog-api
```
Common issues:
*   **Database not ready:** The API might try to connect before SQL Server is fully up. (Fix: Add a healthcheck or retry logic).
*   **Port conflicts:** Ensure ports 5000, 4200, 1433 are free on your host.

### 5. Clean Up
Stop and remove containers, networks, and volumes (optional).
```bash
docker-compose down
# To remove volumes as well:
# docker-compose down -v
```
