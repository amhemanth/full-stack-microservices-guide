# Chapter 40: Docker Fundamentals

**Time to Read:** 45 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 39 (Azure App Service)
**Labs:** Lab 40

---

## Chapter Overview

Docker solves the "it works on my machine" problem by packaging applications and their dependencies into standardized units called containers. Containers are lightweight, portable, and consistent across environments.

In this chapter, we will learn how to write Dockerfiles, build images, and run containers for our .NET API and Angular frontend.

---

## 🔬 Lab 40: Docker Fundamentals

In this lab, you will containerize the e-commerce application.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Dockerfile for API** | Create a multi-stage Dockerfile for the .NET API. | 20 min |
| **2** | **Dockerfile for Frontend** | Create a Dockerfile for the Angular app using Nginx. | 20 min |
| **3** | **Build & Run** | Build images and run containers locally. | 15 min |
| **4** | **Networking** | Connect the API and Frontend containers. | 15 min |
| **5** | **Optimization** | Optimize image size using .dockerignore and alpine images. | 15 min |

> **[Open Lab 40 Instructions](../../labs/lab-40-docker-fundamentals/README.md)**

---

## 📚 Core Concepts

### 1. What is Docker?
Docker packages your application and all dependencies into a **container** - a lightweight, standalone, executable package.

```
Traditional Deployment:
Server → OS → Runtime → Dependencies → Your App
Problem: "Works on my machine but not in production"

Docker:
Container (OS + Runtime + Dependencies + Your App)
Problem solved: Identical everywhere
```

### 2. Docker Architecture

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
| **Dockerfile** | Recipe for creating an image. |
| **Image** | Read-only template (blueprint). |
| **Container** | Running instance of an image. |
| **Registry** | Storage for images (Docker Hub, ACR). |

### 3. Multi-Stage Builds
Multi-stage builds allow you to use a large image with tools (SDK) to build the app, and then copy only the artifacts to a small runtime image. This significantly reduces the final image size.

```dockerfile
# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app

# Runtime Stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["dotnet", "MyApi.dll"]
```

---

## ➡️ Next Steps

Now that we have individual containers, we need a way to run them together (API, Frontend, Database, Redis).

In **Chapter 41: Orchestration with Docker Compose**, we will learn how to manage multi-container applications.

---

## Key Takeaways
- **Containers** provide isolation and consistency.
- **Images** are immutable blueprints.
- **Multi-stage builds** are essential for production-ready images.
- **Docker CLI** is the primary tool for interacting with the Docker daemon.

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


---

## 🧠 Interesting Questions
[Read Chapter 40 Interesting Questions](../../interesting-questions/ch40-interesting.md)

## 🎤 Interview Prep
[Read Chapter 40 Interview Questions](../../interviews/ch40-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Docker solves the "it works on my machine" problem by packaging apps into containers. Key concepts include Images (blueprints), Containers (instances), and Dockerfiles (recipes).

## Questions & Answers

### Q1. What is the difference between a Docker Image and a Container?
An **Image** is a read-only template with the application code and dependencies. A **Container** is a running instance of that image. You can run multiple containers from the same image.

### Q2. Why are Multi-Stage builds important?
Multi-stage builds allow you to use a large SDK image to build the app (compile, publish) and then copy only the final artifacts to a small Runtime image. This drastically reduces the final image size (e.g., 800MB -> 80MB) and improves security by removing build tools.

### Q3. What is the difference between CMD and ENTRYPOINT?
*   **ENTRYPOINT:** Defines the executable to run. It is not easily overridden.
*   **CMD:** Provides default arguments to the ENTRYPOINT. Can be easily overridden by passing arguments to docker run.
*   *Best Practice:* Use ENTRYPOINT for the main command (dotnet MyApp.dll) and CMD for default args.

### Q4. How does .dockerignore improve build performance?
It prevents unnecessary files (like obj/, in/, .git/) from being sent to the Docker daemon (build context). This speeds up the build and prevents cache invalidation.

### Q5. What is the difference between COPY and ADD?
*   **COPY:** Copies files from the local host to the container. Preferred for most use cases.
*   **ADD:** Can also download files from URLs and extract tarballs automatically. Use only when necessary.

### Interview Preparation

## Questions & Answers

### Q1. Explain the concept of Docker Layers and Caching.
**Answer:**
Docker images are built from layers. Each instruction (RUN, COPY) creates a new layer. Docker caches these layers. If you change a line in the Dockerfile, only that layer and subsequent layers are rebuilt.
*   **Optimization:** Put stable instructions (installing dependencies) at the top and frequently changing instructions (copying source code) at the bottom to maximize cache hits.

### Q2. How do you minimize the size of a Docker image?
**Answer:**
1.  **Multi-stage builds:** Separate build and runtime environments.
2.  **Minimal Base Images:** Use lpine or distroless images.
3.  **Combine Commands:** Chain RUN commands (pt-get update && apt-get install) to reduce layers.
4.  **.dockerignore:** Exclude unnecessary files.

### Q3. What is the difference between docker run -p and EXPOSE?
**Answer:**
*   EXPOSE in Dockerfile is documentation. It tells users which ports the app listens on but does *not* publish them.
*   docker run -p 8080:80 actually publishes the port, mapping host port 8080 to container port 80.

### Q4. How do containers communicate with each other?
**Answer:**
By default, they don't (unless on the default bridge network, but DNS is limited).
*   **User-defined Bridge Network:** Containers on the same network can resolve each other by container name (DNS).
*   **Host Network:** Container shares the host's network stack.
*   **Overlay Network:** For multi-host communication (Swarm/Kubernetes).

### Q5. What happens to data when a container is deleted?
**Answer:**
Data inside the container's writable layer is lost. To persist data, you must use **Volumes** (managed by Docker) or **Bind Mounts** (mapped to host directory).

---

## 🧠 Interesting Questions
[Read Chapter 40 Interesting Questions](../../interesting-questions/ch40-interesting.md)

## 🎤 Interview Prep
[Read Chapter 40 Interview Questions](../../interviews/ch40-interviews.md)

## 💻 Coding Drills
[Start Chapter 40 Coding Drills](../../coding-drills/ch40-coding-drills.md)

