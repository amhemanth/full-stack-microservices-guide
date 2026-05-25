# Chapter 3: Deployment Infrastructure – Web Servers & Reverse Proxies

Navigation: [← Prev: Chapter 2: Web Fundamentals](./ch02-web-fundamentals.md) · [Next → Chapter 4: REST API Design](./ch04-rest-api-design.md)

```mermaid
graph TD
    Internet[🌐 Internet :443] -->|HTTPS| RP[Reverse Proxy<br/>nginx/IIS/Apache]
    RP -->|SSL Termination| RP
    RP -->|Load Balance| K1[Kestrel :5000]
    RP -->|Load Balance| K2[Kestrel :5001]
    RP -->|Load Balance| K3[Kestrel :5002]
    RP -->|Static Files| Static[Angular dist/]
    
    K1 --> Cache[Redis Cache]
    K2 --> Cache
    K3 --> Cache
    K1 --> DB[(Database)]
    K2 --> DB
    K3 --> DB
```

### Reverse Proxy Request Flow
```mermaid
sequenceDiagram
    participant Client
    participant Proxy as nginx/IIS
    participant App1 as Kestrel #1
    participant App2 as Kestrel #2
    participant DB
    Client->>Proxy: HTTPS /api/products
    Proxy->>Proxy: SSL Termination
    Proxy->>App1: HTTP /api/products
    alt App1 busy
        Proxy->>App2: HTTP /api/products
    end
    App2->>DB: Query
    DB-->>App2: Rows
    App2-->>Proxy: 200 OK JSON
    Proxy-->>Client: HTTPS 200 OK JSON
```

### Load Balancing Strategies
```mermaid
flowchart TD
    A[Load Balancer] --> B[Round Robin]
    A --> C[Least Connections]
    A --> D[IP Hash / Sticky]
    B --> E[Good default]
    C --> F[Uneven workloads]
    D --> G[Session affinity]
```

### SSL Termination – Decision Tree
```mermaid
flowchart TD
    A[Where to terminate TLS?] --> B[Reverse Proxy (nginx/IIS)]
    A --> C[Application (Kestrel)]
    A --> D[Cloud LB (ALB/Front Door)]
    B --> E[Pros: central cert mgmt, offload CPU]
    B --> F[Cons: trust internal HTTP]
    C --> G[Pros: simple stack]
    C --> H[Cons: certs per instance]
    D --> I[Pros: managed, global edge]
    D --> J[Cons: provider lock-in]
```

## 🎯 Learning Objectives

By the end of this chapter, you will:

1. ✅ Understand what web servers are and how they process HTTP requests
2. ✅ Configure Kestrel for development and production scenarios
3. ✅ Deploy .NET applications using IIS on Windows
4. ✅ Set up nginx as a reverse proxy with SSL termination
5. ✅ Implement load balancing across multiple application instances
6. ✅ Compare different server architectures and choose the right one
7. ✅ Deploy a full-stack application (Angular + .NET) to production

---

## 🤔 Fun Question: Why Can't We Just Run Kestrel Directly on the Internet?

**Scenario:** You built an amazing .NET API. You run `dotnet run`, and it starts on `http://localhost:5000`. Why not just open port 5000 to the internet?

**Answer:** You *could*, but you'd be missing critical production features:

```mermaid
graph TD
    A[Why We Need Reverse Proxy] --> B[SSL/TLS Termination]
    A --> C[Load Balancing]
    A --> D[Static File Optimization]
    A --> E[Security & Rate Limiting]
    A --> F[Zero-Downtime Deploys]
    A --> G[Health Checks]
    
    B --> H[Let's Encrypt automation]
    C --> I[Distribute across instances]
    D --> J[Serve images/CSS faster]
    E --> K[DDoS protection]
    F --> L[Blue-green deployments]
    G --> M[Auto-restart failed instances]
    
    style A fill:#FFD700
    style B fill:#90EE90
    style C fill:#90EE90
    style D fill:#90EE90
    style E fill:#90EE90
    style F fill:#90EE90
    style G fill:#90EE90
```

**What you get with reverse proxy (nginx/IIS):**
- ✅ **SSL Certificates** - Automatic renewal with Let's Encrypt
- ✅ **Load Balancing** - Distribute 10,000 requests across 3 Kestrel instances
- ✅ **Static Files** - nginx serves images 3x faster than Kestrel
- ✅ **Security** - Hide your backend, rate limiting, DDoS protection
- ✅ **Zero Downtime** - Update one instance while others serve traffic
- ✅ **Monitoring** - Health checks, auto-restart, logging

**The Golden Rule:** 🏆  
> **Kestrel runs your app. Reverse proxy (nginx/IIS) faces the internet.**

---

## 🖥️ What is a Web Server?

A **web server** is software that:
1. **Listens** for HTTP/HTTPS requests on a port (80, 443, 5000, etc.)
2. **Processes** the request (routes to application code)
3. **Returns** an HTTP response (HTML, JSON, files, etc.)

```mermaid
sequenceDiagram
    participant Browser
    participant WebServer as Web Server
    participant App as Your .NET App
    
    Browser->>WebServer: GET /api/products HTTP/1.1
    WebServer->>App: Route to ProductsController
    App->>App: Query database
    App->>WebServer: Return Product[]
    WebServer->>Browser: HTTP/1.1 200 OK<br/>Content-Type: application/json<br/>{products}
```

---

## 📊 Types of Web Servers

There are two main categories:

