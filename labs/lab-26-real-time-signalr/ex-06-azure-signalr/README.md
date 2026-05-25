# Exercise 26.06: Azure SignalR Service

**Difficulty:** 🟠 Advanced

## 🎯 Goal
Offload connection management to Azure SignalR Service for massive scalability.

## 📋 Scenario
Your server crashes when 10,000 users connect because it runs out of memory/ports. Azure SignalR handles the connections for you.

## 📝 Requirements
1.  Create an Azure SignalR Service resource.
2.  Install `Microsoft.Azure.SignalR`.
3.  Change `AddSignalR()` to `AddSignalR().AddAzureSignalR()`.
4.  Set connection string in `appsettings.json`.

## 🚀 Instructions
1.  `dotnet add package Microsoft.Azure.SignalR`.
2.  Update `Program.cs`.
3.  Run the app.

## ✅ Verification
- The app logs "Connected to Azure SignalR".
- Functionality remains exactly the same, but your server handles 0 WebSocket connections (only HTTP to Azure).

## 💡 Hints & Code Snippets
```json
"Azure": {
  "SignalR": {
    "ConnectionString": "<your-connection-string>"
  }
}
```

