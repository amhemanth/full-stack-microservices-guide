# Chapter 59: Deep Dive Questions

1. **YARP vs Ocelot**
   - *Question*: Why choose YARP over Ocelot?
   - *Answer*: YARP is the modern, Microsoft-supported reverse proxy built on the ASP.NET Core pipeline. It offers better performance and is actively maintained compared to Ocelot.

2. **Token Storage**
   - *Question*: Where should you store JWTs in a browser?
   - *Answer*: Ideally in memory (JavaScript variable) to prevent XSS theft. For persistence across refreshes, use a secure, HttpOnly cookie (BFF pattern) or handle silent refresh logic.
