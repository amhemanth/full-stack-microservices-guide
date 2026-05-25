# Exercise 02.03: HTTP/1.1 vs HTTP/2

**Difficulty:** 🟡 Intermediate

## 🎯 Goal
Visualize the performance difference caused by Head-of-Line blocking.

## 📋 Scenario
Your site loads 50 images. On HTTP/1.1, it's slow. On HTTP/2, it's fast. Why?

## 📝 Requirements
1.  Create a web page that loads 50 small images.
2.  Serve it using Kestrel configured for HTTP/1.1 only.
3.  Serve it using Kestrel configured for HTTP/2.
4.  Inspect the "Network" tab in DevTools.

## 🚀 Instructions
1.  `dotnet new web`.
2.  Add `app.MapGet("/image/{id}", async (int id) => { await Task.Delay(100); return Results.File("img.png"); });`
3.  Create `index.html` with 50 `<img>` tags.
4.  In `appsettings.json`, force HTTP/1:
    ```json
    "Kestrel": { "EndpointDefaults": { "Protocols": "Http1" } }
    ```
5.  Run and check Waterfall chart (staircase pattern).
6.  Change to `Http2`.
7.  Run and check Waterfall chart (vertical wall).

## ✅ Verification
- HTTP/1.1: Max 6 connections per domain. Requests queue up.
- HTTP/2: Multiplexing. All requests start almost simultaneously.
