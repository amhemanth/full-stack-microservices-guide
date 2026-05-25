# Exercise 41.02: Networking

## 🎯 Goal
Configure internal networking so services can communicate using service names.

## 📋 Instructions

### 1. Update docker-compose.yml
Docker Compose creates a default network, but defining it explicitly is good practice.

Add the `networks` section at the bottom and reference it in services.

```yaml
version: '3.8'

services:
  catalog-api:
    # ... existing config ...
    networks:
      - eshop-net

  webapp:
    # ... existing config ...
    networks:
      - eshop-net

networks:
  eshop-net:
    driver: bridge
```

### 2. Service Discovery
Update the `webapp` configuration (in `src/ClientApp/src/environments/environment.prod.ts` or similar, if you were building for prod) to point to `http://catalog-api:8080`.

However, since the Angular app runs in the browser (client-side), it cannot resolve `catalog-api` directly unless we use a reverse proxy (Nginx) inside the container to forward requests.

For this lab, we will rely on the Nginx configuration we added in Lab 40. Ensure your Nginx config in `src/ClientApp/nginx.conf` proxies `/api` to `http://catalog-api:8080`.

```nginx
location /api/ {
    proxy_pass http://catalog-api:8080/;
    # ...
}
```
*Note: If you didn't do this in Lab 40, go back and check the Nginx config.*

### 3. Verify
Run `docker-compose up -d` and check if the frontend can reach the API.
```bash
docker-compose up -d
```
