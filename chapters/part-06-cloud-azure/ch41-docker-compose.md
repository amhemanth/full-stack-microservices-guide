# Chapter 41: Orchestration with Docker Compose

**Time to Read:** 30 minutes
**Difficulty:** 🟡 Intermediate
**Prerequisites:** Chapter 40 (Docker Fundamentals)
**Labs:** Lab 41

---

## Chapter Overview

Running a single container is easy. Running a distributed system with an API, Frontend, Database, Redis, and Message Broker is complex. **Docker Compose** allows you to define and run multi-container Docker applications using a single YAML file.

In this chapter, we will define our entire e-commerce stack in `docker-compose.yml` and spin it up with a single command.

---

## 🔬 Lab 41: Orchestration with Docker Compose

In this lab, you will create a Docker Compose file to run the entire solution locally.

| Step | Description | Est. Time |
| :--- | :--- | :--- |
| **1** | **Define Services** | Create `docker-compose.yml` defining API, Frontend, SQL, Redis. | 20 min |
| **2** | **Networking** | Configure internal networking so services can talk to each other. | 15 min |
| **3** | **Volumes** | Persist database data using Docker Volumes. | 15 min |
| **4** | **Environment Variables** | Inject configuration via `.env` files. | 15 min |
| **5** | **Run & Debug** | Spin up the stack and debug communication issues. | 15 min |

> **[Open Lab 41 Instructions](../../labs/lab-41-docker-compose/README.md)**

---

## 📚 Core Concepts

### 1. The `docker-compose.yml` File
This YAML file defines the services, networks, and volumes.

```yaml
version: '3.8'

services:
  api:
    build: ./src/Backend
    ports:
      - "5000:8080"
    environment:
      - ConnectionStrings__DefaultConnection=Server=db;Database=Ecommerce;User Id=sa;Password=YourStrongPassword123!;TrustServerCertificate=True;
      - Redis__ConnectionString=redis
    depends_on:
      - db
      - redis

  frontend:
    build: ./src/Frontend
    ports:
      - "4200:80"
    depends_on:
      - api

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrongPassword123!
    volumes:
      - sql_data:/var/opt/mssql

  redis:
    image: redis:alpine

volumes:
  sql_data:
```

### 2. Service Communication
In Docker Compose, services can reach each other by their **service name**.
*   The API connects to SQL Server using `Server=db`.
*   The API connects to Redis using `redis`.
*   Docker's internal DNS resolves `db` to the container's IP address.

### 3. Volumes
Containers are ephemeral. If you delete the container, the data inside is lost. **Volumes** are stored on the host filesystem and persist even if the container is removed.
*   **Named Volumes:** Managed by Docker (e.g., `sql_data`).
*   **Bind Mounts:** Map a specific folder on your host to the container (useful for development).

---

## ➡️ Next Steps

Docker Compose is great for local development, but for production, we need something more robust that handles scaling, self-healing, and zero-downtime updates.

In **Chapter 42: Deploying to Azure Container Apps**, we will move our containers to the cloud.

---

## Key Takeaways
- **Docker Compose** simplifies multi-container management.
- **Service Discovery** is automatic via DNS (service names).
- **Volumes** are essential for stateful services (databases).
- **Environment Variables** allow configuration injection.

---

## 🧠 Interesting Questions
[Read Chapter 41 Interesting Questions](../../interesting-questions/ch41-interesting.md)

## 🎤 Interview Prep
[Read Chapter 41 Interview Questions](../../interviews/ch41-interviews.md)


---

## Review & Practice

### Deep Dive Questions

## Guidance
Docker Compose simplifies defining and running multi-container applications. It uses a YAML file to configure services, networks, and volumes.

## Questions & Answers

### Q1. What is the primary use case for Docker Compose?
It is primarily used for **local development** and testing of multi-container applications. It allows developers to spin up the entire stack (API, DB, Cache) with a single command (docker-compose up). It is generally *not* used for production orchestration (Kubernetes is preferred).

### Q2. How does Service Discovery work in Docker Compose?
Compose automatically creates a network for the application. Services can reach each other using their service name as the hostname (e.g., db, edis). Docker's internal DNS resolves these names to the container IPs.

### Q3. What is the difference between depends_on and healthcheck?
*   depends_on: Controls startup order (start DB before API). It does *not* wait for the DB to be "ready" (listening on port), just for the container to start.
*   healthcheck: Checks if the application inside the container is actually working. You can use condition: service_healthy in depends_on to wait for readiness.

### Q4. How do you handle environment variables in Compose?
You can use an .env file to store variables (POSTGRES_PASSWORD=secret) and reference them in docker-compose.yml as ${POSTGRES_PASSWORD}. This keeps secrets out of the YAML file.

### Interview Preparation

## Questions & Answers

### Q1. How do you persist database data using Docker Compose?
**Answer:**
By using **Volumes**.
`yaml
services:
  db:
    image: postgres
    volumes:
      - db_data:/var/lib/postgresql/data
volumes:
  db_data:
`
This creates a named volume db_data that survives container restarts and removals.

### Q2. Can you run multiple instances of a service with Compose?
**Answer:**
Yes, using the --scale flag.
docker-compose up --scale api=3
This starts 3 instances of the pi service. Note: You must ensure port conflicts don't occur (e.g., don't bind host ports statically if scaling).

### Q3. How do you override configuration for different environments (Dev vs Prod)?
**Answer:**
You can use multiple Compose files.
*   docker-compose.yml: Base config.
*   docker-compose.override.yml: Dev overrides (default).
*   docker-compose.prod.yml: Prod overrides.
Command: docker-compose -f docker-compose.yml -f docker-compose.prod.yml up

### Q4. What is the difference between uild and image in Compose?
**Answer:**
*   uild: Points to a directory with a Dockerfile. Compose builds the image from source.
*   image: Specifies a pre-built image from a registry.
*   *Hybrid:* You can use both. Compose builds the image and tags it with the specified name.



## 💻 Coding Drills
[Start Chapter 41 Coding Drills](../../coding-drills/ch41-coding-drills.md)
