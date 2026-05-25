# Lab 06: Full Production Deployment

**⏱️ Estimated Time:** 90 minutes  
**🎯 Difficulty:** Advanced  
**📚 Chapter:** 3 - Deployment Infrastructure

---

## 🎯 Learning Objectives
By completing this lab, you will:

1. ✅ Deploy Angular SPA and .NET API behind nginx with SSL
2. ✅ Automate certificate provisioning and renewal
3. ✅ Run Kestrel and nginx as system services
4. ✅ Monitor application health and logs
5. ✅ Validate end-to-end HTTPS for frontend and backend

---

## 📁 Lab Structure
```
lab-06-full-production-deployment/
├── README.md (this file)
├── starter/
│   ├── docker-compose.yml (template)
│   ├── nginx.conf (template)
│   └── angular-dist/ (placeholder for built Angular app)
└── solution/
    ├── docker-compose.yml (complete)
    ├── nginx.conf (complete)
    └── angular-dist/ (sample build)
```

---

## 🛠️ Prerequisites
- Linux VM or Docker
- nginx and Docker installed
- Domain name (for Let's Encrypt)
- Angular app built (`ng build --prod`)
- .NET API published

---

## 🚀 Steps

### 1. Build and Publish Applications
- Build Angular: `ng build --prod`
- Publish .NET API: `dotnet publish -c Release -o ./publish`

### 2. Create docker-compose.yml
```yaml
version: '3.8'
services:
  api:
    image: mcr.microsoft.com/dotnet/aspnet:8.0
    volumes:
      - ./publish:/app
    working_dir: /app
    command: ["dotnet", "KestrelDemo.dll"]
    ports:
      - "5000:5000"
      - "5001:5001"
  nginx:
    image: nginx:latest
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./angular-dist:/usr/share/nginx/html
      - /etc/letsencrypt:/etc/letsencrypt
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - api
```

### 3. Configure nginx.conf
- Serve Angular SPA
- Proxy /api requests to Kestrel
- Enable SSL with Let's Encrypt
- Add security headers

### 4. Automate SSL Certificate Renewal
```cmd
sudo certbot renew --quiet
```
- Add to cron for automatic renewal

### 5. Run Services as Systemd (Optional)
- Create systemd units for Kestrel and nginx

### 6. Monitoring and Health Checks
- Use `docker logs`, `systemctl status`, and browser/curl to validate
- Add `/health` endpoint to API for readiness/liveness

### 7. Validation
- Access `https://yourdomain.com` for SPA
- Access `https://yourdomain.com/api/` for backend
- Check SSL, headers, and logs

---

## 🗣️ Interview Prompts
- How do you deploy a full-stack app securely?
- How do you automate SSL certificate management?
- How do you monitor and troubleshoot production deployments?

---
## 🔗 Chapter Cross-Link

This lab consolidates Chapter 3 practices:
- `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md` – deployment patterns, health checks, SSL termination.
- `book/labs/lab-05-nginx-reverse-proxy/` and `book/labs/lab-10-blue-green-nginx/` – reverse proxy and zero-downtime strategies.

**End of Lab Series: You now have a production-ready deployment pipeline!**
