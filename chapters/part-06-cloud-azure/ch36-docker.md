# Chapter 36: Docker & Containerization

**Time to Read:** 4-5 hours  
**Difficulty:** 🟡 Intermediate  
**Prerequisites:** Chapter 3 (Deployment Infrastructure)  
**Labs:** Lab 36

---

## Learning Objectives

By the end of this chapter, you will be able to:

1. **Design** container images for production applications
2. **Implement** multi-stage Docker builds with optimization
3. **Explain** container lifecycle, networking, and volumes
4. **Troubleshoot** container issues and performance problems
5. **Optimize** image size and build time
6. **Apply** Docker best practices for security and efficiency

---

## What is Docker?

Docker packages your application and all dependencies into a **container** - a lightweight, standalone, executable package.

```
Traditional Deployment:
Server → OS → Runtime → Dependencies → Your App
Problem: "Works on my machine but not in production"

Docker:
Container (OS + Runtime + Dependencies + Your App)
Problem solved: Identical everywhere
```

### Why Docker?

- **Consistency:** Runs identically on laptop, staging, production
- **Isolation:** Dependencies don't conflict
- **Efficiency:** Lighter than VMs, heavier than processes
- **Scalability:** Easy to replicate, orchestrate with Kubernetes

---

## Docker Architecture

```mermaid
graph TB
    A[Dockerfile] -->|Build| B[Image]
    B -->|Run| C[Container]
    C -->|Registry| D[Docker Hub/ACR]
    D -->|Pull| E[Another Machine]
    E -->|Run| F[Container Copy]
    
    style A fill:#2496ED
    style B fill:#2496ED
    style C fill:#28A745
    style D fill:#FFA500
```

| Component | Purpose |
|-----------|---------|
| **Dockerfile** | Recipe for image |
| **Image** | Template (read-only blueprint) |
| **Container** | Running instance of image |
| **Registry** | Storage for images (Docker Hub, ACR) |

---

## Dockerfile

Recipe for building an image:

```dockerfile
# Base image
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS builder

# Set working directory
WORKDIR /app

# Copy project file
COPY *.csproj .

# Restore dependencies
RUN dotnet restore

# Copy source code
COPY . .

# Build application
RUN dotnet build --configuration Release --no-restore

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0

WORKDIR /app

# Copy compiled application
COPY --from=builder /app/bin/Release/net8.0/publish .

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5000/health || exit 1

# Run application
ENTRYPOINT ["dotnet", "MyApp.dll"]
```

### Dockerfile Best Practices

✅ **Use official base images** (`mcr.microsoft.com/dotnet` not `ubuntu + manual install`)  
✅ **Multi-stage builds** (separate build and runtime images)  
✅ **Minimize layers** (combine RUN commands with `&&`)  
✅ **Order by change frequency** (stable first, changing last)  
✅ **Use .dockerignore** (exclude node_modules, build artifacts)  
✅ **Add health checks** (let orchestrators know if container is healthy)  
✅ **Run as non-root** (security)  
✅ **Keep images small** (<500MB target)  

---

## Building Images

### Build Command

```bash
# Basic build
docker build -t myapp:latest .

# Build with specific Dockerfile
docker build -f Dockerfile.prod -t myapp:1.0 .

# Build with build args
docker build --build-arg VERSION=1.0 -t myapp:1.0 .

# Multi-platform (build for ARM and AMD64)
docker buildx build --platform linux/amd64,linux/arm64 -t myapp:latest .
```

### Image Tags

```bash
# Tag image
docker tag myapp:latest myregistry.azurecr.io/myapp:latest
docker tag myapp:latest myregistry.azurecr.io/myapp:1.0

# Push to registry
docker push myregistry.azurecr.io/myapp:latest
docker push myregistry.azurecr.io/myapp:1.0
```

### Image Size Optimization

```dockerfile
# BAD: Large image
FROM ubuntu:22.04
RUN apt-get update && apt-get install -y \
    dotnet-runtime-8.0 \
    curl \
    wget \
    git \
    vim
COPY app /app
# Result: 800MB+

# GOOD: Small image
FROM mcr.microsoft.com/dotnet/aspnet:8.0
COPY --from=builder /app/publish /app
# Result: 200MB
```

---

## Running Containers

### Run Command

```bash
# Basic run
docker run myapp:latest

# Run with name
docker run --name mycontainer myapp:latest

# Run in background
docker run -d --name mycontainer myapp:latest

# Port mapping
docker run -p 8080:5000 myapp:latest
# Host port 8080 → Container port 5000

# Environment variables
docker run -e ConnectionString="Server=db;Database=mydb" myapp:latest

# Volume mount
docker run -v /data:/app/data myapp:latest

# Resource limits
docker run --memory 512m --cpus 0.5 myapp:latest

# Restart policy
docker run --restart unless-stopped myapp:latest
```

### Container Lifecycle

```mermaid
graph LR
    A[Image] -->|docker run| B[Container: Created]
    B -->|start| C[Container: Running]
    C -->|pause| D[Container: Paused]
    D -->|unpause| C
    C -->|stop| E[Container: Stopped]
    E -->|start| C
    E -->|rm| F[Deleted]
    
    style A fill:#2496ED
    style C fill:#28A745
    style E fill:#FFC107
    style F fill:#DC3545
```

