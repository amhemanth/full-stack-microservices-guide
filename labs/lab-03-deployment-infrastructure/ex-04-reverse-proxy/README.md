# Exercise 03.04: Reverse Proxy Setup

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Use Nginx as a Reverse Proxy to terminate SSL and forward traffic to Kestrel.

## 📋 Scenario
Kestrel is great, but you shouldn't expose it directly to the internet. Use Nginx for security and static files.

## 📝 Requirements
1.  Nginx listens on 443 (HTTPS).
2.  Forwards `/api` to Kestrel (http://app:80).
3.  Serves `/` from local static files.

## 🚀 Instructions
1.  Generate self-signed certs.
2.  Mount them into Nginx container.
3.  Config:
    ```nginx
    server {
      listen 443 ssl;
      location /api { proxy_pass http://app; }
      location / { root /usr/share/nginx/html; }
    }
    ```

## ✅ Verification
- `https://localhost/api/values` works (via Proxy).
- `https://localhost/index.html` works (via Nginx).
- Kestrel is NOT accessible directly from host (if ports not mapped).
