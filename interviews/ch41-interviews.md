# Interviews – Chapter 41: Docker Compose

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
