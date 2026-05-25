# Exercise 41.03: Volumes & Databases

## 🎯 Goal
Add SQL Server and Redis to the stack and configure persistence.

## 📋 Instructions

### 1. Add SQL Server
Add the `sql-db` service to `docker-compose.yml`.

```yaml
  sql-db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: sql-db
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrongPassword123!
    ports:
      - "1433:1433"
    volumes:
      - sql_data:/var/opt/mssql
    networks:
      - eshop-net
```

### 2. Add Redis
Add the `redis` service.

```yaml
  redis:
    image: redis:alpine
    container_name: redis
    ports:
      - "6379:6379"
    networks:
      - eshop-net
```

### 3. Define Volumes
Add the `volumes` section at the bottom.

```yaml
volumes:
  sql_data:
```

### 4. Update API Connection Strings
Update `catalog-api` environment variables to point to the new services.

```yaml
  catalog-api:
    # ...
    environment:
      - ConnectionStrings__DefaultConnection=Server=sql-db;Database=CatalogDB;User Id=sa;Password=YourStrongPassword123!;TrustServerCertificate=True;
      - ConnectionStrings__Redis=redis:6379
    depends_on:
      - sql-db
      - redis
```
