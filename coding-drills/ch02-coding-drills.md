# Chapter 2: Web Fundamentals - Coding Drills

## 🏋️ Drill 1: HTTP Status Code Matcher

**Task:** Write a C# function that takes an integer status code and returns a user-friendly message. Handle standard codes (200, 404, 500) and a default "Unknown" case.

```csharp
public string GetStatusMessage(int code) {
    // Your code here
}
```



**Solution:**


```csharp
public string GetStatusMessage(int code) => code switch {
    200 => "OK - Success",
    201 => "Created - Resource made",
    400 => "Bad Request - Check your input",
    401 => "Unauthorized - Who are you?",
    403 => "Forbidden - Not allowed",
    404 => "Not Found - Missing resource",
    500 => "Internal Server Error - Our bad",
    _ => "Unknown Status"
};
```


## 🏋️ Drill 2: Idempotency Check

**Task:** Explain why `POST` is generally NOT idempotent while `PUT` IS. Write a pseudo-code example of a safe retry logic for an idempotent operation.



**Solution:**


**Explanation:** `POST` usually creates a *new* resource. Calling it twice creates two resources. `PUT` updates a resource at a specific URI. Calling it twice results in the same state.

```csharp
// Pseudo-code for safe retry (Idempotent PUT)
int retries = 3;
while(retries > 0) {
    try {
        await httpClient.PutAsync("/api/users/1", userData);
        break; // Success
    } catch (NetworkException) {
        retries--;
        await Task.Delay(1000); // Backoff
    }
}
```