```mermaid
graph TD
    A[Web Servers] --> B[Application Servers]
    A --> C[Reverse Proxy Servers]
    
    B --> D[Kestrel .NET]
    B --> E[IIS Windows]
    B --> F[Tomcat Java]
    B --> G[Uvicorn Python]
    
    C --> H[nginx]
    C --> I[Apache httpd]
    C --> J[HAProxy]
    C --> K[Caddy]
    
    style B fill:#FFD700
    style C fill:#87CEEB
```

| Type | Purpose | Examples | Runs App Code? |
|------|---------|----------|----------------|
| **Application Server** | Hosts application code, executes logic | Kestrel, IIS, Tomcat, Uvicorn | ✅ Yes |
| **Reverse Proxy** | Forwards requests, load balancing, SSL termination | nginx, Apache, HAProxy | ❌ No (passes to backend) |

---

## 🎯 When to Use Which Server: Complete Guide

### Frontend (Angular/React/Vue) Serving

**What Serves Frontend?**
- Frontend is **static files** (HTML, CSS, JS) after build (`ng build`, `npm run build`)
- Served by **reverse proxy** (nginx, Apache) or **static hosting** (Azure Static Web Apps, S3+CloudFront)

```mermaid
graph LR
    A[Browser] -->|HTTPS :443| B[nginx/Apache<br/>Reverse Proxy]
    B -->|Static files| C[Angular dist/]
    B -->|API calls /api| D[Backend<br/>Kestrel]
    
    style B fill:#90EE90
    style C fill:#FFD700
    style D fill:#87CEEB
```

**Frontend Server Options:**

| Server | When to Use | Frontend Serving | Pros | Cons |
|--------|-------------|------------------|------|------|
| **nginx** | Production (self-hosted) | ✅ Excellent | Fast, caching, SSL | Manual config |
| **Apache** | Production (enterprise) | ✅ Good | Battle-tested, .htaccess | Slower than nginx |
| **Azure Static Web Apps** | Production (Azure) | ✅ Excellent | CDN, auto-deploy, free SSL | Vendor lock-in |
| **Kestrel** | ❌ Not recommended | ⚠️ Possible but inefficient | Built-in | Not optimized for static files |

---

### Backend (.NET API) Serving

