# Exercise 41.04: Environment Variables

## 🎯 Goal
Extract configuration and secrets into a `.env` file.

## 📋 Instructions

### 1. Create .env File
Create a file named `.env` in the same directory as `docker-compose.yml`.

```env
SQL_PASSWORD=YourStrongPassword123!
SQL_PORT=1433
API_PORT=5000
WEB_PORT=4200
```

### 2. Update docker-compose.yml
Replace hardcoded values with variables.

```yaml
services:
  sql-db:
    # ...
    environment:
      - SA_PASSWORD=${SQL_PASSWORD}
    ports:
      - "${SQL_PORT}:1433"

  catalog-api:
    # ...
    ports:
      - "${API_PORT}:8080"
    environment:
      - ConnectionStrings__DefaultConnection=Server=sql-db;Database=CatalogDB;User Id=sa;Password=${SQL_PASSWORD};TrustServerCertificate=True;

  webapp:
    # ...
    ports:
      - "${WEB_PORT}:80"
```

### 3. Verify
Run `docker-compose config` to see the interpolated values.
```bash
docker-compose config
```
