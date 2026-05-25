# Lab 05: nginx Reverse Proxy

**⏱️ Estimated Time:** 60 minutes  
**🎯 Difficulty:** Intermediate  
**📚 Chapter:** 3 - Deployment Infrastructure

---

## 🎯 Learning Objectives
By completing this lab, you will:

1. ✅ Install and configure nginx as a reverse proxy
2. ✅ Serve Angular SPA over HTTPS
3. ✅ Proxy API requests to Kestrel backend
4. ✅ Use Let's Encrypt for SSL certificates
5. ✅ Load balance multiple Kestrel instances
6. ✅ Harden nginx with security headers

---

## 📁 Lab Structure
```
lab-05-nginx-reverse-proxy/
├── README.md (this file)
├── starter/
│   ├── nginx.conf (template)
│   └── angular-dist/ (placeholder for built Angular app)
└── solution/
    ├── nginx.conf (complete config)
    └── angular-dist/ (sample build)
```

---

## 🛠️ Prerequisites
- Linux VM or Docker
- nginx installed (`sudo apt install nginx` or Docker image)
- Domain name (for Let's Encrypt)
- Angular app built (`ng build --prod`)
- Kestrel backend running on ports 5000/5001

---

## 🚀 Steps

### 1. Install nginx
```bash
```cmd
sudo apt update && sudo apt install nginx
```
Note: On Windows, use WSL or Docker to run nginx.
```

### 2. Configure nginx as Reverse Proxy
```cmd
sudo apt install certbot python3-certbot-nginx
```
```nginx
---
## 🔗 Chapter Cross-Link

This lab integrates with Chapter 3 infrastructure topics:
- `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md` – reverse proxy flows, SSL termination decisions.
- `book/labs/lab-10-blue-green-nginx/` – advanced deployment with nginx.

**Next:** Try Lab 06 for full production deployment with monitoring.
    server_name yourdomain.com;
    location / {
        root /var/www/angular-dist;
        try_files $uri $uri/ /index.html;
    }
    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. Obtain SSL Certificate with Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 4. Enable HTTPS in nginx
Certbot will update your config to:
```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ...
}
```

### 5. Load Balancing Multiple Kestrel Instances
```nginx
upstream kestrel_backend {
    server 127.0.0.1:5000;
    server 127.0.0.1:5002;
}
server {
    ...
    location /api/ {
        proxy_pass http://kestrel_backend/;
        ...
    }
}
```

### 6. Security Hardening
- Add headers:
```nginx
add_header X-Frame-Options "SAMEORIGIN";
add_header X-Content-Type-Options "nosniff";
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
```

### 7. Validation
- Access `https://yourdomain.com` for Angular SPA
- Access `https://yourdomain.com/api/` for backend
- Check SSL status and headers

---

## 🗣️ Interview Prompts
- Why use nginx as a reverse proxy?
- How does SSL termination work?
- How do you load balance backend services?

---
**Next:** Try Lab 06 for full production deployment with monitoring.
