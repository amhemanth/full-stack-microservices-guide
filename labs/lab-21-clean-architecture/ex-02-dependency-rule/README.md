# Exercise 21.02: The Dependency Rule

**Difficulty:** 🟢 Basic

## 🎯 Goal
Enforce the Dependency Rule: Inner layers should not know about outer layers.

## 📋 Scenario
You need to define an interface for sending emails.
- Where should the interface live? (Application)
- Where should the implementation live? (Infrastructure)

## 📝 Requirements
1.  **Application**: Define `IEmailService` interface.
2.  **Infrastructure**: Implement `SmtpEmailService : IEmailService`.
3.  **API**: Register the service in DI (`builder.Services.AddScoped<IEmailService, SmtpEmailService>()`).

## 🚀 Instructions
1.  Create the interface in `Application/Interfaces`.
2.  Create the class in `Infrastructure/Services`.
3.  Wire it up in `Program.cs`.

## ✅ Verification
- The `Application` project should compile WITHOUT referencing `Infrastructure`.

## 💡 Hints & Code Snippets
```csharp
// Application
public interface IEmailService { Task SendAsync(string to, string body); }

// Infrastructure
public class SmtpEmailService : IEmailService { ... }
```

