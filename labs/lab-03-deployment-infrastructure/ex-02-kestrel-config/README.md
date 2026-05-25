# Exercise 03.02: Kestrel Configuration

**Difficulty:** 🟢 Basic

## 🎯 Goal
Configure Kestrel (the .NET web server) for different ports and protocols.

## 📋 Scenario
You need to run your app on port 5001 (HTTPS) and 5000 (HTTP), and limit the max request body size.

## 📝 Requirements
1.  Configure `appsettings.json`.
2.  Set `Kestrel:Endpoints:Http:Url` to `http://localhost:5000`.
3.  Set `MaxRequestBodySize` to 10MB.

## 🚀 Instructions
1.  Open `appsettings.json`.
2.  Add:
    ```json
    "Kestrel": {
      "Endpoints": {
        "Http": { "Url": "http://localhost:5000" }
      },
      "Limits": { "MaxRequestBodySize": 10485760 }
    }
    ```
3.  Run `dotnet run`.

## ✅ Verification
- App listens on 5000.
- Try to upload a 11MB file -> Should fail with 413 Payload Too Large.
