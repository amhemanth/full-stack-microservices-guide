# Exercise 40.05: Optimization

## 🎯 Goal
Reduce build context and image size.

## 📋 Instructions

### 1. Add .dockerignore
Create `.dockerignore` in `Catalog.API`.
```text
bin/
obj/
.git/
.vs/
Dockerfile
```
This prevents copying unnecessary files to the Docker daemon, speeding up the build.

### 2. Use Alpine Images
We already used `nginx:alpine`.
For .NET, you can use `mcr.microsoft.com/dotnet/aspnet:8.0-alpine` for an even smaller footprint (requires testing, as some dependencies might be missing).

### 3. Inspect Image Size
```bash
docker images
```
Compare the size of `eshop-api:v1` vs the SDK image.
