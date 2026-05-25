# Exercise 1.04: Docker Hello World

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Run your first container and understand Port Mapping.

## 📋 Scenario
You need to run an Nginx server but don't want to install it on your host machine.

## 📝 Requirements
1.  Pull `nginx:alpine`.
2.  Run it in detached mode (`-d`).
3.  Map port 8080 to 80 (`-p`).
4.  Stop and remove it.

## 🚀 Instructions
1.  `docker pull nginx:alpine`.
2.  `docker run -d -p 8080:80 --name my-nginx nginx:alpine`.
3.  Open `http://localhost:8080`.
4.  `docker stop my-nginx`.
5.  `docker rm my-nginx`.

## ✅ Verification
- Browser shows "Welcome to nginx!".
- `docker ps` shows the container running.
