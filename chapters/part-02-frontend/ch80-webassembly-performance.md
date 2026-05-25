# Chapter 80: WebAssembly & Blazor Performance

**Time to Read:** 45 minutes  
**Difficulty:** 🔴 Advanced  
**Prerequisites:** Chapter 17 (.NET Core Basics)

---

## Chapter Overview

WebAssembly (Wasm) is a binary instruction format for a stack-based virtual machine. It allows code written in languages like C#, C++, and Rust to run in the browser at near-native speed.

In this chapter, we explore how Blazor WebAssembly works under the hood, how to optimize it, and when to choose it over JavaScript frameworks.

---

## Learning Objectives

1. **Explain** the WebAssembly execution model and how it differs from JavaScript.
2. **Analyze** the startup performance of Blazor WASM (AOT vs. Interpreted).
3. **Optimize** payload size using trimming and lazy loading.
4. **Implement** JavaScript Interop for accessing browser APIs not exposed by Blazor.

---

## 80.1 How WebAssembly Works

WebAssembly is **not** a replacement for JavaScript; it runs alongside it.

### The Browser Sandbox
*   **JS Engine:** Parses and executes JavaScript.
*   **Wasm Engine:** Executes binary `.wasm` files.
*   **Shared Memory:** Both can access the same Linear Memory, allowing them to exchange data.

### Blazor WASM Architecture
1.  **dotnet.wasm:** The .NET Runtime compiled to WebAssembly.
2.  **YourApp.dll:** Your standard .NET DLLs.
3.  **The Process:** The browser downloads `dotnet.wasm`, which then loads and interprets your DLLs.

---

## 80.2 Performance Optimization

### 1. Ahead-of-Time (AOT) Compilation
By default, Blazor uses an interpreter (slow CPU, small download).
**AOT** compiles your C# directly to Wasm instructions.
*   **Pros:** CPU-intensive tasks run 5x-10x faster.
*   **Cons:** Download size increases (2x larger).

```xml
<PropertyGroup>
  <RunAOTCompilation>true</RunAOTCompilation>
</PropertyGroup>
```

### 2. Trimming (Tree Shaking)
The .NET linker removes unused code from the framework libraries.
*   **Aggressive Trimming:** Can break reflection-heavy code.
*   **Fix:** Use `[DynamicDependency]` attribute to preserve required members.

### 3. Lazy Loading
Don't load the entire app at startup. Load assemblies only when the user navigates to a specific route.

```csharp
// App.razor
<Router AppAssembly="@typeof(App).Assembly" 
        OnNavigateAsync="@OnNavigateAsync" />

@code {
    private async Task OnNavigateAsync(NavigationContext args)
    {
        if (args.Path == "admin")
        {
            await lazyLoader.LoadAssembliesAsync(new[] { "AdminModule.dll" });
        }
    }
}
```

---

## 80.3 JavaScript Interop

Sometimes you need to call a JS library (e.g., Google Maps).

### Call JS from C#
```csharp
// Inject IJSRuntime
await JSRuntime.InvokeVoidAsync("alert", "Hello from C#!");
```

### Call C# from JS
```csharp
[JSInvokable]
public static Task<string> GetDate() => Task.FromResult(DateTime.Now.ToString());
```

---

## 🧠 Interesting Questions
[Read Chapter 80 Interesting Questions](../../interesting-questions/ch80-interesting.md)

## 🎤 Interview Prep
[Read Chapter 80 Interview Questions](../../interviews/ch80-interviews.md)

## 💻 Coding Drills
[Start Chapter 80 Coding Drills](../../coding-drills/ch80-coding-drills.md)
