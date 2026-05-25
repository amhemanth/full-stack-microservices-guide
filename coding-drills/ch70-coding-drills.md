# Chapter 70: Ai Semantic Kernel - Coding Drills

## 🏋️ Drill 1: Semantic Kernel

**Task:** Initialize a Kernel in C#.



**Solution:**


```csharp
var kernel = Kernel.CreateBuilder()
    .AddOpenAIChatCompletion("model", "key")
    .Build();
```


## 🏋️ Drill 2: Plugins

**Task:** What is a Semantic Kernel Plugin?



**Solution:**


A class containing functions (native or semantic) that the kernel can invoke.

