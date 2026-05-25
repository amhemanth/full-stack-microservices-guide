# Exercise 02.06: Custom Proxy

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Build a simple Reverse Proxy to understand how Nginx/YARP works.

## 📋 Scenario
You want to intercept all requests, log them, and forward them to another server.

## 📝 Requirements
1.  Create a "Proxy" app on port 8080.
2.  Target "Origin" app on port 9090.
3.  Proxy should forward request and return response.

## 🚀 Instructions
1.  **Origin**: Simple API returning "Hello from Origin".
2.  **Proxy**: Middleware that takes `HttpContext`.
3.  `var client = new HttpClient();`
4.  `var response = await client.GetAsync("http://localhost:9090" + context.Request.Path);`
5.  Copy status code and body to `context.Response`.

## ✅ Verification
- Request to 8080 returns content from 9090.
- Proxy logs show the traffic.
