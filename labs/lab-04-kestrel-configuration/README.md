# Lab 04: Kestrel Configuration

**⏱️ Estimated Time:** 60 minutes  
**🎯 Difficulty:** Intermediate  
**📚 Chapter:** 3 - Deployment Infrastructure

---

## 🎯 Learning Objectives
By completing this lab, you will:

1. ✅ Configure Kestrel for HTTPS with custom certificates
2. ✅ Set custom ports and performance limits
3. ✅ Run Kestrel as a Linux systemd service
4. ✅ Run Kestrel as a Windows service
5. ✅ Tune Kestrel for production workloads

---

## 📁 Lab Structure
```
lab-04-kestrel-configuration/
├── README.md (this file)
├── starter/
│   └── Program.cs (template)
└── solution/
    └── Program.cs (complete)
```

---

## 🛠️ Prerequisites
- .NET 8 SDK installed
- Access to a Linux VM (for systemd) or Windows (for Windows Service)
- Self-signed or real SSL certificate

---

## 🚀 Steps

### 1. Basic Kestrel Setup
```csharp
// Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(5000); // HTTP
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps("/path/to/cert.pfx", "password");
    });
    options.Limits.MaxConcurrentConnections = 100;
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024; // 10 MB
});
var app = builder.Build();
app.MapGet("/", () => "Hello from Kestrel!");
app.Run();
```

---

### 2. Generate a Self-Signed Certificate
```cmd
# On Linux
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout kestrel.key -out kestrel.crt
openssl pkcs12 -export -out kestrel.pfx -inkey kestrel.key -in kestrel.crt
```

---

### 3. Run Kestrel as a systemd Service (Linux)
Create `/etc/systemd/system/kestrel-demo.service`:
```ini
[Unit]
Description=.NET Kestrel Demo Service
[Service]
WorkingDirectory=/path/to/app
ExecStart=/usr/bin/dotnet /path/to/app/KestrelDemo.dll
Restart=always
RestartSec=10
SyslogIdentifier=kestrel-demo
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production
[Install]
WantedBy=multi-user.target
```
Enable and start:
```cmd
sudo systemctl enable kestrel-demo
sudo systemctl start kestrel-demo
sudo systemctl status kestrel-demo
```

---

### 4. Run Kestrel as a Windows Service
```cmd
sc create KestrelDemo binPath= "C:\Program Files\dotnet\dotnet.exe C:\path\to\KestrelDemo.dll"
sc start KestrelDemo
```

Note: For generating certificates on Windows, use OpenSSL from Git Bash or WSL, or reuse the PFX created in Lab 03.

---

## 🔗 Chapter Cross-Link

This lab supports Chapter 3 deployment topics:
- `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md` – reverse proxy, SSL termination, health checks.
- `book/labs/lab-10-blue-green-nginx/` – practical blue/green deployment using nginx with Kestrel.

---

### 5. Performance Tuning
- Adjust `MaxConcurrentConnections`, `MaxRequestBodySize`, and thread pool settings.
- Use `dotnet-counters` and `dotnet-trace` for runtime diagnostics.

---

## 🧪 Testing Checklist
- [ ] HTTPS endpoint works (`curl -k https://localhost:5001/`)
- [ ] HTTP endpoint works (`curl http://localhost:5000/`)
- [ ] Service starts on system boot
- [ ] Logs are written to syslog/Event Viewer
- [ ] Performance limits are enforced

---

## 🗣️ Interview Prompts
- Why use Kestrel over IIS?
- How do you secure Kestrel in production?
- What are the key performance settings?
- How do you run .NET apps as background services?

---
**Congratulations! You've configured Kestrel for production deployment.**

---
**Next:** Try Lab 05 to set up nginx as a reverse proxy for Kestrel.
