# Exercise 40.01: Dockerfile for API

##  Goal
Create a multi-stage Dockerfile for the Catalog API to keep the final image small.

##  Instructions

### 1. Create Dockerfile
In the Catalog.API folder, create a file named Dockerfile (no extension).

`dockerfile
# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["Catalog.API.csproj", "./"]
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app/publish

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "Catalog.API.dll"]
`

### 2. Explanation
*   **Stage 1 (SDK):** Has all the build tools (large image). We compile the code here.
*   **Stage 2 (Runtime):** Only has the runtime (small image). We copy the compiled DLLs here.
*   **Result:** A small, secure production image.
