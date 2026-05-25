# Exercise 04: Request Logging

## Goal
Log every HTTP request automatically with details (Method, Path, Status Code, Duration).

## Steps
1.  In Program.cs, add the Serilog request logging middleware:
    `csharp
    app.UseSerilogRequestLogging(); // Place this AFTER UseRouting and BEFORE UseEndpoints/Controllers
    `
2.  Run the app and hit a few endpoints (Swagger or Postman).
3.  Observe the logs. You will see a single "HTTP GET /weatherforecast responded 200 in 15ms" log entry, which is much cleaner than the default ASP.NET Core logging.
