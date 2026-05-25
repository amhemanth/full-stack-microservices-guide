using Microsoft.AspNetCore.Authentication.Certificate;
using System.Security.Cryptography.X509Certificates;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure certificate authentication (for mutual TLS)
builder.Services.AddAuthentication(
    CertificateAuthenticationDefaults.AuthenticationScheme)
    .AddCertificate(options =>
    {
        options.AllowedCertificateTypes = CertificateTypes.All;
        options.RevocationMode = X509RevocationMode.NoCheck;
        
        options.Events = new CertificateAuthenticationEvents
        {
            OnCertificateValidated = context =>
            {
                var logger = context.HttpContext.RequestServices
                    .GetRequiredService<ILogger<Program>>();
                
                logger.LogInformation(
                    "✅ Client certificate validated: {Subject}",
                    context.ClientCertificate.Subject
                );
                
                context.Success();
                return Task.CompletedTask;
            },
            OnAuthenticationFailed = context =>
            {
                var logger = context.HttpContext.RequestServices
                    .GetRequiredService<ILogger<Program>>();
                
                logger.LogError(
                    "❌ Client certificate authentication failed: {Error}",
                    context.Exception.Message
                );
                
                context.Fail("Invalid certificate");
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// Configure Kestrel for HTTPS with custom certificate
builder.WebHost.ConfigureKestrel(options =>
{
    // HTTP endpoint
    options.ListenAnyIP(5000);
    
    // HTTPS endpoint with custom certificate
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.UseHttps(httpsOptions =>
        {
            // Load certificate from PFX file
            httpsOptions.ServerCertificate = new X509Certificate2(
                "../certificates/localhost.pfx", 
                "YourPassword123"
            );
            
            // Optional: Require client certificates (mutual TLS)
            // Uncomment to enable:
            // httpsOptions.ClientCertificateMode = 
            //     Microsoft.AspNetCore.Server.Kestrel.Https.ClientCertificateMode.AllowCertificate;
            
            // httpsOptions.ClientCertificateValidation = (certificate, chain, sslPolicyErrors) =>
            // {
            //     // For development, accept all client certificates
            //     // In production, validate certificate properly
            //     return true;
            // };
        });
    });
});

var app = builder.Build();

// Configure middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Enforce HTTPS redirection
app.UseHttpsRedirection();

// Custom middleware for certificate validation logging
app.Use(async (context, next) =>
{
    var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
    
    if (context.Request.IsHttps)
    {
        var certificate = context.Connection.ClientCertificate;
        
        logger.LogInformation(
            "🔒 HTTPS Request to {Path} | Client Cert: {HasCert}",
            context.Request.Path,
            certificate != null ? "Yes" : "No"
        );

        // Add security headers
        context.Response.Headers.Append("X-HTTPS-Enabled", "true");
        context.Response.Headers.Append("X-TLS-Version", "1.3");
        context.Response.Headers.Append("Strict-Transport-Security", "max-age=31536000");
    }
    else
    {
        logger.LogWarning("⚠️ HTTP request to {Path} (insecure!)", context.Request.Path);
    }

    await next();
});

app.UseAuthentication();
app.UseAuthorization();

// ============================================
// ENDPOINTS
// ============================================

// Health check
app.MapGet("/health", () => 
    Results.Ok(new 
    { 
        status = "Healthy", 
        timestamp = DateTime.UtcNow,
        httpsEnabled = true,
        tlsVersion = "1.3"
    }))
   .WithName("HealthCheck")
   .WithOpenApi();

// Get certificate information
app.MapGet("/api/secure/certificate-info", (HttpContext context) =>
{
    var connection = context.Connection;
    var clientCertificate = connection.ClientCertificate;
    
    // Get server certificate info (if available)
    X509Certificate2? serverCert = null;
    try
    {
        serverCert = new X509Certificate2("../certificates/localhost.pfx", "YourPassword123");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Could not load server certificate: {ex.Message}");
    }
    
    return Results.Ok(new
    {
        request = new
        {
            isHttps = context.Request.IsHttps,
            protocol = context.Request.Protocol,
            host = context.Request.Host.ToString(),
            scheme = context.Request.Scheme,
            path = context.Request.Path.ToString()
        },
        clientCertificate = clientCertificate != null ? new
        {
            hasClientCert = true,
            subject = clientCertificate.Subject,
            issuer = clientCertificate.Issuer,
            serialNumber = clientCertificate.SerialNumber,
            thumbprint = clientCertificate.Thumbprint,
            validFrom = clientCertificate.NotBefore,
            validTo = clientCertificate.NotAfter,
            signatureAlgorithm = clientCertificate.SignatureAlgorithm.FriendlyName
        } : new
        {
            hasClientCert = false,
            message = "No client certificate provided"
        },
        serverCertificate = serverCert != null ? new
        {
            subject = serverCert.Subject,
            issuer = serverCert.Issuer,
            serialNumber = serverCert.SerialNumber,
            thumbprint = serverCert.Thumbprint,
            validFrom = serverCert.NotBefore,
            validTo = serverCert.NotAfter,
            daysUntilExpiry = (serverCert.NotAfter - DateTime.Now).Days,
            signatureAlgorithm = serverCert.SignatureAlgorithm.FriendlyName
        } : null
    });
})
   .WithName("GetCertificateInfo")
   .WithOpenApi();

// Secure data endpoint (HTTPS only)
app.MapGet("/api/secure/data", (HttpContext context) =>
{
    if (!context.Request.IsHttps)
    {
        return Results.Problem(
            "This endpoint requires HTTPS", 
            statusCode: 403,
            title: "HTTPS Required"
        );
    }
    
    return Results.Ok(new
    {
        message = "🔒 This data is transmitted securely over HTTPS!",
        timestamp = DateTime.UtcNow,
        securityLevel = "High",
        encryption = "TLS 1.3",
        data = new
        {
            userId = "user123",
            secretValue = "This is confidential information",
            apiKey = "sk_live_***************************"
        }
    });
})
   .WithName("GetSecureData")
   .WithOpenApi();

// Certificate health check (expiration warning)
app.MapGet("/api/secure/certificate-health", () =>
{
    try
    {
        var cert = new X509Certificate2("../certificates/localhost.pfx", "YourPassword123");
        var daysUntilExpiry = (cert.NotAfter - DateTime.Now).Days;
        var isExpiring = daysUntilExpiry <= 30;
        var isExpired = cert.NotAfter < DateTime.Now;
        
        return Results.Ok(new
        {
            status = isExpired ? "Critical" : isExpiring ? "Warning" : "OK",
            certificate = new
            {
                subject = cert.Subject,
                issuer = cert.Issuer,
                validFrom = cert.NotBefore,
                validTo = cert.NotAfter,
                daysUntilExpiry,
                isExpiring,
                isExpired,
                thumbprint = cert.Thumbprint,
                serialNumber = cert.SerialNumber
            },
            recommendations = isExpired 
                ? new[] { "❌ Certificate is EXPIRED! Renew immediately." }
                : isExpiring 
                    ? new[] { "⚠️ Certificate expires soon. Plan renewal." }
                    : new[] { "✅ Certificate is valid." }
        });
    }
    catch (Exception ex)
    {
        return Results.Problem(
            $"Error reading certificate: {ex.Message}",
            statusCode: 500
        );
    }
})
   .WithName("CertificateHealth")
   .WithOpenApi();

// Export certificate information as JSON
app.MapGet("/api/secure/certificate-export", () =>
{
    try
    {
        var cert = new X509Certificate2("../certificates/localhost.pfx", "YourPassword123");
        
        var certInfo = new
        {
            subject = cert.Subject,
            issuer = cert.Issuer,
            serialNumber = cert.SerialNumber,
            thumbprint = cert.Thumbprint,
            validFrom = cert.NotBefore,
            validTo = cert.NotAfter,
            version = cert.Version,
            signatureAlgorithm = cert.SignatureAlgorithm.FriendlyName,
            publicKeyAlgorithm = cert.PublicKey.Oid.FriendlyName,
            publicKey = Convert.ToBase64String(cert.GetPublicKey()),
            extensions = cert.Extensions.Cast<X509Extension>()
                .Select(ext => new 
                { 
                    oid = ext.Oid?.FriendlyName ?? ext.Oid?.Value, 
                    value = ext.Format(false) 
                })
                .ToList(),
            hasPrivateKey = cert.HasPrivateKey,
            keyUsage = cert.Extensions.OfType<X509KeyUsageExtension>()
                .FirstOrDefault()?.KeyUsages.ToString() ?? "Not specified"
        };
        
        return Results.Json(certInfo);
    }
    catch (Exception ex)
    {
        return Results.Problem(
            $"Error exporting certificate: {ex.Message}",
            statusCode: 500
        );
    }
})
   .WithName("ExportCertificate")
   .WithOpenApi();

// Authenticated endpoint (requires client certificate)
app.MapGet("/api/secure/authenticated", (HttpContext context) =>
{
    var certificate = context.Connection.ClientCertificate;
    
    if (certificate == null)
    {
        return Results.Unauthorized();
    }
    
    return Results.Ok(new
    {
        message = "✅ Successfully authenticated with client certificate!",
        timestamp = DateTime.UtcNow,
        clientCertificate = new
        {
            subject = certificate.Subject,
            issuer = certificate.Issuer,
            thumbprint = certificate.Thumbprint,
            serialNumber = certificate.SerialNumber,
            validFrom = certificate.NotBefore,
            validTo = certificate.NotAfter,
            signatureAlgorithm = certificate.SignatureAlgorithm.FriendlyName
        },
        authentication = new
        {
            method = "Certificate-based (mutual TLS)",
            authenticated = true,
            authTime = DateTime.UtcNow
        }
    });
})
   .RequireAuthorization()
   .WithName("Authenticated")
   .WithOpenApi();

// Test endpoint (HTTP - will redirect to HTTPS)
app.MapGet("/api/test", () =>
    Results.Ok(new 
    { 
        message = "If you see this over HTTP, it will redirect to HTTPS",
        timestamp = DateTime.UtcNow
    }))
   .WithName("Test")
   .WithOpenApi();

Console.WriteLine("🔒 Secure API is running!");
Console.WriteLine("HTTP:  http://localhost:5000");
Console.WriteLine("HTTPS: https://localhost:5001");
Console.WriteLine("Swagger: https://localhost:5001/swagger");

app.Run();
