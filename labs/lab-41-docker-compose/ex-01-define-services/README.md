# Exercise 41.01: Define Services

## 🎯 Goal
Create a `docker-compose.yml` file to define the API and Frontend services.

## 📋 Instructions

### 1. Create File
Create a file named `docker-compose.yml` in the root of your solution (next to `.sln`).

### 2. Define Version and Services
Add the following content:

```yaml
version: '3.8'

services:
  catalog-api:
    image: eshop-api:v1
    build:
      context: ./src/Catalog.API
      dockerfile: Dockerfile
    ports:
      - "5000:8080"
    container_name: catalog-api

  webapp:
    image: eshop-web:v1
    build:
      context: ./src/ClientApp
      dockerfile: Dockerfile
    ports:
      - "4200:80"
    container_name: webapp
    depends_on:
      - catalog-api
```

### 3. Validate
Run the following command to validate the file syntax:
```bash
docker-compose config
```
It should print the configuration without errors.
