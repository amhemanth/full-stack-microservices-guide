# Lab 10 – Blue‑Green Deploy Behind nginx

## What This Lab Does
Run two Kestrel instances (Blue v1 and Green v2) behind nginx, verify health probes (`/healthz`, `/readyz`), and switch traffic without downtime (blue→green). Includes starter and solution code and setup instructions.

## Prerequisites
- Chapter 2 complete; .NET SDK installed (7+)
- nginx installed (or Docker image `nginx:stable`)
- Windows terminal (`cmd.exe`) or PowerShell

## Setup – Get Ready to Work on the Lab
1. Open the lab folder in your editor:
   ```cmd
   cd book\labs\lab-10-blue-green-nginx
   ```
2. Use the `starter/` project to begin:
   - `starter/Program.cs` exposes `/healthz` and a root endpoint.
   - Add `/readyz` that checks DB/cache when you progress.
3. Reference `solution/` for a complete example:
   - `solution/Program.cs` includes `/healthz` and `/readyz` using EF in-memory DB.
4. Prepare nginx config (local or container). See config snippet below.

## Steps
1. Build and run Blue (v1):
   ```cmd
   dotnet build
   dotnet run --urls http://localhost:5000
   ```
2. Build and run Green (v2) on a different port (simulate new version):
   ```cmd
   set ASPNETCORE_ENVIRONMENT=Production
   dotnet run --urls http://localhost:5001
   ```
3. Expose health endpoints in API (`Program.cs`):
   ```csharp
   app.MapGet("/healthz", () => Results.Ok(new { status = "alive" }));
   app.MapGet("/readyz", async (DbContext db) =>
       (await db.Database.CanConnectAsync())
         ? Results.Ok(new { status = "ready" })
         : Results.StatusCode(503));
   ```
4. Configure nginx reverse proxy with upstreams and health checks:
   ```nginx
   upstream api_backend {
       server 127.0.0.1:5000 max_fails=3 fail_timeout=10s;
       server 127.0.0.1:5001 max_fails=3 fail_timeout=10s;
       keepalive 32;
   }

   server {
       listen 443 ssl http2;
       server_name localhost;
       ssl_certificate     /etc/ssl/dev/fullchain.pem;
       ssl_certificate_key /etc/ssl/dev/privkey.pem;

       location /readyz {
           proxy_pass http://api_backend/readyz;
       }

       location / {
           proxy_http_version 1.1;
           proxy_set_header Connection "";
           proxy_set_header Host $host;
           proxy_pass http://api_backend;
       }
   }
   ```
5. Validate readiness on both versions:
   ```cmd
   curl -k https://localhost/readyz
   ```
6. Switch traffic to Green by stopping Blue (simulate cutover):
   ```cmd
   REM Stop Blue instance (example; adjust to your process)
   taskkill /FI "WINDOWTITLE eq dotnet run --urls http://localhost:5000" /F
   ```
   Expectation: nginx continues routing to Green; requests succeed.

7. Roll back by restarting Blue (optional), then drain Green.

## Validation
- `curl -k https://localhost/api/...` returns 200 during cutover
- `/readyz` returns 200 on active instance(s)

## Troubleshooting
- If 502/504 appear, check upstream health and ports
- Ensure firewall allows local ports `5000/5001`

## Related Labs
- See `book/labs/lab-05-nginx-reverse-proxy/`
- See `book/labs/lab-06-full-production-deployment/`