**What Serves Backend?**
- Backend is **application code** (C#, .NET)
- Served by **application server** (Kestrel, IIS)
- Often behind **reverse proxy** for SSL, load balancing

```mermaid
graph TD
    A[Client Request] -->|HTTPS| B[Reverse Proxy<br/>nginx/Apache]
    B -->|HTTP| C[Kestrel Instance 1<br/>:5000]
    B -->|HTTP| D[Kestrel Instance 2<br/>:5001]
    B -->|HTTP| E[Kestrel Instance 3<br/>:5002]
    
    style B fill:#90EE90
    style C fill:#87CEEB
    style D fill:#87CEEB
    style E fill:#87CEEB
```

**Backend Server Options:**

| Server | When to Use | Backend Serving | Pros | Cons |
|--------|-------------|-----------------|------|------|
| **Kestrel** | Production (Linux, Docker, Cloud) | ✅ Excellent | Fast, cross-platform, modern | Needs reverse proxy for SSL |
| **IIS** | Production (Windows, enterprise) | ✅ Good | Windows auth, integrated | Windows-only |
| **Kestrel + nginx** | Production (recommended) | ✅ Best practice | SSL, load balancing, caching | More complex setup |
| **Kestrel + IIS** | Production (Windows) | ✅ Good for Windows shops | Windows auth, easy deploy | Windows-only |

---

### What is a Reverse Proxy?

**Reverse Proxy** sits between clients and backend servers, forwarding requests and responses.

```mermaid
sequenceDiagram
    participant Client
    participant ReverseProxy as Reverse Proxy<br/>(nginx)
    participant Backend as Backend<br/>(Kestrel)
    
    Client->>ReverseProxy: HTTPS request<br/>https://api.com/products
    Note over ReverseProxy: 1. Terminates SSL<br/>2. Checks cache<br/>3. Rate limiting
    ReverseProxy->>Backend: HTTP request<br/>http://localhost:5000/products
    Backend->>ReverseProxy: HTTP response<br/>200 OK {data}
    Note over ReverseProxy: 4. Compresses response<br/>5. Adds security headers
    ReverseProxy->>Client: HTTPS response<br/>200 OK {data}
```

**Why Use Reverse Proxy?**

| Feature | Without Reverse Proxy | With Reverse Proxy (nginx) |
|---------|----------------------|--------------------------|
| **SSL/TLS** | Manual cert management on each server | Centralized, Let's Encrypt automation |
| **Load Balancing** | Single server (no scaling) | Distribute across 3+ servers |
| **Static Files** | Kestrel serves (slower) | nginx serves (3x faster) |
| **Security** | Expose backend directly | Hide backend, DDoS protection |
| **Zero Downtime** | App restarts cause downtime | Update servers one at a time |
| **Caching** | None | Cache responses, reduce backend load |

**Common Reverse Proxies:**
- **nginx** - Most popular, fast, open-source
- **Apache** - Enterprise standard, feature-rich
- **HAProxy** - Specialized load balancer
- **Traefik** - Container-native, auto-config
- **Cloud Load Balancers** - Azure App Gateway, AWS ALB

---

### Decision Matrix: Which Servers to Use?

| Scenario | Frontend Server | Backend Server | Reverse Proxy | Why? |
|----------|----------------|----------------|---------------|------|
| **Development (Local)** | `ng serve` | Kestrel | None | Fast iteration |
| **Production (Linux)** | nginx | Kestrel | nginx | Best practice |
| **Production (Windows)** | IIS or nginx | Kestrel + IIS | IIS | Windows auth, easy deploy |
| **Production (Azure)** | Static Web Apps | Kestrel (Container Apps) | Azure App Gateway | Managed, scalable |
| **Production (Docker)** | nginx container | Kestrel container | nginx | Container orchestration |
| **Production (Kubernetes)** | nginx ingress | Kestrel pods | Ingress Controller | Cloud-native |

**Golden Rule:** 🏆
> **Frontend:** nginx/Apache serves static files  
> **Backend:** Kestrel runs .NET code  
> **Reverse Proxy:** nginx/Apache terminates SSL, load balances, caches

---

## 🔷 1. Kestrel (Cross-Platform .NET Server)

**What it is:** Built-in, cross-platform web server for ASP.NET Core applications. Written in C#, runs on Windows, Linux, macOS.

### Key Features

- ⚡ **Fast** - Optimized for .NET performance
- 🌍 **Cross-platform** - Windows, Linux, macOS, Docker
- 🎯 **Modern** - Async, HTTP/2, HTTP/3 (QUIC) support
- 🔧 **Built-in** - No separate installation needed
- 🐳 **Container-friendly** - Perfect for Docker/Kubernetes

### When to Use Kestrel

| Scenario | Use Kestrel? | Why? |
|----------|-------------|------|
| **Development** | ✅ Always | Built-in, fast inner loop |
| **Production (alone)** | ⚠️ Not recommended | Missing SSL automation, load balancing |
| **Production (with nginx)** | ✅ Yes | Best practice - nginx handles SSL, Kestrel runs app |
| **Docker containers** | ✅ Yes | Lightweight, cross-platform |
| **Cloud (Azure/AWS)** | ✅ Yes | Cloud load balancers replace nginx |

### Architecture: nginx + Kestrel

```mermaid
graph LR
    A[Internet] -->|HTTPS :443| B[nginx<br/>Reverse Proxy]
    B -->|HTTP :5000| C[Kestrel<br/>Instance 1]
    B -->|HTTP :5001| D[Kestrel<br/>Instance 2]
    B -->|HTTP :5002| E[Kestrel<br/>Instance 3]
    
    style B fill:#90EE90
    style C fill:#87CEEB
    style D fill:#87CEEB
    style E fill:#87CEEB
```

### Basic Kestrel Configuration

**Program.cs:**
```csharp
var builder = WebApplication.CreateBuilder(args);

// Configure Kestrel
builder.WebHost.ConfigureKestrel(options =>
{
    // Listen on HTTP (port 5000)
    options.ListenAnyIP(5000);
    
    // Listen on HTTPS (port 5001)
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps("certificate.pfx", "password");
    });
    
    // Performance tuning
    options.Limits.MaxConcurrentConnections = 100;
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024; // 10 MB
    options.Limits.KeepAliveTimeout = TimeSpan.FromMinutes(2);
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(30);
});

var app = builder.Build();

app.MapGet("/", () => "Hello from Kestrel!");
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

app.Run(); // Kestrel starts listening!
```

### appsettings.json Configuration

```json
{
  "Kestrel": {
    "Endpoints": {
      "Http": {
        "Url": "http://0.0.0.0:5000"
      },
      "Https": {
        "Url": "https://0.0.0.0:5001",
        "Certificate": {
          "Path": "certificate.pfx",
          "Password": "your_password"
        }
      }
    },
    "Limits": {
      "MaxConcurrentConnections": 100,
      "MaxConcurrentUpgradedConnections": 100,
      "MaxRequestBodySize": 10485760,
      "KeepAliveTimeout": "00:02:00",
      "RequestHeadersTimeout": "00:00:30"
    }
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

### Run Kestrel

```bash
# Development
dotnet run

# Production
dotnet MyApp.dll

# With custom URLs (override appsettings.json)
dotnet run --urls "http://0.0.0.0:8080;https://0.0.0.0:8443"

# Environment-specific settings
ASPNETCORE_ENVIRONMENT=Production dotnet MyApp.dll
```

**Output:**
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://0.0.0.0:5000
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: https://0.0.0.0:5001
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to shut down.
info: Microsoft.Hosting.Lifetime[0]
      Hosting environment: Production
info: Microsoft.Hosting.Lifetime[0]
      Content root path: /var/www/myapp
```

### Kestrel Performance Tuning

**For high-traffic APIs:**
```csharp
builder.WebHost.ConfigureKestrel(options =>
{
    // Increase connection limits
    options.Limits.MaxConcurrentConnections = 1000;
    options.Limits.MaxConcurrentUpgradedConnections = 1000;
    
    // Request size limits (prevent DoS)
    options.Limits.MaxRequestBodySize = 50 * 1024 * 1024; // 50 MB
    options.Limits.MaxRequestHeadersTotalSize = 32 * 1024; // 32 KB
    options.Limits.MaxRequestLineSize = 8 * 1024; // 8 KB
    
    // Timeouts
    options.Limits.KeepAliveTimeout = TimeSpan.FromMinutes(2);
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(30);
    
    // HTTP/2 settings
    options.Limits.Http2.MaxStreamsPerConnection = 100;
    options.Limits.Http2.InitialConnectionWindowSize = 131072; // 128 KB
});
```

---

## 🪟 2. IIS (Internet Information Services - Windows Only)

**What it is:** Microsoft's enterprise web server for Windows Server. Been around since 1995 (IIS 1.0).

### Key Features

- 🪟 **Windows-native** - Deep Windows integration
- 🏢 **Enterprise** - Mature, battle-tested for large organizations
- 🔐 **Windows Auth** - Integrated Windows authentication
- 📊 **GUI Management** - IIS Manager for configuration
- ⚙️ **Reverse Proxy** - Can host .NET apps + proxy to Kestrel

### When to Use IIS

| Scenario | Use IIS? | Why? |
|----------|---------|------|
| **Windows Server** | ✅ Yes | Native, well-supported |
| **Linux/macOS** | ❌ No | Windows-only |
| **Windows Authentication** | ✅ Yes | Active Directory integration |
| **Legacy .NET Framework** | ✅ Yes | .NET 4.x apps require IIS |
| **Microservices** | ⚠️ Maybe | nginx is more common for containers |

### Architecture: IIS + Kestrel

```mermaid
graph LR
    A[Internet] -->|HTTPS :443| B[IIS<br/>Reverse Proxy]
    B -->|HTTP :5000| C[Kestrel<br/>.NET Core App]
    
    D[Windows Auth] --> B
    E[SSL Termination] --> B
    F[Static Files] --> B
    
    style B fill:#4169E1
    style C fill:#87CEEB
```

### How IIS Works with ASP.NET Core

IIS doesn't run your .NET Core app directly. Instead:

1. **IIS** receives request on port 80/443
2. **ASP.NET Core Module** (installed with .NET) forwards to Kestrel
3. **Kestrel** processes the request (your app code runs here)
4. Response goes back through IIS to client

```mermaid
sequenceDiagram
    participant Client
    participant IIS
    participant AspNetCoreModule as ASP.NET Core Module
    participant Kestrel
    
    Client->>IIS: HTTPS request :443
    IIS->>AspNetCoreModule: Forward request
    AspNetCoreModule->>Kestrel: HTTP request :5000
    Kestrel->>Kestrel: Process request
    Kestrel->>AspNetCoreModule: Response
    AspNetCoreModule->>IIS: Response
    IIS->>Client: HTTPS response
```

### web.config (for IIS)

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <location path="." inheritInChildApplications="false">
    <system.webServer>
      <handlers>
        <add name="aspNetCore" path="*" verb="*" 
             modules="AspNetCoreModuleV2" 
             resourceType="Unspecified" />
      </handlers>
      
      <aspNetCore processPath="dotnet" 
                  arguments=".\MyApp.dll" 
                  stdoutLogEnabled="true" 
                  stdoutLogFile=".\logs\stdout" 
                  hostingModel="inprocess">
        <environmentVariables>
          <environmentVariable name="ASPNETCORE_ENVIRONMENT" value="Production" />
          <environmentVariable name="ASPNETCORE_URLS" value="http://localhost:5000" />
        </environmentVariables>
      </aspNetCore>
    </system.webServer>
  </location>
</configuration>
```

### Deploy to IIS

```powershell
# 1. Publish the app
dotnet publish -c Release -o C:\inetpub\wwwroot\myapp

# 2. Install ASP.NET Core Hosting Bundle (if not already installed)
# Download from: https://dotnet.microsoft.com/download/dotnet

# 3. Create IIS App Pool and Site (PowerShell as Admin)
Import-Module WebAdministration

# Create Application Pool
New-WebAppPool -Name "MyAppPool"
Set-ItemProperty IIS:\AppPools\MyAppPool -Name "managedRuntimeVersion" -Value ""

# Create Website
New-Website -Name "MyApp" `
            -PhysicalPath "C:\inetpub\wwwroot\myapp" `
            -ApplicationPool "MyAppPool" `
            -Port 80

# Or bind to specific hostname
New-WebBinding -Name "MyApp" -Protocol "http" -Port 80 -HostHeader "myapp.local"

# 4. Set permissions
icacls "C:\inetpub\wwwroot\myapp" /grant "IIS AppPool\MyAppPool:(OI)(CI)F" /T

# 5. Restart IIS
iisreset

# 6. Check status
Get-Website -Name "MyApp"
Get-WebAppPoolState -Name "MyAppPool"
```

### IIS Hosting Models

| Model | Where App Runs | Performance | Use Case |
|-------|---------------|-------------|----------|
| **InProcess** | Inside IIS worker process (w3wp.exe) | ⚡ Faster (no proxy overhead) | Default, recommended |
| **OutOfProcess** | Separate Kestrel process | Slightly slower | More isolation, easier debugging |

**Set hosting model in web.config:**
```xml
<aspNetCore hostingModel="inprocess">  <!-- or "outofprocess" -->
```

---

## 🟢 3. nginx (High-Performance Reverse Proxy)

**What it is:** Open-source reverse proxy and web server. Pronounced "engine-x". Created by Igor Sysoev in 2004.

### Key Features

- ⚡ **Extremely fast** - Event-driven, non-blocking architecture
- 🔀 **Load balancing** - Distribute traffic across multiple backends
- 🔒 **SSL termination** - Handle HTTPS, forward HTTP to backend
- 📂 **Static files** - Serve images, CSS, JS faster than Kestrel
- 🌍 **Reverse proxy** - Forward to Kestrel, Node.js, Python, etc.
- 📊 **Low memory** - Handles 10,000+ concurrent connections

### When to Use nginx

| Scenario | Use nginx? | Why? |
|----------|-----------|------|
| **Production .NET** | ✅ Always | Industry standard |
| **Load balancing** | ✅ Yes | Built-in, highly efficient |
| **SSL/TLS** | ✅ Yes | Let's Encrypt integration |
| **Static files** | ✅ Yes | 3x faster than Kestrel |
| **Caching** | ✅ Yes | Reduce backend load |
| **Rate limiting** | ✅ Yes | DDoS protection |

### Architecture: nginx + Kestrel + Angular

```mermaid
graph TD
    A[Client Requests] -->|HTTPS :443| B[nginx]
    
    B -->|Static files| C[/var/www/static]
    B -->|API requests /api| D[Kestrel :5000<br/>.NET API]
    B -->|Angular SPA /| E[Angular dist/<br/>index.html]
    
    F[Let's Encrypt<br/>SSL Certificate] --> B
    
    style B fill:#90EE90
    style D fill:#87CEEB
    style E fill:#FFD700
```

### nginx Configuration for .NET

**/etc/nginx/sites-available/myapp:**
```nginx
# Upstream backend (Kestrel instances)
upstream backend {
    server localhost:5000 weight=1 max_fails=3 fail_timeout=30s;
    server localhost:5001 weight=1 max_fails=3 fail_timeout=30s;
    server localhost:5002 weight=1 max_fails=3 fail_timeout=30s;
}

# HTTP to HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;
    
    # Let's Encrypt ACME challenge
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    # Redirect all other traffic to HTTPS
    location / {
        return 301 https://$host$request_uri;
    }
}

# HTTPS server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name example.com www.example.com;

    # SSL certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Static files (Angular)
    location / {
        root /var/www/angular-app/dist;
        try_files $uri $uri/ /index.html;  # SPA routing
        
        # Cache control for HTML
        add_header Cache-Control "no-cache, must-revalidate";
    }

    # API proxy to Kestrel
    location /api/ {
        proxy_pass http://backend/;
        proxy_http_version 1.1;
        
        # WebSocket support
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        
        # Headers
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # Buffering
        proxy_buffering off;
        proxy_cache_bypass $http_upgrade;
    }

    # Static assets caching (images, CSS, JS, fonts)
    location ~* \.(jpg|jpeg|png|gif|ico|svg|css|js|woff|woff2|ttf|eot)$ {
        root /var/www/angular-app/dist;
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # Health check endpoint (bypass authentication)
    location /health {
        proxy_pass http://backend/health;
        access_log off;
    }

    # Deny access to hidden files
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }
}
```

### Install & Configure nginx

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx

# Start nginx
sudo systemctl start nginx
sudo systemctl enable nginx  # Auto-start on boot

# Create site configuration
sudo nano /etc/nginx/sites-available/myapp

# Enable site (Debian/Ubuntu)
sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload nginx (no downtime)
sudo systemctl reload nginx

# Or restart nginx
sudo systemctl restart nginx

# Check status
sudo systemctl status nginx

# View logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### nginx Load Balancing Strategies

**1. Round-Robin (Default):**
```nginx
upstream backend {
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}
```

**2. Least Connections (Smart Routing):**
```nginx
upstream backend {
    least_conn;  # Route to server with fewest active connections
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}
```

**3. IP Hash (Sticky Sessions):**
```nginx
upstream backend {
    ip_hash;  # Same client always goes to same server
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}
```

**4. Weighted (Server Capacity):**
```nginx
upstream backend {
    server localhost:5000 weight=3;  # Gets 3x traffic
    server localhost:5001 weight=2;  # Gets 2x traffic
    server localhost:5002 weight=1;  # Gets 1x traffic
}
```

**5. Health Checks with Backup:**
```nginx
upstream backend {
    server localhost:5000 max_fails=3 fail_timeout=30s;
    server localhost:5001 max_fails=3 fail_timeout=30s;
    server localhost:5002 backup;  # Only used if others fail
}
```

---

## 🪶 4. Apache HTTP Server

**What it is:** Oldest, most popular web server (1995). Open-source, highly configurable.

### Key Features

- 🏛️ **Mature** - 30 years of development
- 🔌 **Modular** - 1000+ modules available
- 📝 **.htaccess** - Per-directory configuration
- 🌍 **Cross-platform** - Windows, Linux, macOS
- 🔀 **Reverse proxy** - mod_proxy for .NET apps

### When to Use Apache

| Scenario | Use Apache? | Why? |
|----------|------------|------|
| **Shared hosting** | ✅ Yes | Common in web hosts |
| **.htaccess control** | ✅ Yes | Per-directory rules |
| **PHP applications** | ✅ Yes | Traditional LAMP stack |
| **Legacy migrations** | ✅ Yes | Established configs |
| **.NET microservices** | ⚠️ Maybe | nginx is more common |

### Apache Configuration for .NET

**/etc/apache2/sites-available/myapp.conf:**
```apache
<VirtualHost *:443>
    ServerName example.com
    ServerAlias www.example.com

    # SSL Configuration
    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/example.com/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/example.com/privkey.pem
    SSLProtocol all -SSLv3 -TLSv1 -TLSv1.1
    SSLCipherSuite HIGH:!aNULL:!MD5

    # Reverse proxy to Kestrel
    ProxyPreserveHost On
    ProxyPass /api http://localhost:5000/api
    ProxyPassReverse /api http://localhost:5000/api

    # Static files (Angular)
    DocumentRoot /var/www/angular-app/dist
    <Directory /var/www/angular-app/dist>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        # SPA routing - always serve index.html
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>

    # Headers
    RequestHeader set X-Forwarded-Proto "https"
    RequestHeader set X-Forwarded-Port "443"
    
    # Security headers
    Header always set X-Frame-Options "SAMEORIGIN"
    Header always set X-Content-Type-Options "nosniff"
    Header always set X-XSS-Protection "1; mode=block"

    # Logs
    ErrorLog ${APACHE_LOG_DIR}/myapp-error.log
    CustomLog ${APACHE_LOG_DIR}/myapp-access.log combined
</VirtualHost>

# HTTP to HTTPS redirect
<VirtualHost *:80>
    ServerName example.com
    ServerAlias www.example.com
    Redirect permanent / https://example.com/
</VirtualHost>
```

### Enable Apache Modules & Site

```bash
# Enable required modules
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2enmod ssl
sudo a2enmod headers
sudo a2enmod rewrite

# Enable site
sudo a2ensite myapp.conf

# Test configuration
sudo apache2ctl configtest

# Reload Apache
sudo systemctl reload apache2

# Check status
sudo systemctl status apache2
```

---

## 📊 Server Comparison Matrix

| Feature | Kestrel | IIS | nginx | Apache |
|---------|---------|-----|-------|--------|
| **Platforms** | Windows, Linux, macOS | Windows only | Windows, Linux, macOS | Windows, Linux, macOS |
| **Primary Use** | Application server | Reverse proxy + App server | Reverse proxy | Reverse proxy + Web server |
| **Performance** | ⚡⚡⚡ Very fast | ⚡⚡ Good | ⚡⚡⚡ Very fast | ⚡ Moderate |
| **Memory** | Low | Moderate | Very low | Moderate-High |
| **.NET Core** | ✅ Built-in | ✅ Native support | ✅ Via proxy | ✅ Via proxy |
| **Static Files** | ✅ Can serve | ✅ Excellent | ✅ Excellent | ✅ Excellent |
| **Load Balancing** | ❌ No | ✅ Yes (ARR) | ✅ Yes | ✅ Yes (mod_proxy_balancer) |
| **SSL Termination** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **HTTP/2** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **HTTP/3 (QUIC)** | ✅ Yes (.NET 7+) | ✅ Yes | ⚠️ Beta | ❌ No |
| **Configuration** | C# or JSON | XML or GUI | Config files | Config files + .htaccess |
| **Windows Auth** | ❌ No | ✅ Yes | ❌ No | ⚠️ Limited |
| **Best For** | Dev + Production apps | Windows enterprises | Production reverse proxy | Shared hosting, PHP |
| **Market Share (2024)** | Growing | Declining | 🏆 #1 (34%) | #2 (31%) |
| **Learning Curve** | ⭐ Easy | ⭐⭐ Moderate | ⭐⭐ Moderate | ⭐⭐⭐ Complex |

---

## 🏗️ Recommended Production Architectures

### Architecture 1: nginx + Kestrel (Linux - Most Common)

```mermaid
graph TD
    A[Internet :443] -->|HTTPS| B[nginx<br/>SSL Termination<br/>Load Balancer]
    
    B -->|HTTP :5000| C[Kestrel Instance 1]
    B -->|HTTP :5001| D[Kestrel Instance 2]
    B -->|HTTP :5002| E[Kestrel Instance 3]
    
    F[Let's Encrypt<br/>Auto-Renewal] --> B
    G[Static Files<br/>/var/www/static] --> B
    
    C --> H[(Database)]
    D --> H
    E --> H
    
    style B fill:#90EE90
    style C fill:#87CEEB
    style D fill:#87CEEB
    style E fill:#87CEEB
```

**Why this setup?**
- ✅ nginx handles SSL (Let's Encrypt certificates with auto-renewal)
- ✅ nginx serves static files (3x faster than Kestrel)
- ✅ nginx load balances across multiple Kestrel instances
- ✅ Kestrel instances run as systemd services
- ✅ Cross-platform, works on Linux VMs or Docker
- ✅ Industry standard for high-traffic applications

---

### Architecture 2: IIS + Kestrel (Windows Enterprise)

```mermaid
graph TD
    A[Internet :443] -->|HTTPS| B[IIS<br/>SSL + Reverse Proxy]
    
    B -->|HTTP :5000| C[Kestrel<br/>.NET Core App]
    
    D[Windows<br/>Certificate Store] --> B
    E[Windows<br/>Authentication] --> B
    F[Static Files<br/>wwwroot] --> B
    
    style B fill:#4169E1
    style C fill:#87CEEB
```

**Why this setup?**
- ✅ IIS handles SSL (Windows Certificate Store)
- ✅ IIS provides Windows Authentication (Active Directory)
- ✅ IIS serves static files
- ✅ Kestrel runs the .NET Core app
- ✅ Familiar for Windows administrators
- ✅ Enterprise support from Microsoft

---

### Architecture 3: Cloud Load Balancer + Kestrel (Azure/AWS)

```mermaid
graph TD
    A[Internet] -->|HTTPS :443| B[Azure App Gateway<br/>or AWS ALB]
    
    B -->|HTTP| C[Kestrel Instance 1<br/>Container]
    B -->|HTTP| D[Kestrel Instance 2<br/>Container]
    B -->|HTTP| E[Kestrel Instance 3<br/>Container]
    
    F[Azure Key Vault<br/>or AWS ACM] --> B
    
    C --> G[Azure SQL<br/>or RDS]
    D --> G
    E --> G
    
    style B fill:#FFD700
    style C fill:#87CEEB
    style D fill:#87CEEB
    style E fill:#87CEEB
```

**Why this setup?**
- ✅ Cloud load balancer handles SSL (managed certificates)
- ✅ Auto-scaling Kestrel instances (containers or VMs)
- ✅ Health checks and auto-recovery
- ✅ No need for nginx/IIS (cloud-native)
- ✅ Pay-per-use, highly available
- ✅ Global distribution with CDN integration

---

## 🎓 Key Takeaways: Web Servers

| Server | Best Use Case | Configuration Complexity | Performance |
|--------|--------------|-------------------------|-------------|
| **Kestrel** | Development + production app hosting | ⭐ Low (C# code) | ⚡⚡⚡ Very fast |
| **IIS** | Windows enterprises, Windows Auth | ⭐⭐ Moderate (XML/GUI) | ⚡⚡ Good |
| **nginx** | Production reverse proxy, load balancing | ⭐⭐ Moderate (config files) | ⚡⚡⚡ Very fast |
| **Apache** | Shared hosting, PHP apps | ⭐⭐⭐ High (many modules) | ⚡ Moderate |

### Golden Rules 🏆

1. **Always use Kestrel** for running .NET apps (it's built-in and fast!)
2. **Use nginx or IIS as reverse proxy in production** (SSL termination, load balancing, static files)
3. **Never expose Kestrel directly to the internet** (use nginx/IIS in front)
4. **Use cloud load balancers** (Azure App Gateway, AWS ALB) for cloud deployments
5. **nginx > Apache** for .NET apps (better performance, simpler config)
6. **IIS only makes sense on Windows** with Windows Authentication requirements

---

## 🧪 Hands-On Labs

Ready to get your hands dirty? Let's build production-ready deployments!

### Lab 04: Kestrel Configuration & Performance Tuning
**Time:** 60 minutes | **Difficulty:** 🟡 Intermediate

Learn to configure Kestrel for production, tune performance, and run as a Linux service.

📂 **Location:** `labs/lab-04-kestrel-configuration/`

[Start Lab 04 →](../../labs/lab-04-kestrel-configuration/README.md)

---

### Lab 05: nginx Reverse Proxy with SSL
**Time:** 90 minutes | **Difficulty:** 🟡 Intermediate

Set up nginx as a reverse proxy, configure Let's Encrypt SSL, and load balance multiple Kestrel instances.

📂 **Location:** `labs/lab-05-nginx-reverse-proxy/`

[Start Lab 05 →](../../labs/lab-05-nginx-reverse-proxy/README.md)

---

### Lab 06: Full Production Deployment
**Time:** 120 minutes | **Difficulty:** 🔴 Advanced

Deploy a complete Angular + .NET application with nginx, SSL, systemd services, and monitoring.

📂 **Location:** `labs/lab-06-full-production-deployment/`

[Start Lab 06 →](../../labs/lab-06-full-production-deployment/README.md)

---

### Lab 07: Serving Angular via nginx/Apache
**Time:** 60 minutes | **Difficulty:** 🟡 Intermediate

Configure nginx and Apache to serve Angular SPA with proper client-side routing fallback and caching strategies.

📂 **Location:** `labs/lab-07-angular-nginx/`

[Start Lab 07 →](../../labs/lab-07-angular-nginx/README.md)

---

### Lab 08: API Gateway/BFF Setup (YARP)
**Time:** 90 minutes | **Difficulty:** 🔴 Advanced

Build an API Gateway using YARP with route configuration, load balancing, JWT authentication, and rate limiting.

📂 **Location:** `labs/lab-08-api-gateway/`

[Start Lab 08 →](../../labs/lab-08-api-gateway/README.md)

---

### Lab 09: End-to-End Monitoring (Application Insights/Seq)
**Time:** 90 minutes | **Difficulty:** 🔴 Advanced

Implement comprehensive monitoring with Serilog, Seq (local), and Application Insights (Azure) including structured logging, distributed tracing, and custom metrics.

📂 **Location:** `labs/lab-09-monitoring/`

[Start Lab 09 →](../../labs/lab-09-monitoring/README.md)

---

## 🎤 Interview Questions

### Q1: Why do we need a reverse proxy in front of Kestrel?

**Answer:** While Kestrel is a production-ready web server, a reverse proxy provides:

1. **SSL/TLS Termination** - Let's Encrypt automation, certificate management
2. **Load Balancing** - Distribute traffic across multiple instances
3. **Static File Performance** - nginx serves files 3x faster than Kestrel
4. **Security** - Hide backend IPs, rate limiting, DDoS protection
5. **Zero-Downtime Deployments** - Update one instance while others serve traffic
6. **Caching** - Reduce backend load with response caching
7. **Health Checks** - Automatic failover to healthy instances

**STAR Example:**
> **Situation:** Our e-commerce API was getting 10,000 requests/sec during Black Friday.
> 
> **Task:** Improve performance and reliability without rewriting the application.
> 
> **Action:** Set up nginx as reverse proxy with:
> - SSL termination (Let's Encrypt with auto-renewal)
> - Load balancing across 5 Kestrel instances
> - Static file caching (images, CSS, JS)
> - Health checks with automatic failover
> 
> **Result:** Reduced response time by 40%, handled peak traffic without issues, achieved 99.9% uptime.

---

### Q2: What's the difference between InProcess and OutOfProcess hosting in IIS?

**Answer:**

| Aspect | InProcess | OutOfProcess |
|--------|-----------|--------------|
| **Process** | Runs inside IIS worker process (w3wp.exe) | Runs in separate Kestrel process |
| **Performance** | ⚡ Faster (no inter-process communication) | Slightly slower (proxy overhead) |
| **Isolation** | Less isolated | More isolated |
| **Debugging** | Harder | Easier |
| **Recommendation** | Default, use this | Use for dev/debugging |

**When to choose OutOfProcess:**
- Development/debugging (easier to attach debugger)
- Need process isolation
- Running multiple .NET versions on same server

---

### Q3: How would you achieve zero-downtime deployments?

**Answer:** Multiple strategies depending on infrastructure:

**1. Load Balancer Approach (nginx/cloud):**
```bash
# Deploy process:
1. nginx load balances: [Instance1, Instance2, Instance3]
2. Update Instance1 code → systemctl restart instance1
3. nginx detects Instance1 down → routes to Instance2, Instance3
4. Instance1 comes back online → nginx adds it back
5. Repeat for Instance2, Instance3
```

**2. Blue-Green Deployment:**
```
Blue environment (current):  serving traffic
Green environment (new):     deploy new version
Test Green → Switch nginx to Green → Blue becomes standby
```

**3. Container Orchestration (Kubernetes):**
```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxUnavailable: 1  # Only 1 pod down at a time
    maxSurge: 1        # Max 1 extra pod during update
```

**STAR Example:**
> **Situation:** Weekly deployments caused 2-3 minutes of downtime, affecting customer orders.
> 
> **Task:** Achieve zero-downtime deployments for the Order API.
> 
> **Action:**
> - Configured nginx with 3 Kestrel instances
> - Implemented health check endpoint (`/health`)
> - Created deployment script that updates one instance at a time
> - Added smoke tests before routing traffic to updated instance
> 
> **Result:** Achieved zero-downtime deployments, reduced deployment time from 10 minutes to 5 minutes.

---

### Q4: How do you troubleshoot high CPU usage in a Kestrel application?

**Answer:** Systematic approach:

**1. Identify the problem:**
```bash
# Check CPU usage
top -p $(pgrep -f dotnet)

# Check thread usage
dotnet-counters monitor --process-id <pid>
```

**2. Common causes:**
- Infinite loops in code
- Synchronous I/O operations (blocking threads)
- Too many concurrent requests
- Memory leaks causing GC pressure

**3. Solutions:**
```csharp
// BAD: Synchronous I/O
var data = File.ReadAllText("large-file.txt");

// GOOD: Asynchronous I/O
var data = await File.ReadAllTextAsync("large-file.txt");

// Limit concurrent connections
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxConcurrentConnections = 100;
});
```

**4. Profiling tools:**
- dotnet-trace (CPU profiling)
- dotnet-dump (memory dumps)
- Application Insights (Azure)

---

### Q5: How would you handle SSL certificate renewal in production?

**Answer:** Depends on certificate source:

**1. Let's Encrypt (Free, 90-day certificates):**
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d example.com

# Auto-renewal (cron job)
sudo certbot renew --quiet
# Runs twice daily, only renews if <30 days left
```

**2. Azure Key Vault (Managed):**
```csharp
var client = new CertificateClient(
    new Uri("https://myvault.vault.azure.net/"),
    new DefaultAzureCredential()
);

// Key Vault handles renewal automatically
var cert = await client.GetCertificateAsync("my-cert");
```

**3. Manual Renewal (Commercial CA):**
- Set up monitoring (30-day alert before expiry)
- Purchase new certificate
- Update nginx/IIS configuration
- Test before old certificate expires

**Best Practice:** Always use automated renewal (Let's Encrypt or cloud-managed certificates).

---

## 📚 Additional Resources

- [Kestrel web server in ASP.NET Core](https://docs.microsoft.com/aspnet/core/fundamentals/servers/kestrel)
- [nginx documentation](https://nginx.org/en/docs/)
- [IIS hosting for ASP.NET Core](https://docs.microsoft.com/aspnet/core/host-and-deploy/iis/)
- [Let's Encrypt - Free SSL Certificates](https://letsencrypt.org/)

---

## ➡️ Next Steps

**Chapter 4: REST API Design**

You now understand deployment infrastructure. Next, we move to designing the contracts that run on that infrastructure.

---

## 🧪 Hands-On Lab: Practice What You Learned

**Lab 03: Deployment Infrastructure**

Configure web servers, reverse proxies, and load balancers in a production-like environment.

📂 **Location:** [labs/lab-03-deployment-infrastructure](../../labs/lab-03-deployment-infrastructure/README.md)

**Exercises:**
*   **🟢 Basic:**
    *   **[Ex 3.1: Nginx Static Server](../../labs/lab-03-deployment-infrastructure/ex-01-nginx-static/README.md)** - Configure Nginx to serve static HTML.
    *   **[Ex 3.2: Kestrel Configuration](../../labs/lab-03-deployment-infrastructure/ex-02-kestrel-config/README.md)** - Configure Kestrel limits and timeouts.
*   **🟡 Intermediate:**
    *   **[Ex 3.3: Load Balancing Strategies](../../labs/lab-03-deployment-infrastructure/ex-03-load-balancing/README.md)** - Compare Round-Robin vs IP Hash.
    *   **[Ex 3.4: Reverse Proxy Setup](../../labs/lab-03-deployment-infrastructure/ex-04-reverse-proxy/README.md)** - Configure Nginx as a reverse proxy for .NET.
*   **🟠 Advanced:**
    *   **[Ex 3.5: YARP Setup](../../labs/lab-03-deployment-infrastructure/ex-05-yarp-gateway/README.md)** - Configure YARP as an API Gateway.
    *   **[Ex 3.6: Full Production Deployment](../../labs/lab-03-deployment-infrastructure/ex-06-docker-compose-prod/README.md)** - Deploy full stack with Docker Compose.
*   **🔴 Expert:**
    *   **[Ex 3.7: Production Hardening](../../labs/lab-03-deployment-infrastructure/ex-07-hardening-checklist/README.md)** - Apply security headers and health probes.
    *   **[Ex 3.8: Zero Downtime Deployment](../../labs/lab-03-deployment-infrastructure/ex-08-zero-downtime/README.md)** - Simulate Blue/Green deployment.

**Time:** 2-3 hours  
**Difficulty:** 🟢 Basic to 🔴 Expert

---

## 🧠 Interesting Questions
[Read Chapter 03 Interesting Questions](../../interesting-questions/ch03-interesting.md)

## 🎤 Interview Prep
[Read Chapter 03 Interview Questions](../../interviews/ch03-interviews.md)



## 💻 Coding Drills
[Start Chapter 03 Coding Drills](../../coding-drills/ch03-coding-drills.md)
