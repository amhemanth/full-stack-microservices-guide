# Interesting Questions – Chapter 41: Docker Compose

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
