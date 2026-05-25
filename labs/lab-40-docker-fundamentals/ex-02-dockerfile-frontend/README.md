# Exercise 40.02: Dockerfile for Frontend

## 🎯 Goal
Containerize the Angular application using Nginx as the web server.

## 📋 Instructions

### 1. Create Nginx Config
Create `nginx.conf` in the `ClientApp` folder.
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 2. Create Dockerfile
In the `ClientApp` folder, create `Dockerfile`.

```dockerfile
# Stage 1: Build Angular
FROM node:18 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build -- --configuration production

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY --from=build /app/dist/client-app /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```
