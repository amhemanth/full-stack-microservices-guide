# Exercise 03.01: Nginx Static Server

**Difficulty:** 🟢 Basic

## 🎯 Goal
Host a static website using Nginx inside a Docker container.

## 📋 Scenario
You have a simple HTML/CSS site. You need to serve it efficiently.

## 📝 Requirements
1.  Create `index.html`.
2.  Create `Dockerfile` using `nginx:alpine`.
3.  Copy html to `/usr/share/nginx/html`.
4.  Run container on port 8080.

## 🚀 Instructions
1.  `echo "<h1>Hello Nginx</h1>" > index.html`.
2.  `FROM nginx:alpine`
    `COPY index.html /usr/share/nginx/html`
3.  `docker build -t my-static-site .`
4.  `docker run -p 8080:80 my-static-site`.

## ✅ Verification
- `http://localhost:8080` shows your page.
- Check logs: `docker logs <container_id>`.
