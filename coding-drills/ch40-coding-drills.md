# Chapter 40: Docker Fundamentals - Coding Drills

## 🏋️ Drill 1: Dockerfile Basics

**Task:** Write a `Dockerfile` for a .NET 8 Console Application.
1.  Use `mcr.microsoft.com/dotnet/sdk:8.0` for build.
2.  Copy source code.
3.  Publish to `/app`.
4.  Use `mcr.microsoft.com/dotnet/runtime:8.0` for runtime.
5.  Set entry point to `MyApp.dll`.



**Solution:**


```dockerfile
# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app

# Runtime Stage
FROM mcr.microsoft.com/dotnet/runtime:8.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["dotnet", "MyApp.dll"]
```


## 🏋️ Drill 2: Docker CLI

**Task:** Write the command to run a container named `my-redis` from the `redis:alpine` image, mapping host port 6379 to container port 6379, and running it in the background.



**Solution:**


```bash
docker run -d --name my-redis -p 6379:6379 redis:alpine
```

