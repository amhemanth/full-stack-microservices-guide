# Exercise 27.03: Docker Compose Orchestration

##  Goal
Run both services (Catalog and Basket) together using Docker Compose. This simulates a production-like environment where services run in isolated containers.

##  Instructions

### 1. Add Docker Support (Catalog)
Create a Dockerfile in src/ShopSmart.Catalog.API/:

`dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["ShopSmart.Catalog.API/ShopSmart.Catalog.API.csproj", "ShopSmart.Catalog.API/"]
RUN dotnet restore "ShopSmart.Catalog.API/ShopSmart.Catalog.API.csproj"
COPY . .
WORKDIR "/src/ShopSmart.Catalog.API"
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "ShopSmart.Catalog.API.dll"]
`

### 2. Add Docker Support (Basket)
Create a similar Dockerfile in src/ShopSmart.Basket.API/, changing the project names accordingly.

### 3. Create Docker Compose File
Create docker-compose.yml in the solution root:

`yaml
version: '3.4'

services:
  catalog.api:
    image: shopsmart/catalog
    build:
      context: ./src
      dockerfile: ShopSmart.Catalog.API/Dockerfile
    ports:
      - "5000:8080" # Map host 5000 to container 8080 (ASP.NET 8 default)
    environment:
      - ASPNETCORE_ENVIRONMENT=Development
      - ASPNETCORE_HTTP_PORTS=8080

  basket.api:
    image: shopsmart/basket
    build:
      context: ./src
      dockerfile: ShopSmart.Basket.API/Dockerfile
    ports:
      - "5001:8080"
    environment:
      - ASPNETCORE_ENVIRONMENT=Development
      - ASPNETCORE_HTTP_PORTS=8080
`

### 4. Run the Cluster
From the solution root:
`ash
docker-compose up --build
`

##  Verification
- Open http://localhost:5000/swagger (Catalog).
- Open http://localhost:5001/swagger (Basket).
- Both should be accessible.
- Check the terminal logs to see output from both containers interleaved.