---

## Docker Compose

Define multi-container applications in YAML:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - ConnectionString=Server=db;Database=mydb
    depends_on:
      - db
    networks:
      - mynetwork
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 30s
      timeout: 3s
      retries: 3
      start_period: 40s

  db:
    image: mcr.microsoft.com/mssql/server:2019-latest
    environment:
      - SA_PASSWORD=YourStrongPassword123!
      - ACCEPT_EULA=Y
    ports:
      - "1433:1433"
    volumes:
      - sqldata:/var/opt/mssql
    networks:
      - mynetwork

  cache:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    networks:
      - mynetwork

networks:
  mynetwork:
    driver: bridge

volumes:
  sqldata:
```

### Docker Compose Commands

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs app

# Execute command in service
docker-compose exec app dotnet ef database update

# Rebuild images
docker-compose up --build
```

---

## Networking

### Bridge Network (Default)

```bash
# Create network
docker network create mynet

# Connect container to network
docker run --network mynet --name app myapp:latest
docker run --network mynet --name db mydb:latest

# Containers can communicate by name
# Inside app container: ping db (resolves to db's IP)
```

### Host Network

```bash
# Container shares host's network
docker run --network host myapp:latest

# Ports bind directly to host
# No port mapping needed
# Performance: Faster, no NAT overhead
```

---

## Volumes & Persistence

```bash
# Named volume
docker volume create mydata
docker run -v mydata:/app/data myapp:latest

# Bind mount (host directory)
docker run -v /host/path:/container/path myapp:latest

# Read-only mount
docker run -v /data:/app/data:ro myapp:latest

# List volumes
docker volume ls

# Inspect volume
docker volume inspect mydata

# Delete volume
docker volume rm mydata
```

---

## C# Docker Integration

```csharp
// Read configuration from environment
var builder = WebApplication.CreateBuilder(args);

builder.Configuration
    .AddEnvironmentVariables()
    .AddJsonFile("appsettings.json")
    .AddJsonFile($"appsettings.{env}.json");

// Health checks for container orchestration
builder.Services.AddHealthChecks()
    .AddCheck("database", () => CheckDatabase());

var app = builder.Build();

app.MapHealthChecks("/health");
app.MapHealthChecks("/health/ready");
```

---

## Security Best Practices

❌ **Don't:**
- Run as root
- Commit secrets to image
- Use `latest` tag in production
- Leave debug ports open

✅ **Do:**
- Run as non-root user
- Use secrets management
- Use specific version tags
- Scan images for vulnerabilities
- Sign images
- Keep base images updated

```dockerfile
# Create non-root user
RUN useradd -m -u 1000 appuser
USER appuser
```

---

## Troubleshooting

### Common Issues

```bash
# View logs
docker logs container_id

# Inspect container
docker inspect container_id

# Execute command in running container
docker exec -it container_id bash

# Check resource usage
docker stats

# View images
docker images

# Remove unused images
docker image prune

# Check image layers
docker history myapp:latest
```

---

## Interview Q&A

**Q: What's the difference between an image and a container?**

A: Image is a template (read-only blueprint). Container is a running instance of that image. Like a class vs object in programming.

**Q: Why use multi-stage builds?**

A: Build stage needs compiler/tools (large). Runtime stage needs only runtime (small). Result: smaller final image. Example: 800MB build image → 200MB runtime image.

**Q: How does Docker differ from Virtual Machines?**

A: VMs: Full OS per application (gigabytes). Docker: Shared OS kernel (megabytes). Docker is faster, lighter, more portable.

**Q: What's the purpose of a Dockerfile HEALTHCHECK?**

A: Tells container orchestrators (like Kubernetes) how to verify the container is healthy. Orchestrators can restart unhealthy containers automatically.

---

## Common Pitfalls

### ❌ Large Images

```dockerfile
# BAD: 800MB image
FROM ubuntu:22.04
RUN apt-get install ...everything...
```

**✅ Fix:** Use specific base image

```dockerfile
# GOOD: 200MB image
FROM mcr.microsoft.com/dotnet/aspnet:8.0
```

### ❌ Running as Root

```dockerfile
# BAD: Security risk
USER root
ENTRYPOINT ["./app"]
```

**✅ Fix:** Non-root user

```dockerfile
USER appuser
ENTRYPOINT ["./app"]
```

### ❌ No Volume for Data

```dockerfile
# BAD: Data lost on container restart
ENTRYPOINT ["./app"]
# Database files stored in container filesystem
```

**✅ Fix:** Use volume for persistence

```dockerfile
# GOOD: Data survives restart
VOLUME /var/lib/myapp/data
ENTRYPOINT ["./app"]
```

---

## Key Takeaways

- Docker containers are lightweight, portable alternatives to VMs
- Dockerfiles define image recipes (FROM, COPY, RUN, ENTRYPOINT)
- Multi-stage builds separate compilation from runtime, reducing image size dramatically
- Docker Compose orchestrates multi-container applications with single command
- Volumes persist data across container restarts and enable data sharing
- Always run as non-root, use specific base images, include health checks
- Keep images small by using appropriate base images and minimizing layers
- Networking allows containers to communicate by service name
- Security starts with non-root users, secrets management, and regular image scanning

---

**Ready for Chapter 37: Azure Fundamentals!**
