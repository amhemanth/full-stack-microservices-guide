# Chapter 22: Auth Dotnet - Coding Drills

## 🏋️ Drill 1: JWT Structure

**Task:** What are the three parts of a JWT token?



**Solution:**


1. Header (Algorithm & Token Type)
2. Payload (Claims)
3. Signature (Verification)


## 🏋️ Drill 2: Authorize Attribute

**Task:** Protect a controller action so only users with the "Admin" role can access it.



**Solution:**


```csharp
[Authorize(Roles = "Admin")]
public IActionResult Delete() { ... }
```

